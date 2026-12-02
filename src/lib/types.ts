export type DocKey = "health" | "business" | "fire" | "edu";

export type DocStatus = "done" | "expiring" | "missing";

export type SectionKey = "home" | "contract" | "docs" | "qsc" | "materials";

export type InspectionStatus = "action" | "progress" | "done";

export type Rating = 1 | 2 | 3;

export interface StoreDoc {
  status: DocStatus;
  expiresAt?: string;
  uploadedAt?: string;
  fileName?: string;
}

export interface Store {
  id: string;
  name: string;
  shortName: string;
  owner: string;
  phone: string;
  address: string;
  area: string;
  openedAt: string;
  contractStart: string;
  contractEnd: string;
  renewal: boolean;
  royaltyRate: number;
  logisticsRate: number;
  monthlySales: number;
  contract: {
    signed: boolean;
    disclosure: boolean;
  };
  specialTerms: string[];
  docs: Record<DocKey, StoreDoc>;
}

export interface InspectionGroup {
  key: "Q" | "S" | "C";
  title: string;
  hint: string;
  items: { key: string; label: string }[];
}

export interface ActionReport {
  memo: string;
  photoName?: string;
  submittedAt: string;
}

export interface Inspection {
  id: string;
  storeId: string;
  date: string;
  inspector: string;
  scores: Record<string, Rating>;
  memo: string;
  photoName?: string;
  status: InspectionStatus;
  createdAt: string;
  actionReport?: ActionReport;
}

export interface Material {
  id: string;
  kind: "공문" | "매뉴얼" | "레시피";
  title: string;
  date: string;
  summary: string;
  body: string[];
  readBy: string[];
}

export interface AppState {
  baseDate: string;
  stores: Store[];
  inspections: Inspection[];
  materials: Material[];
}

export const DOC_META: { key: DocKey; label: string; short: string; cycle: string; note: string }[] = [
  { key: "health", label: "보건증", short: "보건증", cycle: "1년", note: "1년마다 갱신 · 만료 시 QSC 감점" },
  { key: "business", label: "영업신고증", short: "영업신고증", cycle: "변동 시", note: "영업장 변동 시 재발급 후 제출" },
  { key: "fire", label: "소방안전필증", short: "소방안전필증", cycle: "1년", note: "관할 소방서 발급 사본 제출" },
  { key: "edu", label: "위생교육 수료증", short: "위생교육", cycle: "1년", note: "매년 1회 이수 후 수료증 제출" },
];

export const QSC_GROUPS: InspectionGroup[] = [
  {
    key: "Q",
    title: "위생 · Quality",
    hint: "식품 안전과 조리 환경",
    items: [
      { key: "q1", label: "냉장·냉동고 온도 기록 (1일 2회)" },
      { key: "q2", label: "식재료 선입선출·유통기한 준수" },
      { key: "q3", label: "조리대·조리기구 세척·소독 상태" },
      { key: "q4", label: "종사자 위생 (모자·앞치마·장갑)" },
    ],
  },
  {
    key: "S",
    title: "서비스 · Service",
    hint: "응대와 매장 경험",
    items: [
      { key: "s1", label: "주문 응대·인사 매뉴얼 준수" },
      { key: "s2", label: "대기·배달 안내 및 픽업 동선" },
      { key: "s3", label: "고객 클레임 대응 및 기록" },
      { key: "s4", label: "포장·배달 품질 (누락·온도)" },
    ],
  },
  {
    key: "C",
    title: "청결 · Cleanliness",
    hint: "매장 위생과 첫인상",
    items: [
      { key: "c1", label: "홀 바닥·테이블 청결" },
      { key: "c2", label: "화장실·세면대 관리" },
      { key: "c3", label: "쓰레기 분리배출·악취 관리" },
      { key: "c4", label: "외부 간판·유리·입구 청결" },
    ],
  },
];

export const ALL_ITEMS = QSC_GROUPS.flatMap((g) => g.items);

export const RATING_LABEL: Record<Rating, string> = {
  3: "양호",
  2: "보통",
  1: "미흡",
};

export const DOC_STATUS_META: Record<DocStatus, { label: string; tone: "green" | "amber" | "red" }> = {
  done: { label: "완료", tone: "green" },
  expiring: { label: "만료임박", tone: "amber" },
  missing: { label: "미제출", tone: "red" },
};

export const INSPECTION_STATUS_META: Record<
  InspectionStatus,
  { label: string; tone: "green" | "amber" | "red" | "blue" }
> = {
  action: { label: "시정조치 필요", tone: "red" },
  progress: { label: "개선 진행", tone: "amber" },
  done: { label: "시정 완료", tone: "green" },
};
