import { CircleCheck } from "lucide-react";

const domains = ["naver.com", "gmail.com", "daum.net"];

export default function EmailInputScene() {
  return (
    <div className="mini-account mini-email">
      <b>이메일</b>
      <span className="mini-account-input">
        lake@<i className="mini-email-domain">gmail.com</i>
      </span>
      <span className="mini-email-list">
        {domains.map((domain) => (
          <i key={domain} data-pick={domain === "gmail.com" || undefined}>
            @{domain}
          </i>
        ))}
      </span>
      <small className="mini-email-ok">
        <CircleCheck />
        도메인을 넣었어요
      </small>
    </div>
  );
}
