"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createFavoritesStore } from "./store";

const Context = createContext<ReturnType<typeof createFavoritesStore> | null>(
  null,
);
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createFavoritesStore);
  useEffect(() => store.connect(), [store]);
  return <Context.Provider value={store}>{children}</Context.Provider>;
}

export function useFavorites() {
  const store = useContext(Context);
  if (!store) throw new Error("FavoritesProvider is missing");
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );
  return { ...snapshot, toggle: store.toggle, retry: store.retry };
}

const messages = {
  invalid: "즐겨찾기 데이터가 손상되어 빈 목록으로 시작했습니다.",
  unsupported:
    "이 브라우저의 즐겨찾기는 다른 버전으로 저장되어 있습니다. 변경은 현재 화면에만 유지됩니다.",
  read: "브라우저 저장소를 읽을 수 없습니다. 변경은 현재 화면에만 유지됩니다.",
  write:
    "즐겨찾기를 브라우저에 저장하지 못했습니다. 변경은 현재 화면에만 유지됩니다.",
};

export function FavoritesNotice() {
  const { issue, retry } = useFavorites();
  if (!issue) return null;
  return (
    <div className="wrap">
      <div className="storage-notice">
        <p role="status">{messages[issue]}</p>
        {(issue === "write" || issue === "read") && (
          <button type="button" onClick={retry}>
            다시 시도
          </button>
        )}
      </div>
    </div>
  );
}
