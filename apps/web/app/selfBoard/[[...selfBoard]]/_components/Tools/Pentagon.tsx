"use client";

import { HexagonLayer } from "../../../../../types/canvas";
import React from "react";
import { colorToHex } from "../../../../../utils/Color";

interface HexagonProps {
  id: string;
  layer: HexagonLayer;
  onPointerDown: (e: React.PointerEvent) => void;
  selectionColor?: string;
}

export const Hexagon = ({
  id,
  layer,
  onPointerDown,
  selectionColor,
}: HexagonProps) => {
  const { 
    x, 
    y, 
    width, 
    height, 
    color, 
    opacity = 1, 
    texture = "None", 
    strokeWidth = 1,
    rotation = 0 // Default to 0 if not provided
  } = layer;

  const fillColor = color ? colorToHex(color) : "#CCC";
  const patternId = `pattern-${id}`;

  // Calculate center point for rotation
  const centerX = x + width / 2;
  const centerY = y + height / 2;

  // Calculate hexagon points (flat-top hexagon)
  const relCenterX = width / 2;
  const relCenterY = height / 2;
  const radius = Math.min(width, height) / 2;
  
  const points = [];
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6; // Offset by 30 degrees for flat top
    const pointX = relCenterX + radius * Math.cos(angle);
    const pointY = relCenterY + radius * Math.sin(angle);
    points.push(`${pointX},${pointY}`);
  }
  const pointsString = points.join(" ");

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
      <polygon
        points={pointsString}
        fill={texture === "None" ? fillColor : `url(#${patternId})`}
        fillOpacity={texture === "None" ? opacity : 1}
        stroke={selectionColor || fillColor}
        strokeWidth={selectionColor ? strokeWidth + 2 : strokeWidth}
        strokeOpacity={opacity}
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeDasharray={selectionColor ? "4,2" : undefined}
        style={{
          transform: `translate(${x}px, ${y}px)`,
          pointerEvents: "all",
          paintOrder: "stroke",
          shapeRendering: "crispEdges"
        }}
        className="drop-shadow-md"
      />
      
      {selectionColor && (
        <>
         <circle
            cx={centerX}
            cy={y - 20}
            r={5}
            fill={selectionColor}
            opacity={0.8}
            style={{ cursor: "grab" }}
          />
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