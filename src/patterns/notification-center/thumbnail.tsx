import { Bell, CreditCard, FileCheck, Printer } from "lucide-react";

export default function NotificationCenterScene() {
  return (
    <div className="mini-noti">
      <span className="mini-noti-bar">
        <b>골목 인쇄소</b>
        <span className="mini-noti-bell">
          <Bell />
          <span className="mini-noti-badge">
            <span className="mini-noti-count">
              <i>1</i>
              <i>2</i>
              <i>3</i>
              <i>2</i>
            </span>
          </span>
        </span>
      </span>
      <span className="mini-noti-panel">
        <span className="mini-noti-head">
          <b>알림</b>
          <em>모두 읽음</em>
        </span>
        <span className="mini-noti-tabs">
          <i className="mini-noti-tab-on">전체</i>
          <i>읽지 않음</i>
        </span>
        <span className="mini-noti-row mini-noti-target">
          <FileCheck />
          <b>명함 시안 승인</b>
          <i className="mini-noti-dot" />
        </span>
        <span className="mini-noti-row mini-noti-unread">
          <CreditCard />
          <b>메뉴판 결제 완료</b>
          <i className="mini-noti-dot" />
        </span>
        <span className="mini-noti-row mini-noti-unread">
          <Printer />
          <b>포스터 출력 완료</b>
          <i className="mini-noti-dot" />
        </span>
      </span>
    </div>
  );
}
