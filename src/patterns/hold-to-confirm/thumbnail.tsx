import { Fingerprint, Plane } from "lucide-react";

export default function HoldToConfirmScene() {
  return (
    <div className="mini-hold">
      <strong>
        <Plane /> 여행 저금통
      </strong>
      <b>450,000원</b>
      <span>
        <Fingerprint />
        5만 원 모으기
      </span>
    </div>
  );
}
