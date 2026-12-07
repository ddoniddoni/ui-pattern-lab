import "./deployment-summary.css";

import { GitBranch, GitCommitHorizontal } from "lucide-react";

type DeploymentProps = {
  service: string;
  version: string;
  environment: string;
  branch: string;
  revision: string;
  deployedAt: string;
};

export function DeploymentSummary({
  service,
  version,
  environment,
  branch,
  revision,
  deployedAt,
}: DeploymentProps) {
  const timestamp = new Date(deployedAt).toLocaleString("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  return (
    <div className="deployment-summary">
      <div className="deployment-heading">
        <strong>{service}</strong>
        <span>{environment}</span>
      </div>
      <p>{version}</p>
      <div className="deployment-source">
        <span>
          <GitBranch size="1.1em" aria-label="브랜치" role="img" />
          <code>{branch}</code>
        </span>
        <span>
          <GitCommitHorizontal size="1.25em" aria-label="커밋" role="img" />
          <code>{revision}</code>
        </span>
      </div>
      <time dateTime={deployedAt}>{timestamp} 배포 (한국 시간)</time>
    </div>
  );
}
