import { SlidersHorizontal, X } from "lucide-react";
import { MiniWindow } from "@/features/catalog/mini-window";
export default function DrawerScene() {
  return (
    <MiniWindow>
      <div className="mini-document">
        <b />
        <i />
        <i />
        <i />
      </div>
      <div className="mini-drawer">
        <div>
          <SlidersHorizontal size={12} />
          <X size={10} />
        </div>
        <strong>보기 설정</strong>
        <i />
        <i />
        <span />
      </div>
    </MiniWindow>
  );
}
