import { Bookmark } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteTheme, ThemeSelect } from "@/components/ui/theme";
import {
  FavoritesProvider,
  FavoritesNotice,
} from "@/features/favorites/provider";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <SiteTheme>
      <FavoritesProvider>
        <a className="skip-link" href="#main">
          본문으로 이동
        </a>
        <header className="masthead">
          <div className="wrap masthead-inner">
            <Link className="wordmark" href="/" aria-label="UI Pattern Lab 홈">
              <span className="brand-glyph" aria-hidden>
                <i />
                <i />
                <i />
              </span>
              UI Pattern Lab
            </Link>
            <div className="header-tools">
              <Link className="saved" href="/favorites" aria-label="즐겨찾기">
                <Bookmark aria-hidden size={16} />
                즐겨찾기
              </Link>
              <ThemeSelect />
            </div>
          </div>
        </header>
        <FavoritesNotice />
        {children}
      </FavoritesProvider>
    </SiteTheme>
  );
}
