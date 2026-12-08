import { useId } from "react";

export type ShopPhotoId = "owner" | "storefront" | "cat";

// 배경 위쪽과 아래쪽 색. 사진이라서 사이트 테마와 관계없이 같은 색을 쓴다.
const walls: Record<ShopPhotoId, readonly [string, string]> = {
  owner: ["#f3e7d3", "#e2cfb2"],
  storefront: ["#cfe3ee", "#eef3f1"],
  cat: ["#f6ecdc", "#e9d6ba"],
};

function Owner() {
  return (
    <>
      <g fill="#9a7552">
        <rect x="20" y="74" width="132" height="8" />
        <rect x="20" y="150" width="132" height="8" />
      </g>
      <rect x="28" y="46" width="34" height="28" fill="#fbf7ee" />
      <rect x="66" y="54" width="30" height="20" fill="#e8b4a0" />
      <rect x="100" y="40" width="42" height="34" fill="#b9d3e0" />
      <rect x="30" y="122" width="44" height="28" fill="#f2d48a" />
      <rect x="80" y="128" width="30" height="22" fill="#fbf7ee" />
      <rect x="114" y="116" width="30" height="34" fill="#c7dcb8" />
      <rect x="18" y="206" width="150" height="94" rx="6" fill="#5d6b78" />
      <rect x="32" y="194" width="122" height="16" rx="3" fill="#7d8b98" />
      <rect x="46" y="184" width="94" height="12" fill="#fbf8f1" />
      <circle cx="148" cy="236" r="6" fill="#e86f51" />
      <path
        d="M160 300C164 238 200 208 250 208C300 208 336 238 340 300Z"
        fill="#3f6d8c"
      />
      <path d="M214 300V228C228 220 272 220 286 228V300Z" fill="#efe4cf" />
      <path
        d="M218 228L208 212M282 228L292 212"
        stroke="#efe4cf"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <rect x="240" y="252" width="20" height="22" rx="2" fill="#c9705a" />
      <rect x="236" y="176" width="28" height="36" rx="10" fill="#e3ae86" />
      <circle cx="250" cy="138" r="44" fill="#f0c6a0" />
      <path
        d="M206 134C204 100 224 86 252 86C280 86 298 104 294 134C284 114 266 106 246 108C230 110 216 118 206 134Z"
        fill="#3b2c26"
      />
      <g fill="#2b2220">
        <circle cx="235" cy="142" r="4" />
        <circle cx="265" cy="142" r="4" />
      </g>
      <g fill="#f2a08a" opacity="0.6">
        <circle cx="224" cy="157" r="6" />
        <circle cx="276" cy="157" r="6" />
      </g>
      <path
        d="M237 160Q250 171 263 160"
        stroke="#9c4f3c"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </>
  );
}

function Storefront() {
  return (
    <>
      <rect x="40" y="30" width="320" height="250" fill="#e9ddcf" />
      <g fill="#b9cfdc">
        <rect x="70" y="46" width="56" height="36" rx="2" />
        <rect x="172" y="46" width="56" height="36" rx="2" />
        <rect x="274" y="46" width="56" height="36" rx="2" />
      </g>
      <rect x="84" y="94" width="232" height="38" rx="4" fill="#2f4d5e" />
      <path
        d="M110 113h40M162 113h28M202 113h52M266 113h24"
        stroke="#fbf3e2"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M56 140H344L352 168Q334 180 316 168Q298 180 280 168Q262 180 244 168Q226 180 208 168Q190 180 172 168Q154 180 136 168Q118 180 100 168Q82 180 64 168Q56 174 48 168Z"
        fill="#c9503c"
      />
      <path
        d="M92 140V172M136 140V172M180 140V172M224 140V172M268 140V172M312 140V172"
        stroke="#f7ede0"
        strokeWidth="10"
      />
      <rect x="70" y="184" width="150" height="80" fill="#9fc2d1" />
      <rect x="86" y="198" width="34" height="48" fill="#f2d48a" />
      <rect x="128" y="206" width="30" height="40" fill="#fbf7ee" />
      <rect x="166" y="194" width="40" height="52" fill="#e8b4a0" />
      <rect x="240" y="184" width="82" height="96" fill="#6c4a35" />
      <circle cx="308" cy="234" r="4" fill="#f2d48a" />
      <rect y="276" width="400" height="24" fill="#b4aba0" />
      <path d="M330 276H372L366 248H336Z" fill="#b5694a" />
      <path
        d="M351 248C340 230 344 214 351 206C358 214 362 230 351 248ZM351 248C334 240 330 226 334 216C344 222 350 234 351 248ZM351 248C368 240 372 226 368 216C358 222 352 234 351 248Z"
        fill="#5f8f5a"
      />
    </>
  );
}

function Cat() {
  return (
    <>
      <path d="M24 0H150L118 120H0V30Z" fill="#fff8e8" opacity="0.7" />
      <rect y="250" width="400" height="50" fill="#b9946f" />
      <g fill="#fbf7ee" stroke="#d9cbb3" strokeWidth="2">
        <rect x="120" y="226" width="200" height="28" rx="2" />
        <rect x="132" y="200" width="184" height="28" rx="2" />
        <rect x="124" y="176" width="192" height="26" rx="2" />
      </g>
      <rect x="140" y="208" width="40" height="8" fill="#e8b4a0" />
      <path
        d="M168 168C148 160 132 170 136 186C140 198 156 196 158 186"
        stroke="#e2944d"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="226" cy="156" rx="70" ry="30" fill="#efa45a" />
      <path
        d="M190 132Q196 156 190 180M216 128Q222 156 216 184M242 128Q248 156 242 184"
        stroke="#d27f38"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M262 128L270 96L290 120Z" fill="#efa45a" />
      <path d="M300 122L318 98L322 132Z" fill="#efa45a" />
      <path d="M270 120L273 106L282 117Z" fill="#f5c7a8" />
      <circle cx="294" cy="146" r="32" fill="#f2ad66" />
      <path
        d="M278 146Q284 151 290 146M300 146Q306 151 312 146"
        stroke="#4a3328"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M292 156L296 156L294 159Z" fill="#c9705a" />
      <path
        d="M266 160h-20M268 166h-18M322 160h20M320 166h18"
        stroke="#fff6e6"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse cx="254" cy="182" rx="18" ry="8" fill="#f2ad66" />
    </>
  );
}

function scene(id: ShopPhotoId) {
  switch (id) {
    case "owner":
      return <Owner />;
    case "storefront":
      return <Storefront />;
    case "cat":
      return <Cat />;
  }
}

// 골목 인쇄소 사진을 외부 이미지 없이 4:3 SVG로 그린다. 설명은 쓰는 쪽이
// 붙인다.
export function ShopPhoto({ id }: { id: ShopPhotoId }) {
  const wall = useId();
  const [top, bottom] = walls[id];
  return (
    <svg
      className="shop-photo"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={wall} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${wall})`} />
      {scene(id)}
    </svg>
  );
}
