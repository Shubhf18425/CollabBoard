"use client";

import { ReactNode } from "react";
import {
  LiveblocksProvider,
  RoomProvider,
  ClientSideSuspense,
} from "@liveblocks/react/suspense";
import { useParams } from "next/navigation";
import { Loading } from "../../../../auth/loading";
import { useUser } from "@clerk/nextjs";
import { LiveList, LiveMap, LiveObject } from "@liveblocks/client";
import { Layer } from "../../../../types/canvas";

export function Room({ children }: { children: ReactNode }) {
  const params = useParams();
  const boardId = Array.isArray(params?.selfBoard) ? params.selfBoard[0] : params?.selfBoard;
  const { user } = useUser();
  console.log()
  return (
    <LiveblocksProvider 
      authEndpoint={async () => {
        const response = await fetch("/api/liveblocks-auth", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            roomId: boardId,
          }),
        });
        
        const result = await response.json();
        console.log(response , "resss")
        if (response.status !== 200) {
          throw new Error(result.error?.message || "Authentication failed");
        }
        
        return await result;
      }}
      throttle={16}
    >
      <RoomProvider
        id={boardId ?? "default-room"}
        initialPresence={{
          cursor: null,
          name: user?.firstName ?? "Guest",
          selection: [],
          tool: null,
          shapeTool: null,
          pencilColor: null,
          pencilDraft: null,
          pencilSize: null,
          pencilType: null,
        }}
        initialStorage={{
          layers: new LiveMap<string, LiveObject<Layer>>(),
          layerIds: new LiveList([]),
        }}
      >
        <ClientSideSuspense fallback={<Loading />}>
          {children}
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  );
}