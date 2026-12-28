"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Headphones,
  Home,
  LayoutGrid,
  Mic,
  PenTool,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { cn } from "@/lib/utils";
import { AppHeader } from "./AppHeader";
import { MobileBottomNav } from "./MobileBottomNav";

const RAIL_SPRING = { type: "spring" as const, stiffness: 420, damping: 34 };

const APP_RAIL_ROUTES = [
  "/dashboard",
  "/listening",
  "/reading",
  "/writing",
  "/speaking",
  "/mock",
  "/progress",
];

function FloatingLeftRail() {
  const pathname = usePathname();
  const { t } = useI18n();

  const items = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutGrid },
    { href: "/listening", label: t.dashboard.skills.listeningTitle, icon: Headphones },
    { href: "/reading", label: t.dashboard.skills.readingTitle, icon: BookOpen },
    { href: "/writing", label: t.dashboard.skills.writingTitle, icon: PenTool },
    { href: "/speaking", label: t.dashboard.skills.speakingTitle, icon: Mic },
    { href: "/mock", label: t.nav.mock, icon: ClipboardCheck },
    { href: "/progress", label: t.nav.progress, icon: BarChart3 },
  ];

  return (
    <aside className="hidden lg:flex flex-col items-center gap-2 sticky top-24 self-start rounded-full border border-border/90 bg-card/85 backdrop-blur-md p-2 shadow-[0_8px_30px_rgb(27,26,24,0.05)]">
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            prefetch={item.href === "/progress" ? false : undefined}
            title={item.label}
            aria-label={item.label}
            className={cn(
              "relative flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-150 active:scale-[0.92]",
              active
                ? "text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId="left-rail-active-pill"
                transition={RAIL_SPRING}
                className="absolute inset-0 rounded-full bg-primary shadow-xs -z-10"
              />
            )}
            <Icon className="h-4 w-4" />
          </Link>
        );
      })}
    </aside>
  );
}

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [examFocus, setExamFocus] = React.useState(false);

  React.useEffect(() => {
    const sync = (e?: Event) => {
      if (e instanceof CustomEvent && typeof e.detail === "boolean") {
        setExamFocus(e.detail);
      } else {
        setExamFocus(document.documentElement.dataset.examFocus === "true");
      }
    };
    sync();
    window.addEventListener("exam-focus-change", sync);
    return () => window.removeEventListener("exam-focus-change", sync);
  }, []);

  const FOCUS_ALLOWED_ROUTES = [
    "/mock/",
    "/listening/",
    "/reading/",
    "/writing/",
    "/speaking/",
  ];
  const isFocusEligible = FOCUS_ALLOWED_ROUTES.some((r) => pathname.startsWith(r));

  React.useEffect(() => {
    if (!isFocusEligible) {
      document.documentElement.dataset.examFocus = "false";
    }
  }, [isFocusEligible]);

  const isMockFocus = examFocus && pathname.startsWith("/mock/");
  const isLearnFocus = examFocus && isFocusEligible && !pathname.startsWith("/mock/");
  const hideChrome = isMockFocus || isLearnFocus;

  const showRail = APP_RAIL_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {!hideChrome && <AppHeader />}
      <div
        className={
          isMockFocus
            ? "flex-1 w-full flex flex-col"
            : isLearnFocus
            ? "flex-1 mx-auto w-full max-w-7xl px-4 py-3 sm:px-6 flex flex-col pb-20 md:pb-6"
            : "flex-1 mx-auto w-full max-w-6xl px-4 py-4 sm:px-6 sm:py-6 flex gap-6 pb-24 md:pb-10"
        }
      >
        {!hideChrome && showRail && <FloatingLeftRail />}
        <div className="flex-1 min-w-0 flex flex-col">{children}</div>
      </div>
      {!hideChrome && <MobileBottomNav />}
    </div>
  );
}

