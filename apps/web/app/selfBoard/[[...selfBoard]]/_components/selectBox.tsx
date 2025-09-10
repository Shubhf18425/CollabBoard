"use client";

import { memo } from "react";
import { LayerType, Side, XYWH } from "../../../../types/canvas";
import { useSelf, useStorage } from "@liveblocks/react";
import { useSelection } from "../../../_context/useSelection";
import { RotateCw } from "lucide-react";

interface SelectBoxProps {
  onResizeHandle: (corner: Side, initialBounds: XYWH) => void;
  onRotateHandlePointerDown?: (e: React.PointerEvent) => void;
  onCurveHandlePointerDown?: (position: 'top' | 'bottom', initialBounds: XYWH) => void;
}

const HANDLE_WIDTH = 7;

export const SelectBox = memo(({ 
  onResizeHandle, 
  onRotateHandlePointerDown,
  onCurveHandlePointerDown 
}: SelectBoxProps) => {
  const layerId = useSelf((me) =>
    me.presence.selection.length === 1 ? me.presence.selection[0] : null
  );

  const isShown = useStorage((root) =>
    layerId && root.layers.get(layerId)?.type !== LayerType.Path
  );
  
  // Check if the selected layer is a line
  const isLine = useStorage((root) =>
    layerId && root.layers.get(layerId)?.type === LayerType.Line
  );

  const bound = useSelection();

  if (!bound) return null;

  return (
    <>
      {/* Selection Rectangle */}
      <rect
        className="fill-transparent stroke-blue-500 stroke-2 pointer-events-none"
        style={{ transform: `translate(${bound.x}px, ${bound.y}px)` }}
        x={0}
        y={0}
        width={bound.width}
        height={bound.height}
      />

      {isShown && (
        <>
          {/* Rotation Handle */}
          <g
            style={{
              cursor: "grab",
              transform: `translate(${bound.x + bound.width / 2 - 10}px, ${bound.y - 25}px)`,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              if (onRotateHandlePointerDown) {
                onRotateHandlePointerDown(e);
              }
            }}
          >
            <circle
              className="fill-white stroke-blue-500 stroke-2"
              cx="10"
              cy="10"
              r="10"
            />
            <RotateCw className="text-blue-500" size={14} x="3" y="3" />
          </g>

          {/* Top-Left */}
          <rect
            className="fill-white stroke-blue-500 stroke-2"
            width={HANDLE_WIDTH}
            height={HANDLE_WIDTH}
            style={{
              cursor: "nwse-resize",
              transform: `translate(${bound.x - HANDLE_WIDTH / 2}px, ${bound.y - HANDLE_WIDTH / 2}px)`,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandle(Side.Top | Side.Left, bound);
            }}
          />

          {/* Top */}
          <rect
            className="fill-white stroke-blue-500 stroke-2"
            width={HANDLE_WIDTH}
            height={HANDLE_WIDTH}
            style={{
              cursor: "ns-resize",
              transform: `translate(${bound.x + bound.width / 2 - HANDLE_WIDTH / 2}px, ${bound.y - HANDLE_WIDTH / 2}px)`,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandle(Side.Top, bound);
            }}
          />

          {/* Add Top Curve Control Handle (only for lines) */}
          {isLine && (
            <circle
              className="fill-purple-500 stroke-white stroke-2"
              r={HANDLE_WIDTH / 2 + 1}
              style={{
                cursor: "ns-resize",
                transform: `translate(${bound.x + bound.width / 2}px, ${bound.y - 20}px)`,
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                if (onCurveHandlePointerDown) {
                  onCurveHandlePointerDown('top', bound);
                }
              }}
            />
          )}

          {/* Top-Right */}
          <rect
            className="fill-white stroke-blue-500 stroke-2"
            width={HANDLE_WIDTH}
            height={HANDLE_WIDTH}
            style={{
              cursor: "nesw-resize",
              transform: `translate(${bound.x + bound.width - HANDLE_WIDTH / 2}px, ${bound.y - HANDLE_WIDTH / 2}px)`,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandle(Side.Top | Side.Right, bound);
            }}
          />

          {/* Right */}
          <rect
            className="fill-white stroke-blue-500 stroke-2"
            width={HANDLE_WIDTH}
            height={HANDLE_WIDTH}
            style={{
              cursor: "ew-resize",
              transform: `translate(${bound.x + bound.width - HANDLE_WIDTH / 2}px, ${bound.y + bound.height / 2 - HANDLE_WIDTH / 2}px)`,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandle(Side.Right, bound);
            }}
          />

          {/* Bottom-Right */}
          <rect
            className="fill-white stroke-blue-500 stroke-2"
            width={HANDLE_WIDTH}
            height={HANDLE_WIDTH}
            style={{
              cursor: "nwse-resize",
              transform: `translate(${bound.x + bound.width - HANDLE_WIDTH / 2}px, ${bound.y + bound.height - HANDLE_WIDTH / 2}px)`,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandle(Side.Bottom | Side.Right, bound);
            }}
          />

          {/* Bottom */}
          <rect
            className="fill-white stroke-blue-500 stroke-2"
            width={HANDLE_WIDTH}
            height={HANDLE_WIDTH}
            style={{
              cursor: "ns-resize",
              transform: `translate(${bound.x + bound.width / 2 - HANDLE_WIDTH / 2}px, ${bound.y + bound.height - HANDLE_WIDTH / 2}px)`,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandle(Side.Bottom, bound);
            }}
          />

          {/* Add Bottom Curve Control Handle (only for lines) */}
          {isLine && (
            <circle
              className="fill-purple-500 stroke-white stroke-2"
              r={HANDLE_WIDTH / 2 + 1}
              style={{
                cursor: "ns-resize",
                transform: `translate(${bound.x + bound.width / 2}px, ${bound.y + bound.height + 20}px)`,
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                if (onCurveHandlePointerDown) {
                  onCurveHandlePointerDown('bottom', bound);
                }
              }}
            />
          )}

          {/* Bottom-Left */}
          <rect
            className="fill-white stroke-blue-500 stroke-2"
            width={HANDLE_WIDTH}
            height={HANDLE_WIDTH}
            style={{
              cursor: "nesw-resize",
              transform: `translate(${bound.x - HANDLE_WIDTH / 2}px, ${bound.y + bound.height - HANDLE_WIDTH / 2}px)`,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandle(Side.Bottom | Side.Left, bound);
            }}
          />

          {/* Left */}
          <rect
            className="fill-white stroke-blue-500 stroke-2"
            width={HANDLE_WIDTH}
            height={HANDLE_WIDTH}
            style={{
              cursor: "ew-resize",
              transform: `translate(${bound.x - HANDLE_WIDTH / 2}px, ${bound.y + bound.height / 2 - HANDLE_WIDTH / 2}px)`,
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              onResizeHandle(Side.Left, bound);
            }}
          />
        </>
      )}
    </>
  );
});

SelectBox.displayName = "SelectBox";