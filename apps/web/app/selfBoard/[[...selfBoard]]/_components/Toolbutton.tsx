"use client";

import { useState, ReactNode } from "react";
import { LucideIcon } from "lucide-react";

interface ToolButtonProps {
  label: string;
  icon: LucideIcon;
  onclick: () => void;
  isActive: boolean;
  isDisabled?: boolean;
  isHighlighted?: boolean;
  children?: ReactNode;
}

export const ToolButton = ({
  label,
  icon: Icon,
  onclick,
  isActive,
  isDisabled,
  isHighlighted,
  children,
}: ToolButtonProps) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div
      className="relative flex items-center justify-center"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <button
        disabled={isDisabled}
        onClick={onclick}
        className={`
          p-2 rounded-xl transition-colors
          ${isActive ? "bg-gradient-to-b from-purple-900 to-blue-900  text-white" : "bg-gray-100 text-gray-800"}
          ${isDisabled ? "opacity-50 cursor-not-allowed" : "hover:bg-blue-100"}
          ${isHighlighted ? "ring-2 ring-purple-400 ring-offset-1" : ""}
        `}
      >
        <Icon className="w-5 h-5" />
      </button>

      {children}

      {showTooltip && (
        <div className="absolute bottom-full mb-2 px-2 py-1 bg-black text-white text-xs rounded shadow-lg whitespace-nowrap z-10">
          {label}
        </div>
      )}
    </div>
  );
};