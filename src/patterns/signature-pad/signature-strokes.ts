// 좌표는 그리기 영역의 너비와 높이에 대한 0부터 1까지의 비율이다.
// pressure는 펜 압력이고, 압력을 알 수 없는 마우스와 손가락은 0.5로 둔다.
export type SignaturePoint = { x: number; y: number; pressure: number };
export type SignatureStroke = readonly SignaturePoint[];
export type SignatureMode = "draw" | "type";
export type SignatureValue = {
  strokes: readonly SignatureStroke[];
  name: string;
};

// 그리기 영역의 가로 대 세로 비율. CSS의 aspect-ratio와 같은 값이다.
export const padAspect = 2;
export const minNameLength = 2;

// 종이는 두 테마에서 같은 밝은 색이므로 잉크도 한 가지 색으로 그린다.
const ink = "#1d2b4f";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

type PointerSample = {
  clientX: number;
  clientY: number;
  pressure: number;
  pointerType: string;
};

export function pointFrom(sample: PointerSample, box: DOMRect) {
  const pen = sample.pointerType === "pen" && sample.pressure > 0;
  return {
    x: clamp((sample.clientX - box.left) / box.width),
    y: clamp((sample.clientY - box.top) / box.height),
    pressure: pen ? sample.pressure : 0.5,
  };
}

// 획 길이의 합을 영역 너비를 1로 본 단위로 잰다. 화면 크기와 상관없이 같은 값이 나온다.
export function strokeLength(strokes: readonly SignatureStroke[]) {
  let total = 0;
  for (const stroke of strokes) {
    for (let index = 1; index < stroke.length; index += 1) {
      const from = stroke[index - 1];
      const to = stroke[index];
      total += Math.hypot(to.x - from.x, (to.y - from.y) / padAspect);
    }
  }
  return total;
}

export function signatureReady(
  value: SignatureValue,
  mode: SignatureMode,
  minLength: number,
) {
  if (mode === "type") return value.name.trim().length >= minNameLength;
  return value.strokes.length > 0 && strokeLength(value.strokes) >= minLength;
}

// 굵기도 영역 너비에 비례시켜 크기가 바뀌어도 같은 모양이 된다.
const thickness = (pressure: number, width: number) =>
  width * (0.005 + 0.012 * pressure);

function drawStroke(
  context: CanvasRenderingContext2D,
  stroke: SignatureStroke,
  width: number,
  height: number,
) {
  const first = stroke[0];
  if (!first) return;
  if (stroke.length === 1) {
    context.beginPath();
    context.arc(
      first.x * width,
      first.y * height,
      thickness(first.pressure, width) / 2,
      0,
      Math.PI * 2,
    );
    context.fill();
    return;
  }
  // 점마다 압력이 다를 수 있으므로 마디마다 굵기를 정해 잇는다.
  for (let index = 1; index < stroke.length; index += 1) {
    const from = stroke[index - 1];
    const to = stroke[index];
    context.lineWidth = thickness((from.pressure + to.pressure) / 2, width);
    context.beginPath();
    context.moveTo(from.x * width, from.y * height);
    context.lineTo(to.x * width, to.y * height);
    context.stroke();
  }
}

// 캔버스 픽셀을 화면 밀도에 맞춘 뒤 모든 획을 다시 그린다.
// 고해상도 화면에서도 선이 흐리지 않도록 실제 기기 픽셀 단위로 그린다.
export function paintSignature(
  canvas: HTMLCanvasElement,
  strokes: readonly SignatureStroke[],
  drawing?: SignatureStroke,
) {
  const box = canvas.getBoundingClientRect();
  const density = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.round(box.width * density));
  const height = Math.max(1, Math.round(box.height * density));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.clearRect(0, 0, width, height);
  context.strokeStyle = ink;
  context.fillStyle = ink;
  context.lineCap = "round";
  context.lineJoin = "round";
  for (const stroke of strokes) drawStroke(context, stroke, width, height);
  if (drawing) drawStroke(context, drawing, width, height);
}

const unit = (value: number) => Number(value.toFixed(1));

// 서명 미리보기용 SVG 경로. viewBox는 "0 0 200 100"을 쓴다.
export function signaturePath(strokes: readonly SignatureStroke[]) {
  const width = 100 * padAspect;
  return strokes
    .map((stroke) => {
      const [first, ...rest] = stroke;
      if (!first) return "";
      const start = `M${unit(first.x * width)} ${unit(first.y * 100)}`;
      // 한 점만 찍은 획도 둥근 끝으로 점이 보이게 아주 짧은 선을 둔다.
      if (rest.length === 0) return `${start} l0.1 0`;
      const lines = rest.map(
        (point) => `L${unit(point.x * width)} ${unit(point.y * 100)}`,
      );
      return `${start} ${lines.join(" ")}`;
    })
    .join(" ");
}
