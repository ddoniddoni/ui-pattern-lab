import { Bell, ClipboardList, House, UserRound } from "lucide-react";

export default function BottomNavigationScene() {
  return (
    <div className="mini-bnav">
      <span className="mini-bnav-screen">
        <span className="mini-bnav-track">
          <span className="mini-bnav-page">
            <b>골목 인쇄소</b>
            <span className="mini-bnav-card">
              <b>진행 중 2건</b>
              <small>오늘 오후 4시</small>
            </span>
            <span className="mini-bnav-row">
              <i className="mini-bnav-thumb" />
              명함
            </span>
            <span className="mini-bnav-row">
              <i className="mini-bnav-thumb" />
              스티커
            </span>
          </span>
          <span className="mini-bnav-page">
            <b>주문</b>
            <span className="mini-bnav-row">
              책방 명함<em>인쇄 중</em>
            </span>
            <span className="mini-bnav-row">
              카페 메뉴판<em>시안</em>
            </span>
            <span className="mini-bnav-row">
              포스터<em className="mini-bnav-done">완료</em>
            </span>
            <span className="mini-bnav-row">
              골목 엽서<em className="mini-bnav-done">완료</em>
            </span>
          </span>
          <span className="mini-bnav-page">
            <b>알림</b>
            <span className="mini-bnav-row">
              <i className="mini-bnav-dot" />
              시안 도착
            </span>
            <span className="mini-bnav-row">
              <i className="mini-bnav-dot" />
              인쇄 시작
            </span>
            <span className="mini-bnav-row">
              <i className="mini-bnav-dot" />
              찾아가세요
            </span>
          </span>
        </span>
      </span>
      <span className="mini-bnav-bar">
        <i className="mini-bnav-pill" />
        <span className="mini-bnav-tab">
          <House />
          <i>홈</i>
        </span>
        <span className="mini-bnav-tab">
          <ClipboardList />
          <i>주문</i>
        </span>
        <span className="mini-bnav-tab">
          <Bell />
          <em className="mini-bnav-badge">3</em>
          <i>알림</i>
        </span>
        <span className="mini-bnav-tab">
          <UserRound />
          <i>내 정보</i>
        </span>
      </span>
    </div>
  );
}
