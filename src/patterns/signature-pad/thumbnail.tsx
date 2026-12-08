import { Check } from "lucide-react";

export default function SignaturePadScene() {
  return (
    <div className="mini-sign">
      <b>이용 수칙 동의</b>
      <span className="mini-sign-paper">
        <i className="mini-sign-line" />
        <svg viewBox="0 0 160 64" aria-hidden>
          <path
            className="mini-sign-ink"
            pathLength={1}
            d="M14 42 C18 30 22 14 28 16 C34 18 27 38 23 47 C31 34 38 27 44 32 C48 36 44 44 51 42 C57 40 58 28 64 30 C70 32 64 44 72 42 C80 40 84 22 90 24 C96 26 88 46 96 44 C104 42 108 30 116 32 C124 34 118 46 128 42 C136 38 142 31 150 28"
          />
        </svg>
      </span>
      <span className="mini-sign-done">
        <Check />
        서명 완료
      </span>
    </div>
  );
}
