import { Check, ChevronDown } from "lucide-react";

export default function SelectionMenuThumbnail() {
  return (
    <div className="mini-selection">
      <span>
        최신순 <ChevronDown />
      </span>
      <div>
        <strong>
          최신순 <Check />
        </strong>
        <span>오래된순</span>
        <span>높은 금액순</span>
      </div>
    </div>
  );
}
