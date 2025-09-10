"use client";
import { PiSidebarSimpleBold } from "react-icons/pi";
import { SidebarProvider, useSidebar } from "../../_context/Togglecontext";
import Navbar from "./Navbar";
import { Sidebar } from "./Sidebar";
import MainContent from "./Maincontent";

export interface SidebarContextType {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

export function HomeLayout() {
  return (
    <SidebarProvider>
      <AppContent />
    </SidebarProvider>
  );
}

function AppContent() {
  const sidebarContext = useSidebar();

  if (!sidebarContext) {
    return <div>Error: Sidebar context is not available</div>;
  }

  const { isSidebarOpen, toggleSidebar }: SidebarContextType = sidebarContext;

  return (
    <div className="dark:bg-black dark:text-white overflow-hidden min-h-screen">
      <header className="fixed top-0 w-full z-50 bg-white dark:bg-gray-900 shadow-md">
        <Navbar />
      </header>
      <div className="flex pt-15 h-screen relative">
        <div className="w-14 h-full grid gap-2 bg-purple-400 dark:bg-gray-800 shadow-lg z-50 justify-center ">
          <div className="flex-1">
          <button
            onClick={toggleSidebar}
            type="button"
            className="p-3 rounded-lg text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-700"
          >
            <PiSidebarSimpleBold className="text-3xl" />
          </button>
          </div>
        </div>
        <aside
          className={`h-full bg-gray-100 dark:bg-neutral-800 shadow-lg transition-all duration-300 ${
            isSidebarOpen ? "absolute md:relative w-64" : "absolute w-0 overflow-hidden"
          }`}
        >
          <div className="h-full px-3 pt-4  text-gray-800 dark:text-gray-300 md:z-0 z-20 ">
            <Sidebar />
          </div>
        </aside>

        <main
          className={`flex transition-all duration-400 w-full`}
        >
          <div className="p-4 h-full rounded-lg dark:border-gray-700 overflow-auto w-full  ">
            <MainContent />
          </div>
        </main>
      </div>
    </div>
  );  
}
