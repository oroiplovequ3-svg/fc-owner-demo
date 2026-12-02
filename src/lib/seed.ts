import { ALL_ITEMS, AppState, Inspection, Rating, Store, StoreDoc } from "./types";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 오늘 날짜(한국 시간)를 YYYY-MM-DD로 반환합니다. */
export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function parseDate(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
}

export function addDays(value: string, days: number): string {
  const date = parseDate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function diffDays(target: string, base: string): number {
  return Math.round((parseDate(target).getTime() - parseDate(base).getTime()) / 86_400_000);
}

export function ddayLabel(target: string, base: string): string {
  const diff = diffDays(target, base);
  if (diff === 0) return "D-DAY";
  return diff > 0 ? `D-${diff}` : `D+${Math.abs(diff)}`;
}

export function fmtDate(value?: string): string {
  if (!value) return "-";
  const [y, m, d] = value.split("-");
  return `${y}.${m}.${d}`;
}

export function fmtDateShort(value: string): string {
  const [, m, d] = value.split("-");
  return `${Number(m)}월 ${Number(d)}일`;
}

export function fmtKorean(value: string): string {
  const date = parseDate(value);
  return `${date.getUTCFullYear()}년 ${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일 (${WEEKDAYS[date.getUTCDay()]})`;
}

export function won(value: number): string {
  return `${value.toLocaleString("ko-KR")}원`;
}

export function compactWon(value: number): string {
  if (value >= 100_000_000) return `${(value / 100_000_000).toFixed(1)}억원`;
  if (value >= 10_000) return `${Math.round(value / 10_000).toLocaleString("ko-KR")}만원`;
  return won(value);
}

export function scoreOf(scores: Record<string, Rating | undefined>): number {
  const total = ALL_ITEMS.reduce((sum, item) => sum + (scores[item.key] ?? 0), 0);
  return Math.round((total / (ALL_ITEMS.length * 3)) * 100);
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

type DocSpec = [status: StoreDoc["status"], expiresOffset?: number, fileName?: string];

function buildDocs(base: string, specs: Record<string, DocSpec>): Record<string, StoreDoc> {
  const entries = Object.entries(specs).map(([key, [status, offset, fileName]]) => {
    const doc: StoreDoc = { status };
    if (typeof offset === "number") doc.expiresAt = addDays(base, offset);
    if (fileName) {
      doc.fileName = fileName;
      doc.uploadedAt = addDays(base, -(Math.abs(offset ?? 30) + 20));
    }
    return [key, doc] as const;
  });
  return Object.fromEntries(entries) as unknown as Record<string, StoreDoc>;
}

interface StoreSeed {
  id: string;
  name: string;
  shortName: string;
  owner: string;
  phone: string;
  address: string;
  area: string;
  openedAt: string;
  contractStart: string;
  contractEndOffset: number;
  renewal: boolean;
  royaltyRate: number;
  logisticsRate: number;
  monthlySales: number;
  signed: boolean;
  disclosure: boolean;
  specialTerms: string[];
  docs: Record<string, DocSpec>;
}

const STORE_SEEDS: StoreSeed[] = [
  {
    id: "beomeo",
    name: "한끼분식 대구범어점",
    shortName: "범어점",
    owner: "김영수",
    phone: "010-2451-7782",
    address: "대구 수성구 범어천로 123, 1층",
    area: "수성구 범어·만촌",
    openedAt: "2021-04-12",
    contractStart: "2023-03-02",
    contractEndOffset: 9,
    renewal: true,
    royaltyRate: 3.5,
    logisticsRate: 6.5,
    monthlySales: 32_400_000,
    signed: true,
    disclosure: true,
    specialTerms: [
      "배달 전용 주방(2호기) 설치 승인 — 본사 위생 점검 대상에 포함",
      "심야(22시 이후) 영업은 배달앱 한정으로 운영",
    ],
    docs: {
      health: ["done", 40, "보건증_김영수_2026.pdf"],
      business: ["done", undefined, "영업신고증_범어점.pdf"],
      fire: ["expiring", 12, "소방안전필증_2025.pdf"],
      edu: ["done", 300, "위생교육수료증_2026.pdf"],
    },
  },
  {
    id: "suseong",
    name: "한끼분식 수성못점",
    shortName: "수성못점",
    owner: "박지연",
    phone: "010-3312-9045",
    address: "대구 수성구 두산동로 88, 1층",
    area: "수성구 두산·지산",
    openedAt: "2022-06-18",
    contractStart: "2024-01-15",
    contractEndOffset: 23,
    renewal: false,
    royaltyRate: 3.5,
    logisticsRate: 6.5,
    monthlySales: 27_800_000,
    signed: true,
    disclosure: true,
    specialTerms: ["테라스 4테이블 추가 운영 승인 (여름 시즌 한정)"],
    docs: {
      health: ["expiring", 7, "보건증_박지연_2025.pdf"],
      business: ["done", undefined, "영업신고증_수성못점.pdf"],
      fire: ["done", 180, "소방안전필증_2026.pdf"],
      edu: ["missing"],
    },
  },
  {
    id: "dongseong",
    name: "한끼분식 동성로점",
    shortName: "동성로점",
    owner: "이재훈",
    phone: "010-5521-3388",
    address: "대구 중구 동성로2가 55, 1~2층",
    area: "중구 동성로",
    openedAt: "2019-11-01",
    contractStart: "2022-09-01",
    contractEndOffset: 61,
    renewal: true,
    royaltyRate: 4.0,
    logisticsRate: 6.5,
    monthlySales: 41_200_000,
    signed: true,
    disclosure: true,
    specialTerms: ["2층 단체석 운영 — 예약제 운영 수수료 별도 협의"],
    docs: {
      health: ["done", 120, "보건증_이재훈_2026.pdf"],
      business: ["done", undefined, "영업신고증_동성로점.pdf"],
      fire: ["done", 240, "소방안전필증_2026.pdf"],
      edu: ["done", 200, "위생교육수료증_2026.pdf"],
    },
  },
  {
    id: "chilgok",
    name: "한끼분식 칠곡점",
    shortName: "칠곡점",
    owner: "최민아",
    phone: "010-8842-1173",
    address: "대구 북구 읍내동 1023-6, 1층",
    area: "북구 칠곡",
    openedAt: "2023-02-20",
    contractStart: "2025-02-20",
    contractEndOffset: 94,
    renewal: false,
    royaltyRate: 3.5,
    logisticsRate: 7.0,
    monthlySales: 22_900_000,
    signed: true,
    disclosure: true,
    specialTerms: [],
    docs: {
      health: ["missing"],
      business: ["done", undefined, "영업신고증_칠곡점.pdf"],
      fire: ["expiring", 21, "소방안전필증_2025.pdf"],
      edu: ["done", 150, "위생교육수료증_2026.pdf"],
    },
  },
  {
    id: "gyeongsan",
    name: "한끼분식 경산점",
    shortName: "경산점",
    owner: "정대현",
    phone: "010-2237-6614",
    address: "경북 경산시 중방동 45-2, 1층",
    area: "경산 중방·영남대",
    openedAt: "2020-08-05",
    contractStart: "2023-08-05",
    contractEndOffset: 140,
    renewal: true,
    royaltyRate: 3.5,
    logisticsRate: 6.5,
    monthlySales: 25_100_000,
    signed: true,
    disclosure: false,
    specialTerms: ["대학가 시즌 할인 프로모션 자체 운영 (본사 승인 완료)"],
    docs: {
      health: ["done", 80, "보건증_정대현_2026.pdf"],
      business: ["done", undefined, "영업신고증_경산점.pdf"],
      fire: ["missing"],
      edu: ["expiring", 18, "위생교육수료증_2025.pdf"],
    },
  },
  {
    id: "wolseong",
    name: "한끼분식 월성점",
    shortName: "월성점",
    owner: "한소희",
    phone: "010-7745-0921",
    address: "대구 달서구 월성로 210, 1층",
    area: "달서구 월성·상인",
    openedAt: "2024-03-11",
    contractStart: "2024-03-11",
    contractEndOffset: 210,
    renewal: false,
    royaltyRate: 3.5,
    logisticsRate: 6.5,
    monthlySales: 19_600_000,
    signed: true,
    disclosure: true,
    specialTerms: [],
    docs: {
      health: ["done", 260, "보건증_한소희_2026.pdf"],
      business: ["done", undefined, "영업신고증_월성점.pdf"],
      fire: ["done", 90, "소방안전필증_2026.pdf"],
      edu: ["done", 320, "위생교육수료증_2026.pdf"],
    },
  },
  {
    id: "sangin",
    name: "한끼분식 상인점",
    shortName: "상인점",
    owner: "오세훈",
    phone: "010-4419-5520",
    address: "대구 달서구 상인동 158-9, 1층",
    area: "달서구 상인",
    openedAt: "2021-07-22",
    contractStart: "2023-07-22",
    contractEndOffset: 320,
    renewal: true,
    royaltyRate: 3.5,
    logisticsRate: 7.0,
    monthlySales: 21_300_000,
    signed: true,
    disclosure: true,
    specialTerms: ["주차 2면 공동 사용 협약 (건물주 동의서 보관)"],
    docs: {
      health: ["missing"],
      business: ["done", undefined, "영업신고증_상인점.pdf"],
      fire: ["done", 150, "소방안전필증_2026.pdf"],
      edu: ["missing"],
    },
  },
  {
    id: "dongdaegu",
    name: "한끼분식 동대구역점",
    shortName: "동대구역점",
    owner: "서지우",
    phone: "010-6623-8840",
    address: "대구 동구 신천동 292, 지하1층",
    area: "동구 동대구역",
    openedAt: "2025-06-01",
    contractStart: "2025-06-01",
    contractEndOffset: 27,
    renewal: false,
    royaltyRate: 4.0,
    logisticsRate: 7.0,
    monthlySales: 36_700_000,
    signed: false,
    disclosure: true,
    specialTerms: ["역사 내 매장 — 영업시간 07:00~22:00 준수"],
    docs: {
      health: ["done", 200, "보건증_서지우_2026.pdf"],
      business: ["done", undefined, "영업신고증_동대구역점.pdf"],
      fire: ["done", 60, "소방안전필증_2026.pdf"],
      edu: ["done", 100, "위생교육수료증_2026.pdf"],
    },
  },
];

interface InspectionSeed {
  storeId: string;
  dayOffset: number;
  scores: Rating[];
  memo: string;
  status: Inspection["status"];
  photoName?: string;
}

const INSPECTION_SEEDS: InspectionSeed[] = [
  {
    storeId: "dongseong",
    dayOffset: 0,
    scores: [3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 2, 3],
    memo: "오픈 초기 동선 정리 양호. 2층 단체석 의자 배열만 재정돈 요청.",
    status: "done",
  },
  {
    storeId: "beomeo",
    dayOffset: -1,
    scores: [3, 2, 2, 3, 3, 3, 2, 3, 3, 2, 3, 2],
    memo: "냉장고 2호기 온도 기록 1회 누락. 테이블 닦개 교체 주기 재안내.",
    status: "progress",
    photoName: "범어점_냉장고온도기록.jpg",
  },
  {
    storeId: "suseong",
    dayOffset: -1,
    scores: [2, 3, 1, 2, 3, 2, 1, 3, 2, 2, 2, 3],
    memo: "조리대 하부 기름때 다수 발견. 클레임 대응 기록 누락 2건 확인 — 2주 내 재점검.",
    status: "action",
    photoName: "수성못점_조리대_현장.jpg",
  },
  {
    storeId: "chilgok",
    dayOffset: -2,
    scores: [3, 2, 3, 3, 2, 3, 3, 2, 3, 2, 1, 3],
    memo: "포장재 적재 위치가 홀 통로를 막고 있어 즉시 정리 필요. 쓰레기 분리배출 구역 악취도 함께 확인.",
    status: "action",
    photoName: "칠곡점_통로_현장.jpg",
  },
  {
    storeId: "chilgok",
    dayOffset: -4,
    scores: [3, 2, 3, 2, 2, 3, 3, 2, 3, 2, 2, 3],
    memo: "홀 청결 양호. 포장재 적재 위치가 통로를 막고 있어 즉시 정리 안내.",
    status: "progress",
  },
  {
    storeId: "gyeongsan",
    dayOffset: -8,
    scores: [2, 2, 2, 3, 2, 2, 2, 3, 2, 2, 3, 2],
    memo: "유통기한 임박 재료 라벨링 미흡. 시정 후 사진 보고 완료.",
    status: "done",
  },
  {
    storeId: "wolseong",
    dayOffset: -12,
    scores: [3, 3, 3, 2, 3, 3, 3, 3, 3, 2, 3, 3],
    memo: "전반적으로 우수. 화장실 손소독기 보충만 요청.",
    status: "done",
  },
  {
    storeId: "sangin",
    dayOffset: -17,
    scores: [1, 2, 2, 2, 2, 2, 1, 3, 2, 1, 2, 2],
    memo: "냉장고 온도 기록 3일치 누락, 화장실 악취. 점주 교육 후 재점검 예정.",
    status: "action",
    photoName: "상인점_화장실_현장.jpg",
  },
  {
    storeId: "dongdaegu",
    dayOffset: -22,
    scores: [3, 3, 2, 3, 3, 2, 3, 3, 3, 2, 3, 3],
    memo: "역사 매장 특성상 피크타임 응대 동선 양호. 포장 대기 안내판 설치 권장.",
    status: "done",
  },
];

function seedInspections(base: string): Inspection[] {
  return INSPECTION_SEEDS.map((seed, index) => {
    const date = addDays(base, seed.dayOffset);
    const scores: Record<string, Rating> = {};
    ALL_ITEMS.forEach((item, itemIndex) => {
      scores[item.key] = seed.scores[itemIndex] ?? 3;
    });
    return {
      id: `ins-seed-${index + 1}`,
      storeId: seed.storeId,
      date,
      inspector: index % 2 === 0 ? "김슬기 SV" : "박준영 SV",
      scores,
      memo: seed.memo,
      photoName: seed.photoName,
      status: seed.status,
      createdAt: `${date}T10:30:00`,
    };
  });
}

export function buildSeed(base: string = todayISO()): AppState {
  const stores: Store[] = STORE_SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    shortName: seed.shortName,
    owner: seed.owner,
    phone: seed.phone,
    address: seed.address,
    area: seed.area,
    openedAt: seed.openedAt,
    contractStart: seed.contractStart,
    contractEnd: addDays(base, seed.contractEndOffset),
    renewal: seed.renewal,
    royaltyRate: seed.royaltyRate,
    logisticsRate: seed.logisticsRate,
    monthlySales: seed.monthlySales,
    contract: { signed: seed.signed, disclosure: seed.disclosure },
    specialTerms: seed.specialTerms,
    docs: buildDocs(base, seed.docs),
  }));

  const materials = [
    {
      id: "mat-1",
      kind: "공문" as const,
      title: "2026 겨울 시즌 프로모션 운영 안내",
      date: addDays(base, -1),
      summary: "12/5~1/31 '겨울 한끼 세트' 운영 및 배달앱 할인 적용 기준",
      body: [
        "겨울 시즌 프로모션 '겨울 한끼 세트'를 12월 5일부터 1월 31일까지 운영합니다.",
        "세트 구성은 떡볶이 2인 + 튀김 6조각 + 김밥 1줄이며, 단품 대비 12% 할인가로 판매합니다.",
        "배달앱 할인은 본사 부담 50% / 가맹점 부담 50%로 정산하며, 프로모션 전용 메뉴 코드를 POS에 등록해 주세요.",
        "포스터·테이블 매트는 12월 3일까지 물류 배송되며, 도착 후 매장 내 게시 후 사진을 SV에게 전달해 주세요.",
      ],
      readBy: ["beomeo", "suseong", "dongseong", "gyeongsan", "wolseong", "dongdaegu"],
    },
    {
      id: "mat-2",
      kind: "레시피" as const,
      title: "신메뉴 '들깨 크림 떡볶이' 레시피 v1.2",
      date: addDays(base, -5),
      summary: "표준 배합비·조리 순서·보관 기준 변경 사항 포함",
      body: [
        "들깨 크림 소스 표준 배합: 들깨가루 120g, 생크림 400ml, 우유 200ml, 치킨스톡 15g (10인분 기준).",
        "소스는 1일 1회 소분하여 냉장 보관하고, 24시간 이내 사용을 원칙으로 합니다.",
        "v1.2 변경: 들깨가루 투입 시점을 끓기 시작한 뒤로 조정했습니다. 쓴맛 발생 민원을 줄이기 위한 변경입니다.",
        "조리 후 3분 이내 제공, 배달 포장 시 소스와 면을 분리 포장해 주세요.",
      ],
      readBy: ["beomeo", "suseong", "dongseong", "wolseong", "dongdaegu"],
    },
    {
      id: "mat-3",
      kind: "매뉴얼" as const,
      title: "겨울철 식중독 예방 위생 매뉴얼",
      date: addDays(base, -12),
      summary: "온도 관리·소독 주기·종사자 위생 점검 기준",
      body: [
        "냉장 5℃ 이하, 냉동 -18℃ 이하를 유지하고 1일 2회 온도 기록지를 작성합니다.",
        "조리대·칼·도마는 4시간마다 소독하며, 행주는 2시간마다 교체합니다.",
        "종사자 건강 상태를 매일 확인하고, 설사·발열 증상 시 조리 업무에서 제외합니다.",
        "본 매뉴얼은 QSC 점검 시 현장 확인 항목으로 반영됩니다.",
      ],
      readBy: ["beomeo", "suseong", "dongseong", "chilgok", "gyeongsan", "wolseong", "sangin", "dongdaegu"],
    },
    {
      id: "mat-4",
      kind: "공문" as const,
      title: "연말 배달앱 수수료 정산 일정 안내",
      date: addDays(base, -14),
      summary: "12월 정산 마감일과 증빙 제출 방법",
      body: [
        "12월 배달앱 수수료 정산은 12월 31일 마감되며, 1월 8일 일괄 정산됩니다.",
        "수수료 차액 발생 시 정산서와 함께 증빙(주문번호, 캡처)을 제출해 주세요.",
        "증빙 미제출 건은 다음 달 정산으로 이월됩니다.",
      ],
      readBy: ["beomeo", "suseong", "dongseong", "chilgok", "gyeongsan", "wolseong", "dongdaegu"],
    },
    {
      id: "mat-5",
      kind: "매뉴얼" as const,
      title: "오픈·마감 체크리스트 표준화",
      date: addDays(base, -22),
      summary: "오픈 30분·마감 20분 표준 체크리스트 및 사진 보고",
      body: [
        "오픈 체크: 온도 기록, 식재료 검수, 조리대 소독, 홀 점검, 간판 점등.",
        "마감 체크: 잔여 재료 폐기·라벨링, 가스·전원 차단, 냉장고 온도 기록, 쓰레기 배출.",
        "체크리스트는 매일 마감 후 SV 공유 채널에 사진으로 제출합니다.",
        "본사는 주 1회 제출률을 확인하며, 3회 이상 누락 시 현장 점검을 진행합니다.",
      ],
      readBy: ["beomeo", "suseong", "dongseong", "chilgok", "gyeongsan", "wolseong", "sangin", "dongdaegu"],
    },
  ];

  return {
    baseDate: base,
    stores,
    inspections: seedInspections(base),
    materials,
  };
}
