import { Hand, ZoomIn, ZoomOut } from "lucide-react";

// 틀은 그대로 두고 사진이 끌려 옮겨진 뒤 확대된다. 정지 화면은 마지막 장면이다.
export default function ImageCropperScene() {
  return (
    <div className="mini-crop">
      <span className="mini-crop-stage">
        <span className="mini-crop-photo">
          <i className="mini-crop-shelf" />
          <i className="mini-crop-body" />
          <i className="mini-crop-head" />
        </span>
        <span className="mini-crop-frame" />
        <Hand className="mini-crop-hand" />
      </span>
      <span className="mini-crop-bar">
        <ZoomOut />
        <span className="mini-crop-rail">
          <i />
        </span>
        <ZoomIn />
      </span>
    </div>
  );
}
