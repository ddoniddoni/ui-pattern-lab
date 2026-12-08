import { ChevronLeft, ChevronRight, X } from "lucide-react";

// 세 번째 칸이 커지며 화면을 채운다.
const tiles = [
  "cabin",
  "birch",
  "lake",
  "pier",
  "ridge",
  "fire",
  "night",
  "snow",
];

export default function LightboxScene() {
  return (
    <div className="mini-lightbox">
      <span className="mini-lightbox-grid">
        {tiles.map((tile) => (
          <i
            key={tile}
            className={`mini-lightbox-tile mini-lightbox-${tile}`}
          />
        ))}
      </span>
      <span className="mini-lightbox-view">
        <span className="mini-lightbox-close">
          <X />
        </span>
        <span className="mini-lightbox-photo" />
        <span className="mini-lightbox-bar">
          <ChevronLeft />
          <b>3 / 8</b>
          <ChevronRight />
        </span>
      </span>
    </div>
  );
}
