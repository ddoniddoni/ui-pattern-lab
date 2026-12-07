import { ProportionBar } from "./component";

export default function ProportionBarThumbnail() {
  return (
    <ProportionBar
      title="방문 경로"
      items={[
        { label: "검색", value: 54 },
        { label: "직접 방문", value: 31 },
        { label: "외부 링크", value: 15 },
      ]}
    />
  );
}
