// app/api/liveblocks-auth/route.ts
import { auth } from "@clerk/nextjs/server";
import { Liveblocks } from "@liveblocks/node";
import { NextResponse } from "next/server";

const liveblocks = new Liveblocks({
  secret: process.env.NEXT_PUBLIC_LIVEBLOCK!,
});

export async function POST(request: Request) {

  console.log("Auth endpoint called");
  console.log("secret")
  try {
    // 1. Authenticate with Clerk
    const { userId } = await auth();
    console.log("Authenticating user:", userId);

    if (!userId) {
      console.error("Unauthorized - no userId");
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Parse request body
    const body = await request.json();
    const { roomId } = body;
    
    if (!roomId) {
      console.error("Missing roomId");
      return NextResponse.json(
        { error: "Room ID is required" },
        { status: 400 }
      );
    }

    // 3. Prepare session with user info
    const session = liveblocks.prepareSession(
      roomId,
      {
        userInfo: {
          name: "Anonymous",
          avatar: ""
        },
      }
    );

    // 4. Set permissions
    session.allow(roomId, session.FULL_ACCESS);

    // 5. Authorize and return response
    const { status, body: authBody } = await session.authorize();
    console.log("Authorization successful for room:", roomId);
    
    return new Response(authBody, { status });

  } catch (error) {
    console.error("Authentication error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}