/**
 * Mongle — 감사 저널 캐릭터 에셋
 *
 * 원본: gratitude-lens/mongle-closet.js (읽기 전용 참조)
 *
 * MVP 범위:
 *   - 기본 캐릭터 SVG (body, sprout, default face)
 *   - 5가지 상태 표정 (happy, focus, proud, cozy, default)
 *   - 10가지 스킨 색상 (테마 발견 시 해금)
 *
 * 후속 작업으로 분리:
 *   - 소품(ACCESSORIES) 착용 시스템
 *   - 방 꾸미기(ROOM_ITEMS)
 *   - MongleCloset UI 컴포넌트
 *
 * SVG viewBox: 0 0 150 112 (원본 좌표계 그대로 유지)
 */

// ─── Constants ────────────────────────────────────────────────────────────────

const INK = "#6E5442";

// ─── Face Expressions ─────────────────────────────────────────────────────────

/**
 * SVG path strings for each face state.
 * These are injected into the base character SVG at render time.
 */
export const FACES: Record<string, string> = {
  /** 기본 표정 — 편안하고 중립적 */
  default: `<circle cx="65" cy="68.5" r="2.6" fill="${INK}"/><circle cx="92" cy="68.5" r="2.6" fill="${INK}"/><path d="M74 76c3 1.5 7 1.5 10 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,

  /** 기쁜 표정 — Savor 선택 후, 긍정적인 렌즈 확인 시 */
  happy: `<path d="M60 69.5c2-3.6 7-3.6 9.4 0M87.2 69.5c2-3.6 7-3.6 9.4 0" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/><path d="M73.5 76c3.4 3.4 8.6 3.4 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,

  /** 집중 표정 — Reframe(CBT) 방향 선택 시, 성찰 질문 화면 */
  focus: `<circle cx="65" cy="68.5" r="2.6" fill="${INK}"/><circle cx="92" cy="68.5" r="2.6" fill="${INK}"/><path d="M58.5 60.5l9 2.2M98.5 60.5l-9 2.2" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M75.5 78.2q1.8-1.6 3.6 0t3.6 0" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>`,

  /** 뿌듯한 표정 — 완료/마무리 렌즈 확인 시, 발견 해금 시 */
  proud: `<circle cx="65" cy="68" r="2.7" fill="${INK}"/><circle cx="92" cy="68" r="2.7" fill="${INK}"/><path d="M66.2 66.6l1-.9M93.2 66.6l1-.9" stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round"/><path d="M73 75.5c3.6 4.4 9.4 4.4 13 0Z" fill="#B97462" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`,

  /** 아늑한 표정 — 쉼/여유 렌즈 확인 시 */
  cozy: `<path d="M60 67.5c3 3 7 3 10 0M87 67.5c3 3 7 3 10 0" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/><path d="M75 77c3 2 6 2 8 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`,

  // 감정 카드 네 장의 표정 (lib/emotions.ts EMOTION_FAMILIES의 key와 같다)
  energized: `<circle cx="65" cy="67.5" r="3.1" fill="${INK}"/><circle cx="92" cy="67.5" r="3.1" fill="${INK}"/><path d="M66.2 66l1-.9M93.2 66l1-.9" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round"/><path d="M71 74.5c2.6 8 13.4 8 16 0Z" fill="#B97462" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M27 30l-7-7M39 19l-3-9M124 30l7-7M112 19l3-9" fill="none" stroke="#D9A441" stroke-width="2.6" stroke-linecap="round"/>`,
  calm: `<path d="M59.5 67.5c3 3.2 7.5 3.2 10.5 0M87 67.5c3 3.2 7.5 3.2 10.5 0" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/><path d="M74.5 76c3 2.4 6 2.4 9 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M127 32c-5-3.6-7.6-6-7.6-9a3.8 3.8 0 0 1 7.6-1.4 3.8 3.8 0 0 1 7.6 1.4c0 3-2.6 5.4-7.6 9Z" fill="#A9C092" stroke="#70824E" stroke-width="1.6" stroke-linejoin="round"/>`,
  tense: `<circle cx="65" cy="69.5" r="2.3" fill="${INK}"/><circle cx="92" cy="69.5" r="2.3" fill="${INK}"/><path d="M58.5 63.5l9-3.4M98.5 63.5l-9-3.4" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/><path d="M71.5 78l3-2.4 3 2.4 3-2.4 3 2.4 3-2.4" fill="none" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M111 50c3.4 4.4 4.6 6.4 4.6 8.4a4.6 4.6 0 0 1-9.2 0c0-2 1.2-4 4.6-8.4Z" fill="#BFD6E8" stroke="#7C9BB5" stroke-width="1.4" stroke-linejoin="round"/><path d="M24 34l5-5-5-5 5-5M126 34l5-5-5-5 5-5" fill="none" stroke="#A67BA4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  low: `<path d="M59.5 70c3-2.6 7.5-2.6 10.5 0M87 70c3-2.6 7.5-2.6 10.5 0" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/><path d="M74 80c3-3 7-3 10 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M99.5 74c3 4 4.2 5.8 4.2 7.6a4.2 4.2 0 0 1-8.4 0c0-1.8 1.2-3.6 4.2-7.6Z" fill="#9CB8D3"/>`,
};

export type MongleFace = keyof typeof FACES;

// ─── Skins ────────────────────────────────────────────────────────────────────

export interface MongleSkin {
  /** Matches DiscoveryTheme.id — empty string = default */
  id: string;
  name: string;
  /** Three gradient stop colors [top, mid, bottom] */
  stops: [string, string, string];
}

export const SKINS: MongleSkin[] = [
  { id: "",        name: "Cream Mongle",  stops: ["#FFF9E9", "#F8DEC0", "#F2CDAA"] },
  { id: "talk",    name: "Peach Mongle",    stops: ["#FFF0EA", "#F8D2C6", "#F0B7A8"] },
  { id: "together",name: "Sunshine Mongle",      stops: ["#FFF8DA", "#F6E3A3", "#EDD07E"] },
  { id: "warmth",  name: "Rose Mongle",      stops: ["#FFF0F3", "#F6D3DB", "#EDB8C5"] },
  { id: "giving",  name: "Apricot Mongle",      stops: ["#FFF2E0", "#F8D7AF", "#F0BF8E"] },
  { id: "focus",   name: "Sprout Mongle",      stops: ["#F5F9EA", "#DDE7C6", "#C6D5A8"] },
  { id: "explore", name: "Sky Mongle",      stops: ["#EFF6FC", "#D1E2F0", "#B7CFE5"] },
  { id: "joy",     name: "Lavender Mongle",    stops: ["#F7F2FC", "#E0D6EF", "#CCBEE4"] },
  { id: "rest",    name: "Mint Mongle",      stops: ["#EFF9F2", "#D1E9D8", "#B6DAC2"] },
  { id: "self",    name: "Latte Mongle",      stops: ["#FBF4EB", "#EBD8C4", "#DDC3A8"] },
];

/** Returns skin config by theme ID, falls back to default */
export function getSkin(themeId: string): MongleSkin {
  return SKINS.find((s) => s.id === themeId) ?? SKINS[0];
}

// ─── Face selection helper ────────────────────────────────────────────────────

/**
 * Which face to show based on the confirmed lens ID.
 * Covers the most common associations; unrecognised lenses get "default".
 */
const FACE_BY_LENS: Record<string, MongleFace> = {
  // happy
  "relationship.shared_energy":    "happy",
  "relationship.shared_presence":  "happy",
  "relationship.shared_discovery": "happy",
  "activity.savoring":             "happy",
  "activity.sensory_pleasure":     "happy",
  "emotion.anticipation":          "happy",
  "value.belonging":               "happy",
  "activity.growth":               "happy",
  "environment.atmosphere":        "happy",
  // proud
  "activity.completion":           "proud",
  "activity.incremental_progress": "proud",
  "value.recognition":             "proud",
  "self.courage":                  "proud",
  "value.contribution":            "proud",
  // focus
  "activity.absorption":           "focus",
  "environment.focus":             "focus",
  "sris.reflection":               "focus",
  // cozy
  "environment.familiarity":       "cozy",
  "environment.nature":            "cozy",
  "value.balance":                 "cozy",
  "value.time_margin":             "cozy",
  "environment.eased_routine":     "cozy",
  "emotion.relief":                "cozy",
  "self.support":                  "cozy",
  "self.compassion":               "cozy",
};

export function faceForLens(lensId: string): MongleFace {
  return FACE_BY_LENS[lensId] ?? "default";
}

/**
 * Face to show on the direction selection screen based on mood.
 * Keeps the character reactive without needing a lens yet.
 */
export function faceForMood(mood: string): MongleFace {
  switch (mood) {
    case "Happy":
    case "Hopeful":
    case "Energetic":
      return "happy";
    case "Calm":
      return "cozy";
    case "Anxious":
    case "Overwhelmed":
      return "focus";
    default:
      return "default";
  }
}

// ─── SVG Builder ──────────────────────────────────────────────────────────────

/**
 * Builds the complete Mongle SVG string.
 *
 * @param face       — expression to render (default: "default")
 * @param skinId     — theme ID for body color (default: "" = cream)
 * @param showSprout — show the sprout on top of the head (default: true)
 * @param className  — additional CSS class on the root <svg> element
 */
export function buildMongleSvg({
  face = "default",
  skinId = "",
  showSprout = true,
  className = "",
}: {
  face?: MongleFace;
  skinId?: string;
  showSprout?: boolean;
  className?: string;
} = {}): string {
  const skin = getSkin(skinId);
  const [stop0, stop1, stop2] = skin.stops;
  const gradId = `mg-body-${skinId || "default"}`;
  const faceStr = FACES[face] ?? FACES.default;

  const sprout = showSprout
    ? `<!-- sprout -->
      <path d="M79 28c0-8-6-14-6-14s-1 8 6 14Z" fill="#8DB87A" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M79 28c0-8 6-14 6-14s1 8-6 14Z" fill="#A5CC90" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
      <line x1="79" y1="14" x2="79" y2="28" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`
    : "";

  return `<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 150 112"
  aria-label="Mongle character"
  class="${className}"
>
  <defs>
    <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%"   stop-color="${stop0}"/>
      <stop offset="50%"  stop-color="${stop1}"/>
      <stop offset="100%" stop-color="${stop2}"/>
    </linearGradient>
  </defs>

  <!-- body -->
  <ellipse cx="75" cy="80" rx="42" ry="30" fill="url(#${gradId})" stroke="${INK}" stroke-width="2.2"/>

  <!-- head -->
  <circle cx="79" cy="58" r="28" fill="url(#${gradId})" stroke="${INK}" stroke-width="2.2"/>

  <!-- ear left -->
  <ellipse cx="55" cy="38" rx="9" ry="12" fill="url(#${gradId})" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="55" cy="39" rx="5" ry="7"  fill="#F2CDAA"/>

  <!-- ear right -->
  <ellipse cx="103" cy="38" rx="9" ry="12" fill="url(#${gradId})" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="103" cy="39" rx="5" ry="7"  fill="#F2CDAA"/>

  ${sprout}

  <!-- face -->
  ${faceStr}

  <!-- nose -->
  <ellipse cx="79" cy="73" rx="3.5" ry="2.4" fill="${INK}"/>

  <!-- cheek blush left -->
  <ellipse cx="57" cy="76" rx="7" ry="4" fill="#F2A9A9" opacity="0.55"/>
  <!-- cheek blush right -->
  <ellipse cx="101" cy="76" rx="7" ry="4" fill="#F2A9A9" opacity="0.55"/>

  <!-- arms -->
  <path d="M37 80 Q22 75 24 90" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  <path d="M113 80 Q128 75 126 90" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  <path d="M37 80 Q22 75 24 90" fill="none" stroke="url(#${gradId})" stroke-width="3.6" stroke-linecap="round"/>
  <path d="M113 80 Q128 75 126 90" fill="none" stroke="url(#${gradId})" stroke-width="3.6" stroke-linecap="round"/>

  <!-- feet -->
  <ellipse cx="62" cy="107" rx="13" ry="6" fill="url(#${gradId})" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="96" cy="107" rx="13" ry="6" fill="url(#${gradId})" stroke="${INK}" stroke-width="2"/>
</svg>`;
}
