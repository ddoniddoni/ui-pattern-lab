import { DescriptionList } from "./component";

export default function DescriptionListDemo() {
  return (
    <div className="demo-surface static-preview">
      <DescriptionList
        title="계약 정보"
        items={[
          { label: "계약 번호", value: "CT-2026-0148" },
          { label: "거래처", value: "서해물류 주식회사" },
          { label: "담당 부서", value: "운영관리팀" },
          { label: "계약 기간", value: "2026.12.01 ~ 2027.11.30" },
        ]}
      />
    </div>
  );
}
