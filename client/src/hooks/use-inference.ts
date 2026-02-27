import { useState, useRef, useCallback } from "react";
import { useSettingsStore } from "@/store/use-settings-store";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as webllm from "@mlc-ai/web-llm";

export interface StreamState {
  text: string;
  isStreaming: boolean;
  modelUsed?: string;
  error?: string;
}

const MODEL_REGISTRY = {
  light: 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC',
  balanced: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
  quality: 'gemma-2-2b-it-q4f16_1-MLC',
};

// Global instance to prevent reloading weights on every render
let engineInstance: webllm.MLCEngine | null = null;

export function useInference() {
  const { mode, offlineTier, geminiApiKey } = useSettingsStore();
  const [streamState, setStreamState] = useState<StreamState>({ text: "", isStreaming: false });
  const [engineLoading, setEngineLoading] = useState(false);
  const [engineProgress, setEngineProgress] = useState<{ text: string; progress: number } | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const initWebLLM = useCallback(async () => {
    if (engineInstance) return engineInstance;
    setEngineLoading(true);
    try {
      const modelId = MODEL_REGISTRY[offlineTier];
      const engine = new webllm.MLCEngine();
      
      engine.setInitProgressCallback((progress) => {
        setEngineProgress({ text: progress.text, progress: progress.progress });
      });
      
      await engine.reload(modelId);
      engineInstance = engine;
      return engine;
    } catch (err) {
      console.error("WebLLM Init Error:", err);
      throw err;
    } finally {
      setEngineLoading(false);
      setEngineProgress(null);
    }
  }, [offlineTier]);

  const generateResponse = useCallback(async (
    prompt: string, 
    history: { role: 'user' | 'assistant' | 'system', content: string }[] = []
  ) => {
    abortControllerRef.current = new AbortController();
    setStreamState({ text: "", isStreaming: true, error: undefined });

    try {
      // Simple RAG implementation: find relevant documents
      let contextPrompt = prompt;
      try {
        const docsRes = await fetch('/api/documents');
        if (docsRes.ok) {
          const docs = await docsRes.json();
          const relevantDocs = docs.filter((d: any) => 
            prompt.toLowerCase().split(' ').some(word => 
              word.length > 3 && d.content.toLowerCase().includes(word)
            )
          ).slice(0, 2);
          
          if (relevantDocs.length > 0) {
            const context = relevantDocs.map((d: any) => `[Document: ${d.name}]\n${d.content.substring(0, 1000)}`).join('\n\n');
            contextPrompt = `Context from Knowledge Base:\n${context}\n\nUser Question: ${prompt}`;
          }
        }
      } catch (e) {
        console.warn("RAG context retrieval failed", e);
      }

      if (mode === "cloud" || (mode === "hybrid" && navigator.onLine)) {
        if (!geminiApiKey) {
          throw new Error("Gemini API Key is required for Cloud mode.");
        }
        
        const genAI = new GoogleGenerativeAI(geminiApiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        
        const chat = model.startChat({
          history: history.filter(m => m.role !== 'system').map(m => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: m.content }],
          })),
        });

        const result = await chat.sendMessageStream(prompt);
        let fullText = "";
        
        for await (const chunk of result.stream) {
          if (abortControllerRef.current.signal.aborted) break;
          const chunkText = chunk.text();
          fullText += chunkText;
          setStreamState({ text: fullText, isStreaming: true, modelUsed: "Gemini 1.5 Flash" });
        }
        setStreamState(prev => ({ ...prev, isStreaming: false }));
        return fullText;
      } 
      else {
        // Offline or Hybrid (Offline Fallback)
        const engine = await initWebLLM();
        if (!engine) throw new Error("Failed to initialize offline engine");
        
        const messages: webllm.ChatCompletionMessageParam[] = history.map(m => ({
          role: m.role as any,
          content: m.content
        }));
        
        messages.push({ role: "user", content: prompt });

        const chunks = await engine.chat.completions.create({
          messages,
          stream: true,
        });

        let fullText = "";
        for await (const chunk of chunks) {
          if (abortControllerRef.current.signal.aborted) break;
          const delta = chunk.choices[0]?.delta.content || "";
          fullText += delta;
          setStreamState({ text: fullText, isStreaming: true, modelUsed: MODEL_REGISTRY[offlineTier] });
        }
        
        setStreamState(prev => ({ ...prev, isStreaming: false }));
        return fullText;
      }
    } catch (error: any) {
      console.error("Inference error:", error);
      setStreamState(prev => ({ ...prev, isStreaming: false, error: error.message }));
      throw error;
    }
  }, [mode, geminiApiKey, offlineTier, initWebLLM]);

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setStreamState(prev => ({ ...prev, isStreaming: false }));
    }
  }, []);

  return {
    generateResponse,
    stopGeneration,
    streamState,
    engineLoading,
    engineProgress,
    initWebLLM
  };
}
