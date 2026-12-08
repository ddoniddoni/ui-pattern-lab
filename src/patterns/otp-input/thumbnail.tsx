import { CircleCheck } from "lucide-react";
import type { CSSProperties } from "react";

const digits = ["4", "8", "2", "9", "1", "5"];

export default function OtpInputScene() {
  return (
    <div className="mini-account mini-otp">
      <b>인증번호</b>
      <span className="mini-otp-cells">
        {digits.map((digit, index) => (
          <i key={index} style={{ "--i": index } as CSSProperties}>
            {digit}
          </i>
        ))}
      </span>
      <small className="mini-otp-ok">
        <CircleCheck />
        인증했어요
      </small>
    </div>
  );
}
