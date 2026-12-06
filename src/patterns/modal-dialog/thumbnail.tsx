import { Archive } from "lucide-react";
import { MiniWindow } from "@/features/catalog/mini-window";
export default function ModalScene() {
  return (
    <MiniWindow>
      <div className="ghost-lines">
        <i />
        <i />
        <i />
      </div>
      <div className="mini-scrim" />
      <div className="mini-modal">
        <Archive size={13} />
        <strong>노트를 보관할까요?</strong>
        <div className="mini-actions">
          <i>취소</i>
          <i>보관</i>
        </div>
      </div>
    </MiniWindow>
  );
}
