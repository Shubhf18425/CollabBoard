import Navbar from "./_components/Navbar";
import Function from "./_components/Function";


export default function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
      <AppContent>{children}</AppContent>
  );
}

function AppContent({ children }: { children: React.ReactNode }) {

  return (
    <div className="dark:bg-black dark:text-white overflow-hidden min-h-screen">
      <header className="fixed top-0 w-full z-50 bg-white dark:bg-gray-900 shadow-md">
        <Navbar />
      </header>
      <div className="flex pt-15 h-screen relative">
        <div className="md:w-14 w-10 h-full grid gap-2 dark:bg-gray-800 z-50 justify-center shadow-2xl rounded-r-3xl ">
          <div className="flex-1">
          <Function />
          </div>
        </div>

        <main
          className={`flex transition-all duration-400 w-full`}
        >
          <div className="md:p-4 h-full pr-7 md:pr-0 rounded-lg dark:border-gray-700 overflow-auto w-full ">
            {children}
          </div>
        </main>
      </div>
    </div>
  );  
}
