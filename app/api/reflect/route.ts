import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { fail, getUser, unauthorized } from "@/lib/auth";
import { looksLikeCrisis } from "@/lib/crisis";
import { CrisisError, reflect } from "@/lib/reflect";
import { ENTRY_INCLUDE, toEntry, type ReframeLog } from "@/lib/entries";
import type { Prisma } from "@prisma/client";

export const runtime = "nodejs";
export const maxDuration = 60;

const findOwn = (id: unknown, userId: string) =>
  typeof id === "string"
    ? prisma.journalEntry.findFirst({ where: { id, userId }, include: ENTRY_INCLUDE })
    : null;

/**
 * POST /api/reflect { entryId, tone?, again? }
 * 일기 하나에 답변 하나. 어느 쪽으로 답할지는 앱이 일기를 읽고 맞춘다.
 * 이미 답변이 있으면 그대로 돌려준다. 일기를 고쳐 새 답변이 필요할 때만 again을 보낸다.
 * → { entry } 또는 { crisis: true }
 */
export async function POST(req: NextRequest) {
  const user = await getUser();
  if (!user) return unauthorized();
  const body = await req.json().catch(() => null);
  const entry = await findOwn(body?.entryId, user.id);
  if (!entry) return fail("We couldn’t find that entry.", 404);

  if (body.again !== true && toEntry(entry).reflection) return NextResponse.json({ entry: toEntry(entry) });

  try {
    await reflect(entry, body.tone === "sharp" ? "sharp" : "gentle");
    const saved = await findOwn(entry.id, user.id);
    return NextResponse.json({ entry: toEntry(saved!) });
  } catch (err) {
    if (err instanceof CrisisError) return NextResponse.json({ crisis: true });
    console.error("[reflect]", err);
    return fail("We couldn’t write a reply right now. Your diary is saved.", 502);
  }
}

/** PATCH /api/reflect { entryId, reply } — 질문에 남긴 한 줄을 저장한다. 위기 표현이 있으면 crisis도 함께 알린다 */
export async function PATCH(req: NextRequest) {
  const user = await getUser();
  if (!user) return unauthorized();
  const body = await req.json().catch(() => null);
  const entry = await findOwn(body?.entryId, user.id);
  const reflection = entry && toEntry(entry).reflection;
  if (!entry || !reflection) return fail("We couldn’t find that reply.", 404);
  if (typeof body.reply !== "string") return fail("Please write something first.");

  const reply = body.reply.replace(/\s+/g, " ").trim().slice(0, 280) || null;
  if (reflection.direction === "SAVOR") {
    await prisma.savorResult.update({ where: { entryId: entry.id }, data: { confirmedAnswer: reply } });
  } else {
    const log = entry.insight!.bookInsights as unknown as ReframeLog;
    await prisma.cBTInsight.update({
      where: { entryId: entry.id },
      data: { bookInsights: { ...log, reflectionAnswer: reply } as unknown as Prisma.InputJsonValue },
    });
  }
  const saved = await findOwn(entry.id, user.id);
  return NextResponse.json({ entry: toEntry(saved!), ...(reply && looksLikeCrisis(reply) && { crisis: true }) });
}
