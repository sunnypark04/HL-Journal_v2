import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { fail, getUser, unauthorized } from "@/lib/auth";
import { looksLikeCrisis } from "@/lib/crisis";
import { DEFAULT_INTENSITY, sanitizeMoods, moodTypeOf, customEmotions, moodValue, selectedEmotions, strongestEmotion } from "@/lib/emotions";
import { ENTRY_INCLUDE, cleanContent, cleanDate, cleanTags, titleFrom, toEntry } from "@/lib/entries";

type Ctx = { params: Promise<{ id: string }> };

async function own(ctx: Ctx) {
  const user = await getUser();
  if (!user) return { user: null, entry: null };
  const { id } = await ctx.params;
  return { user, entry: await prisma.journalEntry.findFirst({ where: { id, userId: user.id }, include: ENTRY_INCLUDE }) };
}

/** PATCH /api/entries/[id] { content?, tags?, occurredOn?, moods? } */
export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { user, entry } = await own(ctx);
  if (!user) return unauthorized();
  if (!entry) return fail("We couldn’t find that entry.", 404);
  const body = await req.json().catch(() => null);
  if (!body) return fail("We couldn’t read that request.");

  const data: Prisma.JournalEntryUpdateInput = {};
  if (body.content !== undefined) {
    const content = cleanContent(body.content);
    if (content.length < 5) return fail("Please write at least a few words.");
    data.content = content;
    data.title = titleFrom(content);
    if (looksLikeCrisis(content)) data.crisisFlag = true;
  }
  if (body.tags !== undefined) data.tags = cleanTags(body.tags);
  if (body.occurredOn !== undefined) {
    const day = cleanDate(body.occurredOn);
    if (!day) return fail("Please check the date.");
    data.occurredOn = day;
  }
  if (body.moods !== undefined && entry.checkIn) {
    const moods = sanitizeMoods(body.moods);
    data.mood = moodTypeOf(moods);
    data.checkIn = {
      update: {
        mood: moodTypeOf(moods),
        emotionTags: [...selectedEmotions(moods).filter((e) => moodValue(moods, e.key) > 0).map((e) => e.label), ...customEmotions(moods)],
        intensity: strongestEmotion(moods)?.value ?? DEFAULT_INTENSITY,
        emotionIntensities: moods as Prisma.InputJsonValue,
      },
    };
  }
  const saved = await prisma.journalEntry.update({ where: { id: entry.id }, data, include: ENTRY_INCLUDE });
  return NextResponse.json({ entry: toEntry(saved) });
}

/** DELETE /api/entries/[id] — 일기와 함께 감정, 답변, 방향 기록까지 지운다 */
export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const { user, entry } = await own(ctx);
  if (!user) return unauthorized();
  if (!entry) return fail("We couldn’t find that entry.", 404);
  await prisma.$transaction([
    prisma.reflectChoiceLog.deleteMany({ where: { entryId: entry.id } }),
    prisma.journalEntry.delete({ where: { id: entry.id } }),
    ...(entry.checkInId ? [prisma.moodCheckIn.delete({ where: { id: entry.checkInId } })] : []),
  ]);
  return NextResponse.json({ ok: true });
}
