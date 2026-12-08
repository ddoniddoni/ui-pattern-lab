// 영역의 손잡이가 옮겨 갈 때마다 스티커 배경과 HEX 값이 함께 바뀐다.
// 움직임을 줄이면 가운데 파랑에 멈춘 장면을 보여 준다.
export default function ColorPickerScene() {
  return (
    <div className="mini-color">
      <span className="mini-color-picker">
        <span className="mini-color-area">
          <i className="mini-color-thumb" />
        </span>
        <span className="mini-color-hue">
          <i />
        </span>
      </span>
      <span className="mini-color-sticker">
        <b>골목</b>
        <small>인쇄소</small>
      </span>
      <small className="mini-color-hex">
        <i className="mini-color-light">#AAC8F2</i>
        <i className="mini-color-mid">#2E67B8</i>
        <i className="mini-color-deep">#10366B</i>
      </small>
    </div>
  );
}
