import {
  ClipboardList,
  FileImage,
  LayoutDashboard,
  Printer,
  Settings,
  Users,
} from "lucide-react";

export default function CollapsibleSidebarScene() {
  return (
    <div className="mini-sidebar">
      <span className="mini-sidebar-rail">
        <span className="mini-sidebar-brand">
          <Printer />
          <b>골목 인쇄소</b>
        </span>
        <span className="mini-sidebar-link">
          <LayoutDashboard />
          <i>대시보드</i>
        </span>
        <span className="mini-sidebar-link mini-sidebar-on">
          <ClipboardList />
          <i>주문</i>
        </span>
        <span className="mini-sidebar-link">
          <FileImage />
          <i>시안</i>
        </span>
        <span className="mini-sidebar-link">
          <Users />
          <i>거래처</i>
        </span>
        <span className="mini-sidebar-link">
          <Settings />
          <i>설정</i>
        </span>
        <span className="mini-sidebar-tip">주문</span>
      </span>
      <span className="mini-sidebar-main">
        <b className="mini-sidebar-title">진행 중인 주문</b>
        <span className="mini-sidebar-row">
          <i />
          <em>오늘</em>
        </span>
        <span className="mini-sidebar-row">
          <i />
          <em>내일</em>
        </span>
        <span className="mini-sidebar-row">
          <i />
          <em>3일 뒤</em>
        </span>
      </span>
    </div>
  );
}
