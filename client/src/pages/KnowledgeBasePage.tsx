import { useState } from "react";
import { MainLayout } from "@/components/layout/MainLayout";
import { useDocuments, useCreateDocument, useDeleteDocument } from "@/hooks/use-documents";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { UploadCloud, FileText, Trash2, Database, AlertCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion } from "framer-motion";

export default function KnowledgeBasePage() {
  const { data: documents, isLoading } = useDocuments();
  const createDocument = useCreateDocument();
  const deleteDocument = useDeleteDocument();
  const [isDragging, setIsDragging] = useState(false);

  const handleFileUpload = async (file: File) => {
    if (!file) return;
    
    // Simplistic text extraction for demo purposes (would be handled via form-data + backend parsing in real life)
    const text = await file.text();
    
    createDocument.mutate(
      {
        name: file.name,
        type: file.type || "text/plain",
        size: file.size,
        content: text.substring(0, 50000), // Cap size for demo safety
      },
      {
        onSuccess: () => {
          toast({ title: "Document indexed successfully", description: file.name });
        },
        onError: () => {
          toast({ title: "Failed to upload document", variant: "destructive" });
        }
      }
    );
  };

  return (
    <MainLayout>
      <ScrollArea className="h-full">
        <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-8">
          <div className="flex flex-col gap-2 mb-8">
            <h1 className="text-4xl font-bold tracking-tight">Knowledge Base</h1>
            <p className="text-muted-foreground text-lg">
              Upload documents to ground Nexus AI's responses with your context.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Upload Area */}
            <Card className="glass-panel border-dashed border-2 bg-muted/10 relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardContent className="p-12 flex flex-col items-center justify-center text-center h-full min-h-[300px] relative z-10">
                <div className={`p-4 rounded-full mb-4 transition-colors duration-300 ${isDragging ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}>
                  <UploadCloud className="w-12 h-12" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Upload Context</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Drag and drop a .txt, .md, or .json file here, or click to browse.
                </p>
                <div className="relative">
                  <input
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    accept=".txt,.md,.json,.csv"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file);
                    }}
                    onDragEnter={() => setIsDragging(true)}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={() => setIsDragging(false)}
                  />
                  <Button variant="default" className="shadow-lg shadow-primary/20 relative pointer-events-none">
                    Select File
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Document List */}
            <Card className="glass-panel flex flex-col h-full min-h-[400px]">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5 text-primary" />
                  Indexed Documents
                </CardTitle>
                <CardDescription>
                  These files are available to the AI across all sessions.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0 flex-1 relative">
                <ScrollArea className="absolute inset-0">
                  <div className="p-4 space-y-3">
                    {isLoading ? (
                      <div className="flex justify-center p-8"><div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" /></div>
                    ) : documents?.length === 0 ? (
                      <div className="flex flex-col items-center justify-center text-center p-8 text-muted-foreground">
                        <AlertCircle className="w-10 h-10 mb-3 opacity-20" />
                        <p>No documents uploaded yet</p>
                      </div>
                    ) : (
                      documents?.map((doc, i) => (
                        <motion.div 
                          key={doc.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.05 }}
                          className="flex items-center justify-between p-4 rounded-xl bg-muted/30 border border-border/50 hover:bg-muted/50 transition-colors group"
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className="p-2 bg-background rounded-lg text-primary shadow-sm border border-border/50">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="overflow-hidden">
                              <p className="font-medium truncate text-sm">{doc.name}</p>
                              <p className="text-xs text-muted-foreground uppercase tracking-wider mt-0.5">
                                {(doc.size / 1024).toFixed(1)} KB
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all"
                            onClick={() => deleteDocument.mutate(doc.id, {
                              onSuccess: () => toast({ title: "Deleted" })
                            })}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </motion.div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </ScrollArea>
    </MainLayout>
  );
}
