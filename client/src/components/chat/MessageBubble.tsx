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
      className={`flex gap-4 w-full max-w-4xl mx-auto px-4 py-6 ${isUser ? "flex-row-reverse" : ""}`}
    >
      <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
        isUser 
          ? "bg-gradient-to-br from-indigo-500 to-purple-600" 
          : "bg-gradient-to-br from-slate-800 to-slate-900 border border-border/50"
      }`}>
        {isUser ? <User className="w-5 h-5 text-white" /> : <Cpu className="w-5 h-5 text-primary" />}
      </div>

      <div className={`flex flex-col gap-1 max-w-[85%] ${isUser ? "items-end" : "items-start"}`}>
        <span className="text-xs font-semibold text-muted-foreground px-1 uppercase tracking-wider">
          {isUser ? "You" : "Nexus"}
        </span>
        <div className={`p-5 rounded-2xl shadow-sm ${
          isUser 
            ? "bg-primary text-primary-foreground rounded-tr-none" 
            : "glass-panel rounded-tl-none prose-custom"
        }`}>
          {isUser ? (
            <p className="whitespace-pre-wrap">{content}</p>
          ) : (
            <div className="w-full overflow-x-auto">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    return !inline && match ? (
                      <div className="relative group rounded-xl overflow-hidden my-4 border border-border/50">
                        <div className="absolute top-0 w-full bg-slate-900/80 px-4 py-1.5 text-xs text-slate-400 font-mono flex justify-between border-b border-border/50">
                          {match[1]}
                        </div>
                        <div className="pt-6 bg-[#0d1117]">
                          <SyntaxHighlighter
                            style={vscDarkPlus as any}
                            language={match[1]}
                            PreTag="div"
                            customStyle={{ margin: 0, background: 'transparent' }}
                            {...props}
                          >
                            {String(children).replace(/\n$/, "")}
                          </SyntaxHighlighter>
                        </div>
                      </div>
                    ) : (
                      <code className={className} {...props}>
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
