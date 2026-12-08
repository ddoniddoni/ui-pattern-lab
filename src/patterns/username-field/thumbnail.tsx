import { CircleCheck, LoaderCircle } from "lucide-react";

export default function UsernameFieldScene() {
  return (
    <div className="mini-account">
      <b>아이디</b>
      <span className="mini-account-input">lake_walker</span>
      <small className="mini-account-checking">
        <LoaderCircle />
        확인하고 있어요
      </small>
      <small className="mini-account-ok">
        <CircleCheck />
        사용할 수 있어요
      </small>
    </div>
  );
}
