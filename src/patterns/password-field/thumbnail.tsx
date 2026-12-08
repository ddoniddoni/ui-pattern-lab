import { Check, Eye, EyeOff } from "lucide-react";

export default function PasswordFieldScene() {
  return (
    <div className="mini-account mini-password">
      <b>비밀번호</b>
      <span className="mini-account-input">
        <i className="mini-password-hidden">●●●●●●●●●</i>
        <i className="mini-password-shown">mist2026!</i>
        <Eye className="mini-password-eye" />
        <EyeOff className="mini-password-eye-off" />
      </span>
      <small className="mini-account-ok">
        <Check />
        8자 이상, 영문, 숫자
      </small>
    </div>
  );
}
