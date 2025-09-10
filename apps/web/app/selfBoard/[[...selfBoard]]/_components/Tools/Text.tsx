"use client";
import { Kalam } from "next/font/google";
import { TextLayer } from "../../../../../types/canvas";
import ContentEditable, { ContentEditableEvent } from "react-contenteditable";
import { useRef, useState, useEffect } from "react";
import { useMutation } from "@liveblocks/react";
import { colorToHex } from "../../../../../utils/Color";

const font = Kalam({
  subsets: ["latin"],
  weight: ["400"]
});

interface TextProps {
  id: string;
  layer: TextLayer;
  onPointerDown: (e: React.PointerEvent) => void;
  selectionColor?: string;
  onTextChange?: (text: string) => void;
}

const calculateMaxFontSize = (width: number, height: number) => {
  const max = 250;
  const scaleFactor = 0.4;
  const fontSizeHeight = height * scaleFactor;
  const fontSizeWidth = width * scaleFactor;
  return Math.min(fontSizeHeight, fontSizeWidth, max);
};

export const Text = ({
  id,
  layer,
  onPointerDown,
  selectionColor,
  onTextChange
}: TextProps) => {
  const { x, y, width, height, color, text, textAlign, fontWeight, opacity,fontStyle, fontFamily, rotation = 0 } = layer;
  const contentRef = useRef<HTMLDivElement>(null);
  const [currentText, setCurrentText] = useState(text || "Text");
  const centerX = x + width / 2;
  const centerY = y + height / 2;

  useEffect(() => {
    // Update local state if text prop changes
    setCurrentText(text || "Text");
  }, [text]);

  const updateText = useMutation((
    { storage },
    newText: string,
  ) => {
    const liveLayer = storage.get("layers");
    liveLayer.get(id)?.set("text", newText);
  }, [id]);

  const handleChange = (e: ContentEditableEvent) => {
    const newText = e.target.value;
    setCurrentText(newText);
    updateText(newText);
    
    if (onTextChange) {
      onTextChange(newText);
    }
  };

  return (
    <g 
      transform={`rotate(${rotation} ${centerX} ${centerY})`}
      onPointerDown={onPointerDown}
    >
      <foreignObject
        x={x}
        y={y}
        height={height}
        width={width}
        style={{
          outline: selectionColor ? `2px solid ${selectionColor}` : "none",
        }}
      >
        <div
          className={`${fontFamily === "Kalam" ? font.className : ""}`}
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: textAlign === "center" ? "center" : 
                           textAlign === "right" ? "flex-end" : 
                           textAlign === "left" ? "flex-start" : "center"
          }}
        >
          <ContentEditable
            className="outline-none w-full h-full"
            innerRef={contentRef}
            html={currentText}
            onChange={handleChange}
            style={{
              fontSize: calculateMaxFontSize(width, height),
              color: color.r !== undefined ? `rgb(${color.r}, ${color.g}, ${color.b})` : colorToHex(color),
              padding: "4px",
              margin: "0",
              opacity: opacity || 1,
              overflow: "hidden",
              userSelect: "none",
              textAlign: textAlign || "center",
              fontWeight: fontWeight || "normal",
              fontStyle: fontStyle || "normal",
              fontFamily: fontFamily || "inherit",
            }}
          />
        </div>
      </foreignObject>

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