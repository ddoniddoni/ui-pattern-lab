// 물안개 산장 예약 신청 예제의 데이터, 검증, 서식을 모았다.
// 날짜는 UTC 일수로 계산해 서버와 브라우저가 같은 결과를 낸다.

export type Booking = {
  checkIn: string;
  nights: number;
  adults: number;
  children: number;
  room: string;
  breakfast: boolean;
  name: string;
  phone: string;
  request: string;
};

export type BookingErrors = Partial<Record<keyof Booking, string>>;

export const emptyBooking: Booking = {
  checkIn: "",
  nights: 1,
  adults: 2,
  children: 0,
  room: "",
  breakfast: false,
  name: "",
  phone: "",
  request: "",
};

// 기준일 2026년 12월 8일 다음 날부터 받는다.
export const firstDate = "2026-12-09";
export const lastDate = "2027-02-28";
export const maxGuests = 6;
export const maxRequest = 60;
export const breakfastPrice = 15000;

export const rooms = [
  {
    id: "forest",
    name: "숲속 별채",
    note: "장작 난로가 있는 독채",
    capacity: 4,
    price: 180000,
  },
  {
    id: "valley",
    name: "계곡 다락방",
    note: "계곡이 보이는 작은 다락",
    capacity: 2,
    price: 120000,
  },
  {
    id: "ridge",
    name: "산마루 큰방",
    note: "온돌방 두 칸이 이어진 큰방",
    capacity: 6,
    price: 240000,
  },
] as const;

// 모든 객실이 찬 밤
const fullNights = ["2026-12-24", "2026-12-31"];
const dayMs = 86400000;
const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

function toDays(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return Number.NaN;
  return Date.UTC(+match[1], +match[2] - 1, +match[3]) / dayMs;
}

function dateOf(days: number) {
  return new Date(days * dayMs);
}

function shortDate(days: number) {
  const date = dateOf(days);
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
}

function longDate(days: number) {
  return `${shortDate(days)}(${weekdays[dateOf(days).getUTCDay()]})`;
}

// 받침이 있으면 "은", 없으면 "는"을 붙인다.
function topic(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const batchim = code >= 0 && code <= 11171 && code % 28 !== 0;
  return `${word}${batchim ? "은" : "는"}`;
}

type Room = (typeof rooms)[number];

export function roomOf(id: string) {
  return rooms.find((room) => room.id === id);
}

// 라디오의 접근 가능한 이름. 화면에서는 여러 줄로 나뉘어 있어 한 문장으로 준다.
export function roomLabel(room: Room) {
  return `${room.name}, 최대 ${room.capacity}명, 1박 ${formatWon(room.price)}`;
}

export function guestsOf(booking: Booking) {
  return booking.adults + booking.children;
}

export function formatWon(amount: number) {
  return `${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}원`;
}

export function formatPhone(text: string) {
  const digits = text.replace(/\D/g, "");
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return text;
}

// 날짜가 정해지면 체크아웃 날짜를 안내한다.
// 좁은 화면에서도 한 줄에 들어가게 짧게 쓴다.
export function checkOutText(booking: Booking) {
  const start = toDays(booking.checkIn);
  if (Number.isNaN(start)) return "날짜를 고르면 체크아웃 날짜가 보여요.";
  return `체크아웃 ${longDate(start + booking.nights)} 오전 11시`;
}

function dateProblem(checkIn: string, nights: number) {
  if (checkIn === "") return "체크인 날짜를 골라 주세요.";
  const start = toDays(checkIn);
  if (Number.isNaN(start)) return "날짜를 다시 골라 주세요.";
  if (start < toDays(firstDate)) return "12월 9일부터 고를 수 있어요.";
  if (start > toDays(lastDate)) return "2월 28일까지 고를 수 있어요.";
  const full = fullNights
    .map(toDays)
    .find((night) => night >= start && night < start + nights);
  if (full !== undefined) return `${shortDate(full)} 밤은 객실이 모두 찼어요.`;
  return undefined;
}

export function checkDates(booking: Booking): BookingErrors {
  const errors: BookingErrors = {};
  const date = dateProblem(booking.checkIn, booking.nights);
  if (date) errors.checkIn = date;
  if (guestsOf(booking) > maxGuests) {
    errors.children = `모두 ${maxGuests}명까지 예약할 수 있어요.`;
  }
  return errors;
}

export function checkRoom(booking: Booking): BookingErrors {
  const room = roomOf(booking.room);
  if (!room) return { room: "객실을 골라 주세요." };
  if (room.capacity < guestsOf(booking)) {
    return { room: `${topic(room.name)} ${room.capacity}명까지 묵어요.` };
  }
  return {};
}

function phoneProblem(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits === "") return "휴대폰 번호를 입력해 주세요.";
  if (/[^\d\s-]/.test(phone)) return "숫자와 하이픈만 입력해 주세요.";
  if (!digits.startsWith("01")) return "01로 시작하는 번호를 입력해 주세요.";
  if (digits.length < 10 || digits.length > 11) {
    return "번호를 끝까지 입력해 주세요.";
  }
  return undefined;
}

export function checkGuest(booking: Booking): BookingErrors {
  const errors: BookingErrors = {};
  if (booking.name.trim() === "") errors.name = "예약자 이름을 입력해 주세요.";
  const phone = phoneProblem(booking.phone);
  if (phone) errors.phone = phone;
  return errors;
}

export function priceOf(booking: Booking) {
  const room = roomOf(booking.room);
  if (!room) return 0;
  const breakfast = booking.breakfast
    ? breakfastPrice * guestsOf(booking) * booking.nights
    : 0;
  return room.price * booking.nights + breakfast;
}

export function datesSummary(booking: Booking) {
  const start = toDays(booking.checkIn);
  const from = Number.isNaN(start) ? "날짜 미정" : `${longDate(start)}부터`;
  const children = booking.children ? ` 어린이 ${booking.children}명` : "";
  return `${from} ${booking.nights}박, 어른 ${booking.adults}명${children}`;
}

export function roomSummary(booking: Booking) {
  const room = roomOf(booking.room);
  if (!room) return "고르지 않음";
  return `${room.name}, ${booking.breakfast ? "조식 포함" : "조식 없음"}`;
}

export function guestSummary(booking: Booking) {
  const request = booking.request.trim();
  const main = `${booking.name.trim()}, ${formatPhone(booking.phone)}`;
  return request ? `${main}, 요청: ${request}` : main;
}
