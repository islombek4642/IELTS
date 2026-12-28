"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Locale } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "uz", label: "UZ" },
  { code: "ru", label: "RU" },
  { code: "en", label: "EN" },
];

const SPRING = { type: "spring" as const, stiffness: 420, damping: 34 };

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "IM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppHeader({ showAppNav: _showAppNav = true }: { showAppNav?: boolean }) {
  void _showAppNav;
  const pathname = usePathname();
  const { locale, setLocale, t } = useI18n();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: { fullName?: string } | null } | null) => {
        if (active) {
          setMobileMenuOpen(false);
          setUserName(data?.user?.fullName ?? null);
        }
      })
      .catch(() => {
        if (active) setUserName(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleThemeToggle = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextTheme = resolvedTheme === "dark" ? "light" : "dark";
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!doc.startViewTransition || prefersReduced) {
      setTheme(nextTheme);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const isShrinking = nextTheme === "light";
    if (isShrinking) {
      document.documentElement.classList.add("dark-to-light");
    }

    const transition = doc.startViewTransition(() => {
      setTheme(nextTheme);
    });

    try {
      await transition.ready;

      document.documentElement.animate(
        {
          clipPath: isShrinking
            ? [
                `circle(${endRadius}px at ${x}px ${y}px)`,
                `circle(0px at ${x}px ${y}px)`,
              ]
            : [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
        },
        {
          duration: 480,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: isShrinking
            ? "::view-transition-old(root)"
            : "::view-transition-new(root)",
        }
      );

      await transition.finished;
    } finally {
      document.documentElement.classList.remove("dark-to-light");
    }
  };

  const navItems = userName
    ? [
        { href: "/", label: t.nav.home },
        { href: "/dashboard", label: t.nav.dashboard },
        { href: "/method", label: t.nav.method },
      ]
    : [
        { href: "/", label: t.nav.home },
        { href: "/dashboard", label: t.nav.dashboard },
        { href: "/method", label: t.nav.method },
        { href: "/login", label: t.nav.login },
      ];

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <header className="sticky top-0 z-40 w-full pt-3 pb-2 px-4 sm:px-6">
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
        {/* Left: Brand Monogram */}
        <div className="justify-self-start">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-foreground group active:scale-[0.97] transition-transform duration-150"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold tracking-tighter">
              IM
            </span>
            <span className="hidden sm:inline text-xs font-semibold uppercase tracking-[0.2em] text-foreground/90 whitespace-nowrap">
              {t.brand.name}
            </span>
          </Link>
        </div>

        {/* Center: Floating Pill Nav with Sliding Active Pill */}
        <nav className="hidden md:flex justify-self-center items-center gap-1 rounded-full border border-border/90 bg-card/85 backdrop-blur-md p-1.5 shadow-[0_4px_20px_rgb(27,26,24,0.05)]">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={item.href === "/dashboard" ? false : undefined}
                className={cn(
                  "relative rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 active:scale-[0.96]",
                  active
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="top-nav-active-pill"
                    transition={SPRING}
                    className="absolute inset-0 rounded-full bg-primary shadow-xs -z-10"
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Uniform Controls (Lang Pill + Theme + Profile Avatar + Mobile Menu) */}
        <div className="justify-self-end flex items-center gap-1.5 sm:gap-2">
          <div
            className="flex items-center rounded-full border border-border/90 bg-card/85 backdrop-blur-md p-1 shadow-xs"
            role="group"
            aria-label="Language switcher"
          >
            {LOCALES.map((item) => {
              const active = locale === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code)}
                  className={cn(
                    "relative rounded-full px-2 sm:px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 active:scale-[0.95] cursor-pointer",
                    active
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="lang-active-pill"
                      transition={SPRING}
                      className="absolute inset-0 rounded-full bg-primary -z-10"
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-label={isDark ? t.nav.themeLight : t.nav.themeDark}
            onClick={handleThemeToggle}
            className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border/90 bg-card/85 backdrop-blur-md text-foreground hover:bg-secondary active:scale-[0.92] transition-[transform,background-color] duration-150 cursor-pointer"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isDark ? "sun" : "moon"}
                initial={{ rotate: -90, scale: 0.6, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={{ rotate: 90, scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center"
              >
                {isDark ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>

          {userName && (
            <Link
              href="/profile"
              prefetch={false}
              title={userName}
              aria-label={t.nav.profile}
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold transition-all active:scale-[0.92]",
                pathname === "/profile"
                  ? "bg-primary text-primary-foreground ring-2 ring-ring"
                  : "border border-border/90 bg-card/85 text-foreground hover:bg-secondary"
              )}
            >
              {getInitials(userName)}
            </Link>
          )}

          <button
            type="button"
            aria-label="Menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex md:hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border/90 bg-card/85 backdrop-blur-md text-foreground hover:bg-secondary active:scale-[0.92] transition-[transform,background-color] duration-150 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Pill Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden absolute inset-x-4 top-full z-50 mt-1 rounded-[24px] border border-border/90 bg-card/95 backdrop-blur-md p-2 shadow-[0_12px_40px_rgb(27,26,24,0.12)]"
          >
            <div className="grid grid-cols-2 gap-1.5">
              {(userName
                ? [...navItems, { href: "/profile", label: t.nav.profile }]
                : navItems
              ).map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={false}
                    className={cn(
                      "rounded-2xl px-4 py-2.5 text-sm font-medium text-center transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary/50 text-foreground hover:bg-secondary"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
