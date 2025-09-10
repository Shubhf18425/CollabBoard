import { LiveMap , LiveList , LiveObject } from "@liveblocks/client";
import { CanvasMode, CanvasAction, Layer, ShapeType, Color } from "./types/canvas";

// https://liveblocks.io/docs/api-reference/liveblocks-react#Typing-your-data
declare global {
  interface Liveblocks {
    // Each user's Presence, for useMyPresence, useOthers, etc.
    Presence: {
      cursor: { x: number; y: number } | null;
      name: string | null;
      tool: CanvasMode | null;
      selection: string[]
      shapeTool: ShapeType | null;
      pencilDraft: [x: number, y: number, pressure: number][] | null;
      pencilColor: Color | null;
      pencilSize: number | null;
      pencilType: string | null;
    };

    // The Storage tree for the room, for useMutation, useStorage, etc.
    Storage: {
      layers: LiveMap<string, LiveObject<Layer>>;
      layerIds: LiveList<string>;
    };

    // Custom user info set when authenticating with a secret key
    UserMeta: {
      id: string;
      info: {
        name: string;
        avatar: string;
      };
    };

    // Custom events, for useBroadcastEvent, useEventListener
    RoomEvent: {
      // Example event for tool change
      type: "TOOL_CHANGED";
      tool: CanvasMode; // Tool type that was selected
      userId: string; // User who changed the tool
    };

    // Custom metadata set on threads, for useThreads, useCreateThread, etc.
    ThreadMetadata: {
      x: number;
      y: number;
    };

    // Custom room info set with resolveRoomsInfo, for useRoomInfo
    RoomInfo: {
      title: string;
      url: string;
    };
  }
}

export {};
