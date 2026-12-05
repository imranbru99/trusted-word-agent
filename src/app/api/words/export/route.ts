import { NextRequest, NextResponse } from "next/server";
import { wordsCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  const all = request.nextUrl.searchParams.get("scope") === "all" && can(user, "export.words");
  const rows = await prisma.wordDay.findMany({
    where: all ? {} : { userId: user.id },
    orderBy: [{ dayKey: "asc" }, { word: "asc" }],
    select: { dayKey: true, word: true },
  });
  return new NextResponse(wordsCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"trusted-word.csv\"",
      "Cache-Control": "no-store",
    },
  });
}
