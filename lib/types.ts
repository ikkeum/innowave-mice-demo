/**
 * 위저드 데이터 타입 & 선택 옵션 상수.
 *
 * 설계 원칙:
 * - 단일 선택 필드는 string (enum 값 또는 "_custom" 센티넬)
 * - 단일 선택 "기타" 선택 시 별도 *Custom 필드에 자유 텍스트 저장
 * - 멀티 선택 필드는 string[] (선택된 예시 값들)
 * - 멀티 선택 "기타"는 별도 *Custom 필드에 쉼표 구분 자유 텍스트
 * - 초기값은 모두 빈 문자열/빈 배열
 */

// ---- 선택 옵션 상수 ---------------------------------------------------

export const EVENT_TYPES = [
  "해커톤",
  "부트캠프",
  "데모데이",
  "네트워킹",
  "포럼·컨퍼런스",
  "복합 프로그램",
] as const;

export const DURATIONS = [
  "반나절",
  "1일",
  "1박2일",
  "2박3일",
  "주1회×N주",
  "월1회×N개월",
] as const;

export const SCALES = [
  "~50명 미만",
  "50~100명",
  "100~200명",
  "200~300명",
  "300~500명",
  "500명 이상",
] as const;

export const BUDGETS = [
  "~5천만원",
  "5천만~1억원",
  "1억~3억원",
  "3억~5억원",
  "5억원 이상",
] as const;

export const REGIONS = [
  "서울",
  "경기·인천",
  "대전·충청",
  "대구·경북",
  "부산·경남",
  "광주·전라",
  "강원",
  "제주",
] as const;

export const FORMATS = ["오프라인", "하이브리드", "온라인"] as const;

export const AUDIENCES = [
  "일반 시민",
  "대학생·대학원생",
  "재직자",
  "예비창업자",
  "스타트업",
  "임원·C-level",
  "정부·공공기관",
] as const;

export const FIELDS = [
  "AI·ICT",
  "바이오·헬스케어",
  "스포츠·MICE",
  "소셜임팩트",
  "딥테크",
  "제조·산업",
  "교육",
  "금융·핀테크",
  "문화·예술",
] as const;

export const EXPERT_AFFILIATIONS = [
  "대학 교수",
  "현직 창업가",
  "투자자 (VC/AC)",
  "대기업 임원",
  "정부·공공기관",
  "해외 연사",
] as const;

export const PROGRAM_ELEMENTS = [
  "강의·교육 세션",
  "멘토링 (1:1 또는 그룹)",
  "팀빌딩·아이스브레이킹",
  "네트워킹·행사",
  "데모데이·발표 (심사)",
  "숙박 포함",
  "식음료 포함",
  "시상·상금",
  "홍보물 제작",
  "결과보고서 작성",
  "영상 기록·편집",
  "실시간 중계·스트리밍",
] as const;

export const CONSTRAINTS = [
  "정부 지침 단가 기준 있음",
  "특정 소속 전문가만 가능",
  "내부 결재 필요 있음",
  "보안·VIP 의전 필요",
  "기타 특이 사항 발생 시 별도 문의 필요",
] as const;

export const STAFF_NEEDS = ["필요", "불필요", "미정"] as const;
export const MENTOR_COUNTS = ["1~3인", "4~7인", "8인+", "미정"] as const;
export const JUDGE_COUNTS = ["불필요", "3인", "5인", "5인+"] as const;
export const STAFF_SIZES = [
  "PM만(1인)",
  "PM+1인",
  "PM+2인",
  "PM+3인+",
] as const;

/** "기타" 선택 시 사용하는 센티넬 값 */
export const CUSTOM_SENTINEL = "_custom";

// ---- WizardState 인터페이스 ------------------------------------------

export interface WizardState {
  uploadedFile: string | null;

  // Step 1 — 기본 정보
  eventName: string;
  organizer: string;
  eventType: string; // 예시 값 또는 "_custom"
  eventTypeCustom: string;
  eventDateStart: string; // ISO YYYY-MM-DD
  eventDateEnd: string; // ISO YYYY-MM-DD (멀티데이 전용)
  region: string;
  regionCustom: string;
  duration: string;
  durationCustom: string;
  scale: string;
  scaleCustom: string;
  budget: string;
  budgetCustom: string;
  format: string; // 단일 선택 (오프라인/하이브리드/온라인)
  purpose: string; // 자유 입력 (2~3문장)

  // Step 2 — 프로그램
  programElements: string[]; // 멀티 (예시 값들)
  audiences: string[]; // 멀티
  audiencesCustom: string;
  fields: string[]; // 멀티
  fieldsCustom: string;
  constraints: string[]; // 멀티
  constraintsCustom: string;

  // Step 3 — 인력
  needsInstructor: string;
  mentorCount: string;
  judgeCount: string;
  expertAffiliations: string[]; // 멀티
  expertAffiliationsCustom: string;
  staffSize: string;
  needsMC: string;
  additionalRequest: string;
}

export const initialState: WizardState = {
  uploadedFile: null,
  eventName: "",
  organizer: "",
  eventType: "",
  eventTypeCustom: "",
  eventDateStart: "",
  eventDateEnd: "",
  region: "",
  regionCustom: "",
  duration: "",
  durationCustom: "",
  scale: "",
  scaleCustom: "",
  budget: "",
  budgetCustom: "",
  format: "",
  purpose: "",
  programElements: [],
  audiences: [],
  audiencesCustom: "",
  fields: [],
  fieldsCustom: "",
  constraints: [],
  constraintsCustom: "",
  needsInstructor: "",
  mentorCount: "",
  judgeCount: "",
  expertAffiliations: [],
  expertAffiliationsCustom: "",
  staffSize: "",
  needsMC: "",
  additionalRequest: "",
};

// ---- 헬퍼: 단일 선택 값 추출 ------------------------------------------

/** 단일 선택 필드의 실제 값을 추출 (custom 포함) */
export function resolveSingle(value: string, customValue: string): string {
  if (value === CUSTOM_SENTINEL) return customValue.trim() || "미정";
  return value || "미정";
}

/** 멀티 선택 필드의 실제 값 배열을 추출 (custom 쉼표 분리 포함) */
export function resolveMulti(values: string[], customValue: string): string[] {
  const custom = customValue
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return [...values, ...custom];
}

/** 기간 필드가 멀티데이(시작·종료일) 형태인지 */
export function isMultiDayDuration(
  duration: string,
  durationCustom: string
): boolean {
  if (duration === "1박2일" || duration === "2박3일") return true;
  if (duration === CUSTOM_SENTINEL) {
    return (
      /박|주|개월|일\s*~|\d+\s*일|\d+\s*주/.test(durationCustom) &&
      !/^1일$|^반나절$/.test(durationCustom.trim())
    );
  }
  return false;
}

/** ISO YYYY-MM-DD → "2026.05.20 (수)" 한국어 포맷 */
export function formatKoreanDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
  const weekday = weekdays[d.getDay()];
  return `${year}.${month}.${day} (${weekday})`;
}

/** 시작·종료일을 합쳐 사람이 읽기 좋은 기간 문자열 생성 */
export function formatDateRange(
  startIso: string,
  endIso: string
): string {
  const start = formatKoreanDate(startIso);
  const end = formatKoreanDate(endIso);
  if (!start) return "미정";
  if (!end || start === end) return start;
  return `${start} ~ ${end}`;
}
