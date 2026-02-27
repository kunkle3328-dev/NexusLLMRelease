import { memo } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { User, Cpu } from "lucide-react";

interface MessageBubbleProps {
  role: "user" | "assistant" | "system";
  content: string;
  isStreaming?: boolean;
}

export const MessageBubble = memo(function MessageBubble({ role, content, isStreaming }: MessageBubbleProps) {
  if (role === "system") return null;

  const isUser = role === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex gap-3 md:gap-4 w-full max-w-4xl mx-auto px-2 md:px-4 py-4 md:py-6 ${isUser ? "flex-row-reverse" : ""}`}
    >
      <div className={`flex-shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center shadow-lg transition-transform hover:scale-110 ${
        isUser 
          ? "bg-gradient-to-br from-cyan-500 to-blue-600 shadow-cyan-500/20" 
          : "bg-slate-900 border border-white/10 shadow-black/50"
      }`}>
        {isUser ? <User className="w-4 h-4 md:w-5 md:h-5 text-white" /> : <Cpu className="w-4 h-4 md:w-5 md:h-5 text-primary animate-pulse" />}
      </div>

      <div className={`flex flex-col gap-1 max-w-[88%] md:max-w-[85%] ${isUser ? "items-end" : "items-start"}`}>
        <span className="text-[10px] font-bold text-muted-foreground/60 px-1 uppercase tracking-widest">
          {isUser ? "User" : "Nexus Engine"}
        </span>
        <div className={`p-4 md:p-5 rounded-xl md:rounded-2xl shadow-xl transition-all ${
          isUser 
            ? "bg-primary text-primary-foreground rounded-tr-none shadow-primary/10" 
            : "glass-panel rounded-tl-none prose-custom border-white/5 shadow-black/20"
        }`}>
          {isUser ? (
            <p className="whitespace-pre-wrap text-sm md:text-base font-medium">{content}</p>
          ) : (
            <div className="w-full overflow-x-auto text-sm md:text-base">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    return !inline && match ? (
                      <div className="relative group rounded-lg md:rounded-xl overflow-hidden my-4 border border-white/10 shadow-2xl">
                        <div className="absolute top-0 w-full bg-black/40 backdrop-blur-md px-4 py-1.5 text-[10px] md:text-xs text-cyan-400 font-mono flex justify-between border-b border-white/5">
                          <span>{match[1].toUpperCase()}</span>
                          <span className="opacity-50">SHIELD-PROTECTED</span>
                        </div>
                        <div className="pt-6 bg-black/20">
                          <SyntaxHighlighter
                            style={vscDarkPlus as any}
                            language={match[1]}
                            PreTag="div"
                            customStyle={{ margin: 0, background: 'transparent', fontSize: '0.85rem' }}
                            {...props}
                          >
                            {String(children).replace(/\n$/, "")}
                          </SyntaxHighlighter>
                        </div>
                      </div>
                    ) : (
                      <code className="bg-white/10 px-1.5 py-0.5 rounded text-primary text-xs font-mono" {...props}>
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {content + (isStreaming ? " ▊" : "")}
              </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
});
