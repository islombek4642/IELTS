"use client";

import React from "react";
import Link from "next/link";
import { useI18n } from "@/lib/i18n/I18nProvider";

export function SiteFooter() {
  const { t } = useI18n();
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: unknown } | null) => {
        if (active) setIsAuthenticated(Boolean(data?.user));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <footer className="mt-4 rounded-[28px] border border-border/90 bg-card/85 backdrop-blur-md p-6 sm:p-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2 max-w-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold tracking-tighter">
              IM
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">
              {t.brand.name}
            </span>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {t.brand.tagline}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-xs">
          <div className="space-y-2.5">
            <p className="font-semibold uppercase tracking-wider text-muted-foreground text-[10px]">
              {t.dashboard.sectionsTitle}
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link href="/listening" prefetch={false} className="hover:text-foreground transition-colors">
                  {t.dashboard.skills.listeningTitle}
                </Link>
              </li>
              <li>
                <Link href="/reading" prefetch={false} className="hover:text-foreground transition-colors">
                  {t.dashboard.skills.readingTitle}
                </Link>
              </li>
              <li>
                <Link href="/writing" prefetch={false} className="hover:text-foreground transition-colors">
                  {t.dashboard.skills.writingTitle}
                </Link>
              </li>
              <li>
                <Link href="/speaking" prefetch={false} className="hover:text-foreground transition-colors">
                  {t.dashboard.skills.speakingTitle}
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="font-semibold uppercase tracking-wider text-muted-foreground text-[10px]">
              {t.brand.name}
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-foreground transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link href="/dashboard" prefetch={false} className="hover:text-foreground transition-colors">
                  {t.nav.dashboard}
                </Link>
              </li>
              <li>
                <Link href="/method" className="hover:text-foreground transition-colors">
                  {t.nav.method}
                </Link>
              </li>
              <li>
                <Link
                  href={isAuthenticated ? "/profile" : "/login"}
                  className="hover:text-foreground transition-colors"
                >
                  {isAuthenticated ? t.nav.profile : t.nav.login}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-border/70 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-[11px] text-muted-foreground">
        <span>© {new Date().getFullYear()} {t.brand.name}</span>
        <span>UZ · RU · EN</span>
      </div>
    </footer>
  );
}

