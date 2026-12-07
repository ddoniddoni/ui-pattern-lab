import { InlineNotice } from "./component";

export default function InlineNoticeThumbnail() {
  return (
    <div className="notice-examples">
      <InlineNotice title="정기 점검 안내">
        12월 12일 오전 2시부터 4시까지 보고서 내보내기가 중단됩니다.
      </InlineNotice>
    </div>
  );
}
