"use client";

import { Kalam } from "next/font/google";
import { useState, useRef, useEffect } from "react";
import ContentEditable, { ContentEditableEvent } from "react-contenteditable";
import { useMutation } from "@liveblocks/react";
import { colorToHex } from "../../../../../utils/Color";
import { StickyNoteLayer, StickyNoteSegment } from "../../../../../types/canvas";

const font = Kalam({
  subsets: ["latin"],
  weight: ["400"]
});

interface StickyNoteProps {
  id: string;
  layer: StickyNoteLayer;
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

export const StickyNote = ({
  id,
  layer,
  onPointerDown,
  selectionColor,
  onTextChange
}: StickyNoteProps) => {
  const { 
    x, y, width, height, color, text, textAlign, 
    fontWeight, opacity, fontStyle, fontFamily, 
    rotation = 0, Sticktype = "normal", segments = []
  } = layer;
  
  const contentRef = useRef<HTMLDivElement>(null);
  const [currentText, setCurrentText] = useState(text || "");
  const [currentTitle, setCurrentTitle] = useState(layer.value || "Note Title");
  const [currentSegments, setCurrentSegments] = useState<StickyNoteSegment[]>(
    segments.length > 0 ? segments : []
  );
  const [textColor, setTextColor] = useState<{ r: number, g: number, b: number }>(
    layer.noteColor ? parseColorFromHex(layer.noteColor) : { r: 0, g: 0, b: 0 }
  );
  
  // Helper function to parse a hex color into RGB object
  function parseColorFromHex(hexColor: string): { r: number, g: number, b: number } {
    // Default to black if parsing fails
    if (!hexColor || typeof hexColor !== 'string') return { r: 0, g: 0, b: 0 };
    
    // Remove the # if it exists
    hexColor = hexColor.replace('#', '');
    
    // Parse the hex values
    try {
      const r = parseInt(hexColor.substring(0, 2), 16);
      const g = parseInt(hexColor.substring(2, 4), 16);
      const b = parseInt(hexColor.substring(4, 6), 16);
      
      if (isNaN(r) || isNaN(g) || isNaN(b)) {
        return { r: 0, g: 0, b: 0 };
      }
      
      return { r, g, b };
    } catch (e) {
      return { r: 0, g: 0, b: 0 };
    }
  }

  // Sync local state with incoming layer props
  useEffect(() => {
    setCurrentText(text || "");
    setCurrentTitle(layer.value || "Note Title");
    setCurrentSegments(segments.length > 0 ? [...segments] : []);
    if (layer.noteColor) {
      setTextColor(parseColorFromHex(layer.noteColor));
    }
  }, [text, layer.value, segments, layer.noteColor, color]);
  
  const centerX = x + width / 2;
  const centerY = y + height / 2;

  // --- LiveBlocks Mutations ---

  // Update layer text
  const updateText = useMutation((
    { storage },
    newText: string,
  ) => {
    const liveLayer = storage.get("layers");
    liveLayer.get(id)?.set("text", newText);
  }, [id]);

  // Update layer title
  const updateTitle = useMutation((
    { storage },
    newTitle: string,
  ) => {
    const liveLayer = storage.get("layers");
    liveLayer.get(id)?.set("value", newTitle);
  }, [id]);

  // Update layer segments
  const updateSegments = useMutation((
    { storage },
    newSegments: StickyNoteSegment[],
  ) => {
    const liveLayer = storage.get("layers");
    //@ts-expect-error
    liveLayer.get(id)?.set("segments", newSegments);
  }, [id]);

  // Update layer type
  const updateType = useMutation((
    { storage },
    newType: "normal" | "container",
  ) => {
    const liveLayer = storage.get("layers");
    //@ts-expect-error
    liveLayer.get(id)?.set("Sticktype", newType);
  }, [id]);

  // Update text color
  const updateTextColor = useMutation((
    { storage },
    newTextColor: { r: number, g: number, b: number },
  ) => {
    const liveLayer = storage.get("layers");
    liveLayer.get(id)?.set("noteColor", colorToHex(newTextColor));
  }, [id]);

  // Update segment color
  const updateSegmentColor = useMutation((
    { storage },
    { index, color }: { index: number, color: any }
  ) => {

    const liveLayer = storage.get("layers");
    //@ts-expect-error
    const currentSegments = liveLayer.get(id)?.get("segments");
    if (currentSegments && Array.isArray(currentSegments)) {
      const updatedSegments = [...currentSegments];
      if (updatedSegments[index]) {
        updatedSegments[index] = {
          //@ts-expect-error
          ...updatedSegments[index],
          color: color
        };
        //@ts-expect-error
        liveLayer.get(id)?.set("segments", updatedSegments);
      }
    }
  }, [id]);

  // Update segment completion status
  const updateSegmentCompletion = useMutation((
    { storage },
    { index, completed }: { index: number, completed: boolean }
  ) => {
    const liveLayer = storage.get("layers");
    //@ts-expect-error
    const currentSegments = liveLayer.get(id)?.get("segments");
    if (currentSegments && Array.isArray(currentSegments)) {
      const updatedSegments = [...currentSegments];
      if (updatedSegments[index]) {
        updatedSegments[index] = {
          //@ts-expect-error
          ...updatedSegments[index],
          completed: completed
        };
        //@ts-expect-error
        liveLayer.get(id)?.set("segments", updatedSegments);
      }
    }
  }, [id]);

  // Add a new segment
  const addNewSegment = useMutation((
    { storage },
    segment: StickyNoteSegment
  ) => {
    const liveLayer = storage.get("layers");
    //@ts-expect-error
    const currentSegments = liveLayer.get(id)?.get("segments") || [];
    //@ts-expect-error
    liveLayer.get(id)?.set("segments", [...currentSegments, segment]);
  }, [id]);

  // Remove a segment
  const removeExistingSegment = useMutation((
    { storage },
    index: number
  ) => {
    const liveLayer = storage.get("layers");
    //@ts-expect-error
    const currentSegments = liveLayer.get(id)?.get("segments");
    if (currentSegments && Array.isArray(currentSegments)) {
      const updatedSegments = currentSegments.filter((_, i) => i !== index);
      //@ts-expect-error
      liveLayer.get(id)?.set("segments", updatedSegments);
    }
  }, [id]);

  // --- Event handlers ---

  const handleTextChange = (e: ContentEditableEvent) => {
    const newText = e.target.value;
    setCurrentText(newText);
    updateText(newText);
    
    if (onTextChange) {
      onTextChange(newText);
    }
  };

  const handleTitleChange = (e: ContentEditableEvent) => {
    const newTitle = e.target.value;
    setCurrentTitle(newTitle);
    updateTitle(newTitle);
  };

  const handleSegmentTextChange = (index: number, newText: string) => {
    const updatedSegments = [...currentSegments];
    //@ts-expect-error
    updatedSegments[index].text = newText;
    setCurrentSegments(updatedSegments);
    updateSegments(updatedSegments);
  };

  const handleSegmentCompletion = (index: number) => {
    //@ts-expect-error
    const isCompleted = !currentSegments[index].completed;
    
    // Update local state
    const updatedSegments = [...currentSegments];
    //@ts-expect-error
    updatedSegments[index].completed = isCompleted;
    setCurrentSegments(updatedSegments);
    
    // Synchronize with LiveBlocks
    updateSegmentCompletion({ index, completed: isCompleted });
  };

  const addSegment = () => {
    const newSegment = {
      id: `segment-${Date.now()}`, // Use timestamp for uniqueness
      text: "New segment",
      color: color
    };
    
    // Update local state
    const updatedSegments = [...currentSegments, newSegment];
    setCurrentSegments(updatedSegments);
    
    // Synchronize with LiveBlocks
    addNewSegment(newSegment);
  };

  const removeSegment = (index: number) => {
    // Update local state
    const updatedSegments = currentSegments.filter((_, i) => i !== index);
    setCurrentSegments(updatedSegments);
    
    // Synchronize with LiveBlocks
    removeExistingSegment(index);
  };

  const toggleNoteType = () => {
    const newType = Sticktype === "normal" ? "container" : "normal";
    updateType(newType);
  };

  const changeSegmentColor = (index: number, newColor: any) => {
    // Update local state
    const updatedSegments = [...currentSegments];
    //@ts-ignore
    updatedSegments[index].color = newColor;
    setCurrentSegments(updatedSegments);
    
    // Synchronize with LiveBlocks
    updateSegmentColor({ index, color: newColor });
  };

  const handleTextColorChange = (newColor: { r: number, g: number, b: number }) => {
    // Update local state
    setTextColor(newColor);
    
    // Synchronize with LiveBlocks
    updateTextColor(newColor);
  };

  // Available colors for segments and text
  const colorOptions = [
    { r: 244, g: 67, b: 54 },
  { r: 255, g: 193, b: 7 },
  { r: 76,  g: 175, b: 80 },
  { r: 33,  g: 150, b: 243 },
  { r: 156, g: 39,  b: 176 },
  { r: 121, g: 85,  b: 72 },
];
  
  const textColorOptions = [
    { r:255, g: 255, b: 255 },
    { r: 33, g: 33, b: 33 },
    { r: 66, g: 66, b: 66 },
    { r: 211, g: 47, b: 47 },
    { r: 255, g: 87, b: 34 },
  ];
  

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
          className={`${fontFamily === "Kalam" ? font.className : ""} flex flex-col w-full h-full overflow-hidden`}
          style={{
            backgroundColor: color.r !== undefined ? `rgba(${color.r}, ${color.g}, ${color.b}, ${opacity || 1})` : colorToHex(color),
            boxShadow: "2px 2px 8px rgba(0,0,0,0.15)",
            borderRadius: "4px",
          }}
        >
          {/* Title Bar */}
          <div className="bg-white bg-opacity-30 p-2 border-b border-gray-300 flex justify-between items-center">
            <ContentEditable
              className="outline-none font-medium flex-grow"
              html={currentTitle}
              onChange={handleTitleChange}
              style={{
                fontSize: calculateMaxFontSize(width, height) * 0.2,
              }}
            />
            <button 
              className="text-xs px-2 py-1 bg-white rounded-md opacity-80 hover:opacity-100 ml-2"
              onClick={toggleNoteType}
            >
              {Sticktype === "normal" ? "Container" : "Normal"}
            </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-grow flex flex-col p-2 overflow-auto">
            {/* Text color options */}
            <div className="flex space-x-1 mb-2">
              {textColorOptions.map((colorOpt, colorIndex) => (
                <div 
                  key={colorIndex}
                  className="w-4 h-4 rounded-full cursor-pointer"
                  style={{
                    backgroundColor: `rgb(${colorOpt.r}, ${colorOpt.g}, ${colorOpt.b})`,
                    border: textColor && textColor.r === colorOpt.r && 
                            textColor.g === colorOpt.g && 
                            textColor.b === colorOpt.b
                      ? "2px solid white" 
                      : "1px solid rgba(0,0,0,0.2)"
                  }}
                  onClick={() => handleTextColorChange(colorOpt)}
                />
              ))}
            </div>

            {/* Content based on note type */}
            {Sticktype === "normal" ? (
              <ContentEditable
                className="outline-none w-full flex-grow"
                innerRef={contentRef}
                html={currentText}
                onChange={handleTextChange}
                style={{
                  fontSize: calculateMaxFontSize(width, height) * 0.3,
                  padding: "4px",
                  margin: "0",
                  userSelect: "none",
                  textAlign: textAlign || "center",
                  fontWeight: fontWeight || "normal",
                  fontStyle: fontStyle || "normal",
                  fontFamily: fontFamily || "inherit",
                  color: textColor ? `rgb(${textColor.r}, ${textColor.g}, ${textColor.b})` : "black",
                }}
              />
            ) : (
              <>
                <div className="flex justify-end mb-1">
                  <button 
                    className="text-xs px-2 py-1 bg-white rounded-md opacity-80 hover:opacity-100"
                    onClick={addSegment}
                  >
                    Add Segment
                  </button>
                </div>
                <div className="flex-grow overflow-auto">
                  {currentSegments.map((segment, index) => (
                    <div 
                      key={segment.id} 
                      className="mb-2 p-2 rounded flex flex-col"
                      style={{
                        backgroundColor: segment.color.r !== undefined 
                          ? `rgba(${segment.color.r}, ${segment.color.g}, ${segment.color.b}, ${opacity || 1})`
                          : colorToHex(segment.color),
                        textDecoration: segment.completed ? "line-through" : "none",
                        opacity: segment.completed ? 0.7 : 1
                      }}
                    >
                      <div className="flex justify-between items-center mb-1">
                        <div className="flex space-x-1">
                          {colorOptions.map((colorOpt, colorIndex) => (
                            <div 
                              key={colorIndex}
                              className="w-3 h-3 rounded-full cursor-pointer"
                              style={{
                                backgroundColor: `rgb(${colorOpt.r}, ${colorOpt.g}, ${colorOpt.b})`,
                                border: segment.color && segment.color.r === colorOpt.r && 
                                        segment.color.g === colorOpt.g && 
                                        segment.color.b === colorOpt.b
                                  ? "1px solid black" 
                                  : "none"
                              }}
                              onClick={() => changeSegmentColor(index, colorOpt)}
                            />
                          ))}
                        </div>
                        <div className="flex space-x-1">
                          <input 
                            type="checkbox"
                            checked={segment.completed || false}
                            onChange={() => handleSegmentCompletion(index)}
                            className="cursor-pointer"
                          />
                          <button 
                            className="text-xs bg-white rounded px-1 opacity-80 hover:opacity-100"
                            onClick={() => removeSegment(index)}
                          >
                            ×
                          </button>
                        </div>
                      </div>
                      <ContentEditable
                        className="outline-none w-full"
                        html={segment.text}
                        onChange={(e) => handleSegmentTextChange(index, e.target.value)}
                        style={{
                          fontSize: calculateMaxFontSize(width, height) * 0.25,
                          padding: "1px",
                          color: textColor ? `rgb(${textColor.r}, ${textColor.g}, ${textColor.b})` : "black",
                        }}
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </foreignObject>

      {/* Rotation handle */}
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