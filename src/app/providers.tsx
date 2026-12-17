"use client";
import React from "react";
import { ThemeProvider } from "next-themes";
import { Provider as JotaiProvider } from "jotai";
import "jotai-devtools/styles.css";
import { TooltipProvider } from "@/components/ui/Tooltip";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { DevToolsProps } from "jotai-devtools";
import { NuqsAdapter } from "nuqs/adapters/next/app";

type ProviderProps = {
  children: React.ReactNode;
};

let DevTools: ComponentType<DevToolsProps> | null = null;

if (process.env.NODE_ENV !== "production") {
  DevTools = dynamic(() => import("./DevTools").then((mod) => ({ default: mod.DevTools })), {
    ssr: false,
  });
}

export default function Providers({ children }: ProviderProps) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <NuqsAdapter>
        <JotaiProvider>
          {DevTools && <DevTools />}
          <TooltipProvider>{children}</TooltipProvider>
        </JotaiProvider>
      </NuqsAdapter>
    </ThemeProvider>
  );
}
