import { Link, useLocation } from "wouter";
import { Plus, MessageSquare, Settings, Database, Cloud, WifiOff, Cpu, Trash2, Pin } from "lucide-react";
import { useChatSessions, useCreateChatSession, useDeleteChatSession, useUpdateChatSession } from "@/hooks/use-chat-sessions";
import { useSettingsStore } from "@/store/use-settings-store";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, SidebarFooter } from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const { data: sessions, isLoading } = useChatSessions();
  const createSession = useCreateChatSession();
  const deleteSession = useDeleteChatSession();
  const updateSession = useUpdateChatSession();
  const { mode } = useSettingsStore();

  const handlePin = (e: React.MouseEvent, id: number, isPinned: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    updateSession.mutate({ id, isPinned: !isPinned });
  };

  const handleNewChat = () => {
    createSession.mutate(
      { title: "New Chat", isOffline: mode === "offline" },
      {
        onSuccess: (data) => {
          setLocation(`/chat/${data.id}`);
        },
      }
    );
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    deleteSession.mutate(id, {
      onSuccess: () => {
        toast({ title: "Session deleted" });
        if (location === `/chat/${id}`) setLocation("/");
      }
    });
  };

  const navItems = [
    { title: "Chat", url: "/", icon: MessageSquare },
    { title: "Knowledge Base", url: "/knowledge", icon: Database },
    { title: "Settings", url: "/settings", icon: Settings },
  ];

  return (
    <Sidebar className="border-r border-white/5 bg-sidebar/40 backdrop-blur-xl">
      <SidebarHeader className="p-4 flex flex-col gap-4">
        <div className="flex items-center gap-2 px-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-500 to-purple-500 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)]">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
            Nexus AI
          </h2>
        </div>
        <Button onClick={handleNewChat} className="w-full gap-2 font-bold neon-glow transition-all active:scale-95" size="lg">
          <Plus className="w-4 h-4" /> New Chat
        </Button>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.url || (item.url === '/' && location.startsWith('/chat'))}
                    className="transition-all duration-200 hover:bg-white/5 data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
                  >
                    <Link href={item.url} className="flex items-center gap-3 px-3 py-2">
                      <item.icon className="w-4 h-4" />
                      <span className="font-medium">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator className="my-2 opacity-50" />

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground">Recent Sessions</SidebarGroupLabel>
          <SidebarGroupContent>
            <ScrollArea className="h-[calc(100vh-320px)]">
              <SidebarMenu>
                {isLoading ? (
                  <div className="px-4 py-2 text-sm text-muted-foreground animate-pulse">Loading...</div>
                ) : sessions?.length === 0 ? (
                  <div className="px-4 py-2 text-sm text-muted-foreground">No recent chats</div>
                ) : (
                  sessions?.map((session) => (
                    <SidebarMenuItem key={session.id} className="group pr-2">
                      <SidebarMenuButton 
                        asChild 
                        isActive={location === `/chat/${session.id}`}
                        className="transition-all duration-200 justify-between pr-1"
                      >
                        <Link href={`/chat/${session.id}`} className="flex items-center w-full overflow-hidden">
                          <span className="truncate pr-2">{session.isPinned && "📌 "}{session.title}</span>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className={`h-6 w-6 ${session.isPinned ? "text-primary" : "text-muted-foreground"}`}
                              onClick={(e) => handlePin(e, session.id, !!session.isPinned)}
                            >
                              <Pin className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-6 w-6 text-muted-foreground hover:text-destructive"
                              onClick={(e) => handleDelete(e, session.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))
                )}
              </SidebarMenu>
            </ScrollArea>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border/50">
        <div className="flex items-center justify-between px-2 py-1.5 bg-muted/30 rounded-lg border border-border/50">
          <span className="text-xs font-medium text-muted-foreground">Current Mode</span>
          <Badge variant="outline" className="gap-1.5 font-mono text-[10px] uppercase">
            {mode === 'cloud' ? <Cloud className="w-3 h-3 text-blue-400" /> : mode === 'hybrid' ? <Cpu className="w-3 h-3 text-purple-400" /> : <WifiOff className="w-3 h-3 text-green-400" />}
            {mode}
          </Badge>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
