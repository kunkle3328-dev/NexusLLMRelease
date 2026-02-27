import { useEffect, useRef, useState } from "react";
import { useParams } from "wouter";
import { MainLayout } from "@/components/layout/MainLayout";
import { useMessages, useCreateMessage } from "@/hooks/use-messages";
import { useChatSession } from "@/hooks/use-chat-sessions";
import { useInference } from "@/hooks/use-inference";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, StopCircle, Bot, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatPage() {
  const { id } = useParams<{ id: string }>();
  const sessionId = id ? parseInt(id, 10) : undefined;
  
  const { data: session } = useChatSession(sessionId);
  const { data: messages = [], isLoading: messagesLoading } = useMessages(sessionId);
  const createMessage = useCreateMessage();
  const { generateResponse, stopGeneration, streamState } = useInference();
  
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages, streamState.text]);

  const handleSend = async () => {
    if (!input.trim() || !sessionId || streamState.isStreaming) return;
    
    const userText = input.trim();
    setInput("");

    // Optimistically save user message
    createMessage.mutate({
      sessionId,
      role: "user",
      content: userText,
    });

    try {
      const history = messages.map(m => ({ role: m.role as any, content: m.content }));
      
      // Simple RAG implementation: find relevant documents
      let contextPrompt = userText;
      try {
        const docsRes = await fetch('/api/documents');
        if (docsRes.ok) {
          const docs = await docsRes.json();
          const relevantDocs = docs.filter((d: any) => 
            userText.toLowerCase().split(' ').some(word => 
              word.length > 3 && d.content.toLowerCase().includes(word)
            )
          ).slice(0, 2);
          
          if (relevantDocs.length > 0) {
            const context = relevantDocs.map((d: any) => `[Document: ${d.name}]\n${d.content.substring(0, 1000)}`).join('\n\n');
            contextPrompt = `Context from Knowledge Base:\n${context}\n\nUser Question: ${userText}`;
          }
        }
      } catch (e) {
        console.warn("RAG context retrieval failed", e);
      }

      const response = await generateResponse(contextPrompt, history);
      
      // Save AI response
      createMessage.mutate({
        sessionId,
        role: "assistant",
        content: response,
      });
    } catch (err) {
      console.error(err);
      // Let error surface in streamState
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <MainLayout>
      <div className="flex flex-col h-full bg-background relative">
        {/* Header */}
        <div className="hidden md:flex h-16 items-center px-8 border-b border-white/5 bg-background/20 backdrop-blur-md z-10 flex-shrink-0">
          <h1 className="text-xl font-bold text-gradient">
            {session ? session.title : "Nexus Assistant"}
          </h1>
        </div>

        {/* Chat Area */}
        <ScrollArea className="flex-1 px-2 md:px-4" ref={scrollRef}>
          <div className="py-6 md:py-8 pb-36 md:pb-32">
            {!sessionId ? (
              <div className="h-full flex flex-col items-center justify-center text-center mt-20 md:mt-32 px-6">
                <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(6,182,212,0.3)] ring-1 ring-primary/30 animate-pulse">
                  <Bot className="w-10 h-10 text-primary" />
                </div>
                <h2 className="text-2xl md:text-3xl font-bold mb-2 tracking-tight">Welcome to Nexus AI</h2>
                <p className="text-muted-foreground max-w-md text-sm md:text-base leading-relaxed">
                  Experience the next generation of hybrid AI. Select a conversation or start a new one to begin.
                </p>
              </div>
            ) : messagesLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
              </div>
            ) : (
              <div className="space-y-4 md:space-y-6">
                {messages.map((msg) => (
                  <MessageBubble key={msg.id} role={msg.role as any} content={msg.content} />
                ))}
                
                {streamState.isStreaming && (
                  <MessageBubble role="assistant" content={streamState.text} isStreaming />
                )}
                
                {streamState.error && (
                  <div className="mx-auto max-w-4xl p-4 bg-destructive/10 border border-destructive/30 rounded-xl text-destructive-foreground text-sm neon-border">
                    ⚠️ Error generating response: {streamState.error}
                  </div>
                )}
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        {sessionId && (
          <div className="absolute bottom-0 left-0 right-0 p-3 md:p-4 bg-gradient-to-t from-background via-background/90 to-transparent pt-12 pb-4 md:pb-6 px-3 md:px-8">
            <div className="max-w-4xl mx-auto relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 rounded-2xl md:rounded-3xl blur opacity-25 group-focus-within:opacity-100 transition duration-500" />
              <div className="relative glass-panel rounded-xl md:rounded-2xl p-1.5 md:p-2 flex items-end gap-2 focus-within:ring-1 ring-primary/50 transition-all">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask Nexus anything..."
                  className="min-h-[48px] max-h-[150px] md:max-h-[200px] resize-none border-0 focus-visible:ring-0 bg-transparent text-sm md:text-base px-3 md:px-4 py-3"
                  rows={1}
                />
                
                <div className="flex pb-1 md:pb-1.5 pr-0.5 md:pr-1">
                  <AnimatePresence mode="wait">
                    {streamState.isStreaming ? (
                      <motion.div
                        key="stop"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                      >
                        <Button 
                          onClick={stopGeneration} 
                          size="icon" 
                          variant="destructive" 
                          className="h-9 w-9 md:h-10 md:w-10 rounded-lg md:rounded-xl shadow-lg shadow-destructive/20"
                        >
                          <StopCircle className="w-5 h-5" />
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="send"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                      >
                        <Button 
                          onClick={handleSend} 
                          disabled={!input.trim()} 
                          size="icon" 
                          className="h-9 w-9 md:h-10 md:w-10 rounded-lg md:rounded-xl bg-gradient-to-br from-primary to-secondary shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all hover:scale-105"
                        >
                          <Send className="w-4 h-4 text-white ml-0.5" />
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <div className="text-center mt-2.5 flex justify-center items-center gap-2">
                 <Zap className="w-3 h-3 text-primary/60" />
                 <span className="text-[9px] md:text-[10px] text-muted-foreground uppercase tracking-widest font-bold">
                   {streamState.modelUsed || "Hybrid Intelligence Active"}
                 </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
