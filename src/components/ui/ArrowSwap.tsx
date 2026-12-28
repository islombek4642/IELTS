import React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function ArrowSwap({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex h-4 w-4 overflow-hidden", className)}>
      <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-5" />
      <ArrowRight className="h-4 w-4 absolute inset-0 -translate-x-5 transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0" />
    </span>
  );
}

