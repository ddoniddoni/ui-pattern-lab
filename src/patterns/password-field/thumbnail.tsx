import { CircleAlert, Eye, EyeOff } from "lucide-react";

export default function PasswordFieldScene() {
  return (
    <div className="mini-account mini-password">
      <b>비밀번호</b>
      <span className="mini-account-input">
        <i className="mini-password-hidden">●●●●●●●●</i>
        <i className="mini-password-shown">mistlake</i>
        <Eye className="mini-password-eye" />
        <EyeOff className="mini-password-eye-off" />
      </span>
      <small className="mini-password-warn">
        <CircleAlert />
        숫자를 넣어 주세요
      </small>
    </div>
  );
}
