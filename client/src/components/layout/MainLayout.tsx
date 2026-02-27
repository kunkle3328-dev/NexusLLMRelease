import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export function MainLayout({ children }: { children: ReactNode }) {
  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={style}>
      <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-primary/20">
        <AppSidebar />
        <div className="flex flex-col flex-1 relative h-full max-h-screen">
          <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-white/5 bg-background/40 backdrop-blur-md absolute top-0 left-0 right-0 z-50">
            <SidebarTrigger>
              <Button variant="ghost" size="icon" className="hover:bg-white/5">
                <Menu className="w-5 h-5 text-primary" />
              </Button>
            </SidebarTrigger>
            <div className="text-base font-bold tracking-tight text-gradient">Nexus AI</div>
            <div className="w-9" /> {/* Spacer for centering */}
          </header>
          
          <main className="flex-1 w-full h-full overflow-hidden relative pt-[56px] md:pt-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(6,182,212,0.1),transparent_70%)] pointer-events-none" />
            <div className="h-full relative z-10 flex flex-col">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
