/**
 * 사전 생성(캐시) 응답 관리 모듈 — 캐시 전용 모드
 *
 * 배포 전략:
 * - 로컬 `claude` CLI 의존성 제거 (Vercel 서버리스에서 사용 불가)
 * - 모든 응답은 사전 생성된 캐시 마크다운에서 제공
 * - 입력이 어느 특정 시나리오에도 매칭되지 않으면 "default" 폴백이 반환됨
 *   (default는 가장 범용적인 conference 시나리오를 재사용)
 *
 * 캐시된 응답은 모두 실제 AI 가 풀 참조(112KB 실적 코퍼스)로 생성한 결과이며,
 * 빌드 시점에 사전 계산되어 있을 뿐입니다.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { WizardState } from "./types";

const CACHE_DIR = join(process.cwd(), "lib", "caches");

// 빌드·시작 시점에 1회 읽어서 메모리 상주
let conferenceMd = "";
let hackathonMd = "";
let networkingMd = "";

try {
  conferenceMd = readFileSync(join(CACHE_DIR, "conference.md"), "utf-8");
} catch (e) {
  console.warn("[cachedResponses] conference.md load failed:", e);
}

try {
  hackathonMd = readFileSync(join(CACHE_DIR, "hackathon.md"), "utf-8");
} catch (e) {
  console.warn("[cachedResponses] hackathon.md load failed:", e);
}

try {
  networkingMd = readFileSync(join(CACHE_DIR, "networking.md"), "utf-8");
} catch (e) {
  console.warn("[cachedResponses] networking.md load failed:", e);
}

export interface CachedResponse {
  id: string;
  label: string;
  markdown: string;
  matches: (s: WizardState) => boolean;
}

function hasValidMarkdown(md: string): boolean {
  return !!md && md.length >= 100;
}

/**
 * 캐시된 시나리오 목록. 매칭 우선순위는 배열 순서대로.
 * 특정 매처가 모두 실패하면 default 로 폴백.
 */
export const CACHED_RESPONSES: CachedResponse[] = [
  {
    id: "hackathon-campus",
    label: "대학생 AI·바이오 해커톤",
    markdown: hackathonMd,
    matches: (s) =>
      s.eventType === "해커톤" ||
      s.eventType === "부트캠프" ||
      s.eventType === "데모데이",
  },
  {
    id: "networking-medium",
    label: "스포츠 스타트업 네트워킹 페스타 (100~200명)",
    markdown: networkingMd,
    matches: (s) => {
      const isNetworkingType =
        s.eventType === "네트워킹" || s.eventType === "복합 프로그램";
      return isNetworkingType;
    },
  },
  {
    id: "conference-large",
    label: "스포츠 MICE 컨퍼런스 (100명+)",
    markdown: conferenceMd,
    matches: (s) => {
      const isConferenceType =
        s.eventType === "포럼·컨퍼런스" ||
        s.eventType === "네트워킹" ||
        s.eventType === "복합 프로그램";
      const isLarge =
        s.scale === "100~200명" ||
        s.scale === "200~300명" ||
        s.scale === "300~500명" ||
        s.scale === "500명 이상" ||
        s.scale === "200명 이상";
      return isConferenceType && isLarge;
    },
  },
];

/**
 * 기본 폴백 — 어떤 매처도 매칭되지 않을 때 반환.
 * conference 시나리오를 재사용 (가장 범용적).
 */
const DEFAULT_FALLBACK: CachedResponse = {
  id: "default-fallback",
  label: "범용 행사 (기본 시나리오)",
  markdown: conferenceMd, // reuse
  matches: () => true,
};

/**
 * 입력 WizardState 에 매칭되는 캐시 응답을 찾는다.
 * 특정 매처가 모두 실패하면 기본 폴백 반환.
 * 캐시 파일 로드가 완전히 실패한 예외적 경우에만 null 반환.
 */
export function matchCachedResponse(
  state: WizardState
): CachedResponse | null {
  // 1단계: 특정 매처 시도
  for (const cache of CACHED_RESPONSES) {
    if (!hasValidMarkdown(cache.markdown)) continue;
    if (cache.matches(state)) return cache;
  }
  // 2단계: 기본 폴백 (범용 행사)
  if (hasValidMarkdown(DEFAULT_FALLBACK.markdown)) {
    return DEFAULT_FALLBACK;
  }
  return null;
}
