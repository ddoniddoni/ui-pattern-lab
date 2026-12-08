import { ChevronDown } from "lucide-react";

// 움직임이 없을 때는 고급 설정을 펼쳐 두 항목을 바꾸고
// "2개 바꿈" 배지가 붙은 장면이 보인다.
export default function AdvancedOptionsScene() {
  return (
    <div className="mini-adv">
      <b className="mini-adv-title">명함 주문</b>
      <span className="mini-adv-basic">
        <i>200장</i>
        <i>스노우</i>
      </span>
      <span className="mini-adv-box">
        <span className="mini-adv-toggle">
          <ChevronDown />
          <b>고급 설정</b>
          <i className="mini-adv-badge">
            <i className="mini-adv-old">1개 바꿈</i>
            <i className="mini-adv-new">2개 바꿈</i>
          </i>
        </span>
        <span className="mini-adv-panel">
          <span className="mini-adv-inner">
            <span className="mini-adv-row mini-adv-row-1">
              <i>용지 두께</i>
              <em>
                <i className="mini-adv-old">250g</i>
                <i className="mini-adv-new">300g</i>
              </em>
            </span>
            <span className="mini-adv-row mini-adv-row-2">
              <i>재단 여백</i>
              <em>
                <i className="mini-adv-old">2mm</i>
                <i className="mini-adv-new">3mm</i>
              </em>
            </span>
          </span>
        </span>
      </span>
      <span className="mini-adv-price">
        <i>예상 가격</i>
        <b>
          <i className="mini-adv-old">12,000원</i>
          <i className="mini-adv-new">14,000원</i>
        </b>
      </span>
    </div>
  );
}
