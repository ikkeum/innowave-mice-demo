"use client";

import { cn } from "@/lib/utils";

interface ProgressBarProps {
  current: number;
  total: number;
  labels?: string[];
}

export function ProgressBar({ current, total, labels }: ProgressBarProps) {
  return (
    <div className="flex items-start justify-between gap-1 sm:gap-2 w-full">
      {Array.from({ length: total }).map((_, i) => {
        const stepNum = i + 1;
        const isActive = stepNum === current;
        const isDone = stepNum < current;
        const label = labels?.[i];
        return (
          <div
            key={stepNum}
            className="flex-1 flex flex-col items-center relative"
          >
            {/* 연결선 (오른쪽으로 뻗는) */}
            {i < total - 1 && (
              <div className="absolute top-[18px] lg:top-[22px] left-1/2 w-full h-0.5 z-0">
                <div
                  className={cn(
                    "h-full transition-all",
                    isDone || isActive ? "bg-[#0B2147]" : "bg-slate-200"
                  )}
                />
              </div>
            )}

            {/* 원형 인디케이터 */}
            <div
              className={cn(
                "relative z-10 rounded-full flex items-center justify-center font-bold transition-all",
                "w-9 h-9 lg:w-11 lg:h-11 text-sm lg:text-base",
                isActive &&
                  "bg-[#0B2147] text-white shadow-lg shadow-slate-400/50 scale-110",
                isDone && "bg-[#1D3A6F] text-white",
                !isActive && !isDone && "bg-slate-100 text-slate-400 border-2 border-slate-200"
              )}
            >
              {isDone ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                stepNum
              )}
            </div>

            {/* 라벨 (데스크톱 전용) */}
            {label && (
              <div
                className={cn(
                  "hidden md:block mt-2 text-[11px] lg:text-xs text-center font-medium leading-tight transition-colors px-1",
                  isActive && "text-[#0B2147] font-bold",
                  isDone && "text-slate-600",
                  !isActive && !isDone && "text-slate-400"
                )}
              >
                {label}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
