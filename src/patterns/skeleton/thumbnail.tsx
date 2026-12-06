import { MiniWindow } from "@/features/catalog/mini-window";
export default function SkeletonScene() {
  return (
    <MiniWindow>
      <div className="mini-profile">
        <i />
        <div>
          <b />
          <b />
        </div>
      </div>
      <div className="mini-loading">
        <i />
        <i />
        <i />
      </div>
    </MiniWindow>
  );
}
