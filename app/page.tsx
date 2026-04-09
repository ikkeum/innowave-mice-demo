"use client";

import { useState } from "react";
import { ProgressBar } from "@/components/wizard/ProgressBar";
import { Step1Basic } from "@/components/wizard/Step1Basic";
import { Step2Program } from "@/components/wizard/Step2Program";
import { Step3Staff } from "@/components/wizard/Step3Staff";
import { Step4Result } from "@/components/wizard/Step4Result";
import { initialState, type WizardState } from "@/lib/types";
import { cn } from "@/lib/utils";

const STEP_LABELS = [
  "행사 기본 정보",
  "프로그램 구성",
  "전문가·운영 인력",
  "기획 초안 및 예산 견적",
];

export default function Home() {
  const [step, setStep] = useState(1);
  const [state, setState] = useState<WizardState>(initialState);

  const next = () => setStep((s) => Math.min(s + 1, 4));
  const prev = () => setStep((s) => Math.max(s - 1, 1));

  // Step 4 is a result dashboard — needs more horizontal space.
  const cardMaxWidth = step === 4 ? "lg:max-w-5xl" : "lg:max-w-2xl";

  return (
    <main className="min-h-screen flex flex-col">
      {/* 헤더 — 데스크톱에서 전체 너비 */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-6 lg:px-10 h-16 lg:h-20 flex items-center justify-between">
          <Logo />
          <div className="hidden md:flex items-center gap-6 text-sm">
            <span className="text-slate-500">
              <strong className="text-[#0B2147]">90시간 → 1시간</strong>
              <span className="hidden lg:inline">
                {" · "}AI 자동 기획·견적
              </span>
            </span>
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-xs font-semibold text-[#0B2147]">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              Demo Preview
            </div>
          </div>
        </div>
      </header>

      {/* 본문 */}
      <div className="flex-1 flex flex-col items-center px-4 py-8 lg:py-14">
        <div
          className={cn(
            "w-full max-w-[520px] md:max-w-xl mx-auto transition-all",
            cardMaxWidth
          )}
        >
          {/* 진행바 카드 */}
          <div className="rounded-t-3xl border border-slate-200 border-b-0 bg-white px-6 lg:px-10 pt-6 pb-4">
            <ProgressBar current={step} total={4} labels={STEP_LABELS} />
          </div>

          {/* 위저드 카드 본문 */}
          <div className="rounded-b-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-300/30 px-6 lg:px-10 py-8 lg:py-10">
            {step === 1 && (
              <Step1Basic state={state} setState={setState} onNext={next} />
            )}
            {step === 2 && (
              <Step2Program
                state={state}
                setState={setState}
                onNext={next}
                onPrev={prev}
              />
            )}
            {step === 3 && (
              <Step3Staff
                state={state}
                setState={setState}
                onNext={next}
                onPrev={prev}
              />
            )}
            {step === 4 && <Step4Result state={state} onPrev={prev} />}
          </div>

          {/* 하단 안내 */}
          <p className="mt-6 text-xs text-slate-400 text-center">
            ⓘ 이 화면은 발표용 데모입니다 · 입력한 정보는 어디에도 저장되지
            않습니다
          </p>
        </div>
      </div>
    </main>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-[#0B2147] flex items-center justify-center shadow-md shadow-slate-300">
        <span className="text-white text-sm lg:text-base font-black tracking-tight">
          IW
        </span>
      </div>
      <div>
        <div className="text-base lg:text-lg font-extrabold tracking-tight text-[#0B2147]">
          INNOWAVE
        </div>
        <div className="text-[10px] lg:text-xs text-slate-500 -mt-0.5 font-medium">
          행사 기획 자동화
        </div>
      </div>
    </div>
  );
}
