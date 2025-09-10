"use client";

import { ToolButton } from "./Toolbutton";
import {
  MousePointer2,
  Pencil,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  Save,
  RectangleEllipsis,
  Circle,
  Square,
  LineChart,
  Diamond,
  Triangle,
  Hexagon,
  Type,
  FileImage,
  Info,
  X,
  BotMessageSquare,
  StickyNote,
  ChevronLeft,
  ChevronRight,
  Menu
} from "lucide-react";
import html2canvas from 'html2canvas';
import { useState, useEffect, useRef } from "react";
import { CanvasMode, CanvasState, ShapeType } from "../../../../types/canvas";


type ToolbarProps = {
  canvasState: CanvasState;
  setCanvasState: React.Dispatch<React.SetStateAction<CanvasState>>;
  canundo: boolean;
  canredo: boolean;
  undo: () => void;
  redo: () => void;
  onClear: () => void;
  onerrase: () => void;
};

export const Toolbar = ({
  canvasState,
  setCanvasState,
  canundo,
  canredo,
  undo,
  redo,
  onClear,
  onerrase
}: ToolbarProps) => {
  const [showShapeMenu, setShowShapeMenu] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [activeShortcut, setActiveShortcut] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showToolbar, setShowToolbar] = useState(true);
  const shapeMenuRef = useRef<HTMLDivElement>(null);
  const shortcutTimeout = useRef<NodeJS.Timeout | null>(null);

  // Handle responsive layout
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      // Default to collapsed state on mobile
      if (window.innerWidth < 768) {
        setIsCollapsed(true);
      } else {
        setIsCollapsed(false);
      }
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => {
      window.removeEventListener('resize', checkMobile);
    };
  }, []);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (shapeMenuRef.current && !shapeMenuRef.current.contains(event.target as Node)) {
        setShowShapeMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (canvasState.mode === CanvasMode.None) {
      handleSelectMode();
    }
  }, [canvasState.mode]);
  const isInTextEditingMode = () => {
    return (
      canvasState.mode === CanvasMode.Text || 
      (canvasState.mode === CanvasMode.Shapes && canvasState.shape === ShapeType.Text) ||
      canvasState.mode === CanvasMode.AiNote ||
      (canvasState.mode === CanvasMode.Shapes && canvasState.shape === ShapeType.AiNote)
    );
  };
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement || 
        e.target instanceof HTMLTextAreaElement ||
        (e.target instanceof HTMLElement && e.target.isContentEditable) || 
        isInTextEditingMode() || 
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement ||
        (document.activeElement instanceof HTMLElement && document.activeElement.isContentEditable)
      ) {
        return;
      }

      let shortcutKey = null;

      switch (e.key.toLowerCase()) {
        case 'v':
          shortcutKey = 'V';
          handleSelectMode();
          break;
        case 'p':
          shortcutKey = 'P';
          handleDrawMode();
          break;
        case 'a':
          shortcutKey = 'A';
          handleTextAi();
          break;
        case 'n':
          shortcutKey = 'N';
          handleStickMode();
          break;
        case 't':
          shortcutKey = 'T';
          handleTextMode();
          break;
        case 'i':
          shortcutKey = 'I';
          handleNoteMode();
          break;
        case 'e':
          shortcutKey = 'E';
          handleEraseMode();
          break;
        case 's':
          if (e.shiftKey) {
            shortcutKey = 'Shift+S';
            handleShapeClick();
          }
          break;
        case 'z':
          if (e.ctrlKey || e.metaKey) {
            if (e.shiftKey) {
              shortcutKey = 'Ctrl+Shift+Z';
              handleRedo();
            } else {
              shortcutKey = 'Ctrl+Z';
              handleUndo();
            }
            e.preventDefault();
          }
          break;
        case 'y':
          if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
            shortcutKey = 'Ctrl+Y';
            handleRedo();
            e.preventDefault();
          }
          break;
        case 'delete':
          if (canvasState.mode === CanvasMode.Select) {
            shortcutKey = 'Delete';
            onerrase();
          }
          break;
        case 'escape':
          if (showShapeMenu) {
            shortcutKey = 'Esc';
            setShowShapeMenu(false);
          }
          break;
        case '1':
          if (showShapeMenu) {
            shortcutKey = '1';
            selectShape(ShapeType.Rectangle);
          }
          break;
        case '2':
          if (showShapeMenu) {
            shortcutKey = '2';
            selectShape(ShapeType.Ellipse);
          }
          break;
        case '3':
          if (showShapeMenu) {
            shortcutKey = '3';
            selectShape(ShapeType.Line);
          }
          break;
        case '4':
          if (showShapeMenu) {
            shortcutKey = '4';
            selectShape(ShapeType.Diamond);
          }
          break;
        case '5':
          if (showShapeMenu) {
            shortcutKey = '5';
            selectShape(ShapeType.Triangle);
          }
          break;
        case '6':
          if (showShapeMenu) {
            shortcutKey = '6';
            selectShape(ShapeType.Hexagon);
          }
          break;
        case '?':
          if (e.shiftKey && e.altKey) {
            shortcutKey = 'Shift+Alt+?';
            setShowShortcutsModal(true);
            e.preventDefault();
          }
          break;
      }
      if (shortcutKey) {
        setActiveShortcut(shortcutKey);
        if (shortcutTimeout.current) {
          clearTimeout(shortcutTimeout.current);
        }
        
        // Set timeout to clear the active shortcut after a delay
        shortcutTimeout.current = setTimeout(() => {
          setActiveShortcut(null);
        }, 500);
      }
    };

    // Add event listener for keyboard shortcuts
    window.addEventListener('keydown', handleKeyDown);

    // Clean up the event listener when component unmounts
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (shortcutTimeout.current) {
        clearTimeout(shortcutTimeout.current);
      }
    };
  }, [canvasState, showShapeMenu, canundo, canredo]);

  const handleShapeClick = () => {
    setShowShapeMenu((prev) => !prev);
  };

  const selectShape = (shape: ShapeType) => {
    setCanvasState({
      mode: CanvasMode.Shapes,
      shape,
      origin: { x: 0, y: 0 },
      current: { x: 0, y: 0 },
    });
    setShowShapeMenu(false);
  };

  const handleSelectMode = () => {
    setCanvasState({ mode: CanvasMode.Select, origin: { x: 0, y: 0 } });
  };

  const handleDrawMode = () => {
    setCanvasState({ 
      mode: CanvasMode.Draw, 
      path: [], 
      color: { r: 0, g: 0, b: 0 },
      strokeWidth: 3
    });
  };

  const handleTextMode = () => {
    setCanvasState({ mode: CanvasMode.Shapes, shape: ShapeType.Text, origin: { x: 0, y: 0 }, current: { x: 0, y: 0 } });
  };
  
  const handleStickMode = () => {
    setCanvasState({ mode: CanvasMode.Shapes, shape: ShapeType.StickyNote, origin: { x: 0, y: 0 }, current: { x: 0, y: 0 } });
  };
  
  const handleTextAi = () => {
    setCanvasState({ mode: CanvasMode.Shapes, shape: ShapeType.AiNote, origin: { x: 0, y: 0 }, current: { x: 0, y: 0 } });
  };

  const handleNoteMode = () => {
    setCanvasState({ mode: CanvasMode.Shapes, shape: ShapeType.Note, origin: { x: 0, y: 0 }, current: { x: 0, y: 0 } });
  };

  const handleEraseMode = () => {
    if (canvasState.mode === CanvasMode.Erase) {
      setCanvasState({ mode: CanvasMode.Select, origin: { x: 0, y: 0 } });
    } else {
      setCanvasState({ mode: CanvasMode.Erase });
    }
  };

  const handleUndo = () => {
    if (canundo) undo();
  };

  const handleRedo = () => {
    if (canredo) redo();
  };
  const handleSaveBoard = () => {
    // Show a loading indicator
    const loadingDiv = document.createElement('div');
    loadingDiv.style.position = 'fixed';
    loadingDiv.style.top = '50%';
    loadingDiv.style.left = '50%';
    loadingDiv.style.transform = 'translate(-50%, -50%)';
    loadingDiv.style.padding = '20px';
    loadingDiv.style.background = 'rgba(0, 0, 0, 0.7)';
    loadingDiv.style.color = 'white';
    loadingDiv.style.borderRadius = '10px';
    loadingDiv.style.zIndex = '9999';
    loadingDiv.textContent = 'Capturing screenshot...';
    document.body.appendChild(loadingDiv);
  
    // Get the main container element - adjust selector to match your actual board container
    const boardElement = document.querySelector('.board-container') as HTMLElement || document.body;
  
    // Use html2canvas library to capture the screenshot
    html2canvas(boardElement, {
      allowTaint: true,
      useCORS: true,
      scale: 2, // Higher quality
      backgroundColor: null,
      logging: false
    }).then(canvas => {
      // Remove loading indicator
      document.body.removeChild(loadingDiv);
      
      // Create a timestamp for the filename
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `whiteboard-${timestamp}.png`;
      
      // Create download link
      const link = document.createElement('a');
      link.download = filename;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }).catch(error => {
      // Remove loading indicator
      document.body.removeChild(loadingDiv);
      console.error('Screenshot failed:', error);
      alert('Failed to capture screenshot. Please try again or use your device\'s screenshot function.');
    });
  };
  const toggleToolbar = () => {
    if (isMobile) {
      setShowToolbar(!showToolbar);
    } else {
      setIsCollapsed(!isCollapsed);
    }
  };

  // Shortcut info for tooltip and help modal
  const shortcuts = {
    select: { key: "V", label: "Select" },
    draw: { key: "P", label: "Draw" },
    ai: { key: "A", label: "AI Note" },
    text: { key: "T", label: "Text" },
    note: { key: "N", label: "Sticky Note" },
    image: { key: "I", label: "Image" },
    erase: { key: "E", label: "Erase" },
    shapes: { key: "Shift+S", label: "Shapes" },
    undo: { key: "Ctrl+Z", label: "Undo" },
    redo: { key: "Ctrl+Y", label: "Redo" },
    delete: { key: "Delete", label: "Delete selection" },
    help: { key: "Shift+Alt+?", label: "Show shortcuts" }
  };

  const getTooltipWithShortcut = (action: keyof typeof shortcuts) => {
    const { label, key } = shortcuts[action];
    return !isMobile ? `${label} (${key})` : label;
  };

  // Function to determine if a button should show active shortcut highlight
  const isShortcutActive = (key: string) => {
    return activeShortcut === key;
  };
  
  // Render shortcut key pill
  const ShortcutPill = ({ shortcut }: { shortcut: string }) => (
    <span className="text-xs font-mono bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded ml-2 inline-block">
      {shortcut}
    </span>
  );

  // Shortcuts help modal
  const ShortcutsModal = () => (
    <div className="fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl md:w-96 w-full max-w-md md:p-6 p-4 mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Keyboard Shortcuts</h3>
          <button 
            onClick={() => setShowShortcutsModal(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-y-3 gap-1">
          {Object.entries(shortcuts).map(([action, { key, label }]) => (
            <div key={action} className="flex items-center justify-between col-span-1">
              <span className="text-gray-700">{label}</span>
              <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded font-mono text-sm">
                {key}
              </span>
            </div>
          ))}
          
          <div className="col-span-2 mt-2 pt-2 border-t gap-1 border-gray-200">
            <h4 className="font-medium mb-2">Shape Selection</h4>
            <div className="grid grid-cols-2 gap-y-2">
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <div key={num} className="flex items-center justify-between">
                  <span className="text-gray-700">
                    {["Rectangle", "Circle", "Line", "Diamond", "Triangle", "Polygon"][num - 1]}
                  </span>
                  <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded font-mono text-sm">
                    {num}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="mt-4 pt-2 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            <strong>Note:</strong> Shortcuts are automatically disabled when typing in text fields or editing text/AI notes.
          </p>
        </div>
      </div>
    </div>
  );

  // Mobile toolbar - horizontal layout at bottom
  if (isMobile) {
    return (
      <>
        {/* Mobile Toggle Button */}
        <button
          onClick={toggleToolbar}
          className="fixed bottom-4 right-4 bg-white shadow-lg rounded-full p-3 z-50"
        >
          <Menu size={24} />
        </button>

        {/* Mobile Toolbar */}
        {showToolbar && (
          <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg p-3 z-40 flex flex-wrap justify-center gap-2 border-t border-gray-200">
            {/* Primary Tools */}
            <ToolButton
              label=""
              icon={MousePointer2}
              onclick={handleSelectMode}
              isActive={canvasState.mode === CanvasMode.None || canvasState.mode === CanvasMode.Select}
              isHighlighted={isShortcutActive('V')}
            />
            <ToolButton
              label=""
              icon={Pencil}
              onclick={handleDrawMode}
              isActive={canvasState.mode === CanvasMode.Draw}
              isHighlighted={isShortcutActive('P')}
            />
            <ToolButton
              label=""
              icon={BotMessageSquare}
              onclick={handleTextAi}
              isActive={canvasState.mode === CanvasMode.AiNote || 
                (canvasState.mode === CanvasMode.Shapes && canvasState.shape === ShapeType.AiNote)}
              isHighlighted={isShortcutActive('A')}
            />
            <ToolButton
              label=""
              icon={Type}
              onclick={handleTextMode}
              isActive={canvasState.mode === CanvasMode.Text || 
                (canvasState.mode === CanvasMode.Shapes && canvasState.shape === ShapeType.Text)}
              isHighlighted={isShortcutActive('T')}
            />
            <ToolButton
              label=""
              icon={StickyNote}
              onclick={handleStickMode}
              isActive={canvasState.mode === CanvasMode.StickyNote || 
                (canvasState.mode === CanvasMode.Shapes && canvasState.shape === ShapeType.StickyNote)}
              isHighlighted={isShortcutActive('N')}
            />
            <ToolButton
              label=""
              icon={FileImage}
              onclick={handleNoteMode}
              isActive={canvasState.mode === CanvasMode.Note || 
                (canvasState.mode === CanvasMode.Shapes && canvasState.shape === ShapeType.Note)}
              isHighlighted={isShortcutActive('I')}
            />
            <ToolButton
              label=""
              icon={Eraser}
              onclick={handleEraseMode}
              isActive={canvasState.mode === CanvasMode.Erase}
              isHighlighted={isShortcutActive('E')}
            />
            
            {/* Shapes dropdown in mobile */}
            <div className="relative" ref={shapeMenuRef}>
              <ToolButton
                label=""
                icon={RectangleEllipsis}
                onclick={handleShapeClick}
                isActive={canvasState.mode === CanvasMode.Shapes && !canvasState.shape}
                isHighlighted={isShortcutActive('Shift+S')}
              />
              {showShapeMenu && (
                <div className="absolute bottom-full right-0 bg-white rounded-lg shadow-lg p-2 flex flex-col gap-2 z-50 mb-2 border border-gray-200 w-32">
                  <div className="text-xs text-gray-500 px-1">Shapes</div>
                  <ToolButton
                    label="Rectangle"
                    icon={Square}
                    onclick={() => selectShape(ShapeType.Rectangle)}
                    isActive={
                      canvasState.mode === CanvasMode.Shapes &&
                      canvasState.shape === ShapeType.Rectangle
                    }
                  />
                  <ToolButton
                    label="Circle"
                    icon={Circle}
                    onclick={() => selectShape(ShapeType.Ellipse)}
                    isActive={
                      canvasState.mode === CanvasMode.Shapes &&
                      canvasState.shape === ShapeType.Ellipse
                    }
                  />
                  <ToolButton
                    label="Line"
                    icon={LineChart}
                    onclick={() => selectShape(ShapeType.Line)}
                    isActive={
                      canvasState.mode === CanvasMode.Shapes &&
                      canvasState.shape === ShapeType.Line
                    }
                  />
                  <ToolButton
                    label="Diamond"
                    icon={Diamond}
                    onclick={() => selectShape(ShapeType.Diamond)}
                    isActive={
                      canvasState.mode === CanvasMode.Shapes &&
                      canvasState.shape === ShapeType.Diamond
                    }
                  />
                  <ToolButton
                    label="Triangle"
                    icon={Triangle}
                    onclick={() => selectShape(ShapeType.Triangle)}
                    isActive={
                      canvasState.mode === CanvasMode.Shapes &&
                      canvasState.shape === ShapeType.Triangle
                    }
                  />
                  <ToolButton
                    label="Polygon"
                    icon={Hexagon}
                    onclick={() => selectShape(ShapeType.Hexagon)}
                    isActive={
                      canvasState.mode === CanvasMode.Shapes &&
                      canvasState.shape === ShapeType.Hexagon
                    }
                  />
                </div>
              )}
            </div>

            {/* Actions */}
            <ToolButton
              label=""
              icon={Undo2}
              onclick={handleUndo}
              isActive={false}
              isDisabled={!canundo}
              isHighlighted={isShortcutActive('Ctrl+Z')}
            />
            <ToolButton
              label=""
              icon={Redo2}
              onclick={handleRedo}
              isActive={false}
              isDisabled={!canredo}
              isHighlighted={isShortcutActive('Ctrl+Y')}
            />
            <ToolButton
              label=""
              icon={Trash2}
              onclick={onClear}
              isActive={false}
            />
            <ToolButton
              label=""
              icon={Save}
              onclick={() => console.log("Save Board")}
              isActive={false}
            />
            <ToolButton
              label=""
              icon={Info}
              onclick={() => setShowShortcutsModal(true)}
              isActive={false}
              isHighlighted={isShortcutActive('Shift+Alt+?')}
            />
          </div>
        )}

        {/* Shortcuts Modal */}
        {showShortcutsModal && <ShortcutsModal />}
        
        {/* Visual Feedback for Active Shortcut */}
        {activeShortcut && !isInTextEditingMode() && (
          <div className="fixed bottom-16 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-80 text-white px-4 py-1 rounded-full z-50 transition-all duration-300 flex items-center gap-2">
            <span className="font-medium">Shortcut: </span>
            <span className="bg-white text-black px-2 py-0.5 rounded font-mono text-sm">
              {activeShortcut}
            </span>
          </div>
        )}
      </>
    );
  }

  // Desktop toolbar - vertical layout on left with collapse option
  return (
    <>
      {/* Desktop Toolbar */}
      <div 
        className={`fixed left-4 top-1/2 -translate-y-1/2 flex flex-col gap-3 bg-white shadow-xl rounded-2xl p-3 z-40 border-gray-200 border-3 transition-all duration-300 ${
          isCollapsed ? "w-16" : "w-auto"
        }`}
      >

        {/* Tools Section */}
        <div className="flex flex-col gap-2 pb-3 border-b border-gray-200">
          {/* Select Tool */}
          <ToolButton
            label={isCollapsed ? "" : getTooltipWithShortcut("select")}
            icon={MousePointer2}
            onclick={handleSelectMode}
            isActive={canvasState.mode === CanvasMode.None || canvasState.mode === CanvasMode.Select}
            isHighlighted={isShortcutActive('V')}
          />

          {/* Draw Tool */}
          <ToolButton
            label={isCollapsed ? "" : getTooltipWithShortcut("draw")}
            icon={Pencil}
            onclick={handleDrawMode}
            isActive={canvasState.mode === CanvasMode.Draw}
            isHighlighted={isShortcutActive('P')}
          />
          <ToolButton
            label={isCollapsed ? "" : getTooltipWithShortcut("ai")}
            icon={BotMessageSquare}
            onclick={handleTextAi}
            isActive={canvasState.mode === CanvasMode.AiNote || 
              (canvasState.mode === CanvasMode.Shapes && canvasState.shape === ShapeType.AiNote)}
            isHighlighted={isShortcutActive('A')}
          />

          {/* Text Tool */}
          <ToolButton
            label={isCollapsed ? "" : getTooltipWithShortcut("text")}
            icon={Type}
            onclick={handleTextMode}
            isActive={canvasState.mode === CanvasMode.Text || 
              (canvasState.mode === CanvasMode.Shapes && canvasState.shape === ShapeType.Text)}
            isHighlighted={isShortcutActive('T')}
          />
          <ToolButton
            label={isCollapsed ? "" : getTooltipWithShortcut("note")}
            icon={StickyNote}
            onclick={handleStickMode}
            isActive={canvasState.mode === CanvasMode.StickyNote || 
              (canvasState.mode === CanvasMode.Shapes && canvasState.shape === ShapeType.StickyNote)}
            isHighlighted={isShortcutActive('N')}
          />

          {/* Image Tool */}
          <ToolButton
            label={isCollapsed ? "" : getTooltipWithShortcut("image")}
            icon={FileImage}
            onclick={handleNoteMode}
            isActive={canvasState.mode === CanvasMode.Note || 
              (canvasState.mode === CanvasMode.Shapes && canvasState.shape === ShapeType.Note)}
            isHighlighted={isShortcutActive('I')}
          />

          {/* Erase Tool */}
          <ToolButton
            label={isCollapsed ? "" : getTooltipWithShortcut("erase")}
            icon={Eraser}
            onclick={handleEraseMode}
            isActive={canvasState.mode === CanvasMode.Erase}
            isHighlighted={isShortcutActive('E')}
          />

          {/* Shape Dropdown */}
          <div className="relative" ref={shapeMenuRef}>
            <ToolButton
              label={isCollapsed ? "" : getTooltipWithShortcut("shapes")}
              icon={RectangleEllipsis}
              onclick={handleShapeClick}
              isActive={canvasState.mode === CanvasMode.Shapes && !canvasState.shape}
              isHighlighted={isShortcutActive('Shift+S')}
            />
            {showShapeMenu && (
              <div className="absolute left-full top-0 bg-white rounded-lg shadow-lg p-2 flex flex-col gap-2 z-50 ml-4 border border-gray-200 w-auto">
                <div className="text-xs text-gray-500 px-1">Shapes</div>
                <ToolButton
                  label="Rectangle"
                  icon={Square}
                  onclick={() => selectShape(ShapeType.Rectangle)}
                  isActive={
                    canvasState.mode === CanvasMode.Shapes &&
                    canvasState.shape === ShapeType.Rectangle
                  }
                  isHighlighted={isShortcutActive('1')}
                >
                  {!isCollapsed && <ShortcutPill shortcut="1" />}
                </ToolButton>
                <ToolButton
                  label="Circle"
                  icon={Circle}
                  onclick={() => selectShape(ShapeType.Ellipse)}
                  isActive={
                    canvasState.mode === CanvasMode.Shapes &&
                    canvasState.shape === ShapeType.Ellipse
                  }
                  isHighlighted={isShortcutActive('2')}
                >
                  {!isCollapsed && <ShortcutPill shortcut="2" />}
                </ToolButton>
                <ToolButton
                  label="Line"
                  icon={LineChart}
                  onclick={() => selectShape(ShapeType.Line)}
                  isActive={
                    canvasState.mode === CanvasMode.Shapes &&
                    canvasState.shape === ShapeType.Line
                  }
                  isHighlighted={isShortcutActive('3')}
                >
                  {!isCollapsed && <ShortcutPill shortcut="3" />}
                </ToolButton>
                <ToolButton
                  label="Diamond"
                  icon={Diamond}
                  onclick={() => selectShape(ShapeType.Diamond)}
                  isActive={
                    canvasState.mode === CanvasMode.Shapes &&
                    canvasState.shape === ShapeType.Diamond
                  }
                  isHighlighted={isShortcutActive('4')}
                >
                  {!isCollapsed && <ShortcutPill shortcut="4" />}
                </ToolButton>
                <ToolButton
                  label="Triangle"
                  icon={Triangle}
                  onclick={() => selectShape(ShapeType.Triangle)}
                  isActive={
                    canvasState.mode === CanvasMode.Shapes &&
                    canvasState.shape === ShapeType.Triangle
                  }
                  isHighlighted={isShortcutActive('5')}
                >
                  {!isCollapsed && <ShortcutPill shortcut="5" />}
                </ToolButton>
                <ToolButton
                  label="Polygon"
                  icon={Hexagon}
                  onclick={() => selectShape(ShapeType.Hexagon)}
                  isActive={
                    canvasState.mode === CanvasMode.Shapes &&
                    canvasState.shape === ShapeType.Hexagon
                  }
                  isHighlighted={isShortcutActive('6')}
                >
                  {!isCollapsed && <ShortcutPill shortcut="6" />}
                </ToolButton>
              </div>
            )}
          </div>
        </div>
        
        {/* Actions Section */}
        <div className="flex flex-col gap-2">
          {/* Undo */}
          <ToolButton
            label={isCollapsed ? "" : getTooltipWithShortcut("undo")}
            icon={Undo2}
            onclick={handleUndo}
            isActive={false}
            isDisabled={!canundo}
            isHighlighted={isShortcutActive('Ctrl+Z')}
          />

          {/* Redo */}
          <ToolButton
            label={isCollapsed ? "" : getTooltipWithShortcut("redo")}
            icon={Redo2}
            onclick={handleRedo}
            isActive={false}
            isDisabled={!canredo}
            isHighlighted={isShortcutActive('Ctrl+Y')}
          />

          {/* Clear Board */}
          <ToolButton
            label={isCollapsed ? "" : "Clear Board"}
            icon={Trash2}
            onclick={onClear}
            isActive={false}
          />

          {/* Save Board */}
          <ToolButton
            label={isCollapsed ? "" : "Save Board"}
            icon={Save}
            onclick={handleSaveBoard}
            isActive={false}
          />
          
          {/* Help/Shortcuts */}
          <ToolButton
            label={isCollapsed ? "" : getTooltipWithShortcut("help")}
            icon={Info}
            onclick={() => setShowShortcutsModal(true)}
            isActive={false}
            isHighlighted={isShortcutActive('Shift+Alt+?')}
          />
        </div>
      </div>
      
      {/* Shortcuts Modal */}
      {showShortcutsModal && <ShortcutsModal />}
      
      {/* Visual Feedback for Active Shortcut */}
      {activeShortcut && !isInTextEditingMode() && (
        <div className="fixed bottom-3 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-80 text-white px-4 py-1 rounded-full z-50 transition-all duration-300 flex items-center gap-2">
          <span className="font-medium">Shortcut: </span>
          <span className="bg-white text-black px-2 py-0.5 rounded font-mono text-sm">
            {activeShortcut}
          </span>
        </div>
      )}
    </>
  )}