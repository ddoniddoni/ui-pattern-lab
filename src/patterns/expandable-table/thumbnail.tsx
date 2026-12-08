import { ChevronDown } from "lucide-react";

export default function ExpandableTableScene() {
  return (
    <div className="mini-xtable">
      <div className="mini-xtable-head">
        <b>12월 주문 목록</b>
        <i>4건 중 1건 펼침</i>
      </div>
      <div className="mini-xtable-table">
        <div className="mini-xtable-row" data-kind="head">
          <span />
          <span>번호</span>
          <span>품목</span>
          <span>상태</span>
          <span>금액</span>
        </div>
        <div className="mini-xtable-row">
          <i className="mini-xtable-toggle">
            <ChevronDown />
          </i>
          <b>2412</b>
          <span>명함 2종</span>
          <em data-tone="proof">시안 확인</em>
          <span>36,000</span>
        </div>
        <div className="mini-xtable-row">
          <i className="mini-xtable-toggle">
            <ChevronDown />
          </i>
          <b>2411</b>
          <span>감사 엽서</span>
          <em data-tone="new">접수</em>
          <span>99,000</span>
        </div>
        <div className="mini-xtable-row" data-open>
          <i className="mini-xtable-toggle">
            <ChevronDown />
          </i>
          <b>2410</b>
          <span>원형 스티커</span>
          <em data-tone="print">인쇄 중</em>
          <span>52,000</span>
        </div>
        <div className="mini-xtable-detail">
          <div className="mini-xtable-detail-inner">
            <span>
              <small>옵션</small>
              유포지 50mm
            </span>
            <span>
              <small>시안 이력</small>
              1차 확정
            </span>
            <span>
              <small>배송지</small>
              매장 수령
            </span>
          </div>
        </div>
        <div className="mini-xtable-row">
          <i className="mini-xtable-toggle">
            <ChevronDown />
          </i>
          <b>2409</b>
          <span>겨울 메뉴판</span>
          <em data-tone="print">인쇄 중</em>
          <span>64,000</span>
        </div>
      </div>
    </div>
  );
}
