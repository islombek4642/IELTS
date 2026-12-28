"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpenCheck, Home, LayoutGrid, LogIn, User } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { cn } from "@/lib/utils";

const MOBILE_SPRING = { type: "spring" as const, stiffness: 420, damping: 34 };
const LABEL_EASE = [0.22, 1, 0.36, 1] as const;

export function MobileBottomNav() {
  const pathname = usePathname();
  const { t } = useI18n();
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: unknown } | null) => {
        setAuthenticated(Boolean(data?.user));
      })
      .catch(() => setAuthenticated(false));
  }, [pathname]);

  const items = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutGrid },
    { href: "/method", label: t.nav.method, icon: BookOpenCheck },
    authenticated
      ? { href: "/profile", label: t.nav.profile, icon: User }
      : { href: "/login", label: t.nav.login, icon: LogIn },
  ];

  return (
    <div className="fixed bottom-3 inset-x-0 z-40 px-4 md:hidden pb-[env(safe-area-inset-bottom)] pointer-events-none">
      <nav className="mx-auto w-fit max-w-full rounded-full border border-border/90 bg-card/90 backdrop-blur-md p-1.5 shadow-[0_8px_30px_rgb(27,26,24,0.12)] pointer-events-auto">
        <div className="flex items-center gap-1">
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
                prefetch={
                  item.href === "/dashboard" || item.href === "/profile"
                    ? false
                    : undefined
                }
                aria-label={item.label}
                className={cn(
                  "relative flex h-10 items-center justify-center rounded-full text-xs font-medium transition-colors duration-150 active:scale-[0.94]",
                  active
                    ? "px-4 text-primary-foreground"
                    : "w-10 text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-active-pill"
                    transition={MOBILE_SPRING}
                    className="absolute inset-0 rounded-full bg-primary -z-10"
                  />
                )}
                <Icon className="h-4 w-4 shrink-0" />
                <AnimatePresence initial={false}>
                  {active && (
                    <motion.span
                      key="label"
                      initial={{ width: 0, opacity: 0, marginLeft: 0 }}
                      animate={{ width: "auto", opacity: 1, marginLeft: 8 }}
                      exit={{ width: 0, opacity: 0, marginLeft: 0 }}
                      transition={{ duration: 0.22, ease: LABEL_EASE }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
