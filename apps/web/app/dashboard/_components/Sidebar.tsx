import { useEffect, useRef } from "react";
import { useSidebar } from "../../_context/Togglecontext";


export const Sidebar = () => {
  const sidebarContext = useSidebar();

  const toggleSidebar = sidebarContext?.toggleSidebar;
  const isSidebarOpen = sidebarContext?.isSidebarOpen;
  const sidebarRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
        if (isSidebarOpen) {
          toggleSidebar?.();  
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSidebarOpen, toggleSidebar]);

  return (
    <div className="h-full flex flex-col overflow-hidden ">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Dashboard</h1>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Today</span>
              <span className="text-sm text-gray-500">Tomorrow</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">This week</span>
              <span className="text-sm text-gray-500">This month</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Projects</span>
            <span className="text-sm text-gray-500">Tasks</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Calendar</span>
            <span className="text-sm text-gray-500">Notes</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Settings</span>
            <span className="text-sm text-gray-500">Profile</span>
          </div>
          
        </div>
      </div>
    </div>
  );
};