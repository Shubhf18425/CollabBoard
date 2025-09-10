import { Camera, Color, Point, Side, XYWH } from "../types/canvas";

export function getUserColor(id: number | string) {
    const colors = [
      "#F87171", // red
      "#FBBF24", // yellow
      "#34D399", // green
      "#60A5FA", // blue
      "#A78BFA", // purple
      "#F472B6", // pink
      "#FACC15", // amber
      "#38BDF8", // sky
    ];
    const hash = typeof id === "string"
    ? Array.from(id).reduce((acc, char) => acc + char.charCodeAt(0), 0)
    : id;

  return colors[hash % colors.length];
  }
  export function pointToCanvasCoordinates(
e: React.PointerEvent, camera: Camera, zoom: number  ){
    return{
      x: (e.clientX - e.currentTarget.getBoundingClientRect().left - camera.x) / zoom,
      y: (e.clientY - e.currentTarget.getBoundingClientRect().top - camera.y) / zoom
    }
  }
  // utils/Color.ts

// Hash function to convert string to a number
function hashStringToNumber(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    // Simple hash function using char code
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return hash;
}

// Convert hash number to HSL color
function hashToColor(hash: number): string {
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 70%, 60%)`; // Vibrant pastel-ish color
}

// Main function to get user color
export function connectionIdToColor(connectionId: string): string {
  const hash = hashStringToNumber(connectionId);
  return hashToColor(hash);
}

export function colorToHex(color: Color): string {
  console.log(color, "colorhjjhj");
  return `#${color.r.toString(16).padStart(2, "0")}${color.g.toString(16).padStart(2, "0")}${color.b.toString(16).padStart(2, "0")}`;
}
export function colorToCss(color: Color) {
  return `#${color.r.toString(16).padStart(2, "0")}${color.g
    .toString(16)
    .padStart(2, "0")}${color.b.toString(16).padStart(2, "0")}`;
}

export function resizeBounds(bounds: XYWH, corner: Side, point: Point): XYWH {
  const result = {
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
  };

  // Using bit operations to check which sides are being resized
  if ((corner & Side.Left) === Side.Left) {
    const right = bounds.x + bounds.width;
    result.x = Math.min(point.x, right);
    result.width = Math.abs(right - point.x);
  }
  if ((corner & Side.Right) === Side.Right) {
    result.width = Math.max(0, point.x - bounds.x);
  }
  if ((corner & Side.Top) === Side.Top) {
    const bottom = bounds.y + bounds.height;
    result.y = Math.min(point.y, bottom);
    result.height = Math.abs(bottom - point.y);
  }
  if ((corner & Side.Bottom) === Side.Bottom) {
    result.height = Math.max(0, point.y - bounds.y);
  }

  return result;
}
export function getSvgPathFromStroke(stroke: number[][]) {
  if (!stroke.length) return "";

  const d = stroke.reduce(
    (acc, [x0, y0], i, arr) => {
      //@ts-expect-error
      const [x1, y1] = arr[(i + 1) % arr.length];
      //@ts-ignore
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ["M", ...(stroke[0] || []), "Q"]
  );

  d.push("Z");
  return d.join(" ");
}