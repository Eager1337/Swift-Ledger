import { useUser, useLogout } from "@/hooks/use-auth";
import { useReputation } from "@/hooks/use-reputation";
import { Button } from "@/components/ui/button";
import { Shield, Globe, LogOut, Moon, Sun, ChevronRight, User } from "lucide-react";
import { useState } from "react";

export default function Profile() {
  const { data: user } = useUser();
  const { data: reputation } = useReputation();
  const { mutate: logout } = useLogout();
  const [darkMode, setDarkMode] = useState(false); // In a real app, use next-themes

  if (!user) return null;

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <header className="text-center pt-6">
        <div className="w-24 h-24 bg-gradient-to-br from-primary to-primary/60 rounded-full mx-auto flex items-center justify-center text-4xl font-bold text-white mb-4 shadow-xl shadow-primary/20">
          {user.fullName[0]}
        </div>
        <h1 className="text-2xl font-bold">{user.fullName}</h1>
        <p className="text-muted-foreground">{user.phoneNumber}</p>
      </header>

      {/* Reputation Score */}
      <section className="bg-card border border-border/50 rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground font-medium uppercase tracking-wide">Trust Score</p>
            <h3 className="text-3xl font-bold text-blue-900">{reputation?.score ?? 100}/100</h3>
          </div>
        </div>
        <div className="absolute right-0 top-0 h-full w-24 bg-gradient-to-l from-blue-50/50 to-transparent" />
      </section>

      {/* Settings List */}
      <section className="space-y-2">
        <h3 className="font-bold text-lg px-2">Settings</h3>
        
        <div className="bg-card border border-border/50 rounded-2xl overflow-hidden divide-y divide-border/50">
          <button className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-muted-foreground" />
              <span>Business Details</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground/50" />
          </button>
          
          <button className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-muted-foreground" />
              <span>Language</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <span className="text-sm">English</span>
              <ChevronRight className="w-5 h-5 opacity-50" />
            </div>
          </button>

          <button 
            className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
            onClick={() => setDarkMode(!darkMode)}
          >
            <div className="flex items-center gap-3">
              {darkMode ? <Moon className="w-5 h-5 text-muted-foreground" /> : <Sun className="w-5 h-5 text-muted-foreground" />}
              <span>Appearance</span>
            </div>
            <span className="text-sm text-muted-foreground">{darkMode ? 'Dark' : 'Light'}</span>
          </button>
        </div>
      </section>

      <Button 
        variant="destructive" 
        className="w-full h-14 rounded-xl text-lg font-semibold shadow-lg shadow-destructive/20"
        onClick={() => logout()}
      >
        <LogOut className="w-5 h-5 mr-2" />
        Log Out
      </Button>

      <p className="text-center text-xs text-muted-foreground pt-4 pb-20">
        PalmLedger v1.0.0
      </p>
    </div>
  );
}
