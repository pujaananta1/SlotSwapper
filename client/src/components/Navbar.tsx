import { Link, useLocation } from "wouter";
import { Calendar, LogOut, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";

export default function Navbar() {
  const [location] = useLocation();
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setDarkMode(isDark);
  }, []);

  const toggleDarkMode = () => {
    document.documentElement.classList.toggle('dark');
    setDarkMode(!darkMode);
    console.log('Dark mode toggled');
  };

  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const navLinks = [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/marketplace", label: "Marketplace" },
    { path: "/requests", label: "Requests" },
  ];

  return (
    <nav className="border-b bg-background sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/dashboard" data-testid="link-logo">
            <div className="flex items-center gap-2 hover-elevate active-elevate-2 px-3 py-2 rounded-md cursor-pointer">
              <Calendar className="w-5 h-5 text-primary" />
              <span className="text-lg font-semibold">SlotSwapper</span>
            </div>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ path, label }) => (
              <Link key={path} href={path} data-testid={`link-${label.toLowerCase()}`}>
                <Button
                  variant={location === path ? "secondary" : "ghost"}
                  size="sm"
                >
                  {label}
                </Button>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              data-testid="button-theme-toggle"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        <div className="md:hidden flex items-center gap-1 pb-3">
          {navLinks.map(({ path, label }) => (
            <Link key={path} href={path} data-testid={`link-mobile-${label.toLowerCase()}`}>
              <Button
                variant={location === path ? "secondary" : "ghost"}
                size="sm"
              >
                {label}
              </Button>
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
