import { liveblocks } from "../../selfBoard/[[...selfBoard]]/_components/liveblock";
import { Flow_Chart } from "./Flow";
import { Image_Doc } from "./imagedoc";
import { Meeting_Notes } from "./Meeting";
import { Mind_Map } from "./MindMap";
import { Todo } from "./template";

async function createRoomWithData({ 
  roomId, 
  templateData,  
}: { 
  roomId: string; 
  templateData: any;
}) {
  try {
    // Create room with data in one step
    const room = await liveblocks.createRoom(roomId, {
      defaultAccesses: ["room:write"],
    });
    
    console.log("Room created successfully with data");
    const storage = await liveblocks.initializeStorageDocument(roomId, templateData);
        
    if (!storage) {
        throw new Error("Failed to initialize storage document");
    }
    
    return room;
  } catch (error) {
    // Handle case where room might already exist
    if (error instanceof Error && error.message.includes("409")) {
      console.log("Room already exists, updating storage");
    }
    
    console.error("Error in createRoomWithData:", error);
    throw error;
  }
}

export async function POST(request: Request) {
  const { roomId, templateName } = await request.json();
  console.log("API Request - roomId:", roomId, "templateName:", templateName);
  
  try {
    // Validate inputs
    if (!roomId || typeof roomId !== 'string') {
      return new Response(JSON.stringify({
        error: "Valid room ID is required"
      }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (!templateName || typeof templateName !== 'string') {
      return new Response(JSON.stringify({
        error: "Valid template name is required"
      }), { 
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    let templateData;
    switch (templateName.toLowerCase()) {
      case "todo":
        templateData = Todo.data;
        break;
        case "mind_map":
        templateData = Mind_Map.data;
        break;
        case "meeting_notes":
        templateData = Meeting_Notes.data;
        break;
        case "flow_chart":
          templateData = Flow_Chart.data;
          break;
        case "image_doc":
          templateData = Image_Doc.data;
          break;
      default:
        return new Response(JSON.stringify({
          error: "Invalid template name",
          availableTemplates: ["Todo"]
        }), { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
    }
    
    console.log("Creating room with template:", templateName);
    await createRoomWithData({ roomId, templateData });
    
    return Response.json({
      success: true,
      template: templateName,
      roomId: roomId
    });
    
  } catch (error) {
    console.error("API Error:", error);
    return new Response(JSON.stringify({
      error: "Failed to create room with template",
      details: error instanceof Error ? error.message : String(error)
    }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}