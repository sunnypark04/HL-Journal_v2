/**
 * 몽글 꾸미기 — 감사 렌즈마다 얻는 소품과, 기록한 날 수에 따라 열리는 방 꾸미기
 *
 * 원본: gratitude-lens/mongle-closet.js (그림과 규칙을 그대로 옮김)
 * 소품은 확인한 렌즈(SavorResult.lensId)에서 다시 계산하므로 따로 저장하지 않는다.
 * 무엇을 입고 놓을지만 MongleProfile에 저장한다.
 * 그림은 몽글 SVG(viewBox 0 0 150 112)와 같은 좌표계에 그린다.
 */

import { FACES, getSkin } from "@/lib/mongle";

export interface Accessory {
  id: string;
  name: string;
  slot: "face" | "neck" | "head" | "hand" | "back" | "cheek";
  face?: string;
  /** 새싹을 가리는 모자 */
  hidesSprout?: boolean;
  line: string;
  hint: string;
  lenses: string[];
  front?: string;
  back?: string;
}

export interface RoomItem {
  id: string;
  /** 서로 다른 기록 날짜 수 */
  days: number;
  name: string;
  line: string;
  svg: string;
}

const INK = "#6E5442";
const line = (width = 1.9): string => `stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;

function flower(x: number, y: number, color: string, size = 3.1): string {
  const petals = [0, 72, 144, 216, 288].map((deg) => {
    const rad = (deg - 90) * Math.PI / 180;
    return `<circle cx="${(x + Math.cos(rad) * size).toFixed(1)}" cy="${(y + Math.sin(rad) * size).toFixed(1)}" r="${size}" fill="${color}" ${line(1.2)}/>`;
  }).join("");
  return `${petals}<circle cx="${x}" cy="${y}" r="${(size * 0.62).toFixed(1)}" fill="#F3C969" ${line(1.1)}/>`;
}

const sparkle = (x: number, y: number, r: number): string => `<path d="M${x} ${y - r}l${r * 0.28} ${r * 0.72} ${r * 0.72} ${r * 0.28}-${r * 0.72} ${r * 0.28}-${r * 0.28} ${r * 0.72}-${r * 0.28}-${r * 0.72}-${r * 0.72}-${r * 0.28} ${r * 0.72}-${r * 0.28}Z" fill="#F3C969" stroke="#B48A3C" stroke-width="1" stroke-linejoin="round"/>`;

// face: 몽글 표정 바꾸기, hidesSprout: 새싹을 가리는 모자
export const ACCESSORIES: Accessory[] = [
  {
    id: "focus_glasses", name: "Focus glasses and pencil", slot: "face", face: "focus",
    line: "For a day when I was lost in one thing",
    hint: "Opens when you write about a moment of being absorbed or making steady progress",
    lenses: ["activity.absorption", "environment.focus", "activity.incremental_progress"],
    front: `<g class="acc-pencil" transform="rotate(-32 118 38)">
        <rect x="103" y="34.5" width="27" height="7" rx="1.6" fill="#F3C969" ${line(1.8)}/>
        <path d="M130 34.5l8 3.5-8 3.5Z" fill="#F7E3C6" ${line(1.8)}/>
        <path d="M135.6 37l2.4 1-2.4 1Z" fill="#5E4838"/>
        <rect x="98.5" y="34.5" width="5.5" height="7" rx="1.6" fill="#EFA3A0" ${line(1.8)}/>
      </g>
      <circle cx="65" cy="68" r="9.5" fill="#FFFFFF" fill-opacity=".28" stroke="#5E4838" stroke-width="2.2"/>
      <circle cx="92" cy="68" r="9.5" fill="#FFFFFF" fill-opacity=".28" stroke="#5E4838" stroke-width="2.2"/>
      <path d="M74.6 66.5q3.9-2.6 7.8 0M55.6 65.5l-9-3.2M101.4 65.5l9-3.2" fill="none" stroke="#5E4838" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M59.5 63.6l2.6-2.2M86.5 63.6l2.6-2.2" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  {
    id: "star_medal", name: "Shiny star medal", slot: "neck", face: "proud",
    line: "A medal for a day when I finished something or was recognized",
    hint: "Opens when you write about a moment of finishing something or being recognized",
    lenses: ["activity.completion", "value.recognition"],
    front: `<path d="M69 82l10 12 10-12" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M69 82l10 12 10-12" fill="none" stroke="#8FB0D6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="79" cy="97" r="7.2" fill="#F3C969" ${line(1.9)}/>
      <path d="M79 92.4l1.4 2.9 3.2.4-2.3 2.2.6 3.1-2.9-1.5-2.9 1.5.6-3.1-2.3-2.2 3.2-.4Z" fill="#FFF6D8" stroke="#B48A3C" stroke-width=".9" stroke-linejoin="round"/>`,
  },
  {
    id: "sprout_bloom", name: "Sprout in bloom", slot: "head", face: "happy",
    line: "The sprout bloomed on a day when I learned and grew",
    hint: "Opens when you write about a moment of learning or growing",
    lenses: ["activity.growth"],
    front: flower(78, 4, "#F5B8C4", 4),
  },
  {
    id: "teacup", name: "Warm teacup", slot: "hand", face: "happy",
    line: "A teacup for a day when I took things slowly",
    hint: "Opens when you write about a day when you enjoyed a good moment slowly",
    lenses: ["activity.savoring", "activity.sensory_pleasure"],
    front: `<path d="M134 64c-2-2.5 2-3.5 0-6.5M140.5 64c-2-2.5 2-3.5 0-6.5" fill="none" stroke="#C4A385" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M129 68.5h17v6a8.5 8.5 0 0 1-17 0Z" fill="#FFFDF7" ${line()}/>
      <path d="M146 71a3.6 3.6 0 0 1 0 7.2" fill="none" ${line()}/>
      <path d="M132.5 73.5h10" stroke="#E8B69F" stroke-width="2.4" stroke-linecap="round"/>`,
  },
  {
    id: "polaroid", name: "Memory camera", slot: "hand",
    line: "A camera for a day when I brought back a good memory",
    hint: "Opens when you write about a moment of remembering good times",
    lenses: ["activity.reminiscence"],
    front: `<rect x="127" y="68.5" width="8" height="4.5" rx="1.5" fill="#CFDCE6" ${line(1.7)}/>
      <rect x="124" y="72" width="25" height="18" rx="3.5" fill="#CFDCE6" ${line()}/>
      <circle cx="137.5" cy="81" r="5.6" fill="#FFFDF7" ${line(1.8)}/>
      <circle cx="137.5" cy="81" r="2.4" fill="#8FA9C2"/>
      <circle cx="145" cy="75.5" r="1.4" fill="#EFA3A0"/>`,
  },
  {
    id: "heart_balloon", name: "Heart balloon", slot: "hand", face: "happy",
    line: "A balloon for a day when I shared my heart with someone",
    hint: "Opens when you write about time with other people",
    lenses: ["relationship.open_conversation", "relationship.being_understood", "relationship.mutual_attention", "relationship.shared_presence", "relationship.authenticity", "relationship.shared_energy"],
    front: `<path d="M17 71c-4-8 2-15-3-25" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M14 46c-8-5-12-10-12-15a6 6 0 0 1 12-2.5 6 6 0 0 1 12 2.5c0 5-4 10-12 15Z" fill="#F2A9A9" ${line()}/>
      <path d="M6.8 30.6a3.6 3.6 0 0 1 3.4-2.6" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  {
    id: "explorer_hat", name: "Explorer hat", slot: "head",
    line: "A hat for a day when I saw somewhere new or felt excited",
    hint: "Opens when you write about a new experience or something you look forward to",
    lenses: ["relationship.shared_discovery", "environment.discovery", "emotion.anticipation"],
    front: `<g transform="rotate(-12 56 32)">
        <ellipse cx="56" cy="34" rx="26" ry="6.2" fill="#D9B98A" ${line(2)}/>
        <path d="M41 33.5c0-12 6-19 15-19s15 7 15 19" fill="#E9D0A3" ${line(2)}/>
        <path d="M41.6 29.6c9.5 3 19.5 3 28.8 0" fill="none" stroke="#7C9067" stroke-width="4" stroke-linecap="round"/>
        <path d="M66 24c4-6 9-7 12-5-2 4-6 6-12 5Z" fill="#A7B877" ${line(1.3)}/>
      </g>`,
  },
  {
    id: "ribbon_bow", name: "Reconnecting ribbon", slot: "head",
    line: "A ribbon for a day when I reconnected or belonged",
    hint: "Opens when you write about a moment of getting back in touch or belonging",
    lenses: ["relationship.reconnection", "value.belonging"],
    front: `<g transform="rotate(14 113 31)">
        <path d="M111 33l-4 9M115 33l4 9" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M111 33l-4 9M115 33l4 9" stroke="#E58E8E" stroke-width="2" stroke-linecap="round"/>
        <path d="M113 31c-6-7-15-8-15-1s9 6 15 1Z" fill="#F2A9A9" ${line(1.8)}/>
        <path d="M113 31c6-7 15-8 15-1s-9 6-15 1Z" fill="#F2A9A9" ${line(1.8)}/>
        <circle cx="113" cy="31" r="3" fill="#E58E8E" ${line(1.6)}/>
      </g>`,
  },
  {
    id: "cozy_scarf", name: "Cozy scarf", slot: "neck", face: "happy",
    line: "A scarf for a day when I received someone's care and effort",
    hint: "Opens when you write about care or help that someone gave you",
    lenses: ["relationship.being_remembered", "relationship.time_given", "value.receiving_care", "value.practical_help", "value.care"],
    front: `<path d="M98 88l3 16 9-2-3-15Z" fill="#E8B69F" ${line()}/>
      <path d="M101.6 104l.5 3M105 103.3l.6 3M108.4 102.6l.6 3" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M38 84c22 9 58 9 80-1" fill="none" stroke="${INK}" stroke-width="11.5" stroke-linecap="round"/>
      <path d="M38 84c22 9 58 9 80-1" fill="none" stroke="#E8B69F" stroke-width="7.8" stroke-linecap="round"/>
      <path d="M50 84v5M62 86.4v5M74 87.6v5M86 87.6v5M98 86.2v5M109 83.6v5" stroke="#F7DCCB" stroke-width="2.2" stroke-linecap="round"/>`,
  },
  {
    id: "watering_can", name: "Little watering can", slot: "hand", face: "proud",
    line: "A watering can for a day when I helped someone",
    hint: "Opens when you write about a moment when you helped someone",
    lenses: ["value.contribution"],
    front: `<path d="M142 78l10-8" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/>
      <path d="M142 78l10-8" stroke="#B9C79C" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M129.5 74c0-6 11-6 11 0" fill="none" ${line()}/>
      <path d="M127 74h16l-1.5 13a2 2 0 0 1-2 1.8h-9a2 2 0 0 1-2-1.8Z" fill="#B9C79C" ${line()}/>
      <path d="M130 80.5h10" stroke="#F4F7EC" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M155.5 72.5v2.6M158.5 76.5v2.6M155 80v2.6" stroke="#8FB3D6" stroke-width="1.8" stroke-linecap="round"/>`,
  },
  {
    id: "flower_crown", name: "Wildflower crown", slot: "head", face: "happy",
    line: "A crown for a day when I leaned on nature or the mood of a place",
    hint: "Opens when you write about nature or the mood of a place",
    lenses: ["environment.nature", "environment.atmosphere"],
    front: `<path d="M45 30c4-2 7-4 9-7M60 23c3-1 5-2 7-3M95 21c3 1 6 2 8 4M110 27c3 2 6 3 8 6" fill="none" stroke="#70824E" stroke-width="2" stroke-linecap="round"/>
      ${flower(42, 33, "#F5B8C4")}${flower(56, 25, "#FFF3C4")}${flower(67, 21, "#C9BED9")}
      ${flower(91, 20, "#F5B8C4")}${flower(106, 25, "#C9BED9")}${flower(120, 33, "#FFF3C4")}`,
  },
  {
    id: "nightcap", name: "Cozy nightcap", slot: "head", face: "cozy", hidesSprout: true,
    line: "A nightcap for a day when I could relax and rest",
    hint: "Opens when you write about relief or a familiar comfort",
    lenses: ["environment.familiarity", "environment.eased_routine", "emotion.relief", "value.time_margin"],
    front: `<path d="M47 33C50 11 84 0 107 11c12 6 21 18 23 33-6-8-13-14-23-15Z" fill="#C9BED9" ${line(2)}/>
      <path d="M60 18l2 1M80 10l2 .6M98 14l1.6 1.4M112 22l1.4 1.6" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M45 33.5c20-7.5 43-8.5 63-4" fill="none" stroke="${INK}" stroke-width="8.6" stroke-linecap="round"/>
      <path d="M45 33.5c20-7.5 43-8.5 63-4" fill="none" stroke="#FFF8EC" stroke-width="5.4" stroke-linecap="round"/>
      <circle cx="130.5" cy="46" r="5.4" fill="#FFFDF7" ${line(1.8)}/>`,
  },
  {
    id: "hero_cape", name: "Cape of courage", slot: "back", face: "proud",
    line: "A cape for a day when I took a step even though I was nervous",
    hint: "Opens when you write about a moment when you were brave",
    lenses: ["self.courage"],
    back: `<path d="M40 58C18 72 6 94 3 110c13-6 25-6 37 0 12-5 24-5 36 0 12-5 24-5 36 0 12-6 25-6 38 0-3-16-15-38-37-52Z" fill="#E58E8E" ${line(2)}/>
      <path d="M14 96c2-9 7-18 13-25M139 96c-2-9-7-18-13-25" fill="none" stroke="#F4B9B9" stroke-width="2" stroke-linecap="round"/>`,
    front: `<path d="M47 81q16 8 29 7M111 81q-16 8-29 7" fill="none" stroke="#E58E8E" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="79" cy="88" r="3.8" fill="#F3C969" ${line(1.7)}/>`,
  },
  {
    id: "leaf_umbrella", name: "Leaf umbrella", slot: "hand",
    line: "An umbrella for a day when I paused and kept my own pace",
    hint: "Opens when you write about a short pause or a choice of your own",
    lenses: ["value.balance", "value.choice"],
    front: `<path d="M17 71c1-12 4-26 9-40" fill="none" stroke="#70824E" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M1 36C5 16 40 9 55 27c-12-4-21-2-29 4-8-3-17-1-25 5Z" fill="#A7B877" stroke="#70824E" stroke-width="2" stroke-linejoin="round"/>
      <path d="M26 31c-2-6-6-11-10-14M26 31c4-6 10-9 16-10" fill="none" stroke="#70824E" stroke-width="1.4" stroke-linecap="round"/>`,
  },
  {
    id: "heart_patch", name: "Heart bandage", slot: "cheek",
    line: "A bandage for a day when I comforted a hurting heart",
    hint: "Opens when you write about a hard day",
    lenses: ["self.compassion", "self.support", "emotion.mixed"],
    front: `<g transform="rotate(-18 103 77)">
        <rect x="94" y="73" width="18" height="8" rx="4" fill="#F6DDBF" ${line(1.5)}/>
        <rect x="100" y="73.8" width="6" height="6.4" fill="#EFCFAA"/>
        <path d="M103 79.2c-2-1.4-3-2.6-3-3.7a1.5 1.5 0 0 1 3-.6 1.5 1.5 0 0 1 3 .6c0 1.1-1 2.3-3 3.7Z" fill="#E58E8E"/>
      </g>`,
  },
  {
    id: "sparkle", name: "Sparkle sticker", slot: "cheek", face: "happy",
    line: "A sparkle for a day when I collected one more thank-you",
    hint: "Opens when you write a diary entry",
    lenses: [],
    front: `${sparkle(126, 27, 6)}${sparkle(137, 42, 3.6)}${sparkle(28, 33, 3.6)}`,
  },
];

const BY_ID: Record<string, Accessory> = Object.fromEntries(ACCESSORIES.map((item) => [item.id, item]));
const BY_LENS: Record<string, string> = {};
ACCESSORIES.forEach((item) => item.lenses.forEach((lens) => { BY_LENS[lens] = item.id; }));

// 누적 기록 일수(서로 다른 날짜 수)에 따라 열리는 방 꾸미기. 연속 기록을 요구하지 않아 하루 빠져도 부담이 없다.
export const ROOM_ITEMS: RoomItem[] = [
  {
    id: "garland", days: 3, name: "Memo garland", line: "A gift for day 3",
    svg: `<svg viewBox="0 0 112 40" aria-hidden="true"><path d="M2 5Q56 30 110 5" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      <g ${line(1.5)}><rect x="12" y="10" width="13" height="15" rx="1.5" fill="#F5D3D0" transform="rotate(-8 18 17)"/><rect x="34" y="16" width="13" height="15" rx="1.5" fill="#FFF0BE" transform="rotate(5 40 23)"/><rect x="58" y="17.5" width="13" height="15" rx="1.5" fill="#DCE6C8" transform="rotate(-4 64 25)"/><rect x="82" y="13" width="13" height="15" rx="1.5" fill="#D9E3EF" transform="rotate(7 88 20)"/></g>
      <path d="M15 14h7M37 20.5h7M61 22h7M85 17h7" stroke="${INK}" stroke-width="1" stroke-linecap="round" opacity=".55"/></svg>`,
  },
  {
    id: "rug", days: 5, name: "Mongle rug", line: "A gift for day 5",
    svg: `<svg viewBox="0 0 220 40" aria-hidden="true"><path d="M8 20h-6M8 14l-5-2M8 26l-5 2M212 20h6M212 14l5-2M212 26l5 2" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      <ellipse cx="110" cy="20" rx="102" ry="16" fill="#EDCDB8" ${line(1.7)}/>
      <ellipse cx="110" cy="20" rx="84" ry="10.5" fill="none" stroke="#FFF4E8" stroke-width="2.4" stroke-dasharray="6 5"/>
      <ellipse cx="110" cy="20" rx="58" ry="6" fill="#F4DCCB"/></svg>`,
  },
  {
    id: "string_lights", days: 7, name: "Twinkle lights", line: "A gift for day 7",
    svg: `<svg viewBox="0 0 124 38" aria-hidden="true"><path d="M2 4C24 26 44 28 62 16S100 6 122 22" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round"/>
      <g class="room-bulbs" ${line(1.3)}><ellipse cx="14" cy="17" rx="3.6" ry="5" fill="#F7DB8C"/><ellipse cx="33" cy="25" rx="3.6" ry="5" fill="#F5B8C4"/><ellipse cx="52" cy="23" rx="3.6" ry="5" fill="#F7DB8C"/><ellipse cx="72" cy="15" rx="3.6" ry="5" fill="#C9E0B4"/><ellipse cx="92" cy="12" rx="3.6" ry="5" fill="#F7DB8C"/><ellipse cx="111" cy="18" rx="3.6" ry="5" fill="#F5B8C4"/></g></svg>`,
  },
  {
    id: "frames", days: 10, name: "Memory frames", line: "A gift for day 10",
    svg: `<svg viewBox="0 0 70 48" aria-hidden="true"><g transform="rotate(-7 18 24)"><rect x="4" y="6" width="28" height="34" rx="2" fill="#FFFDF7" ${line(1.6)}/><rect x="8" y="10" width="20" height="18" fill="#DCE6C8"/><circle cx="22" cy="15" r="3" fill="#F3C969"/><path d="M8 28l6-7 5 5 3-3 6 5" fill="#A7B877"/></g>
      <g transform="rotate(6 52 26)"><rect x="38" y="10" width="28" height="34" rx="2" fill="#FFFDF7" ${line(1.6)}/><rect x="42" y="14" width="20" height="18" fill="#F5D3D0"/><path d="M52 28c-4-3-6-5-6-7a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 2-2 4-6 7Z" fill="#E58E8E"/></g>
      <path d="M12 3l12 3M44 7l12-3" stroke="#C9BED9" stroke-width="5" stroke-linecap="round" opacity=".85"/></svg>`,
  },
  {
    id: "mobile", days: 14, name: "Moon and star mobile", line: "A gift for day 14",
    svg: `<svg viewBox="0 0 60 78" aria-hidden="true"><path d="M30 0v14M8 14h44M12 14v24M30 14v34M48 14v20" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M12 38l2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8Z" fill="#F7DB8C" ${line(1.4)}/>
      <path d="M34 50a8 8 0 1 1-8-8 6.4 6.4 0 0 0 8 8Z" fill="#FFF3C4" ${line(1.4)}/>
      <circle cx="48" cy="39" r="4.6" fill="#C9BED9" ${line(1.4)}/></svg>`,
  },
];

export const accessoryById = (id: string): Accessory | null => BY_ID[id] ?? null;

/** 기록 하나가 주는 소품. 렌즈가 없는 기록(다시 보기, 답변 없음)은 반짝 스티커 */
export function accessoryForLens(lensId: string | null | undefined): string {
  return (lensId && BY_LENS[lensId]) || "sparkle";
}

export function unlockedRoomItems(days: number): RoomItem[] {
  return ROOM_ITEMS.filter((item) => days >= item.days);
}

export function nextRoomItem(days: number): RoomItem | null {
  return ROOM_ITEMS.find((item) => days < item.days) ?? null;
}

/** 같은 부위는 하나만 남긴다 (나중 것이 우선) */
export function bySlot(ids: string[]): string[] {
  const slots = new Map<string, string>();
  ids.filter((id) => BY_ID[id]).forEach((id) => slots.set(BY_ID[id].slot, id));
  return [...slots.values()];
}

// ── 몽글 그리기 ──────────────────────────────────────────────────────────────

export interface MascotOptions {
  accessories?: string[];
  /** 방금 얻은 소품 — 떨어지는 연출을 준다 */
  newAccessory?: string;
  skinId?: string;
  /** 소품이 없을 때의 표정 (lib/mongle.ts FACES) */
  face?: string;
  /** 한 화면에 몽글이 여럿일 때 gradient id가 겹치지 않게 */
  uid?: string;
}

/** 원본: gratitude-lens/app.js mascot(). 우리 코드 안의 문자열만 쓰므로 innerHTML로 넣어도 안전하다 */
export function mascotSvg({ accessories = [], newAccessory = "", skinId = "", face = "", uid = "m" }: MascotOptions = {}): string {
  const items = bySlot(accessories).map((id) => BY_ID[id]);
  const wrap = (item: Accessory, part: string) =>
    `<g class="mongle-acc${item.id === newAccessory ? " is-new" : ""}">${part}</g>`;
  const back = items.filter((i) => i.back).map((i) => wrap(i, i.back!)).join("");
  const front = items.filter((i) => i.front).map((i) => wrap(i, i.front!)).join("");
  const faceKey = face || items.find((i) => i.face)?.face || "default";
  const hidesSprout = items.some((i) => i.hidesSprout);
  const [a, b, c] = getSkin(skinId).stops;
  const grad = `mongle-grad-${uid}`;
  return `<svg viewBox="0 0 150 112" aria-hidden="true">
    <defs><linearGradient id="${grad}" x1="25" y1="22" x2="124" y2="102" gradientUnits="userSpaceOnUse">
      <stop stop-color="${a}"/><stop offset=".72" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>
    </linearGradient></defs>
    <ellipse cx="76" cy="104" rx="48" ry="6" fill="#8C735F" opacity=".11"/>
    ${back}
    <path d="M22 82c-8-12-1-27 12-30-2-16 11-29 28-24 8-14 29-15 38 1 17-4 30 8 29 24 14 4 19 20 10 31-8 10-22 13-37 9-12 12-37 13-52 3-13 4-23-1-28-14Z" fill="url(#${grad})" stroke="#A87958" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M36 58c7-14 20-21 34-22" fill="none" stroke="#FFF" stroke-width="4" stroke-linecap="round" opacity=".62"/>
    ${hidesSprout ? "" : `<path d="M76 28c0-10 1-17 2-22" fill="none" stroke="#70824E" stroke-width="2.3" stroke-linecap="round"/>
    <path d="M77 11C67 1 58 6 60 14c5 5 11 5 17-3Z" fill="#A7B877" stroke="#70824E" stroke-width="2" stroke-linejoin="round"/>
    <path d="M78 10c8-9 17-5 16 3-4 5-10 6-16-3Z" fill="#B8C887" stroke="#70824E" stroke-width="2" stroke-linejoin="round"/>`}
    <ellipse cx="55" cy="76" rx="8" ry="4.5" fill="#E9AD9C" opacity=".26"/><ellipse cx="101" cy="76" rx="8" ry="4.5" fill="#E9AD9C" opacity=".26"/>
    ${FACES[faceKey] ?? FACES.default}
    <path d="M26 78c-5-2-8-5-10-9M134 78c5-2 8-5 10-9" fill="none" stroke="#A87958" stroke-width="2" stroke-linecap="round"/>
    ${front}
  </svg>`;
}

/** 감정 네 갈래의 작은 몽글 얼굴 (원본: emotionMongle) */
const FAMILY_FACE: Record<string, string> = {
  bright: `<circle cx="40" cy="42" r="2.3"/><circle cx="58" cy="42" r="2.3"/><path d="M43 49c4 4 9 4 13 0"/><path class="accent" d="M17 22 11 16M49 13V5M80 22l6-6"/>`,
  cozy: `<path d="M35 42c3 3 6 3 9 0M54 42c3 3 6 3 9 0M44 49c3 2 7 2 10 0"/><path class="accent" d="M77 19c5-5 11-1 7 4-2 3-5 4-7 6-2-2-5-3-7-6-4-5 2-9 7-4Z"/>`,
  tense: `<path d="m33 37 9 2M65 37l-9 2"/><circle cx="40" cy="43" r="2"/><circle cx="58" cy="43" r="2"/><path d="M44 50c3-2 7-2 10 0"/><path class="accent" d="m18 20-5-7M49 13V4M80 20l5-7"/>`,
  low: `<path d="M35 43c3-2 6-2 9 0M54 43c3-2 6-2 9 0M43 52c4-4 9-4 13 0"/><path class="tear" d="M65 46c4 5 1 8-2 8s-4-3 2-8Z"/>`,
};

export function familySvg(family: string): string {
  return `<svg viewBox="0 0 98 70" aria-hidden="true"><path class="body" d="M25 57c-10 0-17-6-17-14 0-7 5-12 12-14 1-10 10-17 21-16 7-9 22-6 25 5 10 0 19 7 19 17 0 7-5 13-12 16-2 8-10 12-19 9-8 5-20 4-29-3Z"/><g class="face">${FAMILY_FACE[family] ?? FAMILY_FACE.cozy}</g></svg>`;
}
