import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { canViewerAccessItem } from "@/lib/privacy";
import { ViewerContext } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const viewerRole = searchParams.get("viewerRole") || "visitor";

    const entries = await prisma.entry.findMany({
      where: { deletedAt: null },
      orderBy: { date: "desc" },
    });

    const viewerContext: ViewerContext = {
      isOwner: viewerRole === "owner",
      isUnlocked: {
        diary: viewerRole === "owner",
        gallery: viewerRole === "owner",
      },
      isFollower: viewerRole === "follower_maya" || viewerRole === "follower_leo",
      audienceGroupIds: viewerRole === "follower_maya" ? ["aud_close_friends"] : [],
    };

    const visibleEntries = entries.filter((e) =>
      canViewerAccessItem({
        itemPrivacy: e.privacy as any,
        viewer: viewerContext,
        vaultKind: "diary",
      })
    );

    return NextResponse.json(visibleEntries);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch entries" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const entry = await prisma.entry.create({
      data: {
        userId: body.userId || "user_owner",
        bookId: body.bookId,
        date: body.date || new Date().toISOString().split("T")[0],
        title: body.title,
        body: body.body || "",
        pageType: body.pageType || "ruled",
        paper: body.paper || "cream",
        font: body.font || "caveat",
        mood: body.mood || "calm",
        weather: body.weather,
        temperature: body.temperature,
        tags: JSON.stringify(body.tags || []),
        privacy: body.privacy || "private",
      },
    });

    return NextResponse.json(entry);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create entry" }, { status: 500 });
  }
}
