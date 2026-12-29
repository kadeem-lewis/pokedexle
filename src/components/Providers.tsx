import React from "react";
import { Provider as JotaiProvider } from "jotai";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { DevTools } from "jotai-devtools";
import { ThemeProvider } from "@/components/ThemeProvider";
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
    <ThemeProvider>
      <JotaiProvider>
        <JotaiDevTools />
        <TooltipProvider>{children}</TooltipProvider>
      </JotaiProvider>
    </ThemeProvider>
  );
}
