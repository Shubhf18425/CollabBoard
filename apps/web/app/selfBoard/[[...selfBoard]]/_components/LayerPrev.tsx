"use client"

import { useSelf, useStorage } from "@liveblocks/react";
import { memo } from "react";
import { LayerType } from "../../../../types/canvas";
import { Rectangle } from "./Tools/Rectangle";
// import { Pencil } from "./Tools/Pencil";
import { Hexagon } from "./Tools/Pentagon";
import { Ellipse } from "./Tools/Ellipse";
import { Line } from "./Tools/Arrow";
import { Diamond } from "./Tools/Diamond";
import { Triangle } from "./Tools/Triangle";
import { Text } from "./Tools/Text";
import { Note } from "./Tools/Note";
import { PathLayer } from "./Tools/Path";
import { colorToCss } from "../../../../utils/Color";
import { AINote } from "./Tools/AiNote";
import { StickyNote } from "./Tools/Stickynote";

interface LayerPreviewProps {
  id: string;
  onPointerDown: (e: React.PointerEvent, layerId: string) => void;
  selectionColor?: string;
}

export const LayerPreview = memo(({
  id,
  onPointerDown,
  selectionColor,
}: LayerPreviewProps) => {
  const self = useSelf();
  const layer = useStorage((root) => root.layers.get(id));
  const selected = self?.presence?.selection?.includes(id) || false; // Add null check
  
  if (!layer) return null;
  console.log(layer.type, "layerff")
  switch (layer.type) {
    case LayerType.Rectangle:
      return (
        <Rectangle
          key={id}
          id={id}
          layer={layer}
          onPointerDown={(e) => onPointerDown(e, id)}
          selectionColor={selectionColor}
        />
      );
    case LayerType.Ellipse:
      return (
        <Ellipse
        key={id}
        id={id}
        layer={layer}
        onPointerDown={(e)=>onPointerDown(e,id)}
        selectionColor={selectionColor}
      />
    );
    case LayerType.Line:
      return (
        <Line
        key={id}
        id={id}
        layer={layer}
        onPointerDown={(e)=>onPointerDown(e,id)}
        selectionColor={selectionColor}
      />
    );
    case LayerType.Diamond:
      return (
        <Diamond
        key={id}
        id={id}
        layer={layer}
        onPointerDown={(e)=>onPointerDown(e,id)}
        selectionColor={selectionColor}
      />
    );
    case LayerType.Triangle:
      return (
        <Triangle
        key={id}
        id={id}
        layer={layer}
        onPointerDown={(e)=>onPointerDown(e,id)}
        selectionColor={selectionColor}
      />
    );
    case LayerType.AiNote:
      return (
        <AINote
        key={id}
        id={id}
        //@ts-ignore
        layer={layer}
        onPointerDown={(e)=>onPointerDown(e,id)}
        selectionColor={selectionColor}
      />
    );
    case LayerType.StickyNote:
      return (
        <StickyNote
        key={id}
        id={id}
        layer={layer}
        onPointerDown={(e)=>onPointerDown(e,id)}
        selectionColor={selectionColor}
      />
    );
    case LayerType.Hexagon:
        return (
          <Hexagon
            id={id}
            layer={layer}
            onPointerDown={(e)=>onPointerDown(e,id)}
            selectionColor={selectionColor}
        />
        );
    case LayerType.Text:
      console.log("textiii")
      return (
        <Text
            id={id}
            layer={layer}
            onPointerDown={(e)=>onPointerDown(e,id)}
            selectionColor={selectionColor}
        />
      );
      case "note":
        console.log("note")
      return (
        <Note
            id={id}
            layer={layer}
            onPointerDown={(e)=>onPointerDown(e,id)}
            selectionColor={selectionColor}
        />
      );
      case LayerType.Path:
      return (
        //@ts-expect-error
        <PathLayer
            points={layer.points}
            layer= {layer}
            onPointerDown={(e) => onPointerDown(e, id)}
            x={layer.x}
            y={layer.y}
            fill={layer.color ? colorToCss(layer.color) : "#000"}
          />
      );
    default:
      return null;
  }
});

LayerPreview.displayName = "LayerPreview";