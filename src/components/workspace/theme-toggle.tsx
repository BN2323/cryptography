"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  function changeTheme(enabled: boolean) {
    const theme = enabled ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    setDark(enabled);
    try {
      localStorage.setItem("quantum-courier-theme", theme);
    } catch {
      // The current theme can still change when storage is unavailable.
    }
  }

  return <div className="theme-toggle" title={dark ? "Switch to light mode" : "Switch to dark mode"}>
    {dark ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
    <Switch aria-label="Dark mode" checked={dark} onCheckedChange={changeTheme} />
  </div>;
}
