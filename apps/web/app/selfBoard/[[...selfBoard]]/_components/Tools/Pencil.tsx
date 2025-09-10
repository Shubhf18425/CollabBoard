import { memo } from "react";
import { PathLayer } from "../../../../../types/canvas";

interface PencilProps {
  id: string;
  layer: PathLayer;
  onPointerDown: (e: React.PointerEvent, id: string) => void;
  selectionColor?: string;
}

export const Pencil = memo(({
  id,
  layer,
  onPointerDown,
  selectionColor,
}: PencilProps) => {
  const { points, color, strokeWidth = 3 } = layer;

  const pathData = `M ${points.map(p => `${p[0]} ${p[1]}`).join(" L ")}`;

  return (
    <path
      d={pathData}
      fill="none"
      stroke={`rgb(${color.r}, ${color.g}, ${color.b})`}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      onPointerDown={(e) => onPointerDown(e, id)}
      style={{
        pointerEvents: "stroke",
        stroke: selectionColor || `rgb(${color.r}, ${color.g}, ${color.b})`,
      }}
      className="drop-shadow-sm"
    />
  );
});

Pencil.displayName = "Pencil";