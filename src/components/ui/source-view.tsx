import { Tabs } from "@/patterns/tabs/component";
import type { ReadySlug } from "@/lib/catalog";
import { getSources } from "@/lib/code/sources";
import { CopySource } from "./copy-source";

function sourceLabel(path: string) {
  if (path.endsWith(".css")) return "Styles";
  if (path.endsWith("/calendar.ts")) return "Calendar";
  if (path.endsWith("/use-popup-placement.ts")) return "Placement";
  if (path.endsWith("/demo.tsx")) return "Usage";
  if (path.endsWith("/component.tsx")) return "Component";
  // 패턴마다 하나까지 두는 도우미 파일이다. 같은 이름의 탭이 생기지 않게 한다.
  return "Helper";
}

export async function SourceView({
  slug,
  setup,
}: {
  slug: ReadySlug;
  setup: string;
}) {
  const files = await getSources(slug);
  const items = files.map(({ path, raw, html }) => {
    const label = sourceLabel(path);
    return {
      id: label,
      label,
      content: (
        <>
          <div className="source-tools">
            <code>{path}</code>
            <CopySource raw={raw} name={label} />
          </div>
          <div
            className="highlighted"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </>
      ),
    };
  });
  return (
    <section className="source-view" aria-label="실행 소스">
      <Tabs label="소스 파일" items={items} />
      <div className="code-setup">
        <h2>예제 실행 조건</h2>
        <p>{setup}</p>
        <p>
          예제는 React 19, TypeScript, lucide-react를 사용하는 앱에서
          실행합니다. 같은 모양으로 표시하려면 예제를 <code>demo-root</code>{" "}
          클래스로 감싸고 <code>data-demo-theme</code>에 <code>light</code> 또는{" "}
          <code>dark</code>를 지정하세요. 스타일은
          <code> src/styles/globals.css</code>와 <code>demo.css</code>를
          불러오세요. 두 스타일시트가 참조하는 <code>tokens.css</code>,{" "}
          <code>scenes.css</code>,<code> tabs.css</code>,{" "}
          <code>catalog-scenes.css</code>, <code>lab-demos.css</code>,{" "}
          <code>date-range-picker.css</code>와 Tailwind CSS v4도 필요합니다.
        </p>
      </div>
    </section>
  );
}
