import React, { Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { Provider as JotaiProvider } from "jotai";
import { TooltipProvider } from "@/components/ui/Tooltip";

const DevTools = import.meta.env.DEV
  ? React.lazy(() =>
      import("./DevTools").then((mod) => ({ default: mod.DevTools })),
    )
  : null;

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <JotaiProvider>
        {DevTools && (
          <ClientOnly fallback={null}>
            <Suspense fallback={null}>
              <DevTools />
            </Suspense>
          </ClientOnly>
        )}
        <TooltipProvider>{children}</TooltipProvider>
      </JotaiProvider>
    </ThemeProvider>
  );
}
