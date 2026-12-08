import { useId } from "react";

export type CabinPhotoId =
  | "dawn-lake"
  | "cabin-mist"
  | "birch-path"
  | "pier"
  | "ridge-sunrise"
  | "campfire"
  | "night-sky"
  | "snow-cabin";

// 하늘 위쪽과 지평선 쪽 색. 사진이라서 사이트 테마와 관계없이 같은 색을 쓴다.
const skies: Record<CabinPhotoId, readonly [string, string]> = {
  "dawn-lake": ["#f6d8c4", "#d6e6ec"],
  "cabin-mist": ["#c9d6dc", "#e6ecee"],
  "birch-path": ["#e3ece4", "#f4f1e6"],
  pier: ["#dfe9ef", "#f3efe6"],
  "ridge-sunrise": ["#f9e2b4", "#f3ad86"],
  campfire: ["#4f5d7e", "#e8a87c"],
  "night-sky": ["#121a30", "#2c3a5c"],
  "snow-cabin": ["#dfe7ef", "#f4f6f8"],
};

function Mist({ y, width = 180 }: { y: number; width?: number }) {
  return (
    <g className="cabin-photo-mist" fill="#fff" opacity="0.55">
      <ellipse cx="120" cy={y} rx={width} ry="12" />
      <ellipse cx="300" cy={y - 14} rx={width * 0.7} ry="8" />
    </g>
  );
}

function DawnLake() {
  return (
    <>
      <circle cx="282" cy="118" r="22" fill="#fff3dc" />
      <path
        d="M0 170L60 122L112 150L182 96L252 146L322 110L400 150V204H0Z"
        fill="#a9bfc6"
      />
      <path
        d="M0 192L82 162L162 186L242 156L330 184L400 166V206H0Z"
        fill="#7d9ea4"
      />
      <rect y="200" width="400" height="100" fill="#9fbfca" />
      <path
        d="M262 228h44M252 246h64M270 264h28"
        stroke="#fff6e6"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.7"
      />
      <Mist y={206} width={200} />
    </>
  );
}

function CabinMist() {
  return (
    <>
      <path
        d="M0 196L50 150L96 182L150 138L214 176L280 134L346 172L400 146V230H0Z"
        fill="#a3b7b5"
      />
      <rect y="220" width="400" height="80" fill="#6f8f7c" />
      <path
        d="M24 232L46 170L68 232ZM62 232L90 148L118 232ZM304 232L334 140L364 232ZM350 232L372 178L394 232Z"
        fill="#4f6f5f"
      />
      <path d="M138 158L210 104L282 158Z" fill="#4f3b2f" />
      <rect x="244" y="112" width="12" height="30" fill="#4f3b2f" />
      <rect x="150" y="152" width="120" height="80" fill="#7a5a43" />
      <rect x="166" y="172" width="26" height="22" rx="2" fill="#f6cf7a" />
      <rect x="228" y="172" width="26" height="22" rx="2" fill="#f6cf7a" />
      <rect x="200" y="190" width="20" height="42" fill="#4a3527" />
      <Mist y={234} />
    </>
  );
}

function BirchPath() {
  return (
    <>
      <ellipse cx="80" cy="40" rx="110" ry="54" fill="#bcd29a" opacity="0.8" />
      <ellipse cx="330" cy="30" rx="120" ry="58" fill="#c8da9f" opacity="0.8" />
      <rect y="200" width="400" height="100" fill="#8fae7f" />
      <path d="M150 300Q196 244 200 200H214Q226 244 272 300Z" fill="#d8c39f" />
      <g fill="#f7f5ef">
        <rect x="38" y="0" width="16" height="236" />
        <rect x="96" y="0" width="10" height="216" />
        <rect x="140" y="20" width="8" height="190" />
        <rect x="300" y="0" width="18" height="246" />
        <rect x="352" y="0" width="11" height="222" />
      </g>
      <path
        d="M38 60h9v3h-9zM44 120h10v3h-10zM38 176h8v3h-8zM96 90h6v2h-6zM100 150h6v2h-6zM140 70h5v2h-5zM300 44h11v3h-11zM306 110h12v3h-12zM300 190h9v3h-9zM352 80h7v2h-7zM356 160h7v2h-7z"
        fill="#3b3a36"
      />
      <Mist y={196} width={150} />
    </>
  );
}

function Pier() {
  return (
    <>
      <path
        d="M0 160L70 132L140 152L220 120L300 150L400 128V176H0Z"
        fill="#b5c7c9"
      />
      <rect y="170" width="400" height="130" fill="#8fb3c0" />
      <path d="M150 300H250L216 186H196Z" fill="#8a6a50" />
      <path
        d="M162 270H240M172 240H230M182 214H222M190 196H218"
        stroke="#6d523d"
        strokeWidth="3"
      />
      <path
        d="M262 228Q292 246 334 228L326 242Q294 256 270 242Z"
        fill="#c9705a"
      />
      <path
        d="M270 252h56M226 280h40M104 220h40"
        stroke="#e9f2f4"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.6"
      />
      <Mist y={174} />
    </>
  );
}

function RidgeSunrise() {
  return (
    <>
      <circle cx="200" cy="150" r="34" fill="#ffe8b8" />
      <path
        d="M0 180L70 140L130 166L200 122L270 160L340 130L400 160V300H0Z"
        fill="#c56d52"
      />
      <path
        d="M0 222L90 186L170 216L260 180L340 210L400 196V300H0Z"
        fill="#9c4a3c"
      />
      <path
        d="M20 300L40 246L60 300ZM62 300L86 232L110 300ZM300 300L326 238L352 300ZM344 300L366 252L388 300Z"
        fill="#6e3a30"
      />
      <g className="cabin-photo-mist" fill="#fff3e0" opacity="0.5">
        <ellipse cx="140" cy="196" rx="170" ry="10" />
        <ellipse cx="300" cy="182" rx="120" ry="7" />
      </g>
    </>
  );
}

function Campfire() {
  return (
    <>
      <path
        d="M0 196L80 160L150 184L236 150L320 182L400 158V230H0Z"
        fill="#3d4a5c"
      />
      <rect y="214" width="400" height="86" fill="#4c5a46" />
      <circle cx="200" cy="240" r="70" fill="#ffcf7a" opacity="0.18" />
      <path
        d="M170 256L230 240M170 240L230 256"
        stroke="#5a3b28"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M200 246Q180 218 196 190Q200 208 210 198Q224 222 200 246Z"
        fill="#f2a43a"
      />
      <path
        d="M200 246Q192 228 200 212Q206 224 211 224Q212 236 200 246Z"
        fill="#ffd77a"
      />
      <g fill="#8a6a50">
        <path d="M86 196H110L118 240H96Z" />
        <rect x="90" y="236" width="48" height="8" rx="2" />
        <rect x="94" y="244" width="6" height="18" />
        <rect x="128" y="244" width="6" height="18" />
        <path d="M290 196H314L304 240H282Z" />
        <rect x="262" y="236" width="48" height="8" rx="2" />
        <rect x="266" y="244" width="6" height="18" />
        <rect x="300" y="244" width="6" height="18" />
      </g>
    </>
  );
}

function NightSky() {
  return (
    <>
      <path
        d="M30 40h0M70 22h0M110 62h0M150 30h0M190 74h0M238 26h0M278 54h0M330 112h0M370 66h0M52 102h0M128 116h0M214 120h0M300 150h0M360 128h0M90 152h0M250 160h0"
        stroke="#fff"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="320" cy="64" r="20" fill="#f4ecd0" />
      <circle cx="330" cy="58" r="18" fill="#19223d" />
      <path
        d="M0 214L76 182L150 204L230 176L316 202L400 184V300H0Z"
        fill="#1b2438"
      />
      <path d="M118 210L180 166L242 210Z" fill="#0e1424" />
      <rect x="128" y="206" width="104" height="60" fill="#10172a" />
      <rect x="146" y="222" width="20" height="18" rx="2" fill="#f6cf7a" />
      <rect x="196" y="222" width="20" height="18" rx="2" fill="#f6cf7a" />
      <path
        d="M290 270L312 196L334 270ZM330 270L348 220L366 270ZM30 270L50 210L70 270Z"
        fill="#0e1424"
      />
    </>
  );
}

function SnowCabin() {
  return (
    <>
      <path
        d="M0 190L70 150L140 176L220 140L300 172L400 146V230H0Z"
        fill="#c9d6df"
      />
      <path
        d="M20 220L42 160L64 220ZM330 220L354 150L378 220Z"
        fill="#8ea3b0"
      />
      <rect y="214" width="400" height="86" fill="#f7f9fb" />
      <path d="M120 162L200 106L280 162Z" fill="#5a4334" />
      <rect x="130" y="156" width="140" height="70" fill="#8a6248" />
      <path d="M110 162L200 98L290 162L280 170L200 114L120 170Z" fill="#fff" />
      <path
        d="M128 170l4 14l4-14ZM150 170l3 10l3-10ZM176 170l4 16l4-16ZM222 170l3 11l3-11ZM246 170l4 15l4-15ZM266 170l3 9l3-9Z"
        fill="#dceaf5"
      />
      <rect x="150" y="186" width="26" height="22" rx="2" fill="#f6cf7a" />
      <rect x="224" y="186" width="26" height="22" rx="2" fill="#f6cf7a" />
      <path
        d="M40 40h0M96 76h0M150 30h0M214 60h0M268 24h0M326 70h0M372 36h0M60 120h0M300 110h0"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </>
  );
}

function scene(id: CabinPhotoId) {
  switch (id) {
    case "dawn-lake":
      return <DawnLake />;
    case "cabin-mist":
      return <CabinMist />;
    case "birch-path":
      return <BirchPath />;
    case "pier":
      return <Pier />;
    case "ridge-sunrise":
      return <RidgeSunrise />;
    case "campfire":
      return <Campfire />;
    case "night-sky":
      return <NightSky />;
    case "snow-cabin":
      return <SnowCabin />;
  }
}

// 산장 사진첩의 사진을 외부 이미지 없이 SVG로 그린다. 설명은 감싸는 쪽이 붙인다.
export function CabinPhoto({ id }: { id: CabinPhotoId }) {
  const sky = useId();
  const [top, horizon] = skies[id];
  return (
    <svg
      className="cabin-photo"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.7" stopColor={horizon} />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${sky})`} />
      {scene(id)}
    </svg>
  );
}
