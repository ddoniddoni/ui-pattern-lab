"use client";

import {
  Copy,
  FileImage,
  FileText,
  PencilLine,
  Printer,
  RotateCcw,
  Trash2,
} from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  ContextMenu,
  ContextMenuButton,
  ContextMenuTarget,
  type ContextMenuItem,
} from "./component";

type PrintFile = {
  id: string;
  name: string;
  detail: string;
  queued: boolean;
};

// 예제 파일 목록. 실제 파일은 없고 모든 동작은 이 화면의 상태만 바꾼다.
const firstFiles: readonly PrintFile[] = [
  {
    id: "card",
    name: "책방_명함_앞면.pdf",
    detail: "명함 90×50mm, 200장",
    queued: true,
  },
  {
    id: "postcard",
    name: "골목_엽서_시안.png",
    detail: "엽서 A6, 120장",
    queued: false,
  },
  {
    id: "poster",
    name: "동네장터_포스터.pdf",
    detail: "포스터 A2, 30장",
    queued: false,
  },
  {
    id: "menu",
    name: "카페_메뉴판_최종.pdf",
    detail: "메뉴판 A4, 12장",
    queued: false,
  },
];

const firstMessage = "파일을 마우스 오른쪽 버튼으로 누르거나 길게 눌러 보세요.";

function splitName(name: string) {
  const dot = name.lastIndexOf(".");
  return dot > 0
    ? { base: name.slice(0, dot), ext: name.slice(dot) }
    : { base: name, ext: "" };
}

// 같은 이름이 있으면 복사본 뒤에 번호를 붙인다.
function copyName(name: string, names: ReadonlySet<string>) {
  const { base, ext } = splitName(name);
  let candidate = `${base} 복사본${ext}`;
  for (let n = 2; names.has(candidate); n += 1) {
    candidate = `${base} 복사본 ${n}${ext}`;
  }
  return candidate;
}

function isImage(name: string) {
  return /\.(png|jpe?g|webp)$/i.test(name);
}

function FileIcon({ name }: { name: string }) {
  return isImage(name) ? (
    <FileImage size={22} strokeWidth={1.8} aria-hidden />
  ) : (
    <FileText size={22} strokeWidth={1.8} aria-hidden />
  );
}

function describe(file: PrintFile) {
  return [file.name, file.detail, file.queued ? "출력 대기" : ""]
    .filter(Boolean)
    .join(", ");
}

type RenameProps = {
  file: PrintFile;
  onSave: (name: string) => void;
  onCancel: () => void;
};

function RenameForm({ file, onSave, onCancel }: RenameProps) {
  const [draft, setDraft] = useState(file.name);
  const [error, setError] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  // 확장자는 그대로 두기 쉽도록 이름 부분만 골라 둔다.
  useEffect(() => {
    const element = input.current;
    if (!element) return;
    element.focus();
    element.setSelectionRange(0, splitName(element.value).base.length);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.trim();
    if (!name) {
      setError("파일 이름을 입력해 주세요.");
      input.current?.focus();
      return;
    }
    onSave(name);
  }

  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    onCancel();
  }

  return (
    <form className="context-rename" noValidate onSubmit={submit}>
      <label htmlFor={id}>새 파일 이름</label>
      <input
        ref={input}
        id={id}
        type="text"
        value={draft}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-message`}
        onChange={(event) => {
          setDraft(event.target.value);
          setError(undefined);
        }}
        onKeyDown={keyDown}
      />
      <p
        id={`${id}-message`}
        className="context-rename-message"
        data-tone={error ? "error" : "hint"}
        aria-live="polite"
      >
        {error ?? "Enter로 저장하고 Escape로 취소해요."}
      </p>
      <div className="context-rename-actions">
        <button type="button" onClick={onCancel}>
          취소
        </button>
        <button type="submit" data-primary>
          저장
        </button>
      </div>
    </form>
  );
}

export default function ContextMenuDemo() {
  const [files, setFiles] = useState<readonly PrintFile[]>(firstFiles);
  const [selected, setSelected] = useState<string>();
  const [renaming, setRenaming] = useState<string>();
  const [message, setMessage] = useState(firstMessage);
  const scene = useRef<HTMLElement>(null);
  const targets = useRef(new Map<string, HTMLButtonElement>());
  const reload = useRef<HTMLButtonElement>(null);
  const copies = useRef(0);
  const queuedCount = files.filter((file) => file.queued).length;

  function focusLater(id: string | undefined) {
    requestAnimationFrame(() => {
      const target = id ? targets.current.get(id) : undefined;
      (target ?? reload.current)?.focus();
    });
  }

  function duplicate(file: PrintFile) {
    copies.current += 1;
    const names = new Set(files.map((entry) => entry.name));
    const copy: PrintFile = {
      ...file,
      id: `copy-${copies.current}`,
      name: copyName(file.name, names),
      queued: false,
    };
    setFiles((list) => {
      const at = list.findIndex((entry) => entry.id === file.id);
      return [...list.slice(0, at + 1), copy, ...list.slice(at + 1)];
    });
    setMessage(`${copy.name} 파일을 만들었어요.`);
  }

  function queue(file: PrintFile) {
    setFiles((list) =>
      list.map((entry) =>
        entry.id === file.id ? { ...entry, queued: true } : entry,
      ),
    );
    setMessage(
      `${file.name} 파일을 출력 대기열에 넣었어요. 예제라서 실제로 출력하지 않아요.`,
    );
  }

  function remove(file: PrintFile) {
    const at = files.findIndex((entry) => entry.id === file.id);
    const next = files[at + 1] ?? files[at - 1];
    setFiles((list) => list.filter((entry) => entry.id !== file.id));
    setSelected((id) => (id === file.id ? undefined : id));
    setMessage(`${file.name} 파일을 삭제했어요.`);
    focusLater(next?.id);
  }

  function rename(file: PrintFile, name: string) {
    setRenaming(undefined);
    focusLater(file.id);
    if (name === file.name) return;
    setFiles((list) =>
      list.map((entry) => (entry.id === file.id ? { ...entry, name } : entry)),
    );
    setMessage(`${file.name} 파일 이름을 바꿨어요. 새 이름: ${name}`);
  }

  function cancelRename(file: PrintFile) {
    setRenaming(undefined);
    focusLater(file.id);
  }

  function reset() {
    setFiles(firstFiles);
    setSelected(undefined);
    setMessage("예제 파일을 다시 불러왔어요.");
    focusLater(firstFiles[0].id);
  }

  function itemsFor(id: string): readonly ContextMenuItem[] {
    const file = files.find((entry) => entry.id === id);
    if (!file) return [];
    return [
      {
        id: "rename",
        label: "이름 바꾸기",
        shortcut: "F2",
        icon: <PencilLine size={17} aria-hidden />,
        onSelect: () => setRenaming(file.id),
      },
      {
        id: "duplicate",
        label: "복제",
        icon: <Copy size={17} aria-hidden />,
        onSelect: () => duplicate(file),
      },
      {
        id: "queue",
        label: "출력 대기열에 넣기",
        disabled: file.queued,
        icon: <Printer size={17} aria-hidden />,
        onSelect: () => queue(file),
      },
      {
        id: "delete",
        label: "삭제",
        shortcut: "Delete",
        danger: true,
        confirm: `${file.name} 파일을 삭제할까요?`,
        icon: <Trash2 size={17} aria-hidden />,
        onSelect: () => remove(file),
      },
    ];
  }

  return (
    <section ref={scene} className="demo-surface context-scene">
      <div className="context-card">
        <header className="context-head">
          <div>
            <p className="context-eyebrow">
              <Printer size={15} aria-hidden />
              골목 인쇄소
            </p>
            <h2>받은 파일</h2>
          </div>
          <span className="context-count">출력 대기 {queuedCount}개</span>
        </header>
        <ContextMenu label="파일 동작" items={itemsFor} boundary={scene}>
          {files.length ? (
            <ul className="context-files" aria-label="받은 파일 목록">
              {files.map((file) => (
                <li
                  key={file.id}
                  className="context-file"
                  data-selected={selected === file.id || undefined}
                >
                  {renaming === file.id ? (
                    <RenameForm
                      file={file}
                      onSave={(name) => rename(file, name)}
                      onCancel={() => cancelRename(file)}
                    />
                  ) : (
                    <>
                      <ContextMenuTarget
                        ref={(element) => {
                          if (element) targets.current.set(file.id, element);
                          return () => {
                            targets.current.delete(file.id);
                          };
                        }}
                        target={file.id}
                        name={file.name}
                        className="context-file-main"
                        aria-label={describe(file)}
                        aria-pressed={selected === file.id}
                        onClick={() => setSelected(file.id)}
                      >
                        <FileIcon name={file.name} />
                        <span className="context-file-text">
                          <strong>{file.name}</strong>
                          <small>{file.detail}</small>
                        </span>
                        {file.queued && (
                          <span className="context-badge">출력 대기</span>
                        )}
                      </ContextMenuTarget>
                      <ContextMenuButton target={file.id} name={file.name} />
                    </>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="context-empty">
              <p>파일을 모두 지웠어요.</p>
              <button type="button" ref={reload} onClick={reset}>
                <RotateCcw size={15} aria-hidden />
                예제 파일 다시 불러오기
              </button>
            </div>
          )}
        </ContextMenu>
        <p className="context-message" role="status">
          {message}
        </p>
        <small className="context-note">
          예제라서 실제로 출력하거나 파일을 지우지 않아요.
        </small>
      </div>
    </section>
  );
}
