"use client";

import React from "react";

export function AppShell({
  children,
}: {
  children: React.ReactNode;
  showAppNav?: boolean;
}) {
  return <div className="flex-1 min-w-0">{children}</div>;
}
