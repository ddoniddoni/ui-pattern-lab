import { Check, X } from "lucide-react";
export default function ToastScene() {
  return (
    <div className="mini-toast">
      <span>
        <Check size={15} />
      </span>
      <strong>변경 사항을 저장했어요</strong>
      <X size={11} />
      <i />
    </div>
  );
}
