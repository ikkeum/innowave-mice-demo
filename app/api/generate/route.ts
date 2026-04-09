/**
 * /api/generate — 캐시 전용 응답 엔진
 *
 * 배포 전략: Vercel / 일반 서버리스 환경에서 동작하도록,
 * 로컬 `claude` CLI 의존성을 제거하고 사전 생성된 캐시 마크다운만 반환합니다.
 *
 * 모든 입력은 `matchCachedResponse()` 가 특정 시나리오 또는 기본 폴백으로 매칭해주므로,
 * 이론상 에러 응답이 발생하지 않습니다 (캐시 파일이 번들에 있으면).
 *
 * 향후 업그레이드 경로: Anthropic SDK 를 사용한 라이브 생성을 이 위치에 추가.
 */

import { NextRequest, NextResponse } from "next/server";
import type { WizardState } from "@/lib/types";
import { matchCachedResponse } from "@/lib/cachedResponses";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** 캐시 hit 시 자연스러운 "AI 생성" 연출용 대기 시간 (ms) */
const CACHE_FAKE_DELAY_MS = 3500;

export async function POST(req: NextRequest) {
  try {
    const state = (await req.json()) as WizardState;

    const cached = matchCachedResponse(state);
    if (!cached) {
      return NextResponse.json(
        {
          error:
            "캐시된 시나리오를 찾을 수 없습니다. 캐시 파일이 번들에 포함되어 있는지 확인하세요.",
        },
        { status: 503 }
      );
    }

    // 자연스러운 로딩 연출을 위한 짧은 대기
    await sleep(CACHE_FAKE_DELAY_MS);

    return NextResponse.json({
      markdown: cached.markdown,
      elapsedSec: Math.round(CACHE_FAKE_DELAY_MS / 1000),
      model: "Innowave AI",
      scenario: cached.label,
      cacheId: cached.id,
      fromCache: true,
    });
  } catch (err) {
    console.error("[api/generate] error:", err);
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : String(err),
      },
      { status: 500 }
    );
  }
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
