import { Check, ChevronDown, MousePointer2 } from "lucide-react";
export default function PopoverScene() {
  return (
    <div className="popover-scene">
      <div className="mini-trigger">
        라벨 색상 <ChevronDown size={12} />
      </div>
      <div className="mini-pop">
        <b>색상 선택</b>
        <div>
          <i />
          <i>
            <Check size={10} />
          </i>
          <i />
          <i />
        </div>
      </div>
      <MousePointer2 className="mini-cursor" size={21} fill="#262932" />
    </div>
  );
}
