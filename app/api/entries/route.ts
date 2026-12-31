import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { fail, getUser, unauthorized } from "@/lib/auth";
import { looksLikeCrisis } from "@/lib/crisis";
import { DEFAULT_INTENSITY, hasMoodData, moodTypeOf, moodValue, sanitizeMoods, customEmotions, selectedEmotions, strongestEmotion } from "@/lib/emotions";
import { ENTRY_INCLUDE, cleanContent, cleanDate, cleanTags, titleFrom, toEntry } from "@/lib/entries";

/** GET /api/entries — 내 기록 전체, 최신순 */
export async function GET() {
  const user = await getUser();
  if (!user) return unauthorized();
  const rows = await prisma.journalEntry.findMany({
    where: { userId: user.id },
    include: ENTRY_INCLUDE,
    orderBy: { createdAt: "desc" },
  });
  const entries = rows.map(toEntry).sort((a, b) => b.occurredOn.localeCompare(a.occurredOn) || b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ entries });
}

/**
 * POST /api/entries { content, tags, moods, occurredOn }
 * 감정 체크인과 일기를 함께 저장하고, 저장하는 순간 서버에서 위기 표현을 확인한다.
 * 어느 화면에서 써도 이 길을 지나므로 확인을 건너뛸 수 없다.
 */
export async function POST(req: NextRequest) {
  const user = await getUser();
  if (!user) return unauthorized();
  const body = await req.json().catch(() => null);
  const content = cleanContent(body?.content);
  const occurredOn = cleanDate(body?.occurredOn);
  if (content.length < 5) return fail("Please write at least a few words.");
  if (!occurredOn) return fail("Please check the date.");

  const moods = sanitizeMoods(body?.moods);
  const mood = moodTypeOf(moods);
  const checked = hasMoodData(moods);

  try {
    const entry = await prisma.journalEntry.create({
      data: {
        title: titleFrom(content),
        content,
        mood,
        tags: cleanTags(body?.tags),
        occurredOn,
        status: "IN_PROGRESS",
        crisisFlag: looksLikeCrisis([content, ...customEmotions(moods)].join("\n")),
        user: { connect: { id: user.id } },
        ...(checked && {
          checkIn: {
            create: {
              mood,
              emotionTags: [...selectedEmotions(moods).filter((e) => moodValue(moods, e.key) > 0).map((e) => e.label), ...customEmotions(moods)],
              intensity: strongestEmotion(moods)?.value ?? DEFAULT_INTENSITY,
              emotionIntensities: moods as Prisma.InputJsonValue,
              user: { connect: { id: user.id } },
            },
          },
        }),
      },
      include: ENTRY_INCLUDE,
    });
    return NextResponse.json({ entry: toEntry(entry) }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/entries]", err);
    return fail("We couldn’t save it. Your text is still here, so please try again.", 500);
  }
}
