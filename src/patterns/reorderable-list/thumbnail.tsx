import { Coffee, Droplets, Footprints, GripVertical } from "lucide-react";

export default function ReorderableListScene() {
  return (
    <div className="mini-routine">
      <span>
        <Droplets />물 한 잔<GripVertical />
      </span>
      <span>
        <Footprints />
        가벼운 산책
        <GripVertical />
      </span>
      <span>
        <Coffee />
        아침 식사
        <GripVertical />
      </span>
    </div>
  );
}
