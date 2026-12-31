/**
 * 둘러보기용 샘플 기록 — 모두 지어낸 일기다. 실제 사람의 글이 아니다.
 * 로그인 화면의 "샘플 기록으로 먼저 둘러보기"가 새 계정을 만들어 채운다.
 */

import type { Moods } from "@/lib/emotions";

export const SAMPLE_DOMAIN = "@sample.invalid";

export interface SampleEntry {
  daysAgo: number;
  content: string;
  tags: string[];
  moods: Moods;
  savor?: { lensId: string; variant: number; angle: string; ack: string; question: string; evidence: string[]; reply?: string };
  reframe?: { ack: string; view: string; question: string; clue: string | null; evidence: string[]; bookId?: string; idea?: string };
}

export const SAMPLE_ENTRIES: SampleEntry[] = [
  {
    daysAgo: 1,
    content: "I wasn't ready for my presentation, so I was on edge all day. In the evening my roommate listened to me practice, and I calmed down a little.",
    tags: ["Activities", "presentation"],
    moods: { tension: 4, anxiety: 3, gratitude: 2 },
    reframe: {
      ack: "You were on edge all day because the presentation didn't feel ready.",
      view: "Being nervous might mean you aren't ready, but it might also mean this is a talk you really want to do well.",
      question: "What would the roommate who listened to you practice say is already good about your talk?",
      clue: "my roommate listened to me practice",
      evidence: ["I was on edge all day"],
      bookId: "burns-cbt-007",
      idea: "Feeling anxious is not proof that something is going wrong.",
    },
  },
  {
    daysAgo: 2,
    content: "After class I had tteokbokki with Jiho near campus. We didn't talk about anything special, but we both kept laughing.",
    tags: ["People", "tteokbokki"],
    moods: { joy: 4, love: 3 },
    savor: {
      lensId: "relationship.shared_energy", variant: 0, angle: "person_lens",
      ack: "You and Jiho kept laughing over tteokbokki without talking about anything special.",
      question: "What felt most comfortable about that time laughing with Jiho?",
      evidence: ["we both kept laughing"], reply: "Not having to try to look good.",
    },
  },
  {
    daysAgo: 4,
    content: "I finally finished an assignment. It isn't perfect, but it felt so freeing to press submit.",
    tags: ["Activities", "assignment"],
    moods: { relief: 4, pride: 3, fatigue: 2, custom: ["Freed"] },
    savor: {
      lensId: "activity.completion", variant: 0, angle: "inner_state",
      ack: "It isn't perfect, but you finished the assignment and pressed submit.",
      question: "What feeling stayed with you the most when you pressed submit?",
      evidence: ["it felt so freeing to press submit"],
    },
  },
  {
    daysAgo: 6,
    content: "My idea got skipped over at the club meeting. All the way home I kept wondering if I had said it in a weird way.",
    tags: ["People", "club"],
    moods: { disappointment: 4, anxiety: 3 },
    reframe: {
      ack: "Your idea got skipped over, and it stayed on your mind all the way home.",
      view: "It may not be that you said it in a weird way. The meeting may have been too rushed to get to it.",
      question: "Apart from the way you said it, what else could explain why your idea got skipped over?",
      clue: null,
      evidence: ["My idea got skipped over"],
      bookId: "burns-cbt-010",
      idea: "This is about checking whether you are taking the blame for something that isn't yours.",
    },
  },
  {
    daysAgo: 7,
    content: "Mom sent me side dishes in the mail. There was a little note stuck to the box of anchovies.",
    tags: ["People", "family"],
    moods: { gratitude: 5, love: 4, loneliness: 1 },
    savor: {
      lensId: "relationship.being_remembered", variant: 0, angle: "enabling_condition",
      ack: "Mom sent side dishes, with a little note stuck to the box of anchovies.",
      question: "What were you most thankful for in that little note?",
      evidence: ["There was a little note stuck to the box"],
    },
  },
  {
    daysAgo: 9,
    content: "I walked along the Han River by myself around sunset. The wind was cold, but the sky was pink, so I stood there for a long time.",
    tags: ["Places", "walk"],
    moods: { calm: 4, satisfaction: 3 },
    savor: {
      lensId: "environment.nature", variant: 0, angle: "place_lens",
      ack: "You stood by the Han River for a long time, looking at the pink sky.",
      question: "What was it about the Han River that kept you standing there so long?",
      evidence: ["the sky was pink, so I stood there for a long time"],
    },
  },
  {
    daysAgo: 11,
    content: "I went to a new café with my classmates at lunch. We each ordered something different and shared it all.",
    tags: ["People", "Places", "café"],
    moods: { excitement: 3, joy: 4 },
    savor: {
      lensId: "relationship.shared_presence", variant: 0, angle: "person_lens",
      ack: "You and your classmates each ordered something different at the new café and shared it all.",
      question: "What did you like about sharing everything at that table?",
      evidence: ["We each ordered something different and shared it all"],
    },
  },
  {
    daysAgo: 13,
    content: "It rained all morning and I didn't feel like doing anything. I just lay there looking at my phone.",
    tags: [],
    moods: { fatigue: 4, sadness: 2 },
    reframe: {
      ack: "It was a rainy day, and you didn't feel like doing anything.",
      view: "Maybe it wasn't a day of doing nothing. Maybe it was a day when your body asked for rest.",
      question: "If you changed just five minutes of a day like that, what would be the easiest thing to try?",
      clue: null,
      evidence: ["I didn't feel like doing anything"],
      bookId: "burns-cbt-012",
      idea: "You don't always need motivation before you move. Sometimes a small action comes first and motivation follows.",
    },
  },
  {
    daysAgo: 16,
    content: "A friend from high school messaged me first, after such a long time. We talked on the phone for two hours.",
    tags: ["People", "friend"],
    moods: { joy: 4, love: 3 },
    savor: {
      lensId: "relationship.reconnection", variant: 0, angle: "person_lens",
      ack: "Your friend from high school messaged first, and you talked for two hours.",
      question: "What made you happiest during those two hours on the phone?",
      evidence: ["messaged me first, after such a long time"],
    },
  },
  {
    daysAgo: 20,
    content: "I didn't look at my phone once in three hours at the library. So days like this do happen.",
    tags: ["Places", "Activities", "study"],
    moods: { pride: 4, satisfaction: 3 },
    savor: {
      lensId: "activity.absorption", variant: 0, angle: "enabling_condition",
      ack: "You spent three hours at the library without looking at your phone once.",
      question: "What made those three hours possible?",
      evidence: ["I didn't look at my phone once"],
    },
  },
];
