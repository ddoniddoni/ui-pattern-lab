import { StepIndicator } from "./component";

export default function StepIndicatorThumbnail() {
  return (
    <StepIndicator
      label="신청 처리 절차"
      steps={["접수", "검토", "승인", "발급"]}
      current="검토"
    />
  );
}
