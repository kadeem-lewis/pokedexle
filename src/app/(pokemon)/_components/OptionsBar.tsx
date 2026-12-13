"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  CircleExclamationPoint,
  CircleQuestionMark,
  Heart,
  Settings,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import {
  createDialogHandle,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
import AboutContent from "./content/AboutContent";
import HowToPlayContent from "./content/HowToPlayContent";
import SettingsContent from "./content/SettingsContent";
import StatsContent from "./content/StatsContent";
import SupportContent from "./content/SupportContent";

type OptionDialogKey =
  | "how-to-play"
  | "about"
  | "stats"
  | "support"
  | "settings";

type NavItem =
  | {
      kind: "dialog";
      key: OptionDialogKey;
      label: string;
      icon: ReactNode;
    }
  | {
      kind: "link";
      href: "/archive";
      label: string;
      icon: ReactNode;
    };

const optionsDialogHandle = createDialogHandle<OptionDialogKey>();

const DIALOG_VIEWS: Record<
  OptionDialogKey,
  { title: string; render: () => ReactNode }
> = {
  "how-to-play": {
    title: "How To Play",
    render: () => <HowToPlayContent />,
  },
  about: {
    title: "About",
    render: () => <AboutContent />,
  },
  stats: {
    title: "Stats",
    render: () => <StatsContent />,
  },
  support: {
    title: "Support",
    render: () => <SupportContent />,
  },
  settings: {
    title: "Settings",
    render: () => <SettingsContent />,
  },
};

const NAV_ITEMS: NavItem[] = [
  {
    kind: "dialog",
    key: "how-to-play",
    label: "how to play",
    icon: <CircleQuestionMark className="mx-auto size-6" />,
  },
  {
    kind: "dialog",
    key: "about",
    label: "about",
    icon: <CircleExclamationPoint className="mx-auto size-6" />,
  },
  {
    kind: "dialog",
    key: "stats",
    label: "stats",
    icon: <ChartNoAxesColumnIncreasing className="mx-auto size-6" />,
  },
  {
    kind: "link",
    href: "/archive",
    label: "archive link",
    icon: <CalendarDays className="mx-auto size-6" />,
  },
  {
    kind: "dialog",
    key: "support",
    label: "support",
    icon: <Heart className="mx-auto size-6" />,
  },
  {
    kind: "dialog",
    key: "settings",
    label: "settings",
    icon: (
      <Settings className="mx-auto size-6 transition-transform hover:-rotate-45" />
    ),
  },
];

const menuItemClassName = buttonVariants({
  variant: "menu",
  size: "square",
  className: "cursor-pointer",
});

export default function OptionsBar() {
  return (
    <>
      <nav className="grid w-full grid-cols-6 gap-3">
        {NAV_ITEMS.map((item) =>
          item.kind === "link" ? (
            <Link
              key={item.href}
              href={item.href}
              className={menuItemClassName}
              aria-label={item.label}
            >
              {item.icon}
            </Link>
          ) : (
            <DialogTrigger
              key={item.key}
              handle={optionsDialogHandle}
              payload={item.key}
              className={menuItemClassName}
              aria-label={item.label}
            >
              {item.icon}
            </DialogTrigger>
          ),
        )}
      </nav>

      <Dialog handle={optionsDialogHandle}>
        {({ payload }) => {
          const activeView = payload ? DIALOG_VIEWS[payload] : null;

          return (
            <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
              {activeView && (
                <>
                  <DialogHeader>
                    <DialogTitle className="font-pokemon-ds text-3xl tracking-wide uppercase">
                      {activeView.title}
                    </DialogTitle>
                  </DialogHeader>
                  {activeView.render()}
                </>
              )}
            </DialogContent>
          );
        }}
      </Dialog>
    </>
  );
}
