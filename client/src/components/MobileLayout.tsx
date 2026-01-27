import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, 
  ArrowRightLeft, 
  Users, 
  User, 
  WifiOff 
} from "lucide-react";
import { useUser } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface MobileLayoutProps {
  children: ReactNode;
  showNav?: boolean;
}

export function MobileLayout({ children, showNav = true }: MobileLayoutProps) {
  const [location] = useLocation();
  const { data: user } = useUser();
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/transactions", icon: ArrowRightLeft, label: "Transact" },
    { href: "/customers", icon: Users, label: "Customers" },
    { href: "/profile", icon: User, label: "Profile" },
  ];

  if (!user) {
    return (
      <div className="min-h-[100dvh] bg-background text-foreground flex flex-col">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-muted/20 text-foreground flex flex-col pb-24">
      {/* Offline Banner */}
      {isOffline && (
        <div className="bg-destructive text-destructive-foreground text-xs font-semibold py-1.5 px-4 flex items-center justify-center gap-2 sticky top-0 z-50">
          <WifiOff className="w-3 h-3" />
          <span>You are offline. Changes will sync when reconnected.</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 px-4 py-6 max-w-md mx-auto w-full">
        {children}
      </main>

      {/* Bottom Navigation */}
      {showNav && (
        <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border/50 pb-[env(safe-area-inset-bottom)] z-40">
          <div className="flex justify-around items-center h-16 max-w-md mx-auto">
            {navItems.map((item) => {
              const isActive = location === item.href;
              const Icon = item.icon;
              return (
                <Link key={item.href} href={item.href} className="w-full h-full flex flex-col items-center justify-center gap-1">
                  <div className={cn(
                    "p-1.5 rounded-xl transition-all duration-300",
                    isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
                  )}>
                    <Icon className={cn("w-6 h-6", isActive && "stroke-[2.5px]")} />
                  </div>
                  <span className={cn(
                    "text-[10px] font-medium transition-colors",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
