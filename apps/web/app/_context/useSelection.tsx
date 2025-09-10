// apps/web/app/_context/useSelection.tsx
import { Layer, XYWH } from "../../types/canvas";
import { shallow, useSelf, useStorage } from "@liveblocks/react";

// Helper function (not a hook)
const BoundingBox = (layers: Layer[] | undefined): XYWH | null => {
  if (!layers || layers.length === 0) return null;
  
  const first = layers.find(layer => "x" in layer && "y" in layer);
  
  if (!first || !("x" in first) || !("y" in first)) return null;
  
  let left = first.x;
  let top = first.y;
  //@ts-expect-error
  let right = "width" in first ? first.x + first.width : first.x;
  //@ts-expect-error
  let bottom = "height" in first ? first.y + first.height : first.y;
  
  for (let i = 1; i < layers.length; i++) {
    const layer = layers[i];
    
    if (!layer || !("x" in layer) || !("y" in layer)) continue;
    
    const x = layer.x;
    const y = layer.y;
    
    const width = "width" in layer ? layer.width : 0;
    const height = "height" in layer ? layer.height : 0;
    
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x + width);
    bottom = Math.max(bottom, y + height);
  }
  
  return {
    x: left,
    y: top,
    width: right - left,
    height: bottom - top,
  };
};

export const useSelection = () => {
  const selection = useSelf((me) => me.presence.selection);
  
  return useStorage((root) => {
    if (!selection || selection.length === 0) return null;
    
    const selectLayer = selection.map((layerId) => 
      root.layers.get(layerId)
    ).filter(Boolean) as Layer[] | undefined;
    
    return BoundingBox(selectLayer);
  }, shallow);
};