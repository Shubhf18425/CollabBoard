"use client";
import {
  useHistory,
  useMyPresence,
  useOthers,
  useSelf,
  useCanRedo,
  useCanUndo,
  useStorage,
  useMutation,
  useOthersMapped,
} from "@liveblocks/react";
import { Cursor } from "./Cursor";
import { useHotkeys } from "react-hotkeys-hook"; 
import { getUserColor, pointToCanvasCoordinates, connectionIdToColor, resizeBounds } from "../../../../utils/Color";
import { Toolbar } from "./Toolbar";
import { useCallback, useMemo, useState } from "react";
import { Camera, CanvasMode, CanvasState, XYWH, Color, Layer, LayerType, Point, Side } from "../../../../types/canvas";
import { nanoid } from "nanoid";
import { LiveObject } from "@liveblocks/client";
import { LayerPreview } from "./LayerPrev";
import { Plus, Minus, Maximize2, Share2 } from "lucide-react";
import { SelectBox } from "./selectBox";
import { Palette } from "./Pallet";
import { useDelete } from "../../../_context/useDelete";
import { VoiceChat } from "./audio";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { AudioTest } from "./test";
import { PathLayer } from "./Tools/Path";
// import TouchHandler from './TouchHandle';
import { useRef, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
export function Board() {
  const MAX_LAYER = 100;
  const MIN_ZOOM = 0.25;
  const MAX_ZOOM = 5;
  const ZOOM_STEP = 0.25;
  const pencilDraft = useSelf((self) => self.presence.pencilDraft);
  const others = useOthers();
  const self = useSelf();
  const [myPresence, updateMyPresence] = useMyPresence();
  const [canvasState, setCanvasState] = useState<CanvasState>({
    mode: CanvasMode.None,
  });
  const [boardBackground, setBoardBackground] = useState("#f5f5f5");
  const layerIds = useStorage((root) => root.layerIds);
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [lastUseColor, setLastColor] = useState<Color>({ r: 52, g: 228, b: 64 });
  const [isRotating, setIsRotating] = useState(false);
  const [rotationCenter, setRotationCenter] = useState<Point | null>(null);
  const [rotatingLayerId, setRotatingLayerId] = useState<string | null>(null);
  const [currentPathId, setCurrentPathId] = useState<string | null>(null);  
  const [lastBrushSize, setLastBrushSize] = useState<number>(4);
  const [lastBrushType, setLastBrushType] = useState<string>("Round");
  const deleteSelection = useDelete();
  const history = useHistory();
  const canundo = useCanUndo();
  const canredo = useCanRedo();
  const {selfBoard} = useParams();
  const selfBoardVoice = (selfBoard?.[0] ?? "");
  const doubleTapThreshold = 300;
  const [lastTapTime, setLastTapTime] = useState<number>(0);
  const longPressThreshold = 500; 
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
  const [longPressActive, setLongPressActive] = useState(false);
  const router = useRouter();
  // Add a new function to update color of all selected layers
  const updateSelectedLayersColor = useMutation(({ storage, self }, color: Color) => {
    const selection = self.presence.selection;
    if (!selection || selection.length === 0) return;

    const liveLayers = storage.get("layers");
    
    for (const layerId of selection) {
    const layer = liveLayers.get(layerId);
      if (layer) {
        layer.update({
          color: color
        });
      }
    }
  }, []);
  
  const handleColorChange = useCallback((color: Color) => {
    setLastColor(color);
    
    // Only apply to selected layers when in select mode
    if (canvasState.mode === CanvasMode.Select && 
        self?.presence?.selection && 
        self.presence.selection.length > 0) {
      updateSelectedLayersColor(color);
    }
  }, [canvasState.mode, self?.presence?.selection, updateSelectedLayersColor]);
  const saveLastBrushSettings = useCallback((size?: number, type?: string) => {
    if (size) setLastBrushSize(size);
    if (type) setLastBrushType(type);
  }, []);
  const insertLayer = useMutation((
    { storage, setMyPresence },
    layerType: LayerType,
    position: Point,
  ) => {
    const liveLayers = storage.get("layers");

    if (liveLayers.size >= MAX_LAYER) return;
    const liveLayerIds = storage.get("layerIds");
    const layerId = nanoid();
    if (liveLayers.get(layerId)) {
      console.warn("Duplicate layer ID generated:", layerId);
      return;
    }
    //@ts-expect-error
    const layer = new LiveObject<Layer>({
      id: layerId,
      type: layerType as LayerType.Note,
      x: position.x,
      y: position.y,
      width: 100,
      height: 100,
      color: lastUseColor,  
      content: "",
    });
    liveLayerIds.push(layerId);
    liveLayers.set(layerId, layer); 
    
    setMyPresence({ 
      selection: [layerId],
      tool: canvasState.mode === CanvasMode.Shapes ? CanvasMode.Shapes : CanvasMode.None
    }, { addToHistory: true });
    
    setCanvasState({ mode: CanvasMode.None });
  }, [lastUseColor, canvasState]);

  const draglayer = useMutation((
    { storage, self },
    point: Point
  ) => {
    if(canvasState.mode === CanvasMode.Select && !canvasState.dragging){
      return;
    }
    if (canvasState.mode === CanvasMode.Select) {
      if (canvasState.dragging && canvasState.current) {
        const offset = {
          x: point.x - canvasState.current.x,
          y: point.y - canvasState.current.y,
        };
        const livelayer  = storage.get("layers");
        for(const id of self.presence.selection){
          const layer = livelayer.get(id);
          if(layer){
            layer.update({
              x: layer.get("x") + offset.x,
              y: layer.get("y") + offset.y
            });
          }
        }
      }
    }    
    setCanvasState({
      mode: CanvasMode.Select,
      origin: point,
      current: point,
      dragging: true,
    });
  }, [canvasState]);
  
  const isNearRotationHandle = (point: Point, layer: Layer) => {
    if (!layer) return false;
    
    // Calculate center point for the layer
    const centerX = layer.x + (layer.width || 0) / 2;
    const centerY = layer.y - 20;
    const distance = Math.sqrt(
      Math.pow(point.x - centerX, 2) + 
      Math.pow(point.y - centerY, 2)
    );
    
    return distance < 10; // 10px tolerance
  };
  
  const resizeLayer = useMutation((
    { storage, self },
    point: Point,
  ) => {
    if (
      canvasState.mode === CanvasMode.Select &&
      canvasState.initialBounds &&
      canvasState.side && 
      canvasState.resizing
    ) {
      const newBounds = resizeBounds(
        canvasState.initialBounds,
        canvasState.side,
        point
      );
      const liveLayer = storage.get("layers");
      const selection = self.presence.selection;
      
      if (selection && selection.length > 0) {
        const layerId = selection[0];
        if (layerId) {
          const layer = liveLayer.get(layerId);
        
          if (layer) {
            // Update the layer with new bounds
            layer.update({
              x: newBounds.x,
              y: newBounds.y,
              width: newBounds.width,
              height: newBounds.height
            });
          }
        }
      }
    }
  }, [canvasState]);
  
  const calculateAngle = (center: Point, point: Point) => {
    return Math.atan2(point.y - center.y, point.x - center.x) * (180 / Math.PI);
  };
  
  // Fixed multiselect functionality
  const startMultiselect = useCallback((
    current: Point,
    origin: Point
  ) => {
    if (Math.abs(current.x - origin.x) + Math.abs(current.y - origin.y) > 5) {
      setCanvasState({
        mode: CanvasMode.SelectionNet,
        origin,
        current
      });
    }
  }, []);

  // New function to select layers within selection bounds
  const selectLayers = useMutation(({ storage, setMyPresence }, selectionNet: { origin: Point, current: Point }) => {
    const liveLayers = storage.get("layers");
    const { origin, current } = selectionNet;
    
    // Calculate selection bounds
    const selectionBounds = {
      x: Math.min(origin.x, current.x),
      y: Math.min(origin.y, current.y),
      width: Math.abs(current.x - origin.x),
      height: Math.abs(current.y - origin.y)
    };
    const selectedLayerIds: string[] = [];
    liveLayers.forEach((layer, layerId) => {
      // Get layer bounds
      const layerBounds = {
        x: layer.get("x"),
        y: layer.get("y"),
        width: layer.get("width") || 0,
        height: layer.get("height") || 0
      };
      
      // Check if layer intersects with selection bounds
      if (
        layerBounds.x < selectionBounds.x + selectionBounds.width &&
        layerBounds.x + layerBounds.width > selectionBounds.x &&
        layerBounds.y < selectionBounds.y + selectionBounds.height &&
        layerBounds.y + layerBounds.height > selectionBounds.y
      ) {
        selectedLayerIds.push(layerId);
      }
    });
    
    // Update selection in presence
    if (selectedLayerIds.length > 0) {
      setMyPresence({ selection: selectedLayerIds }, { addToHistory: true });
    }
    
    // Reset canvas state to Select mode
    setCanvasState({ 
      mode: CanvasMode.Select,
      origin: origin 
    });
  }, []);
  
  // Fixed: Add a new mutation for starting a path
  // Fixed: Add a new mutation for starting a path
  const startDrawing = useMutation(
    ({ setMyPresence }, point: Point, pressure: number) => {
      setMyPresence({
        pencilDraft: [[point.x, point.y, pressure]],
        pencilColor: lastUseColor,
        pencilSize: lastBrushSize,
        pencilType: lastBrushType
      });
    },
    [lastUseColor, lastBrushSize, lastBrushType]
  );

  const continueDrawing = useMutation(
    ({ self, setMyPresence }, point: Point, event: React.PointerEvent) => {
      const { pencilDraft } = self.presence;
  
      if (
        canvasState.mode !== CanvasMode.Draw ||
        event.buttons !== 1 ||
        !pencilDraft
      )
        return;
  
      setMyPresence({
        cursor: point,
        pencilDraft:
          pencilDraft.length === 1 &&
          //@ts-expect-error
          pencilDraft[0][0] === point.x &&
          //@ts-expect-error
          pencilDraft[0][1] === point.y
            ? pencilDraft
            : [...pencilDraft, [point.x, point.y, event.pressure]],
      });
    },
    [canvasState.mode]
  );
  const insertPath = useMutation(
    ({ storage, self, setMyPresence }) => {
      const liveLayers = storage.get("layers");
      const { pencilDraft , pencilSize, pencilType } = self.presence;
  
      if (
        !pencilDraft ||
        pencilDraft.length < 2 ||
        liveLayers.size >= MAX_LAYER
      ) {
        setMyPresence({ pencilDraft: null });
        return;
      }
  
      const id = nanoid();
      const pathLayer = {
        id,
        type: LayerType.Path,
        //@ts-expect-error
        x: pencilDraft[0][0],
        //@ts-expect-error
        y: pencilDraft[0][1],
        width: 0,
        height: 0,
        points: pencilDraft.map(([x, y, pressure]) => [
          //@ts-expect-error
          x - pencilDraft[0][0],
          //@ts-expect-error
          y - pencilDraft[0][1],
          pressure
        ]),
        color: lastUseColor,
        strokeWidth: pencilSize || lastBrushSize,
        brushType: pencilType || lastBrushType
      };
      //@ts-expect-error
      liveLayers.set(id, new LiveObject(pathLayer));
      const liveLayerIds = storage.get("layerIds");
      liveLayerIds.push(id);
  
      setMyPresence({ pencilDraft: null });
      //@ts-expect-error
      setCanvasState({
        mode: CanvasMode.Draw,
      });
    },
    [lastUseColor, lastBrushSize, lastBrushSize]
  );
  // Fixed: Complete the drawing by adjusting the path's position and dimensions
  const completeDrawing = useMutation(({ storage }) => {
    if (!currentPathId) return;
    const liveLayers = storage.get("layers");
    const layer = liveLayers.get(currentPathId);
    
    if (layer && layer.get("type") === LayerType.Path) {
      //@ts-ignore
      const points = layer.get("points") as [number, number][];
      
      // Find the bounds of the points
      let minX = Infinity, minY = Infinity;
      
      for (const [x, y] of points) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
      }
      
      // Adjust all points to be relative to the minimum x,y
      const adjustedPoints = points.map(([x, y]) => [x - minX, y - minY]);
      
      // Update the layer position and points
      layer.update({
        x: layer.get("x") + minX,
        y: layer.get("y") + minY,
        points: adjustedPoints
      });
    }
    
    // Reset current path ID
    setCurrentPathId(null);
  }, [currentPathId]);

  const clearLayers = useMutation(({ storage }) => {
    const liveLayers = storage.get("layers");
    const liveLayerIds = storage.get("layerIds");
    liveLayers.forEach((_, id) => liveLayers.delete(id));
    liveLayerIds.clear();
    
    setCanvasState({ mode: CanvasMode.None });
  }, []);

  const deleteLayer = useCallback(() => {
    deleteSelection();
    setCanvasState({ mode: CanvasMode.None });
  }, [canvasState.mode, deleteSelection]);

  const onResizeHandlePoint = useCallback((corner: Side, initialBounds: XYWH) => {
    history.pause();
    setCanvasState({
      mode: CanvasMode.Select,
      initialBounds,
      //@ts-expect-error
      corner: corner,
      side: corner,
      resizing: true,
      origin: { x: initialBounds.x, y: initialBounds.y }, 
    });
  }, [history]);
  
  const handleRotation = useMutation(
    ({ storage, self }, e: React.PointerEvent) => {
      if (self?.presence?.selection && self.presence.selection.length > 0) {
        e.stopPropagation();
        history.pause();
        
        const point = pointToCanvasCoordinates(e, camera, zoom);
        const layerId = self.presence.selection[0];
        const liveLayers = storage.get("layers");
        //@ts-expect-error
        const layer = liveLayers.get(layerId);
        
        if (layer) {
          // Set up rotation state
          const centerX = layer.get("x") + (layer.get("width") || 0) / 2;
          const centerY = layer.get("y") + (layer.get("height") || 0) / 2;
          
          setIsRotating(true);
          setRotationCenter({ x: centerX, y: centerY });
          //@ts-expect-error
          setRotatingLayerId(layerId);
          
          // Start in rotation mode
          setCanvasState({
            mode: CanvasMode.Select,
            origin: point,
          });
        }
      }
    },
    [camera, zoom, history]
  );
  
  const onWheel = useCallback((e: React.WheelEvent) => {
    setCamera((camera) => ({
      x: camera.x - e.deltaX,
      y: camera.y - e.deltaY,
    }));
  }, []);

const copySelectedLayers = useMutation(({ self, storage }) => {
  const selection = self.presence.selection;
  if (!selection || selection.length === 0) return;
  const liveLayers = storage.get("layers");
  const layersToCopy = selection.map(layerId => {
    const layer = liveLayers.get(layerId);
    if (!layer) return null;
    return {
      type: layer.get("type"),
      x: layer.get("x"),
      y: layer.get("y"),
      width: layer.get("width"),
      height: layer.get("height"),
      color: layer.get("color"),
      //@ts-ignore
      content: layer.get("content"),
      //@ts-ignore
      points: layer.get("points"),
      rotation: layer.get("rotation"),
      isCurved: layer.get("isCurved"),
      controlPointX: layer.get("controlPointX"),
      controlPointY: layer.get("controlPointY"),
      strokeWidth: layer.get("strokeWidth"),
      //@ts-ignore
      brushType: layer.get("brushType")
    };
  }).filter(Boolean);
  
  if (layersToCopy.length > 0) {
    localStorage.setItem("clipboard-layers", JSON.stringify(layersToCopy));
  }
}, []);
const handleDoubleTap = useMutation(({ storage, setMyPresence }, point: Point) => {
  const now = Date.now();
  if (now - lastTapTime < doubleTapThreshold) {
    // Double tap detected
    // Find the top layer under the tap point
    const liveLayers = storage.get("layers");
    const liveLayerIds = storage.get("layerIds");
    
    // Find layers under this point, start from top (last in array)
    for (let i = liveLayerIds.length - 1; i >= 0; i--) {
      //@ts-expect-error
      const layerId = liveLayerIds[i];
      const layer = liveLayers.get(layerId);
      
      if (layer) {
        const bounds = {
          x: layer.get("x"),
          y: layer.get("y"),
          width: layer.get("width") || 0,
          height: layer.get("height") || 0
        };
        
        // Check if point is inside this layer
        if (
          point.x >= bounds.x && 
          point.x <= bounds.x + bounds.width &&
          point.y >= bounds.y && 
          point.y <= bounds.y + bounds.height
        ) {
          // Select this layer
          setMyPresence({ selection: [layerId] }, { addToHistory: true });
          setCanvasState({
            mode: CanvasMode.Select,
            origin: point,
          });
          break;
        }
      }
    }
  }
  setLastTapTime(now);
}, [lastTapTime]);
const handleEnhancedTouchStart = (point: Point, e: React.TouchEvent) => {
  handleTouchStart(point, e);
  handleDoubleTap(point);
};
const pasteClipboardLayers = useMutation(({ storage, setMyPresence }) => {
  const clipboardData = localStorage.getItem("clipboard-layers");
  if (!clipboardData) return;
  
  try {
    const layersToPaste = JSON.parse(clipboardData);
    if (!Array.isArray(layersToPaste) || layersToPaste.length === 0) return;
    const liveLayers = storage.get("layers");
    const liveLayerIds = storage.get("layerIds");
    const newLayerIds: string[] = [];
    
    // Offset pasted layers slightly to make it clear they're copies
    const PASTE_OFFSET = 20;
    
    layersToPaste.forEach(layerData => {
      const layerId = nanoid();
      newLayerIds.push(layerId);
      
      // Create a new layer with offset position
      const newLayer = new LiveObject({
        ...layerData,
        id: layerId,
        x: layerData.x + PASTE_OFFSET,
        y: layerData.y + PASTE_OFFSET
      });
      liveLayers.set(layerId, newLayer);
      liveLayerIds.push(layerId);
    });
    
    // Select the newly pasted layers
    if (newLayerIds.length > 0) {
      setMyPresence({ selection: newLayerIds }, { addToHistory: true });
    }
    //@ts-expect-error
    setCanvasState({ mode: CanvasMode.Select });
  } catch (error) {
    console.error("Failed to paste layers:", error);
  }
}, []);

useHotkeys('ctrl+c, command+c', (e) => {
  e.preventDefault();
  copySelectedLayers();
}, [copySelectedLayers]);

useHotkeys('ctrl+v, command+v', (e) => {
  e.preventDefault();
  pasteClipboardLayers();
}, [pasteClipboardLayers]);
  const handlePointerMove = useMutation(
    ({ storage }, e: React.PointerEvent) => {
      if(!storage) return;
      e.preventDefault();
      const cursor = pointToCanvasCoordinates(e, camera, zoom);
      updateMyPresence({ cursor });
      if (canvasState.mode === CanvasMode.Draw) {
        continueDrawing(cursor, e);
        return;
      }
      if (isRotating && rotationCenter && rotatingLayerId) {
        const liveLayers = storage.get("layers");
        const layer = liveLayers.get(rotatingLayerId);
        
        if (layer) {
          // Calculate angle between initial point and current point
          const angle = calculateAngle(rotationCenter, cursor);
          
          // Update layer rotation
          layer.update({
            rotation: angle
          });
        }
        return;
      }
      
      // Fixed: Improved drawing handling
      
      if (canvasState.mode === CanvasMode.Pressing) {
        // Update current position while pressing
        setCanvasState({
          mode: CanvasMode.Pressing,
          origin: canvasState.origin,
          current: cursor
        });
        if (canvasState.origin && 
            (Math.abs(cursor.x - canvasState.origin.x) + Math.abs(cursor.y - canvasState.origin.y) > 5)) {
          startMultiselect(cursor, canvasState.origin);
        }
      }
      else if (canvasState.mode === CanvasMode.SelectionNet) {
        // Update the selection net as the pointer moves
        setCanvasState({
          mode: CanvasMode.SelectionNet,
          origin: canvasState.origin,
          current: cursor
        });
      }
      else if (canvasState.mode === CanvasMode.Select && canvasState.dragging) {
        draglayer(cursor);
        setCanvasState({
          ...canvasState,
          current: cursor,
        });
      } 
      else if (canvasState.mode === CanvasMode.Select && canvasState.resizing) {
        resizeLayer(cursor);
        setCanvasState({
          ...canvasState,
          current: cursor,
        });
      } 

      if (canvasState.mode === CanvasMode.Shapes) {
        setCanvasState({
          mode: CanvasMode.Shapes,
          shape: canvasState.shape,
          origin: canvasState.origin,
          current: cursor
        });
      }
    },
    [camera, canvasState, zoom, draglayer, resizeLayer, startMultiselect, 
     isRotating, rotationCenter, rotatingLayerId, currentPathId, continueDrawing]
  );

  const handlePointerLeave = useMutation(
    ({ setMyPresence }) => {
      setMyPresence({ cursor: null });
    },
    []
  );
  const handleCurveControl = useMutation(
    ({ storage, self }, position: 'top' | 'bottom', initialBounds: XYWH) => {
      const selection = self.presence.selection;
      
      if (!selection || selection.length === 0) return;
      
      const selectedLayerId = selection[0];
      const liveLayers = storage.get("layers");
      //@ts-expect-error
      const layer = liveLayers.get(selectedLayerId);
      
      if (!layer || layer.get("type") !== LayerType.Line) return;
      
      // Set it as curved
      layer.update({
        isCurved: true
      });
      
      const bounds = initialBounds;
      const centerX = bounds.x + bounds.width / 2;
      const controlX = centerX;
      const controlY = position === 'top' 
        ? bounds.y - 30
        : bounds.y + bounds.height + 30;
      layer.update({
        controlPointX: controlX,
        controlPointY: controlY
      });
      setCanvasState({
        mode: CanvasMode.Select,
        origin: { x: centerX, y: controlY },
        initialBounds: bounds,
        layerId: selectedLayerId,
        dragging: true
      });
      const handlePointerMove = (e: PointerEvent) => {
        const point = pointToCanvasCoordinates(
          e as unknown as React.PointerEvent, 
          camera, 
          zoom
        );
        //@ts-expect-error
        liveLayers.get(selectedLayerId)?.update({
          controlPointX: point.x,
          controlPointY: point.y
        });
      };
      
      const handlePointerUp = () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
        
        setCanvasState({
          mode: CanvasMode.Select,
          origin: { x: bounds.x, y: bounds.y }
        });
        
        history.resume();
      };
      
      history.pause();
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    },
    [camera, zoom, history]
  );
  const onPointerDown = useMutation((
    { setMyPresence },
    e: React.PointerEvent
  ) => {
    const point = pointToCanvasCoordinates(e, camera, zoom);
    
    if (canvasState.mode === CanvasMode.Draw) {
      startDrawing(point, e.pressure);
      return;
    }
    
    if (canvasState.mode === CanvasMode.Erase) {
      setCanvasState({ mode: CanvasMode.Erase });
      return;
    }

    if (canvasState.mode === CanvasMode.Shapes) {
      insertLayer(canvasState.shape as unknown as LayerType, point);
    } else {
      setCanvasState({ 
        mode: CanvasMode.Pressing,
        origin: point,
        current: point
      });
      setMyPresence({ selection: [] });
    }
    
  }, [camera, canvasState, insertLayer, zoom, startDrawing, lastUseColor]);
  const handlePointerUp = useMutation(
    () => {
      if (isRotating) {
        setIsRotating(false);
        setRotationCenter(null);
        setRotatingLayerId(null);
        history.resume();
        return;
      }
      if (canvasState.mode === CanvasMode.Draw) {
        insertPath();
        history.resume();
        return;
      }
      
      if (canvasState.mode === CanvasMode.Pressing) {
        setCanvasState({ mode: CanvasMode.None });
        history.resume();
      } else if (canvasState.mode === CanvasMode.SelectionNet && canvasState.origin && canvasState.current) {
        selectLayers({
          origin: canvasState.origin,
          current: canvasState.current
        });
        history.resume();
      } else if (canvasState.mode === CanvasMode.Select && canvasState.dragging) {
        setCanvasState({
          mode: CanvasMode.Select,
          dragging: false,
          origin: canvasState.origin
        });
        history.resume();
      } else if (canvasState.mode === CanvasMode.Select && canvasState.resizing) {
        setCanvasState({
          mode: CanvasMode.Select,
          resizing: false,
          initialBounds: canvasState.initialBounds,
          side: canvasState.side,
          origin: canvasState.origin || { x: 0, y: 0 }
        });
        history.resume();
      }
    },
    [canvasState, history, selectLayers, isRotating, currentPathId, completeDrawing , insertPath]
  );
  const createPointerEventFromTouch = (e: React.TouchEvent): React.PointerEvent => {
    const touch = e.touches[0];
    return {
      //@ts-expect-error
      clientX: touch.clientX,
      //@ts-expect-error
      clientY: touch.clientY,
      buttons: 1, // Simulate left button press
      //@ts-expect-error
      preventDefault: () => e.preventDefault(),
      //@ts-expect-error
      stopPropagation: () => e.stopPropagation(),
      pressure: 1.0, // Default pressure
      ...e
    } as unknown as React.PointerEvent;
  };
  const handleTouchStart = (point: Point, e: React.TouchEvent) => {
    const pointerEvent = createPointerEventFromTouch(e);
    onPointerDown(pointerEvent);
  };
  
  const handleTouchMove = (point: Point, e: React.TouchEvent) => {
    const pointerEvent = createPointerEventFromTouch(e);
    handlePointerMove(pointerEvent);
  };
  
  const handleTouchEnd = () => {
    handlePointerUp();
  };
  
  // Handle zoom events from touch gestures
  const boardRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleZoomEvent = (e: CustomEvent) => {
      const { scaleFactor, centerX, centerY } = e.detail;
      
      // Calculate new zoom level
      const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * scaleFactor));
      
      // Calculate new camera position to zoom toward touch center
      const zoomPoint = {
        x: (centerX - camera.x) / zoom,
        y: (centerY - camera.y) / zoom
      };
      
      const newCamera = {
        x: centerX - zoomPoint.x * newZoom,
        y: centerY - zoomPoint.y * newZoom
      };
      
      setZoom(newZoom);
      setCamera(newCamera);
    };
    
    window.addEventListener('boardZoom', handleZoomEvent as EventListener);
    
    return () => {
      window.removeEventListener('boardZoom', handleZoomEvent as EventListener);
    };
  }, [camera, zoom]);
  const startLongPress = (point: Point) => {
    if (longPressTimer) clearTimeout(longPressTimer);
    
    const timer = setTimeout(() => {
      setLongPressActive(true);
      // Show context menu or alternative action for right-click
      // For example, toggle between move and erase mode
      if (canvasState.mode === CanvasMode.Erase) {
        //@ts-expect-error
        setCanvasState({ mode: CanvasMode.Select });
        updateMyPresence({ tool: CanvasMode.Select });
      } else {
        setCanvasState({ mode: CanvasMode.Erase });
        updateMyPresence({ tool: CanvasMode.Erase });
      }
    }, longPressThreshold);
    
    setLongPressTimer(timer);
  };
  
  const clearLongPress = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
    setLongPressActive(false);
  };
  
  // Update touch handlers to include longpress
  const handleFinalTouchStart = (point: Point, e: React.TouchEvent) => {
    handleEnhancedTouchStart(point, e);
    startLongPress(point);
  };
  
  const handleFinalTouchMove = (point: Point, e: React.TouchEvent) => {
    handleTouchMove(point, e);
    // Cancel longpress if moving
    //@ts-expect-error
    if (Math.abs(point.x - (canvasState.origin?.x || 0)) > 5 || 
    //@ts-expect-error
        Math.abs(point.y - (canvasState.origin?.y || 0)) > 5) {
      clearLongPress();
    }
  };
  
  const handleFinalTouchEnd = () => {
    handleTouchEnd();
    clearLongPress();
  };
  
  // Update tap handlers with touch event info
  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 3) {
        // Triple finger tap to undo
        history.undo();
        e.preventDefault();
      } else if (e.touches.length === 4) {
        // Four finger tap to redo
        history.redo();
        e.preventDefault();
      }
    };
  
    document.addEventListener('touchstart', handleTouchStart);
    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
    };
  }, [history]);
  
  // Add some mobile-friendly event listeners for common gestures
  useEffect(() => {
    const preventDefaultZoom = (e: TouchEvent) => {
      if (e.touches.length > 1) {
        e.preventDefault();
      }
    };
  
    // Prevent browser zoom/scroll when manipulating the canvas
    document.addEventListener('touchmove', preventDefaultZoom, { passive: false });
    
    return () => {
      document.removeEventListener('touchmove', preventDefaultZoom);
    };
  }, []);
  const onLayerPointerDown = useMutation((
    { self, setMyPresence, storage },
    e: React.PointerEvent,
    layerId: string
  ) => {
    if (canvasState.mode === CanvasMode.Erase) {
      e.stopPropagation();
      setMyPresence({ selection: [layerId] }, { addToHistory: true });
      deleteSelection();
      return;
    }
    
    if (canvasState.mode !== CanvasMode.Select) return;
    history.pause();
    e.stopPropagation();
    const point = pointToCanvasCoordinates(e, camera, zoom);
    const liveLayers = storage.get("layers");
    const layer = liveLayers.get(layerId);
    
    if (self.presence.selection?.includes(layerId) && 
    //@ts-expect-error
        isNearRotationHandle(point, layer)) {
      e.stopPropagation();
      history.pause();
      
      // Set up rotation state
      //@ts-expect-error
      const centerX = layer.get("x") + (layer.get("width") || 0) / 2;
      //@ts-expect-error
      const centerY = layer.get("y") + (layer.get("height") || 0) / 2;
      
      setIsRotating(true);
      setRotationCenter({ x: centerX, y: centerY });
      setRotatingLayerId(layerId);
      
      // Start in rotation mode
      setCanvasState({
        mode: CanvasMode.Select,
        origin: point,
      });
      return;
    }
    
    if (e.shiftKey && self.presence.selection) {
      if (!self.presence.selection.includes(layerId)) {
        setMyPresence({ 
          selection: [...self.presence.selection, layerId] 
        }, { addToHistory: true });
      }
    } else if (!self.presence.selection.includes(layerId)) {
      setMyPresence({ selection: [layerId] }, { addToHistory: true });
    }
    
    setCanvasState({
      mode: CanvasMode.Select,
      origin: point,
      layerId,
      dragging: true,
    });
  }, [setCanvasState, camera, canvasState.mode, zoom, deleteSelection, history, isNearRotationHandle]);

  const handleZoomIn = useCallback(() => {
    setZoom((prevZoom) => Math.min(prevZoom + ZOOM_STEP, MAX_ZOOM));
  }, []);

  const handleZoomOut = useCallback(() => {
    setZoom((prevZoom) => Math.max(prevZoom - ZOOM_STEP, MIN_ZOOM));
  }, []);

  const resetZoom = useCallback(() => {
    setZoom(1);
    setCamera({ x: 0, y: 0 });
  }, []);

  const allUsers = [
    ...(self
      ? [
          {
            connectionId: "self",
            name: self.presence?.name ?? "You",
            tool: self.presence?.tool ?? CanvasMode.None,
          },
        ]
      : []),
    ...others.map((other) => ({
      connectionId: other.connectionId,
      name: other.presence?.name ?? "Guest",
      tool: other.presence?.tool ?? CanvasMode.None,
    })),
  ];

  const selections = useOthersMapped((other) => other.presence?.selection ?? []);
  
  const layerIdsColor = useMemo(() => {
    const layerIdsColor: Record<string, string> = {};
    for (const user of selections) {
      const [connectionId, selection] = user;
      for (const layerId of selection) {
        layerIdsColor[layerId] = connectionIdToColor(connectionId.toString());
      }
    }
    return layerIdsColor;
  }, [selections]);
  const shareBoard = async() => {
    try {
      
      const sharelink = selfBoard;
      await navigator.clipboard.writeText(`${sharelink}`);
      toast.success("Share link copied to clipboard!");
    } catch (error) {
      toast.error(`Error sharing board: ${String(error)}`);
    }
  }
  return (
    <div className="h-full grid grid-rows-[auto_1fr] bg-neutral-100">
      <Toaster 
                      position="top-center"
                      toastOptions={{
                          duration: 2000,
                          success: {
                              style: {
                                  background: '#10B981',
                                  color: 'white',
                                  fontWeight: 'bold',
                              },
                          },
                          error: {
                              style: {
                                  background: '#EF4444',
                                  color: 'white',
                                  fontWeight: 'bold',
                              },
                          },
                          loading: {
                              style: {
                                  background: '#3B82F6',
                                  color: 'white',
                                  fontWeight: 'bold',
                              },
                          },
                      }}
                  />
      {/* Top Bar */}
      <div className="fixed top-0 w-full z-50 flex flex-wrap justify-between items-center gap-2 md:px-2  bg-gradient-to-b from-purple-900 to-blue-900  shadow-md">
        <div className="font-bold text-lg  flex">
          <button onClick={()=>(router.push('/dashboard'))} className="flex items-center ">
          <Image src="/logomain.png" alt={""} width={70} height={20} className="text-xl"/>
          <div className="text-amber-400 font-bold font-mono md:text-xl text-lg -m-3 ">
            CollabBoard
          </div>
          </button>
        </div>
        <div className="flex items-center md:gap-2 ">
        <div className="flex md:space-x-1">
        {[
              "#ffffff",
              "#f0f4f8",
              "#ebfbee",
              "#fff3bf",
              "#fff0f6",
              "#f9fbe7"
            ].map((color) => (
            <button
              key={color}
              className="md:w-6 md:h-6 w-5 h-5 rounded-full border border-gray-700 shadow-sm hover:scale-110 transition-transform"
              style={{ backgroundColor: color }}
              title={`Change board to ${color}`}
              onClick={() => setBoardBackground(color)}
            />
          ))}
        </div>
      </div>
        {/* Responsive user avatars */}
        <div className="flex items-center -space-x-5">
          {allUsers.map((user, index) => (
            <div
              key={user.connectionId}
              className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-full text-white flex items-center justify-center text-xs font-bold border-2 border-white shadow-md"
              title={`${user.name} (${user.tool})`}
              style={{
                zIndex: allUsers.length - index,
                backgroundColor: getUserColor(user.connectionId),
              }}
            >
              {user.name.slice(0, 2).toUpperCase()}
              <span className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 text-[10px] bg-gray-200 text-black rounded px-1 shadow-sm">
                {user.tool}
              </span>
            </div>
          ))}
        </div>
      </div>
            

      <Toolbar
        canvasState={canvasState}
        setCanvasState={(newState) => {
          setCanvasState(newState);
          if (typeof newState !== "function") {
            //@ts-expect-error
            updateMyPresence({ tool: newState.mode === CanvasMode.Shapes ? newState.shape : newState.mode });
          }
        }}
        canundo={canundo}
        canredo={canredo}
        undo={history.undo}
        redo={history.redo}
        onClear={clearLayers}
        onerrase={deleteLayer}
      />
      <Palette 
        camera={camera}
        setlastColor={handleColorChange}
        saveLastBrushSettings={saveLastBrushSettings}
        zoom={zoom}
      />
      
      {/* Zoom Controls */}
      <div className="z-50 flex flex-row items-center gap-0.5 pt-20 fixed left-1/2 -translate-x-1/2 md:pt-0 md:left-auto md:translate-x-0 md:bottom-4 md:right-4 md:flex-col md:gap-2">
      <button
      onClick={shareBoard}
      className="flex items-center gap-2 bg-white text-blue-800 px-4 py-2 rounded-full shadow-lg hover:bg-blue-50 transition-colors border border-blue-200"
    >
      <Share2 size={18} />
    </button>
        <VoiceChat roomId={selfBoardVoice} userId={self?.id || ""}  />
        <button
          onClick={handleZoomIn}
          className="bg-white md:p-2 p-1 rounded-full shadow-md hover:bg-gray-100 transition-colors"
          title="Zoom In"
        >
          <Plus size={20} />
        </button>
        <button
          onClick={handleZoomOut}
          className="bg-gradient-to-b from-purple-900 to-blue-900 text-white md:p-2 p-1 rounded-full shadow-md hover:bg-gray-100 transition-colors"
          title="Zoom Out"
        >
          <Minus size={20} />
        </button>
        <button
          onClick={resetZoom}
          className="bg-white md:p-2 p-1 rounded-full shadow-md hover:bg-gray-100 transition-colors"
          title="Reset Zoom"
        >
          <Maximize2 size={20} />
        </button>
        <div className="bg-gradient-to-b from-purple-900 to-blue-900  text-white px-2 py-1 rounded-md shadow-md text-center text-xs sm:text-sm">
          {Math.round(zoom * 100)}%
        </div>
      </div>

      {/* Canvas */}
      <div className="board-container mt-16 w-full h-[calc(100vh-4rem)] relative overflow-hidden"
      ref={boardRef}
       style={{ backgroundColor: boardBackground }}>
        {/* <TouchHandler
            onTouchStart={handleFinalTouchStart}
            onTouchMove={handleFinalTouchMove}
            onTouchEnd={handleFinalTouchEnd}
            camera={camera}
            zoom={zoom}
            onCameraChange={newCamera => setCamera(newCamera)}
          /> */}
        {others.map(({ connectionId, presence }) => {
          if (presence.cursor) {
            return (
              <Cursor
                key={connectionId}
                x={presence.cursor.x * zoom + camera.x}
                y={presence.cursor.y * zoom + camera.y}
                color={getUserColor(connectionId)}
                name={presence.name ?? undefined}
              />
            );
          }
          return null;
        })}
        <svg
          className="w-full h-full absolute top-0 left-0"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onPointerDown={onPointerDown}
          onWheel={onWheel}
          onPointerUp={handlePointerUp}
          style={{ touchAction: "none" }} 
        >
          <g transform={`translate(${camera.x} ${camera.y}) scale(${zoom})`}>
            {layerIds?.map((layerId: string) => (
              <LayerPreview
                key={`layer-${layerId}`}
                id={layerId}
                onPointerDown={onLayerPointerDown}
                selectionColor={layerIdsColor[layerId]}
              />
            ))}
            {pencilDraft && pencilDraft.length > 0 && (
              //@ts-expect-error
              <PathLayer
                points={pencilDraft}
                fill={`rgb(${lastUseColor.r}, ${lastUseColor.g}, ${lastUseColor.b})`}
                x={0}
                y={0} layer={LayerType.Path}              />
            )}
            {canvasState.mode === CanvasMode.SelectionNet && canvasState.origin && canvasState.current && (
              <rect
                x={Math.min(canvasState.origin.x, canvasState.current.x)}
                y={Math.min(canvasState.origin.y, canvasState.current.y)}
                width={Math.abs(canvasState.current.x - canvasState.origin.x)}
                height={Math.abs(canvasState.current.y - canvasState.origin.y)}
                fill="rgba(35, 131, 226, 0.1)"
                stroke="rgb(35, 131, 226)"
                strokeWidth={1 / zoom}
                strokeDasharray={`${4 / zoom}, ${4 / zoom}`}
              />
            )}
            
            <SelectBox
              onResizeHandle={onResizeHandlePoint}
              onRotateHandlePointerDown={handleRotation}
              onCurveHandlePointerDown={handleCurveControl}
            />
          </g>
        </svg>
      </div>
    </div>
  );
}