import getStroke from "perfect-freehand";

import { useEffect, useState } from "react";
import { getSvgPathFromStroke } from "../../../../../utils/Color";

interface PathProps {
  x: number;
  y: number;
  layer: any;
  points: number[][];
  fill: string;
  onPointerDown?: (e: React.PointerEvent) => void;
  setlastBrushType: (brushType: string) => void;
  stroke?: string;
}

export const PathLayer = ({
  x,
  y,
  layer,
  points,
  fill,
  onPointerDown,
}: PathProps) => {
  const { 
    brushType = "Round", 
    opacity = 1, 
    strokeWidth = 4, 
    texture = "None" 
  } = layer;
  
  const [pathElements, setPathElements] = useState<React.ReactNode>(null);
  
  useEffect(() => {
    // Generate brush effects based on type
    const generateBrushEffect = () => {
      // Base color with opacity
      const baseColor = fill;
      
      switch(brushType) {
        case "Round": {
          // Simple round brush
          const options = {
            size: strokeWidth * 2,
            thinning: 0.5,
            smoothing: 0.5,
            streamline: 0.5,
          };
          
          const pathData = getSvgPathFromStroke(getStroke(points, options));
          
          return (
            <path
              d={pathData}
              fill={baseColor}
              fillOpacity={opacity}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transform: `translate(${x}px, ${y}px)` }}
            />
          );
        }
        
        case "Square": {
          // Square brush with hard edges
          const options = {
            size: strokeWidth * 2,
            thinning: 0,
            smoothing: 0.2,
            streamline: 0.5,
            //@ts-expect-error
            easing: (t) => t,
            start: { taper: 0 },
            end: { taper: 0 },
          };
          
          const pathData = getSvgPathFromStroke(getStroke(points, options));
          
          return (
            <path
              d={pathData}
              fill={baseColor}
              fillOpacity={opacity}
              strokeLinecap="butt"
              strokeLinejoin="miter"
              style={{ transform: `translate(${x}px, ${y}px)` }}
            />
          );
        }
        
        case "Flat": {
          // Calligraphy-like flat brush
          const options = {
            size: strokeWidth * 3,
            thinning: 0.7,
            smoothing: 0.5,
            streamline: 0.5,
            start: { taper: 0 },
            end: { taper: 0 },
          };
          
          const pathData = getSvgPathFromStroke(getStroke(points, options));
          
          return (
            <path
              d={pathData}
              fill={baseColor}
              fillOpacity={opacity}
              style={{ transform: `translate(${x}px, ${y}px)` }}
            />
          );
        }
        
        case "Oil": {
          // Multiple overlapping strokes for oil paint effect
          const elements = [];
          
          // Create base stroke
          const baseOptions = {
            size: strokeWidth * 2.5,
            thinning: 0.3,
            smoothing: 0.8,
            streamline: 0.7,
          };
          
          const basePath = getSvgPathFromStroke(getStroke(points, baseOptions));
          
          // Add texture strokes
          for (let i = 0; i < 3; i++) {
            // Slightly offset points for texture
            const offsetPoints = points.map(point => [
              //@ts-expect-error
              point[0] + (Math.random() * strokeWidth/2) - strokeWidth/4,
              //@ts-expect-error
              point[1] + (Math.random() * strokeWidth/2) - strokeWidth/4
            ]);
            
            const textureOptions = {
              size: strokeWidth * (1.5 - i * 0.3),
              thinning: 0.2 + (i * 0.1),
              smoothing: 0.7,
              streamline: 0.6,
            };
            
            const texturePath = getSvgPathFromStroke(getStroke(offsetPoints, textureOptions));
            
            elements.push(
              <path
                key={`oil-texture-${i}`}
                d={texturePath}
                fill={baseColor}
                fillOpacity={0.3 + (i * 0.2)}
                style={{ transform: `translate(${x}px, ${y}px)` }}
              />
            );
          }
          
          // Add base path on top
          elements.push(
            <path
              key="oil-base"
              d={basePath}
              fill={baseColor}
              fillOpacity={opacity * 0.8}
              style={{ transform: `translate(${x}px, ${y}px)` }}
            />
          );
          
          return <>{elements}</>;
        }
        
        case "Watercolor": {
          // Spread out effect with varying opacity
          const elements = [];
          
          // Create multiple strokes with increasing size and decreasing opacity
          for (let i = 0; i < 4; i++) {
            const spreadFactor = i * 0.8;
            
            // Slightly randomize points for organic feel
            const spreadPoints = points.map(point => [
              //@ts-expect-error
              point[0] + (Math.random() * spreadFactor * 2) - spreadFactor,
              //@ts-expect-error
              point[1] + (Math.random() * spreadFactor * 2) - spreadFactor
            ]);
            
            const options = {
              size: strokeWidth * (2 + spreadFactor),
              thinning: 0.1 - (i * 0.02),
              smoothing: 0.8,
              streamline: 0.7,
            };
            
            const pathData = getSvgPathFromStroke(getStroke(spreadPoints, options));
            
            elements.push(
              <path
                key={`water-${i}`}
                d={pathData}
                fill={baseColor}
                fillOpacity={(opacity * (0.4 - i * 0.08))}
                style={{ transform: `translate(${x}px, ${y}px)` }}
              />
            );
          }
          
          return <>{elements}</>;
        }
        
        case "Marker": {
          // Bold marker with slight edge variation
          const options = {
            size: strokeWidth * 2.2,
            thinning: 0.15,
            smoothing: 0.6,
            streamline: 0.5,
          };
          
          const pathData = getSvgPathFromStroke(getStroke(points, options));
          
          return (
            <path
              d={pathData}
              fill={baseColor}
              fillOpacity={opacity * 0.9}
              style={{ transform: `translate(${x}px, ${y}px)` }}
            />
          );
        }
        
        case "Pencil": {
          // Thin line with texture
          const elements = [];
          
          // Main line
          const mainOptions = {
            size: strokeWidth * 1.2,
            thinning: 0.6,
            smoothing: 0.5,
            streamline: 0.5,
          };
          
          const mainPath = getSvgPathFromStroke(getStroke(points, mainOptions));
          
          // Add texture lines
          for (let i = 0; i < 5; i++) {
            // Create parallel lines with slight variation
            const offsetPoints = points.map(point => [
              //@ts-expect-error
              point[0] + (Math.random() * strokeWidth/3) - strokeWidth/6,
              //@ts-expect-error
              point[1] + (Math.random() * strokeWidth/3) - strokeWidth/6
            ]);
            
            const textureOptions = {
              size: strokeWidth * 0.5,
              thinning: 0.7,
              smoothing: 0.3,
              streamline: 0.4,
            };
            
            const texturePath = getSvgPathFromStroke(getStroke(offsetPoints, textureOptions));
            
            elements.push(
              <path
                key={`pencil-texture-${i}`}
                d={texturePath}
                fill={baseColor}
                fillOpacity={0.1 + (Math.random() * 0.1)}
                style={{ transform: `translate(${x}px, ${y}px)` }}
              />
            );
          }
          
          // Add main path
          elements.push(
            <path
              key="pencil-main"
              d={mainPath}
              fill={baseColor}
              fillOpacity={opacity * 0.8}
              style={{ transform: `translate(${x}px, ${y}px)` }}
            />
          );
          
          return <>{elements}</>;
        }
        
        case "Spray": {
          // Create spray effect with many small dots
          const elements = [];
          
          // Calculate a "spray area" along the path
          for (let i = 0; i < points.length; i += Math.max(1, Math.floor(points.length / 30))) {
            const point = points[i];
            const sprayRadius = strokeWidth * 2;
            
            // Create 20-40 dots per spray point
            const dotCount = 20 + Math.floor(Math.random() * 20);
            
            for (let j = 0; j < dotCount; j++) {
              // Random position within spray radius
              const angle = Math.random() * Math.PI * 2;
              const distance = Math.random() * sprayRadius;
              //@ts-expect-error
              const dotX = point[0] + Math.cos(angle) * distance;
              //@ts-expect-error
              const dotY = point[1] + Math.sin(angle) * distance;
              
              // Random dot size proportional to stroke width
              const dotSize = (Math.random() * strokeWidth * 0.5) + (strokeWidth * 0.1);
              
              elements.push(
                <circle
                  key={`spray-${i}-${j}`}
                  cx={x + dotX}
                  cy={y + dotY}
                  r={dotSize}
                  fill={baseColor}
                  fillOpacity={(opacity * 0.7) * (Math.random() * 0.5 + 0.5)}
                />
              );
            }
          }
          
          return <>{elements}</>;
        }
        
        default:
          //@
          const options = {
            size: strokeWidth * 2,
            thinning: 0.5,
            smoothing: 0.5,
            streamline: 0.5,
          };
          
          const pathData = getSvgPathFromStroke(getStroke(points, options));
          
          return (
            <path
              d={pathData}
              fill={baseColor}
              fillOpacity={opacity}
              style={{ transform: `translate(${x}px, ${y}px)` }}
            />
          );
      }
    };
    
    setPathElements(generateBrushEffect());
  }, [brushType, points, strokeWidth, opacity, fill, x, y]);
  
  return (
    <g 
      className="path-layer drop-shadow-md" 
      onPointerDown={onPointerDown}
    >
      {pathElements}
    </g>
  );
};