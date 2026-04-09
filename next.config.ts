import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: "/Users/chamchi/Projects/Partners/innowave/mice-demo/web",
  },
  /**
   * Vercel / 서버리스 빌드 시 /api/generate 가 lib/caches/*.md 파일을
   * 런타임에 readFileSync 로 읽으므로, Next.js 파일 추적에 명시적으로 포함시킴.
   * 이 설정이 없으면 서버리스 함수 번들에 .md 파일이 포함되지 않아 캐시 로드 실패.
   */
  outputFileTracingIncludes: {
    "/api/generate": ["./lib/caches/**/*"],
  },
};

export default nextConfig;
