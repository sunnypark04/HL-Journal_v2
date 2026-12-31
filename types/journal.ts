/** 화면과 API가 함께 쓰는 v2 자료 모양 */

import type { Moods } from "@/lib/emotions";

export type Direction = "SAVOR" | "REFRAME";

export interface Source {
  /** 논문 인용이나 "책 제목, 지은이" */
  text: string;
  url?: string;
}

/** 일기 하나에 대한 답변 하나 */
export interface Reflection {
  /** 앱 안에서만 쓴다. 화면에는 이 말을 내보이지 않는다 */
  direction: Direction;
  /** 먼저 마음을 알아주는 한 문장 */
  acknowledgment: string;
  /** 답변의 중심. 음미하기는 문장 은행의 렌즈, 다시 보기는 다른 시각 */
  body: string;
  question: string;
  /** 다시 보기일 때, 같은 일기에 있던 좋은 구절 (감사의 실마리) */
  clue: string | null;
  /** 이 방향을 고른 까닭이 된 일기 속 구절 */
  evidence: string[];
  /** 이론이나 책 근거 */
  basis: { label: string; text: string; sources: Source[] } | null;
  lensId: string | null;
  /** 질문에 사용자가 남긴 한 줄 */
  reply: string | null;
}

export interface Entry {
  id: string;
  content: string;
  tags: string[];
  /** 사용자의 현지 날짜 "YYYY-MM-DD" */
  occurredOn: string;
  createdAt: string;
  moods: Moods | null;
  crisisFlag: boolean;
  reflection: Reflection | null;
}

export interface MongleState {
  skinId: string;
  equippedIds: string[];
  hiddenRoom: string[];
  customMode: boolean;
}

export interface Me {
  id: string;
  name: string;
  email: string;
  isSample: boolean;
  mongle: MongleState;
}
