"use client";
import { memo, useEffect, useRef, useState } from "react";
import { Camera, CanvasMode, Color, LayerType } from "../../../../types/canvas";
import { useMutation, useSelf, useStorage } from "@liveblocks/react";
import { 
  LuBringToFront, 
  LuSendToBack, 
  LuBold, 
  LuItalic,
  LuPaintbrush, 
  LuMinus, 
  LuPlus,
  LuMove,
  LuText,
  LuLayers
} from "react-icons/lu";
import { TouchEvent } from 'react';
interface PaletteProps {
  camera: Camera;
  setlastColor: (color: Color) => void;
  saveLastBrushSettings: (size?: number, type?: string) => void;
  zoom: number;
}

const COLOR_PALETTE: Color[] = [
  { r: 245, g: 246, b: 248 }, { r: 220, g: 224, b: 230 }, { r: 100, g: 111, b: 129 },
  { r:  62, g:  72, b:  88 }, { r:  34, g:  39, b:  47 }, { r:  15, g:  17, b:  21 },
  { r:  64, g: 156, b: 255 }, { r:  30, g: 120, b: 214 }, { r:  14, g:  82, b: 162 },
  { r:   2, g:  48, b: 109 }, { r:   0, g:  31, b:  74 }, { r:   0, g:  20, b:  48 },
  { r:  48, g: 199, b: 140 }, { r:  38, g: 166, b: 110 }, { r:  24, g: 128, b:  80 },
  { r:  10, g:  92, b:  55 }, { r:   3, g:  64, b:  39 }, { r:   0, g:  42, b:  26 },
  { r: 255, g: 201, b:  66 }, { r: 228, g: 168, b:  23 }, { r: 191, g: 134, b:   0 },
  { r: 158, g: 112, b:   0 }, { r: 128, g:  88, b:   0 }, { r:  96, g:  66, b:   0 },
  { r: 255, g: 155, b:  55 }, { r: 243, g: 129, b:  37 }, { r: 217, g: 103, b:  21 },
  { r: 186, g:  83, b:  13 }, { r: 153, g:  63, b:   7 }, { r: 122, g:  50, b:   5 },
  { r: 255, g:  94, b:  84 }, { r: 221, g:  72, b:  65 }, { r: 187, g:  55, b:  52 },
  { r: 156, g:  40, b:  40 }, { r: 124, g:  31, b:  31 }, { r:  94, g:  24, b:  24 },
  { r: 181, g: 129, b: 255 }, { r: 149, g:  97, b: 232 }, { r: 116, g:  67, b: 200 },
  { r:  88, g:  50, b: 160 }, { r:  65, g:  37, b: 124 }, { r:  48, g:  27, b:  94 },
  { r: 255, g: 120, b: 196 }, { r: 232, g:  90, b: 165 }, { r: 199, g:  60, b: 134 },
  { r: 167, g:  46, b: 108 }, { r: 136, g:  34, b:  83 }, { r: 106, g:  24, b:  63 },
  { r:  20, g: 206, b: 201 }, { r:  10, g: 174, b: 176 }, { r:   0, g: 142, b: 148 },
  { r:   0, g: 112, b: 117 }, { r:   0, g:  84, b:  87 }, { r:   0, g:  58, b:  60 },
  { r: 173, g: 111, b:  86 }, { r: 140, g:  88, b:  65 }, { r: 112, g:  70, b:  51 },
  { r:  90, g:  56, b:  40 }, { r:  72, g:  45, b:  32 }, { r:  55, g:  33, b:  23 }
];


const STROKE_WIDTHS = [1, 2, 4, 8, 12, 16, 20, 24];
const OPACITIES = [100, 80, 60, 40, 20];
const TEXTURES = ["None", "Dots", "Lines", "Crosshatch", "Noise" ,"Charcoal"];
const BRUSH_TYPES = ["Round", "Square", "Flat", "Oil", "Watercolor", "Marker", "Pencil", "Spray"];
const FONT_FAMILIES = ["Default", "Arial", "Kalam" ,"Times New Roman", "Courier New", "Georgia", "Roboto", "Open Sans"];

export const Palette = memo(({ camera, setlastColor, saveLastBrushSettings, zoom }: PaletteProps) => {
  const selection = useSelf((me) => me.presence.selection);
  const [position, setPosition] = useState({ x: 100, y: 100 });
  const [dragging, setDragging] = useState(false);
  const [isPaletteCollapsed, setIsPaletteCollapsed] = useState(false);
  const [activePaletteSection, setActivePaletteSection] = useState("colors");
  const offset = useRef({ x: 0, y: 0 });
  const paletteRef = useRef<HTMLDivElement>(null);
  const [currentBrushType, setCurrentBrushType] = useState("Round");
  const [currentStrokeWidth, setCurrentStrokeWidth] = useState(4);
  
  // Get selected layer
  const selectedLayer = useStorage((root) => {
    if (!selection || selection.length === 0) return null;
    //@ts-expect-error
    return root.layers.get(selection[0]);
  });
  
  const isTextMode = selectedLayer?.type === LayerType.Text || selectedLayer?.type === LayerType.StickyNote;

  const isDrawingMode = selectedLayer?.type === LayerType.Path;
  const effects = activePaletteSection === "effects";
  const isShapeMode = selectedLayer && !isTextMode && !isDrawingMode && !effects;
  useEffect(() => {
    if (selectedLayer?.strokeWidth) {
      setCurrentStrokeWidth(selectedLayer.strokeWidth);
    }
    
    if (isDrawingMode) {
      console.log("drawing mode");
      setActivePaletteSection("brush");
    }if (isTextMode) {
      console.log("text mode");
      setActivePaletteSection("text");
    } else if (isShapeMode) {
      console.log("shape mode");
      setActivePaletteSection("colors");
    }
    
  }, [selectedLayer, isTextMode, isDrawingMode, isShapeMode]);
  
  // Handle palette position - Improved with boundary checks
  useEffect(() => {
    if (!paletteRef.current) return;
    
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const paletteWidth = paletteRef.current.offsetWidth;
    const paletteHeight = paletteRef.current.offsetHeight;
    
    let adjustedX = position.x;
    let adjustedY = position.y;
    
    // Keep palette within viewport boundaries
    if (adjustedX < 10) adjustedX = 10;
    if (adjustedY < 10) adjustedY = 10;
    if (adjustedX + paletteWidth > viewportWidth - 10) adjustedX = viewportWidth - paletteWidth - 10;
    if (adjustedY + paletteHeight > viewportHeight - 10) adjustedY = viewportHeight - paletteHeight - 10;
    
    if (adjustedX !== position.x || adjustedY !== position.y) {
      setPosition({ x: adjustedX, y: adjustedY });
    }
  }, [zoom, camera, position]);
  
  // Mutations
  const updateLayerColor = useMutation(({ storage }, color: Color) => {
    if (!selection?.length) return;
    //@ts-expect-error
    const layer = storage.get("layers").get(selection[0]);
    if (layer) {
      layer.update({ color });
      setlastColor(color);
    }
  }, [selection]);
  
  const updateBrushType = useMutation(({ storage }, brushType: string) => {
    if (!selection?.length) return;
    //@ts-expect-error
    const layer = storage.get("layers").get(selection[0]);
    if (layer) {
      layer.update({ brushType });
      setCurrentBrushType(brushType);
      saveLastBrushSettings(undefined, brushType);
    }
  }, [selection, saveLastBrushSettings]);
  
  
  const updateStrokeWidth = useMutation(({ storage }, width: number) => {
    if (!selection?.length) return;
    //@ts-expect-error
    const layer = storage.get("layers").get(selection[0]);
    if (layer) {
      layer.update({ strokeWidth: width });
      setCurrentStrokeWidth(width);
      saveLastBrushSettings(width);
    }
  }, [selection, saveLastBrushSettings]);
  
  
  const updateTexture = useMutation(({ storage }, texture: string) => {
    if (!selection?.length) return;
    //@ts-expect-error
    const layer = storage.get("layers").get(selection[0]);
    if (layer) layer.update({ texture });
  }, [selection]);
  
  const updateOpacity = useMutation(({ storage }, opacity: number) => {
    if (!selection?.length) return;
    //@ts-expect-error
    const layer = storage.get("layers").get(selection[0]);
    if (layer) layer.update({ opacity: opacity / 100 });
  }, [selection]);
  
  const moveToFront = useMutation(({ storage }) => {
    if (!selection || selection.length === 0) return;
    const liveLayerIds = storage.get("layerIds");
    const layersArray = liveLayerIds.toImmutable();
    const selectedIndices = layersArray
      .map((id, index) => selection.includes(id) ? index : -1)
      .filter(index => index !== -1);
  
    if (selectedIndices.length === 0) return;
    const newOrder = layersArray.filter((_, index) => !selectedIndices.includes(index));
    const selectedLayers = selectedIndices.map(index => layersArray[index]);
    const updatedOrder = [...newOrder, ...selectedLayers];
    liveLayerIds.clear();
    //@ts-expect-error
    updatedOrder.forEach(id => liveLayerIds.push(id));
  }, [selection]);
  
  const moveToBack = useMutation(({ storage }) => {
    if (!selection || selection.length === 0) return;
    const liveLayerIds = storage.get("layerIds");
    const layersArray = liveLayerIds.toImmutable();
    const selectedIndices = layersArray
      .map((id, index) => selection.includes(id) ? index : -1)
      .filter(index => index !== -1)
      .sort((a, b) => a - b);
    
    if (selectedIndices.length === 0) return;
    const newOrder = layersArray.filter((_, index) => !selectedIndices.includes(index));
    const selectedLayers = selectedIndices.map(index => layersArray[index]);

    const updatedOrder = [...selectedLayers, ...newOrder];
    liveLayerIds.clear();
    //@ts-ignore
    updatedOrder.forEach(id => liveLayerIds.push(id));
  }, [selection]);
  
  // Text formatting mutations
  const updateFontWeight = useMutation(({ storage }) => {
    if (!selection?.length) return;
    //@ts-expect-error
    const layer = storage.get("layers").get(selection[0]);
    if (layer) {
      const currentWeight = layer.get("fontWeight") ?? "normal";
      const nextWeight = currentWeight === "bold" ? "normal": "bold";
      layer.update({ 
        fontWeight: nextWeight,
      });
    }
  }, [selection]);

  const updateFontStyle = useMutation(({ storage }) => {
    if (!selection?.length) return;
    const layers = storage.get("layers");
    //@ts-expect-error
    const layer = layers.get(selection[0]);
    if (layer) {
      const currentStyle = layer.get("fontStyle") ?? "normal";
      const nextStyle = currentStyle === "italic" ? "normal" : "italic";
  
      layer.update({
        fontStyle: nextStyle,
      });
    }
  }, [selection]);
  
  const updateFontFamily = useMutation(({ storage }, fontFamily: string) => {
    if (!selection?.length) return;
    //@ts-expect-error
    const layer = storage.get("layers").get(selection[0]);
    if (layer) layer.update({ fontFamily });
  }, [selection]);

  // UI handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.target !== paletteRef.current && 
        (e.target as HTMLElement).closest('.palette-header') === null) {
      return; // Only drag from header
    }
    
    e.preventDefault();
    if (e.button === 0) { // Only handle left mouse button
      setDragging(true);
      const rect = paletteRef.current?.getBoundingClientRect();
      if (rect) {
        offset.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        };
      }
    }
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (dragging) {
      setPosition({
        x: e.clientX - offset.current.x,
        y: e.clientY - offset.current.y,
      });
    }
  };

  const handleMouseUp = () => {
    setDragging(false);
  };

  const togglePaletteCollapse = () => {
    setIsPaletteCollapsed(!isPaletteCollapsed);
  };

  const incrementStrokeWidth = () => {
    const newWidth = Math.min((selectedLayer?.strokeWidth || currentStrokeWidth) + 1, 24);
    updateStrokeWidth(newWidth);
  };

  const decrementStrokeWidth = () => {
    const newWidth = Math.max((selectedLayer?.strokeWidth || currentStrokeWidth) - 1, 1);
    updateStrokeWidth(newWidth);
  };
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.target !== paletteRef.current && 
        (e.target as HTMLElement).closest('.palette-header') === null) {
      return; // Only drag from header
    }
    
    e.preventDefault();
    setDragging(true);
    const rect = paletteRef.current?.getBoundingClientRect();
    if (rect) {
      offset.current = {
        //@ts-expect-error
        x: e.touches[0].clientX - rect.left,
        //@ts-expect-error
        y: e.touches[0].clientY - rect.top,
      };
    }
  };
  
  const handleTouchMove = (e: TouchEvent) => {
    if (dragging) {
      e.preventDefault();
      setPosition({
        //@ts-expect-error
        x: e.touches[0].clientX - offset.current.x,
        //@ts-expect-error
        y: e.touches[0].clientY - offset.current.y,
      });
    }
  };
  
  const handleTouchEnd = () => {
    setDragging(false);
  };
  
  // Add these to your useEffect for event listeners
  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("touchmove", handleTouchMove as unknown as EventListener);
    window.addEventListener("touchend", handleTouchEnd);
    
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("touchmove", handleTouchMove as unknown as EventListener);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [dragging]);
  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging]);

  // Return null if no selection
  if (!selection?.length) return null;

  // Function to determine which tabs to show based on layer type
  const renderTabButtons = () => {
    return (
      <div className="flex border-b mb-3">
        <button 
          className={`px-2 py-1 text-xs font-medium border-b-2 ${
            activePaletteSection === 'colors' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'
          }`}
          onClick={() => setActivePaletteSection('colors')}
        >
          Colors
        </button>
        
        {isDrawingMode && (
          <button 
            className={`px-2 py-1 text-xs font-medium border-b-2 ${
              activePaletteSection === 'brush' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'
            }`}
            onClick={() => setActivePaletteSection('brush')}
          >
            Brush
          </button>
        )}
        
        {isTextMode && (
          <button 
            className={`px-2 py-1 text-xs font-medium border-b-2 ${
              activePaletteSection === 'text' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'
            }`}
            onClick={() => setActivePaletteSection('text')}
          >
            Text
          </button>
        )}
        
        {/* Always show Effects tab */}
        <button 
          className={`px-2 py-1 text-xs font-medium border-b-2 ${
            activePaletteSection === 'effects' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'
          }`}
          onClick={() => setActivePaletteSection('effects')}
        >
          Effects
        </button>
        
        <button 
          className={`px-2 py-1 text-xs font-medium border-b-2 ${
            activePaletteSection === 'layer' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500'
          }`}
          onClick={() => setActivePaletteSection('layer')}
          title="Layer ordering"
        >
          Layer
        </button>
      </div>
    );
  };

  return (
    <div
      ref={paletteRef}
      style={{
        left: position.x,
        top: position.y,
        transform: `scale(${isPaletteCollapsed ? 0.9 : 1})`,
        opacity: isPaletteCollapsed ? 0.8 : 1,
        transformOrigin: "top left",
        cursor: dragging ? "grabbing" : "default"
      }}
      className={`fixed z-50 w-64 bg-white shadow-xl rounded-xl p-3 
                 ${isPaletteCollapsed ? "max-h-16 overflow-hidden" : "max-h-[80vh] overflow-y-auto"}
                 border border-gray-200 transition-all duration-200`}
    >
      <div 
        className="flex justify-between items-center mb-2 cursor-grab active:cursor-grabbing palette-header"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        <h2 className="text-sm font-semibold">
          {isDrawingMode && (
            <span className="flex items-center text-blue-600">
              <LuPaintbrush className="mr-1" /> Brush Options
            </span>
          )}
          {isTextMode && (
            <span className="flex items-center text-green-600">
              <LuText className="mr-1" /> Text Options
            </span>
          )}
          {isShapeMode && (
            <span className="flex items-center text-purple-600">
              <LuLayers className="mr-1" /> Shape Options
            </span>
          )}
          
          
        </h2>
        <div className="flex gap-2">
          <button 
            onClick={togglePaletteCollapse}
            className="p-1 hover:bg-gray-100 rounded-full"
            title={isPaletteCollapsed ? "Expand" : "Collapse"}
          >
            {isPaletteCollapsed ? <LuPlus /> : <LuMinus />}
          </button>
          <span className="text-gray-400 text-xs flex items-center">
            <LuMove className="mr-1" />
          </span>
        </div>
      </div>
      
      {!isPaletteCollapsed && (
        <>
          {/* Palette tab navigation */}
          {renderTabButtons()}

          {/* Colors Section */}
          {activePaletteSection === 'colors' && (
            <div className="mb-3">
              <div className="grid grid-cols-6 gap-1">
                {COLOR_PALETTE.map((color, i) => {
                  const isSelected =
                    selectedLayer?.color?.r === color.r &&
                    selectedLayer?.color?.g === color.g &&
                    selectedLayer?.color?.b === color.b;
      
                  return (
                    <button
                      key={i}
                      className={`w-6 h-6 rounded-sm transition-all ${
                        isSelected ? "ring-2 ring-black scale-110" : "border border-gray-200"
                      } hover:scale-110`}
                      style={{ backgroundColor: `rgb(${color.r}, ${color.g}, ${color.b})` }}
                      onClick={() => updateLayerColor(color)}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Brush Options - Only for drawing mode */}
          {activePaletteSection === 'brush' && isDrawingMode && (
            <>
              {/* Brush Type */}
              <div className="mb-3">
                <label className="text-xs text-gray-500 block mb-1">Brush Type</label>
                <select 
                  className="w-full p-2 border rounded-md text-sm bg-white"
                  value={currentBrushType}
                  onChange={(e) => updateBrushType(e.target.value)}
                >
                  {BRUSH_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              {/* Brush Size */}
              <div className="mb-3">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs text-gray-500">Brush Size</label>
                  <div className="flex items-center space-x-1">
                    <button 
                      onClick={decrementStrokeWidth} 
                      className="p-1 rounded-full hover:bg-gray-100"
                    >
                      <LuMinus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-medium">{currentStrokeWidth}px</span>
                    <button 
                      onClick={incrementStrokeWidth} 
                      className="p-1 rounded-full hover:bg-gray-100"
                    >
                      <LuPlus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                
                <input
                  type="range"
                  min="1"
                  max="24"
                  step="1"
                  value={currentStrokeWidth}
                  onChange={(e) => updateStrokeWidth(parseInt(e.target.value))}
                  className="w-full"
                />
                
                <div className="flex flex-wrap gap-1 mt-1">
                  {STROKE_WIDTHS.map((width) => (
                    <button
                      key={width}
                      className={`px-2 py-1 text-xs rounded-md ${
                        currentStrokeWidth === width
                          ? "bg-blue-500 text-white"
                          : "bg-gray-100 hover:bg-gray-200"
                      }`}
                      onClick={() => updateStrokeWidth(width)}
                    >
                      {width}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Texture for brush */}
              <div className="mb-3">
                <label className="text-xs text-gray-500 block mb-1">Texture</label>
                <select 
                  className="w-full p-2 border rounded-md text-sm bg-white"
                  value={selectedLayer?.texture || "None"}
                  onChange={(e) => updateTexture(e.target.value)}
                >
                  {TEXTURES.map((texture) => (
                    <option key={texture} value={texture}>{texture}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          
          {/* Text Formatting Options - Only shown when text tab is active and text is selected */}
          {activePaletteSection === 'text' && isTextMode && (
            <>
              {/* Text Style */}
              <div className="mb-3">
                <label className="text-xs text-gray-500 block mb-1">Style</label>
                <div className="flex gap-2">
                  <button
                    className={`flex-1 py-2 flex justify-center rounded-md ${
                      selectedLayer?.fontWeight === "bold" ? "bg-blue-500 text-white" : "bg-gray-100 hover:bg-gray-200"
                    }`}
                    onClick={() => updateFontWeight()}
                    title="Bold"
                  >
                    <LuBold />
                  </button>
                  <button
                    className={`flex-1 py-2 flex justify-center rounded-md ${
                      selectedLayer?.fontStyle === "italic" ? "bg-blue-500 text-white" : "bg-gray-100 hover:bg-gray-200"
                    }`}
                    onClick={() => updateFontStyle()}
                    title="Italic"
                  >
                    <LuItalic />
                  </button>
                </div>
              </div>
              
              {/* Font Family */}
              <div className="mb-3">
                <label className="text-xs text-gray-500 block mb-1">Font Family</label>
                <select 
                  className="w-full p-2 border rounded-md text-sm bg-white"
                  value={selectedLayer?.fontFamily || "Default"}
                  onChange={(e) => updateFontFamily(e.target.value)}
                >
                  {FONT_FAMILIES.map((font) => (
                    <option key={font} value={font}>{font}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          
          {/* Effects Section - Opacity and Texture for all modes */}
          {activePaletteSection === 'effects' && (
            <>
              {/* Opacity - For all layer types */}
              <div className="mb-3">
                <div className="flex justify-between mb-1">
                  <label className="text-xs text-gray-500">Opacity</label>
                  <span className="text-xs font-medium">
                    {Math.round((selectedLayer?.opacity || 1) * 100)}%
                  </span>
                </div>
                
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="5"
                  value={(selectedLayer?.opacity || 1) * 100}
                  onChange={(e) => updateOpacity(parseInt(e.target.value))}
                  className="w-full mb-1"
                />
                
                <div className="flex flex-wrap gap-1">
                  {OPACITIES.map((opacity) => (
                    <button
                      key={opacity}
                      className={`px-2 py-1 text-xs rounded-md ${
                        Math.round((selectedLayer?.opacity || 1) * 100) === opacity
                          ? "bg-blue-500 text-white"
                          : "bg-gray-100 hover:bg-gray-200"
                      }`}
                      onClick={() => updateOpacity(opacity)}
                    >
                      {opacity}%
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Texture - For non-text modes */}
              {activePaletteSection === 'effects' && !isTextMode && (
                <div className="mb-3">
                  <label className="text-xs text-gray-500 block mb-1">Texture</label>
                  <select 
                    className="w-full p-2 border rounded-md text-sm bg-white"
                    value={selectedLayer?.texture || "None"}
                    onChange={(e) => updateTexture(e.target.value)}
                  >
                    {TEXTURES.map((texture) => (
                      <option key={texture} value={texture}>{texture}</option>
                    ))}
                  </select>
                </div>
              )}
              
              {/* Stroke Width - For shape mode */}
              {activePaletteSection === 'effects' && !  isShapeMode && (
                <div className="mb-3">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs text-gray-500">Stroke Width</label>
                    <div className="flex items-center space-x-1">
                      <button 
                        onClick={decrementStrokeWidth} 
                        className="p-1 rounded-full hover:bg-gray-100"
                      >
                        <LuMinus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-medium">{selectedLayer?.strokeWidth || currentStrokeWidth}px</span>
                      <button 
                        onClick={incrementStrokeWidth} 
                        className="p-1 rounded-full hover:bg-gray-100"
                      >
                        <LuPlus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  
                  <input
                    type="range"
                    min="1"
                    max="24"
                    step="1"
                    value={selectedLayer?.strokeWidth || currentStrokeWidth}
                    onChange={(e) => updateStrokeWidth(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
              )}
            </>
          )}
          {/* Layer Controls Section */}
          {activePaletteSection === 'layer' && (
            <>
              {/* Layer Order Controls */}
              <div className="mb-3">
                <label className="text-xs text-gray-500 block mb-1">Layer Position</label>
                <div className="flex gap-2">
                  <button
                    className="flex-1 py-2 flex items-center justify-center gap-1 rounded-md bg-gray-100 hover:bg-gray-200"
                    onClick={moveToFront}
                  >
                    <LuBringToFront className="w-4 h-4" />
                    <span className="text-xs">Front</span>
                  </button>
                  <button
                    className="flex-1 py-2 flex items-center justify-center gap-1 rounded-md bg-gray-100 hover:bg-gray-200"
                    onClick={moveToBack}
                  >
                    <LuSendToBack className="w-4 h-4" />
                    <span className="text-xs">Back</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
});

Palette.displayName = "Palette";