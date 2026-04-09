"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { marked } from "marked";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { WizardState } from "@/lib/types";

interface Props {
  state: WizardState;
  onPrev: () => void;
}

interface GenerateResponse {
  markdown: string;
  elapsedSec: number;
  model: string;
}

const loadingMessages = [
  "입력 데이터 분석 중...",
  "표준 레이트카드 매칭 중...",
  "프로그램 컨셉 도출 중...",
  "기획서 초안 작성 중...",
  "견적서 산출 중...",
  "3가지 옵션 차등화 중...",
  "AI 추천 근거 생성 중...",
];

marked.setOptions({ gfm: true, breaks: true });

// ---- Markdown 파싱 ----------------------------------------------------

interface ParsedQuoteTier {
  label: string;
  content: string; // 원본 마크다운
  total: string; // 합계 금액 (원화 포맷)
  recommended: boolean;
}

interface ParsedMarkdown {
  planMd: string;
  quotes: {
    basic: ParsedQuoteTier;
    standard: ParsedQuoteTier;
    premium: ParsedQuoteTier;
  };
  recommendationMd: string;
}

function extractTotal(content: string): string {
  const match = content.match(
    /\*\*합계[^|]*\*\*[^\n]*?\*\*([\d,]+)\s*원?\*\*/
  );
  if (!match) return "—";
  const num = match[1].replace(/,/g, "");
  const n = parseInt(num, 10);
  if (Number.isNaN(n)) return `${match[1]}원`;
  // 만원 단위 포맷 (8,200만원 식)
  if (n >= 100_000_000) {
    const eok = n / 100_000_000;
    return `${eok.toFixed(eok >= 10 ? 0 : 1)}억원`;
  }
  if (n >= 10_000) {
    const man = Math.round(n / 10_000);
    return `${man.toLocaleString("ko-KR")}만원`;
  }
  return `${match[1]}원`;
}

function parseGeneratedMarkdown(md: string): ParsedMarkdown {
  // 첫 "---"로 기획서 / 견적서 분리
  const splitIdx = md.indexOf("\n---\n");
  const planMd = splitIdx > 0 ? md.slice(0, splitIdx).trim() : md;
  const quotesPart = splitIdx > 0 ? md.slice(splitIdx + 5).trim() : "";

  // "# 견적서" 헤더 제거
  const quotesMd = quotesPart.replace(/^#\s+견적서[^\n]*\n+/m, "");

  // 각 티어 섹션 추출
  const extractSection = (emoji: string): string => {
    const re = new RegExp(
      `##\\s+${emoji}[^\\n]*\\n([\\s\\S]*?)(?=\\n##\\s|$)`,
      ""
    );
    const m = quotesMd.match(re);
    return m ? m[1].trim() : "";
  };

  const basicContent = extractSection("🔵");
  const standardContent = extractSection("⭐");
  const premiumContent = extractSection("🔴");

  // 추천 근거 섹션 (💡 이모지)
  const recMatch = quotesMd.match(
    /##\s+💡[^\n]*\n([\s\S]*?)(?=\n##\s|$)/
  );
  const recommendationMd = recMatch ? recMatch[1].trim() : "";

  return {
    planMd,
    quotes: {
      basic: {
        label: "기본형",
        content: basicContent,
        total: extractTotal(basicContent),
        recommended: false,
      },
      standard: {
        label: "표준형",
        content: standardContent,
        total: extractTotal(standardContent),
        recommended: true,
      },
      premium: {
        label: "프리미엄형",
        content: premiumContent,
        total: extractTotal(premiumContent),
        recommended: false,
      },
    },
    recommendationMd,
  };
}

// ---- 메인 컴포넌트 ----------------------------------------------------

export function Step4Result({ state, onPrev }: Props) {
  const [phase, setPhase] = useState<"loading" | "result" | "error">(
    "loading"
  );
  const [markdown, setMarkdown] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [msgIdx, setMsgIdx] = useState(0);
  const [clientSec, setClientSec] = useState(0);
  const printRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    setPhase("loading");
    setMsgIdx(0);
    setClientSec(0);

    const msgInterval = setInterval(() => {
      setMsgIdx((i) => (i + 1) % loadingMessages.length);
    }, 2500);

    const secInterval = setInterval(() => {
      setClientSec((s) => s + 1);
    }, 1000);

    fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Generation failed");
        return data as GenerateResponse;
      })
      .then((data) => {
        setMarkdown(data.markdown);
        setElapsedSec(data.elapsedSec);
        setPhase("result");
      })
      .catch((err: Error) => {
        setError(err.message || String(err));
        setPhase("error");
      })
      .finally(() => {
        clearInterval(msgInterval);
        clearInterval(secInterval);
      });

    return () => {
      clearInterval(msgInterval);
      clearInterval(secInterval);
    };
  }, [state]);

  const parsed = useMemo<ParsedMarkdown | null>(() => {
    if (!markdown) return null;
    try {
      return parseGeneratedMarkdown(markdown);
    } catch {
      return null;
    }
  }, [markdown]);

  const planHtml = useMemo(() => {
    if (!parsed) return "";
    return marked.parse(parsed.planMd, { async: false }) as string;
  }, [parsed]);

  const recommendationHtml = useMemo(() => {
    if (!parsed || !parsed.recommendationMd) return "";
    return marked.parse(parsed.recommendationMd, { async: false }) as string;
  }, [parsed]);

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdown], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const fname = `${state.eventName || "innowave-document"}_기획서_견적서.md`;
    a.href = url;
    a.download = fname;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!printRef.current) return;
    const printWindow = window.open("", "_blank", "width=900,height=1200");
    if (!printWindow) return;
    const content = printRef.current.innerHTML;
    printWindow.document.write(`<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<title>${state.eventName || "INNOWAVE"} 기획서·견적서</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
  * { box-sizing: border-box; }
  body { font-family: 'Pretendard Variable', Pretendard, -apple-system, sans-serif; color: #0B2147; max-width: 780px; margin: 40px auto; padding: 0 32px; line-height: 1.7; }
  h1 { font-size: 28px; border-bottom: 3px solid #0B2147; padding-bottom: 8px; margin-top: 32px; }
  h2 { font-size: 20px; margin-top: 28px; color: #0B2147; border-left: 4px solid #0B2147; padding-left: 12px; }
  h3 { font-size: 16px; margin-top: 20px; }
  p, li { font-size: 14px; color: #334155; }
  table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px; }
  th { background: #F1F5F9; text-align: left; padding: 10px; border-bottom: 2px solid #0B2147; }
  td { padding: 8px 10px; border-bottom: 1px solid #E2E8F0; }
  tr:last-child td { font-weight: bold; background: #F8FAFC; }
  hr { border: 0; border-top: 2px dashed #CBD5E1; margin: 40px 0; }
  code { background: #F1F5F9; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
  @media print { body { max-width: none; margin: 20mm; padding: 0; } }
</style>
</head>
<body>${content}</body>
</html>`);
    printWindow.document.close();
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 500);
  };

  if (phase === "loading") {
    return (
      <div className="py-20 lg:py-32 text-center space-y-6">
        <div className="relative w-20 h-20 lg:w-24 lg:h-24 mx-auto">
          <div className="absolute inset-0 rounded-full border-4 border-slate-200" />
          <div className="absolute inset-0 rounded-full border-4 border-[#0B2147] border-t-transparent animate-spin" />
        </div>
        <div>
          <p className="text-lg lg:text-xl font-semibold text-[#0B2147]">
            AI가 실제로 문서를 작성 중입니다
          </p>
          <p className="text-sm lg:text-base text-slate-500 mt-2 transition-all min-h-[1.5em]">
            {loadingMessages[msgIdx]}
          </p>
          <p className="text-xs text-slate-400 mt-3">
            경과 {clientSec}초 · 약 1~2분 소요 (실제 AI 호출 중)
          </p>
        </div>
        <div className="flex justify-center gap-1.5 pt-4">
          {loadingMessages.map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-all",
                i === msgIdx ? "w-6 bg-[#0B2147]" : "w-1.5 bg-slate-200"
              )}
            />
          ))}
        </div>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="text-5xl">⚠️</div>
        <h3 className="text-xl font-bold text-red-600">생성 실패</h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto whitespace-pre-wrap">
          {error}
        </p>
        <p className="text-xs text-slate-500 pt-2">
          AI 엔진이 정상 구동 중인지 확인해주세요.
        </p>
        <button
          type="button"
          onClick={onPrev}
          className="mt-4 px-6 h-11 rounded-2xl font-medium border border-slate-300 text-[#0B2147] bg-white hover:bg-slate-50 transition"
        >
          ← 다시 수정
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* 헤더 */}
      <div className="text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0B2147] text-white text-xs font-bold mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
          AI 생성 완료 · {elapsedSec}초 소요
        </div>
        <h2 className="text-2xl lg:text-3xl font-bold text-[#0B2147]">
          기획 초안 및 예산 견적
        </h2>
        <p className="text-sm lg:text-base text-slate-500 mt-2">
          아래는 방금 AI가 당신의 입력을 바탕으로 생성한 실제 문서입니다
        </p>
      </div>

      {/* ⭐ 상단 — 산출물 다운로드 바 (최우선 액션) */}
      <DownloadActionBar
        onDownloadMd={handleDownloadMarkdown}
        onPrint={handlePrint}
      />

      {/* 기획서 prose (print 대상) */}
      <div className="space-y-6" ref={printRef}>
        <div
          className="rounded-2xl border border-slate-200 bg-white p-6 lg:p-10 shadow-sm prose-document"
          dangerouslySetInnerHTML={{ __html: planHtml }}
        />

        {/* 견적서 탭 */}
        {parsed && <QuoteTabs quotes={parsed.quotes} />}
      </div>

      {/* AI 추천 근거 — 접힘 토글 */}
      {parsed?.recommendationMd && (
        <RecommendationCollapse html={recommendationHtml} />
      )}

      {/* 다시 수정 */}
      <button
        type="button"
        onClick={() => {
          startedRef.current = false;
          onPrev();
        }}
        className="w-full lg:w-auto lg:px-8 lg:mx-auto lg:block h-11 rounded-2xl font-medium border border-slate-300 text-[#0B2147] bg-white hover:bg-slate-50 transition"
      >
        ← 다시 수정
      </button>
    </div>
  );
}

// ---- 서브 컴포넌트 ----------------------------------------------------

function DownloadActionBar({
  onDownloadMd,
  onPrint,
}: {
  onDownloadMd: () => void;
  onPrint: () => void;
}) {
  const [meetingOpen, setMeetingOpen] = useState(false);
  return (
    <>
      <div className="rounded-2xl border border-[#0B2147] bg-gradient-to-r from-[#0B2147] to-[#1D3A6F] shadow-lg shadow-slate-300/60 p-4 lg:p-5">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <div className="flex-1 text-white">
            <h3 className="text-sm lg:text-base font-bold">
              📎 산출물 다운로드 · 미팅 신청
            </h3>
            <p className="text-xs text-white/70 mt-0.5">
              기획서·견적서를 다운받거나 전문 플래너 미팅을 예약하세요
            </p>
          </div>
          <div className="flex gap-2 lg:gap-2.5">
            <button
              type="button"
              onClick={onDownloadMd}
              className="flex-1 lg:flex-none h-11 px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs lg:text-sm font-semibold transition whitespace-nowrap"
            >
              📝 마크다운
            </button>
            <button
              type="button"
              onClick={onPrint}
              className="flex-1 lg:flex-none h-11 px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs lg:text-sm font-semibold transition whitespace-nowrap"
            >
              🖨️ PDF 인쇄
            </button>
            <button
              type="button"
              onClick={() => setMeetingOpen(true)}
              className="flex-1 lg:flex-none h-11 px-5 rounded-xl bg-white text-[#0B2147] text-xs lg:text-sm font-bold transition whitespace-nowrap hover:bg-slate-100"
            >
              📞 미팅 신청
            </button>
          </div>
        </div>
      </div>
      <MeetingDialogExternal
        open={meetingOpen}
        onOpenChange={setMeetingOpen}
      />
    </>
  );
}

function QuoteTabs({
  quotes,
}: {
  quotes: ParsedMarkdown["quotes"];
}) {
  const [tab, setTab] = useState<"basic" | "standard" | "premium">(
    "standard"
  );
  const current = quotes[tab];

  const activeHtml = useMemo(() => {
    if (!current.content) return "";
    return marked.parse(current.content, { async: false }) as string;
  }, [current]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      {/* 탭 헤더 */}
      <div className="px-5 lg:px-6 pt-5 pb-2 border-b border-slate-200">
        <h3 className="text-sm lg:text-base font-bold text-[#0B2147] mb-1">
          예산 견적
        </h3>
        <p className="text-xs text-slate-500">
          탭을 선택하여 3가지 옵션을 비교하세요
        </p>
      </div>

      <div className="grid grid-cols-3 border-b border-slate-200">
        <TabButton
          active={tab === "basic"}
          onClick={() => setTab("basic")}
          label="기본형"
          total={quotes.basic.total}
        />
        <TabButton
          active={tab === "standard"}
          onClick={() => setTab("standard")}
          label="⭐ 표준형"
          sublabel="AI 추천"
          total={quotes.standard.total}
          highlight
        />
        <TabButton
          active={tab === "premium"}
          onClick={() => setTab("premium")}
          label="프리미엄형"
          total={quotes.premium.total}
        />
      </div>

      {/* 탭 콘텐츠 */}
      <div className="p-5 lg:p-8">
        <div
          className="prose-document prose-document--compact"
          dangerouslySetInnerHTML={{ __html: activeHtml }}
        />
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
  sublabel,
  total,
  highlight,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  sublabel?: string;
  total: string;
  highlight?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative px-3 lg:px-5 py-4 lg:py-5 text-left transition-all",
        active
          ? "bg-white"
          : "bg-slate-50 hover:bg-slate-100 text-slate-500",
        highlight && !active && "bg-slate-50"
      )}
    >
      <div
        className={cn(
          "text-[10px] lg:text-xs font-semibold mb-1",
          active ? "text-[#0B2147]" : "text-slate-500"
        )}
      >
        {label}
        {sublabel && (
          <span
            className={cn(
              "ml-1 px-1.5 py-0.5 rounded text-[9px] font-bold",
              active
                ? "bg-[#0B2147] text-white"
                : "bg-slate-200 text-slate-600"
            )}
          >
            {sublabel}
          </span>
        )}
      </div>
      <div
        className={cn(
          "text-base lg:text-xl font-extrabold",
          active ? "text-[#0B2147]" : "text-slate-400"
        )}
      >
        {total}
      </div>
      {active && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#0B2147]" />
      )}
    </button>
  );
}

function RecommendationCollapse({ html }: { html: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 lg:px-6 py-4 hover:bg-slate-100 transition"
      >
        <div className="flex items-center gap-2">
          <span className="text-base">💡</span>
          <span className="text-sm lg:text-base font-bold text-[#0B2147]">
            AI 추천 근거
          </span>
          <span className="text-xs text-slate-500">
            (선택된 옵션이 왜 최적인지 설명)
          </span>
        </div>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "text-slate-500 transition-transform",
            open && "rotate-180"
          )}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="px-5 lg:px-6 pb-5 lg:pb-6 border-t border-slate-200">
          <div
            className="prose-document prose-document--compact pt-4"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      )}
    </div>
  );
}

// ---- 미팅 신청 Dialog ------------------------------------------------

function MeetingDialogExternal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [submitted, setSubmitted] = useState(false);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      onOpenChange(false);
      setSubmitted(false);
    }, 1500);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>미팅 신청</DialogTitle>
          <DialogDescription>
            전문 플래너가 24시간 내 연락드립니다.
          </DialogDescription>
        </DialogHeader>
        {submitted ? (
          <div className="py-8 text-center space-y-2">
            <div className="text-4xl">✅</div>
            <p className="font-semibold text-[#0B2147]">
              신청이 접수되었습니다
            </p>
            <p className="text-xs text-slate-500">
              담당자가 곧 연락드리겠습니다
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                담당자명
              </label>
              <Input required placeholder="홍길동" className="h-10 rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                연락처
              </label>
              <Input required placeholder="010-0000-0000" className="h-10 rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                이메일
              </label>
              <Input
                type="email"
                required
                placeholder="example@company.kr"
                className="h-10 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                희망 미팅 일정
              </label>
              <Input
                required
                placeholder="예: 2026.04.15 오후 2시"
                className="h-10 rounded-xl"
              />
            </div>
            <button
              type="submit"
              className="w-full h-11 rounded-xl font-semibold text-white bg-[#0B2147] hover:bg-[#081832] shadow-md shadow-slate-300 transition"
            >
              미팅 신청하기
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
