import { CircleCheck } from "lucide-react";
import type { CSSProperties } from "react";

// 하이픈은 바로 뒤 숫자와 함께 나타나도록 앞에 있는 숫자 개수를 순서로 쓴다.
const chars = [..."010-1234-5678"].map((char, index, all) => ({
  char,
  step: all.slice(0, index).filter((item) => item !== "-").length,
}));

export default function PhoneInputScene() {
  return (
    <div className="mini-account mini-phone">
      <b>휴대폰 번호</b>
      <span className="mini-account-input mini-phone-input">
        {chars.map(({ char, step }, index) => (
          <i
            key={index}
            className={char === "-" ? "mini-phone-dash" : undefined}
            style={{ "--i": step } as CSSProperties}
          >
            {char}
          </i>
        ))}
      </span>
      <small className="mini-phone-hint">숫자만 입력하면 돼요</small>
      <small className="mini-phone-ok">
        <CircleCheck />
        번호를 모두 입력했어요
      </small>
    </div>
  );
}
