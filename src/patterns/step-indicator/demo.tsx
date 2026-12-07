import { StepIndicator } from "./component";

export default function StepIndicatorDemo() {
  return (
    <div className="demo-surface static-preview">
      <StepIndicator
        label="신청 처리 절차"
        steps={["접수", "검토", "승인", "발급"]}
        current="검토"
      />
    </div>
  );
}
