// 골목 인쇄소 명함 주문 예제의 선택지, 고정 가격표와 검사 함수.
// 실제 주문이나 결제는 하지 않는다.

export const quantities = [100, 200, 300, 500] as const;
export type Quantity = (typeof quantities)[number];

export const papers = [
  { value: "snow", label: "스노우", note: "매끈한 흰 종이, 가장 많이 써요" },
  { value: "kraft", label: "크라프트", note: "갈색 재생지, 100장당 1,000원" },
  { value: "pearl", label: "펄", note: "은은하게 반짝여요, 100장당 2,000원" },
] as const;
export type Paper = (typeof papers)[number]["value"];

export const thicknesses = [
  { value: "250", label: "250g 기본" },
  { value: "300", label: "300g 100장당 1,000원" },
  { value: "350", label: "350g 100장당 2,000원" },
] as const;
export type Thickness = (typeof thicknesses)[number]["value"];

export const coatings = [
  { value: "none", label: "없음" },
  { value: "matte", label: "무광" },
  { value: "gloss", label: "유광" },
] as const;
export type Coating = (typeof coatings)[number]["value"];

export type CardOrder = {
  quantity: Quantity;
  paper: Paper;
  thickness: Thickness;
  coating: Coating;
  // 고치는 중인 글자를 지키려고 재단 여백은 글자 그대로 둔다.
  bleed: string;
  rounded: boolean;
};

export const minBleed = 1;
export const maxBleed = 5;

export const defaultOrder: CardOrder = {
  quantity: 200,
  paper: "snow",
  thickness: "250",
  coating: "none",
  bleed: "2",
  rounded: false,
};

// 고급 설정에 들어 있는 항목. 기본값으로 버튼은 이 항목만 되돌린다.
export const advancedDefaults = {
  thickness: defaultOrder.thickness,
  coating: defaultOrder.coating,
  bleed: defaultOrder.bleed,
  rounded: defaultOrder.rounded,
} satisfies Partial<CardOrder>;

// 고정 가격표. 수량별 기본 가격은 스노우 250g, 코팅 없음 기준이다.
const basePrice: Record<Quantity, number> = {
  100: 8000,
  200: 12000,
  300: 15000,
  500: 21000,
};
const paperPer100: Record<Paper, number> = {
  snow: 0,
  kraft: 1000,
  pearl: 2000,
};
const thicknessPer100: Record<Thickness, number> = {
  "250": 0,
  "300": 1000,
  "350": 2000,
};
const coatingPer100: Record<Coating, number> = {
  none: 0,
  matte: 1500,
  gloss: 1500,
};
const roundedFee = 3000;

const paperLabels = new Map<Paper, string>(
  papers.map((paper) => [paper.value, paper.label]),
);
const coatingLabels = new Map<Coating, string>(
  coatings.map((coating) => [coating.value, coating.label]),
);

export function formatWon(amount: number) {
  return amount.toLocaleString("ko-KR") + "원";
}

// 1부터 5까지의 정수만 재단 여백으로 받는다. 아니면 null을 돌려준다.
export function parseBleed(text: string) {
  const value = text.trim();
  if (!/^\d{1,2}$/.test(value)) return null;
  const mm = Number(value);
  return mm >= minBleed && mm <= maxBleed ? mm : null;
}

export function checkBleed(text: string) {
  if (!text.trim()) return "재단 여백을 적어 주세요.";
  if (parseBleed(text) === null) {
    return `${minBleed}mm부터 ${maxBleed}mm까지 적어 주세요.`;
  }
  return "";
}

// 기본값에서 바꾼 고급 설정을 화면 순서대로 짧게 적는다.
export function advancedChanges(order: CardOrder) {
  const changes: string[] = [];
  if (order.thickness !== advancedDefaults.thickness) {
    changes.push(`용지 두께 ${order.thickness}g`);
  }
  if (order.coating !== advancedDefaults.coating) {
    changes.push(`${coatingLabels.get(order.coating)} 코팅`);
  }
  const bleed = parseBleed(order.bleed);
  if (bleed !== Number(advancedDefaults.bleed)) {
    changes.push(
      bleed === null ? "재단 여백 확인 필요" : `재단 여백 ${bleed}mm`,
    );
  }
  if (order.rounded !== advancedDefaults.rounded) {
    changes.push("모서리 둥글게");
  }
  return changes;
}

export const defaultsSummary =
  "모두 기본값이에요. 250g, 코팅 없음, 재단 여백 2mm, 직각 모서리";

export function basicSummary(order: CardOrder) {
  return `명함 ${order.quantity}장, ${paperLabels.get(order.paper)} 종이`;
}

// 가격표의 줄마다 이름과 금액을 돌려준다. 0원인 줄은 뺀다.
export function priceLines(order: CardOrder) {
  const per100 = order.quantity / 100;
  const lines = [
    {
      id: "base",
      label: `기본 ${order.quantity}장`,
      amount: basePrice[order.quantity],
    },
    {
      id: "paper",
      label: `${paperLabels.get(order.paper)} 종이`,
      amount: paperPer100[order.paper] * per100,
    },
    {
      id: "thickness",
      label: `용지 두께 ${order.thickness}g`,
      amount: thicknessPer100[order.thickness] * per100,
    },
    {
      id: "coating",
      label: `${coatingLabels.get(order.coating)} 코팅`,
      amount: coatingPer100[order.coating] * per100,
    },
    {
      id: "rounded",
      label: "모서리 둥글게",
      amount: order.rounded ? roundedFee : 0,
    },
  ];
  return lines.filter((line) => line.amount > 0);
}

export function priceOf(order: CardOrder) {
  return priceLines(order).reduce((sum, line) => sum + line.amount, 0);
}
