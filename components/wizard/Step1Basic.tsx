"use client";

import { useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { PillButton } from "./PillButton";
import { cn } from "@/lib/utils";
import {
  CUSTOM_SENTINEL,
  EVENT_TYPES,
  DURATIONS,
  SCALES,
  BUDGETS,
  REGIONS,
  FORMATS,
  isMultiDayDuration,
  formatKoreanDate,
  type WizardState,
} from "@/lib/types";

interface Props {
  state: WizardState;
  setState: (updater: (s: WizardState) => WizardState) => void;
  onNext: () => void;
}

export function Step1Basic({ state, setState, onNext }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const handleFile = (file: File) => {
    setAnalyzing(true);
    setState((s) => ({ ...s, uploadedFile: file.name }));
    setTimeout(() => {
      const lower = file.name.toLowerCase();
      const isHackathon =
        lower.includes("해커톤") ||
        lower.includes("hackathon") ||
        lower.includes("hack") ||
        lower.includes("부트캠프") ||
        lower.includes("bootcamp");
      setState((s) => ({
        ...s,
        eventName: isHackathon
          ? "2026 대학생 AI·바이오 해커톤"
          : "2026 스포츠 MICE 컨퍼런스",
        organizer: isHackathon
          ? "서울대학교 시흥캠퍼스"
          : "한국 스포츠 산업 협회",
        eventType: isHackathon ? "해커톤" : "포럼·컨퍼런스",
        duration: isHackathon ? "1박2일" : "1일",
        scale: isHackathon ? "50~100명" : "200~300명",
        budget: isHackathon ? "5천만~1억원" : "1억~3억원",
        region: "서울",
        format: isHackathon ? "오프라인" : "하이브리드",
        eventDateStart: isHackathon ? "2026-06-15" : "2026-05-20",
        eventDateEnd: isHackathon ? "2026-06-16" : "",
        purpose: isHackathon
          ? "AI·바이오 분야 대학생 및 대학원생의 융합 창의력 강화와 실무 프로젝트 경험 제공"
          : "스포츠 MICE 산업 재직자 대상 최신 트렌드 공유 및 산·학 네트워크 구축",
      }));
      setAnalyzing(false);
    }, 1000);
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setState((s) => ({ ...s, uploadedFile: null }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const isEventTypeCustom = state.eventType === CUSTOM_SENTINEL;
  const isDurationCustom = state.duration === CUSTOM_SENTINEL;
  const isScaleCustom = state.scale === CUSTOM_SENTINEL;
  const isBudgetCustom = state.budget === CUSTOM_SENTINEL;
  const isRegionCustom = state.region === CUSTOM_SENTINEL;

  const canNext =
    !!state.eventName &&
    !!state.eventType &&
    !!state.duration &&
    !!state.scale &&
    (!isEventTypeCustom || state.eventTypeCustom.trim().length > 0) &&
    (!isDurationCustom || state.durationCustom.trim().length > 0) &&
    (!isScaleCustom || state.scaleCustom.trim().length > 0);

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl lg:text-3xl font-bold text-[#0B2147]">
          행사 기본 정보를 입력해주세요
        </h2>
        <p className="text-sm lg:text-base text-slate-500 mt-2">
          과업지시서가 있으시면 업로드해주세요. AI가 자동으로 항목을 채워드립니다
        </p>
      </div>

      {/* 파일 업로드 */}
      <Card
        className={cn(
          "relative border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center cursor-pointer hover:bg-slate-100 transition rounded-2xl",
          analyzing && "animate-pulse bg-slate-100 border-[#0B2147]"
        )}
        onClick={() => !analyzing && fileInputRef.current?.click()}
      >
        <div className="w-12 h-12 mx-auto rounded-full bg-white border border-slate-200 flex items-center justify-center mb-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-[#0B2147]"
          >
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>
        <p className="font-semibold text-[#0B2147]">
          {analyzing
            ? "AI가 분석 중..."
            : state.uploadedFile
              ? `✓ ${state.uploadedFile}`
              : "과업지시서 업로드 또는 클릭"}
        </p>
        <p className="text-xs text-slate-500 mt-1">
          PDF · PPTX · DOCX · HWP • AI가 자동으로 항목을 채워드립니다
        </p>
        {state.uploadedFile && !analyzing && (
          <button
            type="button"
            onClick={clearFile}
            className="absolute top-3 right-3 w-7 h-7 rounded-full bg-white border border-slate-300 text-slate-500 hover:text-red-600 hover:border-red-300 text-sm flex items-center justify-center"
            aria-label="파일 제거"
          >
            ✕
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.pptx,.docx,.hwp,.hwpx"
          className="hidden"
          onChange={(e) =>
            e.target.files?.[0] && handleFile(e.target.files[0])
          }
        />
      </Card>

      <div className="flex items-center gap-3 text-xs text-slate-400">
        <div className="flex-1 h-px bg-slate-200" />
        또는 직접 입력
        <div className="flex-1 h-px bg-slate-200" />
      </div>

      {/* ===== 섹션 A: 행사 정보 ===== */}
      <SectionTitle>A. 행사 정보</SectionTitle>

      <Field label="행사명" required>
        <Input
          value={state.eventName}
          onChange={(e) =>
            setState((s) => ({ ...s, eventName: e.target.value }))
          }
          placeholder="예: 2026 서울대 바이오 해커톤"
          className="h-11 rounded-xl"
        />
      </Field>

      <Field label="주관 기관">
        <Input
          value={state.organizer}
          onChange={(e) =>
            setState((s) => ({ ...s, organizer: e.target.value }))
          }
          placeholder="예: 서울대학교 시흥캠퍼스"
          className="h-11 rounded-xl"
        />
      </Field>

      <Field label="행사 유형" required>
        <div className="flex flex-wrap gap-2">
          {EVENT_TYPES.map((t) => (
            <PillButton
              key={t}
              selected={state.eventType === t}
              onClick={() =>
                setState((s) => ({
                  ...s,
                  eventType: t,
                  eventTypeCustom: "",
                }))
              }
            >
              {t}
            </PillButton>
          ))}
          <PillButton
            selected={isEventTypeCustom}
            onClick={() =>
              setState((s) => ({
                ...s,
                eventType: CUSTOM_SENTINEL,
              }))
            }
          >
            ✏️ 기타
          </PillButton>
        </div>
        {isEventTypeCustom && (
          <Input
            autoFocus
            value={state.eventTypeCustom}
            onChange={(e) =>
              setState((s) => ({ ...s, eventTypeCustom: e.target.value }))
            }
            placeholder="직접 입력 (예: 스포츠 박람회, 엑스포)"
            className="h-10 rounded-xl mt-2"
          />
        )}
      </Field>

      <Field label="행사 기간" required>
        <div className="flex flex-wrap gap-2">
          {DURATIONS.map((d) => (
            <PillButton
              key={d}
              selected={state.duration === d}
              onClick={() =>
                setState((s) => ({
                  ...s,
                  duration: d,
                  durationCustom: "",
                  // 단일 날짜 모드로 전환 시 종료일 정리
                  eventDateEnd:
                    d === "1박2일" || d === "2박3일" ? s.eventDateEnd : "",
                }))
              }
            >
              {d}
            </PillButton>
          ))}
          <PillButton
            selected={isDurationCustom}
            onClick={() =>
              setState((s) => ({ ...s, duration: CUSTOM_SENTINEL }))
            }
          >
            ✏️ 기타
          </PillButton>
        </div>
        {isDurationCustom && (
          <Input
            autoFocus
            value={state.durationCustom}
            onChange={(e) =>
              setState((s) => ({ ...s, durationCustom: e.target.value }))
            }
            placeholder="예: 3박4일, 4주 연속"
            className="h-10 rounded-xl mt-2"
          />
        )}
      </Field>

      <Field label="행사 일시">
        <DatePickerField state={state} setState={setState} />
      </Field>

      <Field label="개최 지역">
        <div className="flex flex-wrap gap-2">
          {REGIONS.map((r) => (
            <PillButton
              key={r}
              selected={state.region === r}
              onClick={() =>
                setState((s) => ({ ...s, region: r, regionCustom: "" }))
              }
            >
              {r}
            </PillButton>
          ))}
          <PillButton
            selected={isRegionCustom}
            onClick={() =>
              setState((s) => ({ ...s, region: CUSTOM_SENTINEL }))
            }
          >
            ✏️ 기타
          </PillButton>
        </div>
        {isRegionCustom && (
          <Input
            autoFocus
            value={state.regionCustom}
            onChange={(e) =>
              setState((s) => ({ ...s, regionCustom: e.target.value }))
            }
            placeholder="예: 세종특별자치시, 해외 (싱가포르)"
            className="h-10 rounded-xl mt-2"
          />
        )}
      </Field>

      {/* ===== 섹션 B: 규모·예산 ===== */}
      <SectionTitle>B. 규모 · 예산</SectionTitle>

      <Field label="참가 규모" required>
        <div className="flex flex-wrap gap-2">
          {SCALES.map((sc) => (
            <PillButton
              key={sc}
              selected={state.scale === sc}
              onClick={() =>
                setState((s) => ({ ...s, scale: sc, scaleCustom: "" }))
              }
            >
              {sc}
            </PillButton>
          ))}
          <PillButton
            selected={isScaleCustom}
            onClick={() =>
              setState((s) => ({ ...s, scale: CUSTOM_SENTINEL }))
            }
          >
            ✏️ 기타
          </PillButton>
        </div>
        {isScaleCustom && (
          <Input
            autoFocus
            value={state.scaleCustom}
            onChange={(e) =>
              setState((s) => ({ ...s, scaleCustom: e.target.value }))
            }
            placeholder="예: 1,200명, 약 80팀 (팀당 4인)"
            className="h-10 rounded-xl mt-2"
          />
        )}
      </Field>

      <Field label="예산 한도">
        <div className="flex flex-wrap gap-2">
          {BUDGETS.map((b) => (
            <PillButton
              key={b}
              selected={state.budget === b}
              onClick={() =>
                setState((s) => ({ ...s, budget: b, budgetCustom: "" }))
              }
            >
              {b}
            </PillButton>
          ))}
          <PillButton
            selected={isBudgetCustom}
            onClick={() =>
              setState((s) => ({ ...s, budget: CUSTOM_SENTINEL }))
            }
          >
            ✏️ 기타
          </PillButton>
        </div>
        {isBudgetCustom && (
          <Input
            autoFocus
            value={state.budgetCustom}
            onChange={(e) =>
              setState((s) => ({ ...s, budgetCustom: e.target.value }))
            }
            placeholder="예: 최대 7천만원, 미정"
            className="h-10 rounded-xl mt-2"
          />
        )}
      </Field>

      <Field label="운영 형태">
        <div className="flex flex-wrap gap-2">
          {FORMATS.map((f) => (
            <PillButton
              key={f}
              selected={state.format === f}
              onClick={() => setState((s) => ({ ...s, format: f }))}
            >
              {f}
            </PillButton>
          ))}
        </div>
      </Field>

      {/* ===== 섹션 C: 행사 목적 ===== */}
      <SectionTitle>C. 행사 목적·배경 (AI 품질 ↑)</SectionTitle>

      <Field label="이 행사의 목적은 무엇인가요?">
        <Textarea
          value={state.purpose}
          onChange={(e) =>
            setState((s) => ({ ...s, purpose: e.target.value }))
          }
          placeholder="예: 국내 스포츠 테크 스타트업 발굴 및 후속 IR 연계. 참가 기업의 투자자 네트워킹과 언론 노출을 통해 신규 투자 유치 기회 확보."
          className="rounded-xl min-h-[90px] bg-white"
        />
      </Field>

      <button
        type="button"
        onClick={onNext}
        disabled={!canNext}
        className={cn(
          "w-full h-12 lg:h-14 rounded-2xl font-semibold text-white transition-all text-base",
          "bg-[#0B2147] hover:bg-[#081832]",
          "shadow-lg shadow-slate-300",
          "disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none disabled:bg-slate-400"
        )}
      >
        다음 단계 →
      </button>
    </div>
  );
}

const dateInputClass =
  "h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B2147] transition-all outline-none hover:border-slate-400 focus-visible:border-[#0B2147] focus-visible:ring-2 focus-visible:ring-[#0B2147]/15 placeholder:text-slate-400 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100";

function DatePickerField({
  state,
  setState,
}: {
  state: WizardState;
  setState: (updater: (s: WizardState) => WizardState) => void;
}) {
  const multiDay = isMultiDayDuration(state.duration, state.durationCustom);

  if (multiDay) {
    return (
      <div className="space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              시작일
            </label>
            <input
              type="date"
              value={state.eventDateStart}
              onChange={(e) =>
                setState((s) => ({
                  ...s,
                  eventDateStart: e.target.value,
                  // 종료일이 시작일보다 이르면 리셋
                  eventDateEnd:
                    s.eventDateEnd && s.eventDateEnd < e.target.value
                      ? ""
                      : s.eventDateEnd,
                }))
              }
              className={dateInputClass}
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              종료일
            </label>
            <input
              type="date"
              value={state.eventDateEnd}
              min={state.eventDateStart || undefined}
              onChange={(e) =>
                setState((s) => ({ ...s, eventDateEnd: e.target.value }))
              }
              className={dateInputClass}
            />
          </div>
        </div>
        {state.eventDateStart && state.eventDateEnd && (
          <p className="text-xs text-slate-500">
            📅 {formatKoreanDate(state.eventDateStart)} ~{" "}
            {formatKoreanDate(state.eventDateEnd)}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <input
        type="date"
        value={state.eventDateStart}
        onChange={(e) =>
          setState((s) => ({
            ...s,
            eventDateStart: e.target.value,
            eventDateEnd: "", // 단일 날짜 모드에서는 종료일 사용 안 함
          }))
        }
        className={dateInputClass}
      />
      {state.eventDateStart && (
        <p className="text-xs text-slate-500">
          📅 {formatKoreanDate(state.eventDateStart)}
        </p>
      )}
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="pt-2 pb-1 border-b border-slate-200">
      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
        {children}
      </h3>
    </div>
  );
}

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-2">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}
