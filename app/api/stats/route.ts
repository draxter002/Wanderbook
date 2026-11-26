import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { computeProfileStats } from "@/lib/privacy";
import { ViewerContext } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const handle = searchParams.get("handle") || "ap";
    const viewerRole = searchParams.get("viewerRole") || "visitor";

    const user = await prisma.user.findUnique({
      where: { handle },
      include: {
        books: true,
        diaryGroups: true,
        places: {
          include: {
            visits: true,
          },
        },
        media: true,
        audienceGroups: {
          include: {
            members: true,
          },
        },
        entries: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const viewerContext: ViewerContext = {
      userId: viewerRole === "owner" ? user.id : viewerRole,
      isOwner: viewerRole === "owner",
      isUnlocked: {
        diary: viewerRole === "owner",
        gallery: viewerRole === "owner",
      },
      isFollower: viewerRole === "follower_maya" || viewerRole === "follower_leo",
      audienceGroupIds:
        viewerRole === "follower_maya"
          ? ["aud_close_friends", "aud_family"]
          : viewerRole === "follower_leo"
          ? ["aud_close_friends"]
          : [],
    };

    const stats = computeProfileStats({
      entries: user.entries.map((e) => ({
        id: e.id,
        privacy: e.privacy as any,
        date: e.date,
        body: e.body,
        mood: e.mood || undefined,
      })),
      destinations: user.places.map((p) => ({
        id: p.id,
        privacy: p.privacy as any,
        country: "India",
        city: p.name,
        visits: p.visits.map((v) => ({
          id: v.id,
          privacy: v.privacy as any,
          startDate: v.startDate,
          endDate: v.endDate || undefined,
        })),
      })),
      mediaItems: user.media.map((m) => ({
        id: m.id,
        privacy: m.privacy as any,
        kind: m.kind as any,
        visitId: m.visitId || undefined,
      })),
      viewer: viewerContext,
    });

    const response = NextResponse.json(stats);
    response.headers.set("Cache-Control", "private, no-cache, no-store, must-revalidate");
    response.headers.set("Vary", "Cookie, Authorization");
    return response;
  } catch (error) {
    console.error("Failed to compute stats:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
