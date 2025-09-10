type Props = {
  x: number;
  y: number;
  name?: string;
  color?: string;
};

export function Cursor({ x, y, name = "Guest", color = "#000" }: Props) {
  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: 0,
        top: 0,
        transform: `translate(${x}px, ${y}px)`,
        zIndex: 50,
      }}
    >
      {/* Name tag */}
      <div
        className="absolute -top-7 left-4 px-2 py-1 text-xs font-medium rounded shadow-md whitespace-nowrap"
        style={{
          backgroundColor: color,
          color: "white",
        }}
      >
        {name}
      </div>

      {/* Cursor Arrow (SVG) */}
      <svg
        width="18"
        height="18"
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="m13.67 6.03-11-4a.5.5 0 0 0-.64.64l4 11a.5.5 0 0 0 .935.015l1.92-4.8 4.8-1.92a.5.5 0 0 0 0-.935h-.015Z"
          fill={color}
        />
      </svg>
    </div>
  );
}
