import { InlineNotice } from "./component";

export default function InlineNoticeDemo() {
  return (
    <div className="demo-surface static-preview">
      <div className="notice-examples">
        <InlineNotice title="정기 점검 안내">
          12월 12일 오전 2시부터 4시까지 보고서 내보내기가 중단됩니다.
        </InlineNotice>
        <InlineNotice tone="warning" title="내보내기 기한">
          생성한 파일은 7일 후 자동으로 삭제됩니다.
        </InlineNotice>
      </div>
    </div>
  );
}
