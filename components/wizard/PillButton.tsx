"use client";

import { cn } from "@/lib/utils";

interface PillButtonProps {
  children: React.ReactNode;
  selected?: boolean;
  onClick?: () => void;
}

export function PillButton({ children, selected, onClick }: PillButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "px-4 py-2 rounded-full text-sm font-medium transition-all border",
        selected
          ? "bg-[#0B2147] text-white border-[#0B2147] shadow-md shadow-slate-300"
          : "bg-white text-[#0B2147] border-slate-200 hover:bg-slate-50 hover:border-slate-400"
      )}
    >
      {children}
    </button>
  );
}
