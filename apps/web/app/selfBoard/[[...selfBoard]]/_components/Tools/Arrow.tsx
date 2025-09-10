"use client";

import { LineLayer } from "../../../../../types/canvas";
import React from "react";
import { colorToHex } from "../../../../../utils/Color";

interface LineProps {
  id: string;
  layer: LineLayer;
  onPointerDown: (e: React.PointerEvent) => void;
  onControlPointDrag?: (id: string, controlX: number, controlY: number) => void;
  selectionColor?: string;
}

export const Line = ({
  id,
  layer,
  onPointerDown,
  selectionColor,
}: LineProps) => {
  const {
    x,
    y,
    width,
    height,
    color,
    opacity = 1,
    texture = "None",
    strokeWidth = 1,
    rotation = 0,
    // Properties for curved lines
    isCurved = false,
    controlPointX = 0,
    controlPointY = 0,
  } = layer;

  const strokeColor = color ? colorToHex(color) : "#CCC";
  const patternId = `pattern-${id}`;

  // Calculate center point for rotation
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  
  // Calculate line coordinates
  const halfWidth = width / 2;
  
  // These are the coordinates before rotation
  const x1 = centerX - halfWidth;
  const y1 = centerY;
  const x2 = centerX + halfWidth;
  const y2 = centerY;

  // Default control point position if not set
  const defaultControlX = centerX;
  const defaultControlY = centerY - height / 2; // Default curve upward
  
  // Use provided control point or default
  const actualControlX = controlPointX || defaultControlX;
  const actualControlY = controlPointY || defaultControlY;

  const renderPattern = () => {
    switch (texture) {
      case "Dots":
        return (
          <pattern
            id={patternId}
            patternUnits="userSpaceOnUse"
            width="10"
            height="10"
          >
            <rect width="10" height="10" fill="transparent" />
            <circle cx="5" cy="5" r="2" fill={strokeColor} fillOpacity={opacity} />
          </pattern>
        );
      case "Crosshatch":
        return (
          <pattern
            id={patternId}
            patternUnits="userSpaceOnUse"
            width="10"
            height="10"
          >
            <rect width="10" height="10" fill="transparent" />
            <line
              x1="0" y1="5"
              x2="10" y2="5"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeOpacity={opacity}
              strokeDasharray="5,5"
            />
          </pattern>
        );
      case "Lines":
        return (
          <pattern
            id={patternId}
            patternUnits="userSpaceOnUse"
            width="10"
            height="10"
          >
            <rect width="10" height="10" fill="transparent" />
            <path
              d="M0,5 L5,0 L10,5 L15,0"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeOpacity={opacity}
              fill="none"
            />
          </pattern>
        );
      case "Noise":
        return (
          <pattern
            id={patternId}
            patternUnits="userSpaceOnUse"
            width="20"
            height="20"
          >
            <rect width="20" height="20" fill="transparent" />
            {Array.from({ length: 50 }).map((_, i) => {
              const dotX = Math.random() * 20;
              const dotY = Math.random() * 20;
              const dotSize = Math.random() * 1.5;
              return (
                <circle
                  key={`${patternId}-dot-${i}`}
                  cx={dotX}
                  cy={dotY}
                  r={dotSize}
                  fill={strokeColor}
                  fillOpacity={Math.random() * opacity}
                />
              );
            })}
          </pattern>
        );
      default:
        return null;
    }
  };

  // Create either straight line or curve path
  const pathData = isCurved
    ? `M ${x1} ${y1} Q ${actualControlX} ${actualControlY}, ${x2} ${y2}`
    : `M ${x1} ${y1} L ${x2} ${y2}`;

  return (
    <g transform={`rotate(${rotation}, ${centerX}, ${centerY})`}>
      {texture !== "None" && (
        <defs>
          {renderPattern()}
        </defs>
      )}
      <path
        d={pathData}
        stroke={texture === "None" ? strokeColor : `url(#${patternId})`}
        strokeOpacity={opacity}
        strokeWidth={selectionColor ? strokeWidth + 2 : strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round" 
        strokeDasharray={selectionColor ? "4,2" : (texture === "None" ? undefined : "1,0")}
        fill="none"
        onPointerDown={onPointerDown}
        style={{
          pointerEvents: "all",
          paintOrder: "stroke",
          shapeRendering: "crispEdges"
        }}
        className="drop-shadow-md"
      />
      
      {/* Add visual aids if selected (showing control point lines) */}
      {selectionColor && isCurved && (
        <>
          {/* Dotted lines to control point */}
          <line
            x1={x1}
            y1={y1}
            x2={actualControlX}
            y2={actualControlY}
            stroke={selectionColor}
            strokeWidth={1}
            strokeDasharray="2,2"
            opacity={0.5}
          />
          <line
            x1={x2}
            y1={y2}
            x2={actualControlX}
            y2={actualControlY}
            stroke={selectionColor}
            strokeWidth={1}
            strokeDasharray="2,2"
            opacity={0.5}
          />
          {/* Control point itself */}
          <circle
            cx={actualControlX}
            cy={actualControlY}
            r={4}
            fill={selectionColor}
            opacity={0.7}
          />
        </>
      )}
    </g>
  );
};