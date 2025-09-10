import { useState, useEffect } from "react";
import { Camera, Point } from "../../../../types/canvas";

interface TouchHandlerProps {
  onTouchStart: (point: Point, e: React.TouchEvent) => void;
  onTouchMove: (point: Point, e: React.TouchEvent) => void;
  onTouchEnd: () => void;
  camera: Camera;
  zoom: number;
  onCameraChange: (newCamera: Camera) => void;
}

// This component must be client-side only
const TouchHandler: React.FC<TouchHandlerProps> = ({
  onTouchStart,
  onTouchMove,
  onTouchEnd,
  camera,
  zoom,
  onCameraChange,
}) => {
  const [touchStartTime, setTouchStartTime] = useState<number | null>(null);
  
  // For canvas panning
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [lastPanPosition, setLastPanPosition] = useState<Point | null>(null);
  const [touchMoveCount, setTouchMoveCount] = useState<number>(0);
  
  // Constants
  const PAN_THRESHOLD = 5; // Minimum distance to consider a pan vs draw
  const LONG_PRESS_THRESHOLD = 300; // ms to consider a long press

  // Convert touch to canvas coordinates
  const touchToCanvasCoordinates = (touch: React.Touch): Point => {
    return {
      x: (touch.clientX - camera.x) / zoom,
      y: (touch.clientY - camera.y) / zoom,
    };
  };

  // Handle touchstart event
  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    const currentTime = Date.now();
    setTouchStartTime(currentTime);
    setTouchMoveCount(0);
    
    if (e.touches.length === 1) {
      // Single touch - could be drawing or panning
      //@ts-expect-error
      const point = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      setLastPanPosition(point);
      
      // Initially assume it's a drawing operation
      //@ts-expect-error
      const canvasPoint = touchToCanvasCoordinates(e.touches[0]);
      onTouchStart(canvasPoint, e);
    } else if (e.touches.length === 3) {
      // Three finger touch - explicitly trigger panning mode
      setIsPanning(true);
      //@ts-expect-error
      const point = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      setLastPanPosition(point);
      onTouchEnd(); // Cancel any drawing
    }
  };

  // Handle touchmove event
  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();
    setTouchMoveCount(prev => prev + 1);
    
    if (e.touches.length === 1) {
      //@ts-expect-error
      const currentPoint = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      const currentTime = Date.now();
      if (isPanning || 
          (lastPanPosition && 
           touchStartTime && 
           currentTime - touchStartTime > LONG_PRESS_THRESHOLD)) {
        if (!isPanning) {
          setIsPanning(true);
          onTouchEnd();
        }
        
        // Calculate the distance moved
        if (lastPanPosition) {
          const dx = currentPoint.x - lastPanPosition.x;
          const dy = currentPoint.y - lastPanPosition.y;
          
          // Update camera position
          const newCamera = {
            x: camera.x + dx,
            y: camera.y + dy
          };
          
          // Notify parent component
          onCameraChange(newCamera);
        }
        
        // Update last position
        setLastPanPosition(currentPoint);
      } else {
        // Handle as regular drawing/selection
        //@ts-expect-error
        const canvasPoint = touchToCanvasCoordinates(e.touches[0]);
        
        // Check if movement exceeds threshold to determine if this might be a pan
        if (lastPanPosition && touchMoveCount > 3) {
          const dx = Math.abs(currentPoint.x - lastPanPosition.x);
          const dy = Math.abs(currentPoint.y - lastPanPosition.y);
          
          if (dx > PAN_THRESHOLD || dy > PAN_THRESHOLD) {
            // Fast movement likely means panning intention
            setIsPanning(true);
            onTouchEnd(); // Cancel drawing
            
            // Update camera
            const newCamera = {
              x: camera.x + (currentPoint.x - lastPanPosition.x),
              y: camera.y + (currentPoint.y - lastPanPosition.y)
            };
            
            onCameraChange(newCamera);
          } else {
            // Continue with drawing
            onTouchMove(canvasPoint, e);
          }
        } else {
          // Continue with drawing
          onTouchMove(canvasPoint, e);
        }
        
        setLastPanPosition(currentPoint);
      }
    } else if (e.touches.length === 3) {
      // Three finger pan
      const currentPoint = { 
        //@ts-expect-error
        x: (e.touches[0].clientX + e.touches[1].clientX + e.touches[2].clientX) / 3, 
        //@ts-expect-error
        y: (e.touches[0].clientY + e.touches[1].clientY + e.touches[2].clientY) / 3 
      };
      
      if (lastPanPosition) {
        const dx = currentPoint.x - lastPanPosition.x;
        const dy = currentPoint.y - lastPanPosition.y;
        
        const newCamera = {
          x: camera.x + dx,
          y: camera.y + dy
        };
        
        onCameraChange(newCamera);
      }
      
      setLastPanPosition(currentPoint);
    }
  };

  // Handle touchend event
  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    setLastPanPosition(null);
    setIsPanning(false);
    onTouchEnd();
  };

  return (
    <div
      className="absolute inset-0 z-0 touch-none"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    />
  );
};

export default TouchHandler;