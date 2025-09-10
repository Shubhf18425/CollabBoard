"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { MdSpaceDashboard } from "react-icons/md";
import { LuFileSearch2 } from "react-icons/lu";

export default function DashboardButton() {
  const router = useRouter();
  const [hoverDashboard, setHoverDashboard] = useState(false);
  const [hoverAllFiles, setHoverAllFiles] = useState(false);
  
  const handleNavigation = async (path:string) => {
    await router.push(path);
  };

  return (
    <div className="flex flex-col space-y-4 md:p-2 p-2">
      <div className="relative pt-2">
        <button
          onClick={() => handleNavigation("/dashboard")}
          onMouseEnter={() => setHoverDashboard(true)}
          onMouseLeave={() => setHoverDashboard(false)}
          className="md:p-3 p-2 rounded-sm shadow-md transition-all duration-300 flex items-center justify-center bg-gradient-to-r from-blue-600 to-purple-600 text-white"
          aria-label="Dashboard"
        >
          <MdSpaceDashboard className="text-2xl" />
        </button>
        
        {hoverDashboard && (
          <div className="absolute left-full ml-2 top-1/2 transform -translate-y-1/2 bg-gray-800 text-white px-3 py-1 rounded text-sm whitespace-nowrap">
            Dashboard
          </div>
        )}
      </div>

      <div className="relative">
        <button
          onClick={() => handleNavigation("/dashboard/All_files")}
          onMouseEnter={() => setHoverAllFiles(true)}
          onMouseLeave={() => setHoverAllFiles(false)}
          className="md:p-3 p-2 rounded-sm  shadow-md transition-all duration-300 flex items-center justify-center bg-gradient-to-r from-blue-600 to-purple-600 text-white"
          aria-label="All Files"
        >
          <LuFileSearch2 className="text-2xl" />
        </button>
        
        {hoverAllFiles && (
          <div className="absolute left-full ml-2 top-1/2 transform -translate-y-1/2 bg-gray-800 text-white px-3 py-1 rounded text-sm whitespace-nowrap">
            All Files
          </div>
        )}
      </div>
    </div>
  );
}