import { MainLayout } from "@/components/layout/MainLayout";
import { useSettingsStore } from "@/store/use-settings-store";
import { useInference } from "@/hooks/use-inference";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Cloud, Cpu, Settings as SettingsIcon, Download, KeyRound, WifiOff } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";

export default function SettingsPage() {
  const { mode, offlineTier, geminiApiKey, setMode, setOfflineTier, setGeminiApiKey, isVoiceEnabled, toggleVoice } = useSettingsStore();
  const { initWebLLM, engineLoading, engineProgress } = useInference();

  const handleDownloadModel = async () => {
    try {
      await initWebLLM();
      toast({ title: "Model loaded successfully", description: "Offline inference is ready." });
    } catch (err: any) {
      toast({ title: "Download failed", description: err.message, variant: "destructive" });
    }
  };

  return (
    <MainLayout>
      <ScrollArea className="h-full">
        <div className="max-w-4xl mx-auto p-6 md:p-10 space-y-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-primary/10 rounded-xl">
              <SettingsIcon className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight">Settings</h1>
              <p className="text-muted-foreground text-lg">Configure your inference engine and preferences.</p>
            </div>
          </div>

          <div className="grid gap-8">
            {/* Core Engine Mode */}
            <Card className="glass-panel border-primary/20">
              <CardHeader>
                <CardTitle>Inference Mode</CardTitle>
                <CardDescription>Choose how Nexus AI processes your requests.</CardDescription>
              </CardHeader>
              <CardContent>
                <RadioGroup 
                  value={mode} 
                  onValueChange={(val: any) => setMode(val)}
                  className="grid md:grid-cols-3 gap-4"
                >
                  <Label
                    htmlFor="cloud"
                    className={`flex flex-col items-center justify-between rounded-xl border-2 p-4 cursor-pointer hover:bg-muted/50 transition-all ${mode === 'cloud' ? 'border-blue-500 bg-blue-500/5' : 'border-border/50'}`}
                  >
                    <RadioGroupItem value="cloud" id="cloud" className="sr-only" />
                    <Cloud className={`w-8 h-8 mb-3 ${mode === 'cloud' ? 'text-blue-500' : 'text-muted-foreground'}`} />
                    <span className="font-bold">Cloud (Gemini)</span>
                    <span className="text-xs text-muted-foreground mt-1 text-center">Fast, powerful, requires internet & API Key</span>
                  </Label>

                  <Label
                    htmlFor="offline"
                    className={`flex flex-col items-center justify-between rounded-xl border-2 p-4 cursor-pointer hover:bg-muted/50 transition-all ${mode === 'offline' ? 'border-green-500 bg-green-500/5' : 'border-border/50'}`}
                  >
                    <RadioGroupItem value="offline" id="offline" className="sr-only" />
                    <WifiOff className={`w-8 h-8 mb-3 ${mode === 'offline' ? 'text-green-500' : 'text-muted-foreground'}`} />
                    <span className="font-bold">Offline (WebLLM)</span>
                    <span className="text-xs text-muted-foreground mt-1 text-center">Private, runs locally, zero cloud calls</span>
                  </Label>

                  <Label
                    htmlFor="hybrid"
                    className={`flex flex-col items-center justify-between rounded-xl border-2 p-4 cursor-pointer hover:bg-muted/50 transition-all ${mode === 'hybrid' ? 'border-purple-500 bg-purple-500/5' : 'border-border/50'}`}
                  >
                    <RadioGroupItem value="hybrid" id="hybrid" className="sr-only" />
                    <Cpu className={`w-8 h-8 mb-3 ${mode === 'hybrid' ? 'text-purple-500' : 'text-muted-foreground'}`} />
                    <span className="font-bold">Hybrid</span>
                    <span className="text-xs text-muted-foreground mt-1 text-center">Cloud primary, auto-fallback to offline</span>
                  </Label>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Cloud Settings */}
            <Card className={`glass-panel transition-opacity ${mode === 'offline' ? 'opacity-50 pointer-events-none' : ''}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-blue-500" />
                  Cloud Configuration
                </CardTitle>
                <CardDescription>Required for Cloud and Hybrid modes.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="gemini">Gemini API Key</Label>
                  <Input 
                    id="gemini" 
                    type="password" 
                    placeholder="AIzaSy..." 
                    value={geminiApiKey}
                    onChange={(e) => setGeminiApiKey(e.target.value)}
                    className="font-mono bg-background border-border"
                  />
                  <p className="text-xs text-muted-foreground">
                    Get a free API key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-primary hover:underline">Google AI Studio</a>.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Offline Settings */}
            <Card className={`glass-panel transition-opacity ${mode === 'cloud' ? 'opacity-50' : ''}`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5 text-green-500" />
                  Offline Model Configuration
                </CardTitle>
                <CardDescription>Download AI models directly to your browser storage.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <RadioGroup 
                  value={offlineTier} 
                  onValueChange={(val: any) => setOfflineTier(val)}
                  className="space-y-3"
                >
                  <Label className={`flex items-center justify-between p-4 rounded-xl border ${offlineTier === 'light' ? 'border-primary bg-primary/5' : 'border-border/50'} cursor-pointer hover:bg-muted/30`}>
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="light" id="t-light" />
                      <div>
                        <p className="font-semibold">Light Tier (Qwen 0.5B)</p>
                        <p className="text-sm text-muted-foreground">Fastest, ~350MB. Good for quick tasks.</p>
                      </div>
                    </div>
                  </Label>
                  <Label className={`flex items-center justify-between p-4 rounded-xl border ${offlineTier === 'balanced' ? 'border-primary bg-primary/5' : 'border-border/50'} cursor-pointer hover:bg-muted/30`}>
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="balanced" id="t-balanced" />
                      <div>
                        <p className="font-semibold">Balanced Tier (Llama 3.2 1B)</p>
                        <p className="text-sm text-muted-foreground">Recommended, ~650MB. Great reasoning.</p>
                      </div>
                    </div>
                  </Label>
                  <Label className={`flex items-center justify-between p-4 rounded-xl border ${offlineTier === 'quality' ? 'border-primary bg-primary/5' : 'border-border/50'} cursor-pointer hover:bg-muted/30`}>
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="quality" id="t-quality" />
                      <div>
                        <p className="font-semibold">Quality Tier (Gemma 2B)</p>
                        <p className="text-sm text-muted-foreground">Highest quality, ~1.4GB. Requires 6GB+ RAM.</p>
                      </div>
                    </div>
                  </Label>
                </RadioGroup>

                <div className="p-4 bg-muted/20 rounded-xl border border-border/50 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">Model Status</p>
                      <p className="text-sm text-muted-foreground">Browser must cache weights for offline use.</p>
                    </div>
                    <Button onClick={handleDownloadModel} disabled={engineLoading} variant="secondary">
                      {engineLoading ? "Caching..." : "Initialize Cache"}
                    </Button>
                  </div>
                  
                  {engineProgress && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-muted-foreground font-mono">
                        <span>{engineProgress.text}</span>
                        <span>{Math.round(engineProgress.progress * 100)}%</span>
                      </div>
                      <Progress value={engineProgress.progress * 100} className="h-2" />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </ScrollArea>
    </MainLayout>
  );
}
