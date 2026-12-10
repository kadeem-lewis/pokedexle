"use client";
import React from "react";
import { ThemeProvider } from "next-themes";
import { Provider as JotaiProvider } from "jotai";
import { DevTools } from "jotai-devtools";
import "jotai-devtools/styles.css";
import { TooltipProvider } from "@/components/ui/Tooltip";

type ProviderProps = {
  children: React.ReactNode;
};

export default function Providers({ children }: ProviderProps) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <JotaiProvider>
        {process.env.NODE_ENV === "development" && <DevTools />}
        <TooltipProvider>{children}</TooltipProvider>
      </JotaiProvider>
    </ThemeProvider>
  );
}
