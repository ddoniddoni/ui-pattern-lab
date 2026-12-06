import { FavoritesList } from "@/features/favorites/favorites-list";

export const metadata = { title: "즐겨찾기", robots: { index: false } };
export default function FavoritesPage() {
  return (
    <main id="main" className="wrap favorites-page">
      <div className="catalog-heading">
        <div>
          <h1>즐겨찾기</h1>
          <p>이 브라우저에 저장한 패턴을 다시 열어 보세요.</p>
        </div>
      </div>
      <FavoritesList />
    </main>
  );
}
