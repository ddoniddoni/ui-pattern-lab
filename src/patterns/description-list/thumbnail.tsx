import { DescriptionList } from "./component";

export default function DescriptionListThumbnail() {
  return (
    <DescriptionList
      title="계약 정보"
      items={[
        { label: "계약 번호", value: "CT-2026-0148" },
        { label: "거래처", value: "서해물류 주식회사" },
        { label: "담당 부서", value: "운영관리팀" },
        { label: "시작일", value: "2026. 12. 01." },
      ]}
    />
  );
}
