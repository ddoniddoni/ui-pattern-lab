import { DeploymentSummary } from "./component";

export default function DeploymentSummaryThumbnail() {
  return (
    <DeploymentSummary
      service="파트너 포털"
      environment="운영"
      version="v2.8.1"
      branch="release/2.8"
      revision="c714b82"
      deployedAt="2026-12-04T16:35:00+09:00"
    />
  );
}
