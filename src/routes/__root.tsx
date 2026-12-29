import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { ReactQueryDevtoolsPanel } from "@tanstack/react-query-devtools";
import appCss from "@/styles.css?url";
import Providers from "@/components/Providers";
import SiteBackground from "@/components/SiteBackground";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DailySync from "@/components/DailySync";
import StreakSync from "@/components/StreakSync";

const umamiSrc = import.meta.env.VITE_UMAMI_SCRIPT_SRC;
const umamiWebsiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Pokédexle" },
      { name: "application-name", content: "Pokédexle" },
      { name: "creator", content: "Redeemr" },
      { property: "og:site_name", content: "Pokédexle" },
      { property: "og:locale", content: "en_US" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: "/fonts/pokemon-ds.woff2",
        crossOrigin: "anonymous",
      },
      { rel: "icon", href: "/favicon.ico" },
    ],
    scripts:
      umamiSrc && umamiWebsiteId
        ? [
            {
              src: umamiSrc,
              defer: true,
              "data-website-id": umamiWebsiteId,
            },
          ]
        : [],
  }),
  component: RootDocument,
});

function RootDocument() {
  return (
    <html lang="en" suppressHydrationWarning className="antialiased">
      <head>
        <HeadContent />
      </head>
      <body>
        <SiteBackground />
        <Providers>
          <DailySync />
          <StreakSync />
          <div className="mx-auto flex min-h-screen flex-col items-center justify-between gap-y-2 overflow-y-hidden">
            <Navbar />
            <main className="w-full max-w-md grow px-4 text-2xl">
              <Outlet />
            </main>
            <Footer />
            <TanStackDevtools
              plugins={[
                {
                  name: "React Query",
                  render: <ReactQueryDevtoolsPanel />,
                },
                {
                  name: "TanStack Router",
                  render: <TanStackRouterDevtoolsPanel />,
                },
              ]}
            />
          </div>
        </Providers>
        <Scripts />
      </body>
    </html>
  );
}
