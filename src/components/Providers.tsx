import React from "react";
import { ThemeProvider } from "next-themes";
import { Provider as JotaiProvider } from "jotai";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { DevTools } from "jotai-devtools";
import css from "jotai-devtools/styles.css?inline";

const JotaiDevTools = () =>
  process.env.NODE_ENV !== "production" ? (
    <>
      <style>{css}</style>
      <DevTools />
    </>
  ) : null;

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <JotaiProvider>
        <JotaiDevTools />
        <TooltipProvider>{children}</TooltipProvider>
      </JotaiProvider>
    </ThemeProvider>
  );
}
