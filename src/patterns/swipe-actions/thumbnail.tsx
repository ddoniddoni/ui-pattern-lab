import { Archive, PackageCheck } from "lucide-react";

export default function SwipeActionsThumbnail() {
  return (
    <div className="mini-swipe">
      <div>
        <PackageCheck />
        <strong>배송 완료</strong>
      </div>
      <span>
        <Archive />
        보관
      </span>
    </div>
  );
}
