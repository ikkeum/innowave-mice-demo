"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { PillButton } from "./PillButton";
import { cn } from "@/lib/utils";
import {
  PROGRAM_ELEMENTS,
  AUDIENCES,
  FIELDS,
  CONSTRAINTS,
  type WizardState,
} from "@/lib/types";

interface Props {
  state: WizardState;
  setState: (updater: (s: WizardState) => WizardState) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step2Program({ state, setState, onNext, onPrev }: Props) {
  const toggleArr = <K extends keyof WizardState>(
    key: K,
    value: string
  ) => {
    setState((s) => {
      const arr = s[key] as string[];
      return {
        ...s,
        [key]: arr.includes(value)
          ? arr.filter((v) => v !== value)
          : [...arr, value],
      } as WizardState;
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl lg:text-3xl font-bold text-[#0B2147]">
          프로그램 구성 요소를 선택해주세요
        </h2>
        <p className="text-sm lg:text-base text-slate-500 mt-2">
          해당하는 항목을 모두 선택해주세요 (복수 선택 가능)
          <br />
          처음에 정해두면 나중에 수정 요청이 줄어듭니다
        </p>
      </div>

      <Section label="포함 요소" hint="복수 선택">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-3">
          {PROGRAM_ELEMENTS.map((el) => (
            <label
              key={el}
              className="flex items-center gap-2.5 cursor-pointer text-sm text-slate-700"
            >
              <Checkbox
                checked={state.programElements.includes(el)}
                onCheckedChange={() => toggleArr("programElements", el)}
              />
              <span>{el}</span>
            </label>
          ))}
        </div>
      </Section>

      <Section label="참가 대상" hint="복수 선택 + 기타 직접 입력">
        <div className="flex flex-wrap gap-2">
          {AUDIENCES.map((a) => (
            <PillButton
              key={a}
              selected={state.audiences.includes(a)}
              onClick={() => toggleArr("audiences", a)}
            >
              {a}
            </PillButton>
          ))}
        </div>
        <Input
          value={state.audiencesCustom}
          onChange={(e) =>
            setState((s) => ({ ...s, audiencesCustom: e.target.value }))
          }
          placeholder="✏️ 기타 직접 입력 (쉼표로 구분, 예: 외국인 연사, 임직원)"
          className="h-10 rounded-xl mt-3 text-sm"
        />
      </Section>

      <Section label="행사 분야" hint="복수 선택 + 기타 직접 입력">
        <div className="flex flex-wrap gap-2">
          {FIELDS.map((f) => (
            <PillButton
              key={f}
              selected={state.fields.includes(f)}
              onClick={() => toggleArr("fields", f)}
            >
              {f}
            </PillButton>
          ))}
        </div>
        <Input
          value={state.fieldsCustom}
          onChange={(e) =>
            setState((s) => ({ ...s, fieldsCustom: e.target.value }))
          }
          placeholder="✏️ 기타 직접 입력 (쉼표로 구분, 예: 모빌리티, 우주항공)"
          className="h-10 rounded-xl mt-3 text-sm"
        />
      </Section>

      <Section
        label="특별 제약 조건"
        hint="해당 항목 선택 + 기타 직접 입력"
      >
        <div className="space-y-3">
          {CONSTRAINTS.map((c) => (
            <label
              key={c}
              className="flex items-center gap-2.5 cursor-pointer text-sm text-slate-700"
            >
              <Checkbox
                checked={state.constraints.includes(c)}
                onCheckedChange={() => toggleArr("constraints", c)}
              />
              <span>{c}</span>
            </label>
          ))}
        </div>
        <Input
          value={state.constraintsCustom}
          onChange={(e) =>
            setState((s) => ({ ...s, constraintsCustom: e.target.value }))
          }
          placeholder="✏️ 기타 직접 입력 (예: 장애인 접근성 필수, 무알콜 리셉션)"
          className="h-10 rounded-xl mt-3 text-sm"
        />
      </Section>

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
          다음 단계 →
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
