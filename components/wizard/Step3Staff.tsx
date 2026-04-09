"use client";

import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { PillButton } from "./PillButton";
import { cn } from "@/lib/utils";
import {
  STAFF_NEEDS,
  MENTOR_COUNTS,
  JUDGE_COUNTS,
  EXPERT_AFFILIATIONS,
  STAFF_SIZES,
  type WizardState,
} from "@/lib/types";

interface Props {
  state: WizardState;
  setState: (updater: (s: WizardState) => WizardState) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step3Staff({ state, setState, onNext, onPrev }: Props) {
  const toggleExpert = (value: string) => {
    setState((s) => ({
      ...s,
      expertAffiliations: s.expertAffiliations.includes(value)
        ? s.expertAffiliations.filter((v) => v !== value)
        : [...s.expertAffiliations, value],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl lg:text-3xl font-bold text-[#0B2147]">
          전문가 구성 및 운영 인력
        </h2>
        <p className="text-sm lg:text-base text-slate-500 mt-2">
          처음부터 정해두면 견적 정확도가 높아집니다
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
        <Section label="강사 필요 여부">
          <SinglePills
            values={STAFF_NEEDS}
            selected={state.needsInstructor}
            onSelect={(v) =>
              setState((s) => ({ ...s, needsInstructor: v }))
            }
          />
        </Section>

        <Section label="멘토 인원">
          <SinglePills
            values={MENTOR_COUNTS}
            selected={state.mentorCount}
            onSelect={(v) => setState((s) => ({ ...s, mentorCount: v }))}
          />
        </Section>

        <Section label="심사위원 여부 및 인원">
          <SinglePills
            values={JUDGE_COUNTS}
            selected={state.judgeCount}
            onSelect={(v) => setState((s) => ({ ...s, judgeCount: v }))}
          />
        </Section>

        <Section label="현장 운영 스태프">
          <SinglePills
            values={STAFF_SIZES}
            selected={state.staffSize}
            onSelect={(v) => setState((s) => ({ ...s, staffSize: v }))}
          />
        </Section>

        <Section label="사회자(MC) 필요 여부">
          <SinglePills
            values={STAFF_NEEDS}
            selected={state.needsMC}
            onSelect={(v) => setState((s) => ({ ...s, needsMC: v }))}
          />
        </Section>

        <Section label="전문가 소속 선호" hint="복수 선택 + 기타 직접 입력">
          <div className="flex flex-wrap gap-2">
            {EXPERT_AFFILIATIONS.map((a) => (
              <PillButton
                key={a}
                selected={state.expertAffiliations.includes(a)}
                onClick={() => toggleExpert(a)}
              >
                {a}
              </PillButton>
            ))}
          </div>
          <Input
            value={state.expertAffiliationsCustom}
            onChange={(e) =>
              setState((s) => ({
                ...s,
                expertAffiliationsCustom: e.target.value,
              }))
            }
            placeholder="✏️ 기타 (쉼표로 구분)"
            className="h-10 rounded-xl mt-3 text-sm"
          />
        </Section>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <h3 className="text-sm font-bold text-[#0B2147] mb-3">
          추가 요청 사항 <span className="text-slate-400 font-normal">(선택)</span>
        </h3>
        <Textarea
          value={state.additionalRequest}
          onChange={(e) =>
            setState((s) => ({ ...s, additionalRequest: e.target.value }))
          }
          placeholder="예: 해외 연사 3인 섭외 필요, 언론사 15곳 초청, 영문 동시통역 필수, 임원진 의전 차량 수배"
          className="rounded-xl min-h-[100px] bg-white"
        />
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onPrev}
          className="flex-1 h-12 lg:h-14 rounded-2xl font-semibold border border-slate-300 text-[#0B2147] bg-white hover:bg-slate-50 transition text-base"
        >
          ← 이전
        </button>
        <button
          type="button"
          onClick={onNext}
          className={cn(
            "flex-[2] h-12 lg:h-14 rounded-2xl font-semibold text-white transition-all text-base",
            "bg-[#0B2147] hover:bg-[#081832]",
            "shadow-lg shadow-slate-300"
          )}
        >
          ✨ AI 기획안 생성
        </button>
      </div>
    </div>
  );
}

function Section({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <div className="flex items-baseline gap-2 mb-3">
        <h3 className="text-sm font-bold text-[#0B2147]">{label}</h3>
        {hint && <span className="text-[11px] text-slate-500">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function SinglePills({
  values,
  selected,
  onSelect,
}: {
  values: readonly string[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {values.map((v) => (
        <PillButton
          key={v}
          selected={selected === v}
          onClick={() => onSelect(v)}
        >
          {v}
        </PillButton>
      ))}
    </div>
  );
}
