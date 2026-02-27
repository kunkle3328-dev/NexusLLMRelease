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
      const response = await generateResponse(userText, history);
      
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
        <div className="hidden md:flex h-16 items-center px-8 border-b border-border/50 bg-background/50 backdrop-blur-sm z-10 flex-shrink-0">
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            {session ? session.title : "Nexus Assistant"}
          </h1>
        </div>

        {/* Chat Area */}
        <ScrollArea className="flex-1 px-4" ref={scrollRef}>
          <div className="py-8 pb-32">
            {!sessionId ? (
              <div className="h-full flex flex-col items-center justify-center text-center mt-32">
                <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 shadow-2xl shadow-primary/20 ring-1 ring-primary/30">
                  <Bot className="w-10 h-10 text-primary" />
                </div>
                <h2 className="text-3xl font-bold mb-2">Welcome to Nexus AI</h2>
                <p className="text-muted-foreground max-w-md">
                  Select a chat from the sidebar or create a new one to begin. Experience the power of hybrid local/cloud AI.
                </p>
              </div>
            ) : messagesLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
              </div>
            ) : (
              <div className="space-y-6">
                {messages.map((msg) => (
                  <MessageBubble key={msg.id} role={msg.role as any} content={msg.content} />
                ))}
                
                {streamState.isStreaming && (
                  <MessageBubble role="assistant" content={streamState.text} isStreaming />
                )}
                
                {streamState.error && (
                  <div className="mx-auto max-w-4xl p-4 bg-destructive/10 border border-destructive/30 rounded-xl text-destructive-foreground text-sm">
                    ⚠️ Error generating response: {streamState.error}
                  </div>
                )}
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        {sessionId && (
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background via-background to-transparent pt-12 pb-6 px-4 md:px-8">
            <div className="max-w-4xl mx-auto relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 to-accent/30 rounded-3xl blur opacity-25 group-focus-within:opacity-60 transition duration-500" />
              <div className="relative glass-panel rounded-2xl p-2 flex items-end gap-2 focus-within:ring-2 ring-primary/50 transition-all">
                <Textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Message Nexus..."
                  className="min-h-[52px] max-h-[200px] resize-none border-0 focus-visible:ring-0 bg-transparent text-base px-4 py-3.5"
                  rows={1}
                />
                
                <div className="flex pb-1.5 pr-1">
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
                          className="h-10 w-10 rounded-xl shadow-lg"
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
                          className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all hover:scale-105"
                        >
                          <Send className="w-4 h-4 text-white ml-0.5" />
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
              <div className="text-center mt-3 flex justify-center items-center gap-2">
                 <Zap className="w-3 h-3 text-muted-foreground" />
                 <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">
                   Nexus AI vNext • {streamState.modelUsed || "Awaiting Input"}
                 </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
