"use client";

import { RectangleLayer } from "../../../../../types/canvas";
import React from "react";
import { colorToHex } from "../../../../../utils/Color";

interface RectangleProps {
  id: string;
  layer: RectangleLayer;
  onPointerDown: (e: React.PointerEvent) => void;
  selectionColor?: string;
}

export const Rectangle = ({
  id,
  layer,
  onPointerDown,
  selectionColor,
}: RectangleProps) => {
  const { 
    x, 
    y, 
    width, 
    height, 
    color, 
    opacity = 1, 
    texture = "None", 
    strokeWidth = 1,
    rotation = 0
  } = layer;
  const fillColor = color ? colorToHex(color) : "#000";
  const patternId = `pattern-${id}`;
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  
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
            <rect width="10" height="10" fill="white" />
            <circle cx="5" cy="5" r="2" fill={fillColor} fillOpacity={opacity} />
          </pattern>
        );
      case "Lines":
        return (
          <pattern
            id={patternId}
            patternUnits="userSpaceOnUse"
            width="10"
            height="10"
            patternTransform="rotate(45)"
          >
            <rect width="10" height="10" fill="white" />
            <line 
              x1="0" y1="0" 
              x2="0" y2="20" 
              stroke={fillColor} 
              strokeWidth="2"
              strokeOpacity={opacity}
            />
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
            <rect width="10" height="10" fill="white" />
            <path 
              d="M0,0 L10,10 M10,0 L0,10" 
              stroke={fillColor} 
              strokeWidth="1" 
              strokeOpacity={opacity}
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
            <rect width="20" height="20" fill="white" />
            {Array.from({ length: 100 }).map((_, i) => {
              const dotX = Math.random() * 20;
              const dotY = Math.random() * 20;
              const dotSize = Math.random() * 1.5;
              return (
                <circle
                  key={`${patternId}-dot-${i}`}
                  cx={dotX}
                  cy={dotY}
                  r={dotSize}
                  fill={fillColor}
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

  // Create a group that will be rotated
  return (
    <g 
      transform={`rotate(${rotation} ${centerX} ${centerY})`}
      onPointerDown={onPointerDown}
    >
      {texture !== "None" && (
        <defs>
          {renderPattern()}
        </defs>
      )}
      <rect
        className="drop-shadow-md"
        x={x}
        y={y}
        width={width}
        height={height}
        fill={texture === "None" ? fillColor : `url(#${patternId})`}
        fillOpacity={texture === "None" ? opacity : 1}
        stroke={selectionColor || fillColor}
        strokeWidth={strokeWidth} // Directly use strokeWidth prop
        strokeOpacity={opacity}
        strokeLinejoin="round"
        strokeLinecap="round"
        pointerEvents="all"
        style={{
          paintOrder: "stroke",
          shapeRendering: "crispEdges",
        }}
      />
      {selectionColor && (
        <>
          {/* Rotation indicator */}
          <circle
            cx={centerX}
            cy={y - 20} // Position above the rectangle
            r={5}
            fill={selectionColor}
            opacity={0.8}
            style={{ cursor: "grab" }}
          />
          {/* Line connecting the rotation indicator to the center */}
          <line
            x1={centerX}
            y1={y}
            x2={centerX}
            y2={y - 20}
            stroke={selectionColor}
            strokeWidth={1}
            strokeDasharray="2,2"
            opacity={0.8}
          />
        </>
      )}
    </g>
  );
};