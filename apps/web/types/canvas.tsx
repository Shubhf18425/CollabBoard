export type Point = {
    x: number;
    y: number;
  };
  
  export type XYWH = {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  
  export type Color = {
    r: number;
    g: number;
    b: number;
  };
  
export interface StickyNoteSegment {
    id: string;
    text: string;
    color: Color;
    completed?: boolean;
    [key: string]: any;
  }

  export type Camera = {
    x: number;
    y: number;
  };
  
  // In your types/canvas.ts
export enum LayerType {
  Rectangle = "rectangle",
  Ellipse = "ellipse",
  Triangle = "triangle",
  Line = "line",
  Text = "text",
  Note = "note",
  Path = 6,
  AiNote = "aiNote",
  StickyNote = "stickyNote",
  Hexagon = "hexagon",
  Diamond = "diamond"
}
  
  export enum CanvasMode {
    None,
    Select,
    Draw,
    AiNote,
    Text,
    StickyNote,
    Note,
    Erase,
    Shapes,
    SelectionNet,
    Pressing
  }
  
  export enum ShapeType {
    Rectangle = "rectangle",
    Ellipse = "ellipse",
    Triangle = "triangle",
    Hexagon = "hexagon",
    Diamond = "diamond",
    StickyNote = "stickyNote",
    Line = "line",
    Text = "text",
    Note = "note",
    AiNote = "aiNote",
    Path = "path",
  }
  
  export enum Side {
    Top = 1,
    Right = 8,
    Bottom = 2,
    Left = 4,
  }
  
  export type RectangleLayer = {
    id: string;
    type: LayerType.Rectangle;
    x: number;
    y: number;
    opacity: number;
    texture: string;
    width: number;
    strokeWidth?:number;
    height: number;
    color: Color;
    text?: string;
    textAlign?: string, 
    fontWeight?:string,
    fontStyle?:string,
    fontFamily?:string,
    media?: string[];
    value?: string;
    points?: number[][];
    rotation?: number,
    images?: [];
    noteColor?: string;
    isCurved?: boolean;
    controlPointX?: number;
    controlPointY?: number;
  };
  export type StickyNoteLayer = {
    id: string;
    type: LayerType.StickyNote;
    x: number;
    y: number;
    opacity: number;
    texture: string;
    width: number;
    strokeWidth?:number;
    height: number;
    color: Color;
    text?: string;
    textAlign?: string, 
    fontWeight?:string,
    fontStyle?:string,
    fontFamily?:string,
    media?: string[];
    value?: string;
    points?: number[][];
    rotation?: number,
    images?: [];
    noteColor?: string;
    isCurved?: boolean;
    controlPointX?: number;
    controlPointY?: number;
    Sticktype: "normal" | "container";
    segments?: StickyNoteSegment[];
  };
  
  export type EllipseLayer = {
    id: string;
    type: LayerType.Ellipse;
    x: number;
    y: number;
    opacity: number;
    texture: string;
    strokeWidth?:number;
    width: number;
    height: number;
    color: Color;
    value?: string;
    text?: string;
    media?: string[];
    textAlign?: string, 
    fontWeight?:string,
    fontStyle?:string,
    fontFamily?:string,
    fontSize?: number;
    points?: number[][];
    rotation?: number,
    images?: [];
    noteColor?: string;
    isCurved?: boolean;
    controlPointX?: number;
    controlPointY?: number;
  };
  
  export type TriangleLayer = {
    id: string;
    type: LayerType.Triangle;
    x: number;
    y: number;
    opacity: number;
    texture: string;
    strokeWidth?:number;
    width: number;
    height: number;
    color: Color;
    value?: string;
    points?: number[][];
    text?: string;
    media?: string[];
    textAlign?: string, 
    fontWeight?:string,
    fontStyle?:string,
    fontFamily?:string,
    rotation?: number,
    images?: [];
    noteColor?: string;
    isCurved?: boolean;
    controlPointX?: number;
    controlPointY?: number;   
  };
  
  export type LineLayer = {
    id: string;
    type: LayerType.Line;
    x: number;
    y: number;
    opacity: number;
    texture: string;
    width: number;
    strokeWidth?:number;
    height: number;
    color: Color;
    text?: string;
    media?: string[];
    textAlign?: string,
    noteColor?: string; 
    fontWeight?:string,
    fontStyle?:string,
    fontFamily?:string,
    value?: string;
    points?: number[][];
    rotation?: number
    images?: [];
    isCurved?: boolean;
    controlPointX?: number;
    controlPointY?: number;
  };
  
  export type TextLayer = {
    id: string;
    type: LayerType.Text;
    x: number;
    y: number;
    width: number;
    height: number;
    opacity: number;
    texture?: string;
    text?: string;
    textAlign?: string, 
    fontWeight?:string,
    fontStyle?:string,
    fontFamily?:string,
    color: Color;
    media?: string[];
    strokeWidth?: number;
    value?: string;
    noteColor?: string;
    rotation?: number
    images?: [];
    isCurved?: boolean;
    controlPointX?: number;
    controlPointY?: number;
  };
  
  export type NoteLayer = {
    id: string;
    type: LayerType.Note;
    x: number;
    y: number;
    width: number;
    height: number;
    noteColor?: string;
    content: string;
    text?: string;
    opacity: number;
    texture?: string;
    textAlign?: string, 
    fontWeight?:string,
    fontStyle?:string,
    strokeWidth?: number;
    fontFamily?:string,
    color?: Color;
    value?: string;
    rotation?: number,
    media?: string[];
    points?: number[][];
    images?: [];
    isCurved?: boolean;
    controlPointX?: number;
    controlPointY?: number;
  };
  
  export type PathLayer = {
    id: string;
    type: LayerType.Path;
    x: number;
    y: number;
    width: number;
    noteColor?: string;
    height: number;
    points: number[][];
    strokeWidth?: number;
    color: Color;
    texture?: string;
    text?: string;
    textAlign?: string, 
    fontWeight?:string,
    fontStyle?:string,
    fontFamily?:string,
    opacity: number;
    brushType?: string;
    value?: string;
    rotation?: number;
    media?: string[];
    images?: [];
    isCurved?: boolean;
    controlPointX?: number;
    controlPointY?: number;
  };
  
  export type DiamondLayer = {
    id: string;
    type: LayerType.Diamond;
    x: number;
    y: number;
    noteColor?: string;
    opacity: number;
    texture: string;
    strokeWidth?:number;
    width: number;
    text?: string;
    textAlign?: string, 
    fontWeight?:string,
    fontStyle?:string,
    fontFamily?:string,
    height: number;
    media?: string[];
    color: Color;
    value?: string;
    points?: number[][];
    rotation?: number
    images?: [];
    isCurved?: boolean;
    controlPointX?: number;
    controlPointY?: number;
  };
  
  export type HexagonLayer = {
    id: string;
    type: LayerType.Hexagon;
    x: number;
    y: number;
    noteColor?: string;
    opacity: number;
    texture: string;
    width: number;
    strokeWidth?:number;
    height: number;
    color: Color;
    text?: string;
    textAlign?: string, 
    fontWeight?:string,
    fontStyle?:string,
    fontFamily?:string,
    media?: string[];
    value?: string;
    points?: number[][];
    rotation?: number
    images?: [];
    isCurved?: boolean;
    controlPointX?: number;
    controlPointY?: number;
  };
  export type AiNote = {
    id: string;
    type: LayerType.AiNote;
    x: number;
    y: number;
    opacity: number;
    texture: string;
    width: number;
    noteColor?: string;
    strokeWidth?:number;
    height: number;
    color: Color;
    text?: string;
    textAlign?: string, 
    fontWeight?:string,
    fontStyle?:string,
    fontFamily?:string,
    media?: string[];
    value?: string;
    points?: number[][];
    rotation?: number
    images?: [];
    isCurved?: boolean;
    controlPointX?: number;
    controlPointY?: number;
  };
  
  export type Layer =
    | RectangleLayer
    | EllipseLayer
    | TriangleLayer
    | LineLayer
    | TextLayer
    | NoteLayer
    | AiNote
    | PathLayer
    | DiamondLayer
    | HexagonLayer
    | StickyNoteLayer;
  
  export type CanvasState =
    | {
        mode: CanvasMode.None;
      }
    | {
        mode: CanvasMode.Select;
        origin: Point;
        current?: Point;
        layerId?: string;
        layerType?: LayerType;
        initialBounds?: XYWH;
        corner?: Point;
        side?: Side;
        resizing?: boolean;
        dragging?: boolean;
      }
    | {
      mode: CanvasMode.Draw;
      path: number[][];
      color: Color;
      strokeWidth: number;
      }
    | {
        mode: CanvasMode.Erase;
        origin?: Point;
        current?: Point;
      }
    | {
        mode: CanvasMode.Shapes;
        shape: ShapeType;
        origin: Point;
        current?: Point;
      } |{
        mode: CanvasMode.SelectionNet;
        origin: Point;
        current?: Point;
      }
      |{
        mode: CanvasMode.Pressing;
        origin: Point;
        current?: Point;
      }|{
        mode: CanvasMode.Text;
        shape: ShapeType;
        origin: Point;
        current?: Point;
      }|{
        mode: CanvasMode.Note;
        shape: ShapeType;
        origin: Point;
        current?: Point;
      }|{
        mode: CanvasMode.AiNote;
        shape: ShapeType;
        origin: Point;
        current?: Point;
      }|{
        mode: CanvasMode.StickyNote;
        shape: ShapeType;
        origin: Point;
        current?: Point;
      };
      export type CanvasAction =
  | { type: "DRAW"; action: CanvasState & { mode: CanvasMode.Draw } }
  | { type: "SELECT"; action: CanvasState & { mode: CanvasMode.Select } }
  | { type: "ERASE"; action: CanvasState & { mode: CanvasMode.Erase } }
  | { type: "SHAPE"; action: CanvasState & { mode: CanvasMode.Shapes } };
  
  