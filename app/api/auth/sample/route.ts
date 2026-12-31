import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import cbtData from "@/data/cbt_knowledge.json";
import { prisma } from "@/lib/db";
import { fail, startSession } from "@/lib/auth";
import { REFRAME_VERSION, cleanDate, titleFrom, type ReframeLog, type SavorLog } from "@/lib/entries";
import { DEFAULT_INTENSITY, moodTypeOf, moodValue, selectedEmotions, customEmotions, strongestEmotion } from "@/lib/emotions";
import { ANGLES, LENSES } from "@/lib/lens-bank";
import { SAMPLE_DOMAIN, SAMPLE_ENTRIES } from "@/lib/sample";

/** 배포한 서버에서는 ENABLE_SAMPLE=1일 때만 열린다 */
const enabled = () => process.env.NODE_ENV !== "production" || process.env.ENABLE_SAMPLE === "1";

export const GET = () => NextResponse.json({ enabled: enabled() });

/** POST /api/auth/sample { today } — 지어낸 일기가 든 새 계정을 만들고 로그인한다. AI는 부르지 않는다 */
export async function POST(req: NextRequest) {
  if (!enabled()) return fail("The sample tour is turned off.", 404);
  const body = await req.json().catch(() => null);
  const today = cleanDate(body?.today);
  if (!today) return fail("Please check the date.");

  const user = await prisma.user.create({ data: { name: "Haru", email: `${randomUUID()}${SAMPLE_DOMAIN}` } });
  const base = new Date(`${today}T03:00:00Z`).getTime(); // 한국 시간 정오

  for (const s of SAMPLE_ENTRIES) {
    const createdAt = new Date(base - s.daysAgo * 86_400_000);
    const mood = moodTypeOf(s.moods);
    const direction = s.savor ? "SAVOR" : "REFRAME";
    const chunk = cbtData.chunks.find((c) => c.id === s.reframe?.bookId);
    const lens = s.savor && LENSES[s.savor.lensId];
    const reframeLog: ReframeLog | null = s.reframe
      ? {
          version: REFRAME_VERSION,
          view: s.reframe.view,
          question: s.reframe.question,
          clue: s.reframe.clue,
          evidence: s.reframe.evidence,
          book: chunk && s.reframe.idea
            ? { id: chunk.id, label: chunk.distortionType, idea: s.reframe.idea, source: { text: `${chunk.source.title}, ${chunk.source.author}` } }
            : null,
          reflectionAnswer: null,
        }
      : null;
    const savorLog: SavorLog | null = s.savor
      ? { acknowledgment: s.savor.ack, question: s.savor.question, evidence: s.savor.evidence, variantId: `${s.savor.lensId}#${s.savor.variant + 1}` }
      : null;

    await prisma.journalEntry.create({
      data: {
        title: titleFrom(s.content),
        content: s.content,
        mood,
        tags: s.tags,
        status: "COMPLETED",
        occurredOn: createdAt.toISOString().slice(0, 10),
        createdAt,
        direction,
        user: { connect: { id: user.id } },
        checkIn: {
          create: {
            mood,
            createdAt,
            emotionTags: [...selectedEmotions(s.moods).filter((e) => moodValue(s.moods, e.key) > 0).map((e) => e.label), ...customEmotions(s.moods)],
            intensity: strongestEmotion(s.moods)?.value ?? DEFAULT_INTENSITY,
            emotionIntensities: s.moods as Prisma.InputJsonValue,
            user: { connect: { id: user.id } },
          },
        },
        ...(s.savor && lens && {
          savorResult: {
            create: {
              createdAt,
              lensId: s.savor.lensId,
              lensStatement: lens.variants[s.savor.variant],
              angle: s.savor.angle,
              frameworkIds: [...new Set([...ANGLES[s.savor.angle].frameworkIds, ...lens.frameworkIds])],
              reflectionLog: savorLog as unknown as Prisma.InputJsonValue,
              confirmedAnswer: s.savor.reply ?? null,
            },
          },
        }),
        ...(s.reframe && {
          insight: {
            create: {
              createdAt,
              entrySummary: s.reframe.ack,
              bookInsights: reframeLog as unknown as Prisma.InputJsonValue,
            },
          },
        }),
      },
    });
  }
  await startSession(user.id);
  return NextResponse.json({ ok: true }, { status: 201 });
}
