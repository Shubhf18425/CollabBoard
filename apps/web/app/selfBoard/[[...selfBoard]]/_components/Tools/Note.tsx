"use client";

import { Kalam } from "next/font/google";
import { NoteLayer } from "../../../../../types/canvas";
import { useRef, useState, useEffect } from "react";
import { useMutation, useStorage } from "@liveblocks/react";
import Image from "next/image";
import { 
  ImageIcon, 
  X, 
  Trash, 
  Search, 
  Upload, 
  ChevronDown, 
  ChevronUp, 
  Loader,
  PlusCircle,
  FileIcon,
  FileText,
  Maximize2,
  Minimize2,
  Download,
  FilePlus
} from "lucide-react";

const font = Kalam({
  subsets: ["latin"],
  weight: ["400"]
});

interface NoteProps {
  id: string;
  layer: NoteLayer;
  onPointerDown: (e: React.PointerEvent) => void;
  selectionColor?: string;
}

interface ImageData {
  url: string;
  alt: string;
  source?: 'local' | 'unsplash';
}

interface DocumentData {
  id: string;
  url: string;
  name: string;
  type: string;
  size?: number;
}

export const Note = ({
  id,
  layer,
  onPointerDown,
  selectionColor
}: NoteProps) => {
  const { x, y, width, height, rotation = 0 } = layer;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // Check if storage is ready
  const storageIsReady = useStorage((root) => !!root);
  
  // Safely get images & documents from layer or default to empty array
  const layerImages = layer.images || [];
  //@ts-expect-error
  const layerDocuments = layer.documents || [];
  
  const [showToolbar, setShowToolbar] = useState(false);
  const [noteImages, setNoteImages] = useState<ImageData[]>(layerImages);
  const [noteDocuments, setNoteDocuments] = useState<DocumentData[]>(layerDocuments);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);
  const [selectedDocumentIndex, setSelectedDocumentIndex] = useState<number | null>(null);
  const [showMediaOptions, setShowMediaOptions] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ImageData[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showMediaPanel, setShowMediaPanel] = useState(true);
  const [pendingImagesUpdate, setPendingImagesUpdate] = useState<ImageData[] | null>(null);
  const [pendingDocumentsUpdate, setPendingDocumentsUpdate] = useState<DocumentData[] | null>(null);
  const [imageViewMode, setImageViewMode] = useState<'grid' | 'fullsize'>('grid');
  const [currentFullsizeIndex, setCurrentFullsizeIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'images' | 'documents'>('images');
  const [openDocPreview, setOpenDocPreview] = useState<DocumentData | null>(null);
  
  const centerX = x + width / 2;
  const centerY = y + height / 2;

  useEffect(() => {
    // Update local state if images prop changes
    if (layer.images && Array.isArray(layer.images)) {
      setNoteImages(layer.images);
    }
    
    if (layer.media && Array.isArray(layer.media)) {
      //@ts-expect-error
      setNoteDocuments(layer.media);
    }
  }, [layer.images, layer.media]);

  // Define mutation functions only when storage is ready
  const updateImages = useMutation(
    ({ storage }, newImages: ImageData[]) => {
      try {
        const liveLayer = storage.get("layers");
        if (liveLayer && liveLayer.get(id)) {
          //@ts-expect-error
          liveLayer.get(id)?.set("images", newImages);
        }
      } catch (error) {
        console.error("Error updating images:", error);
      }
    },
    [id]
  );
  
  const updateDocuments = useMutation(
    ({ storage }, newDocuments: DocumentData[]) => {
      try {
        const liveLayer = storage.get("layers");
        if (liveLayer && liveLayer.get(id)) {
          //@ts-expect-error
          liveLayer.get(id)?.set("media", newDocuments);
        }
      } catch (error) {
        console.error("Error updating documents:", error);
      }
    },
    [id]
  );

  // Effect to process pending updates when storage becomes ready
  useEffect(() => {
    if (storageIsReady && pendingImagesUpdate !== null) {
      updateImages(pendingImagesUpdate);
      setPendingImagesUpdate(null);
    }
    
    if (storageIsReady && pendingDocumentsUpdate !== null) {
      updateDocuments(pendingDocumentsUpdate);
      setPendingDocumentsUpdate(null);
    }
  }, [storageIsReady, pendingImagesUpdate, pendingDocumentsUpdate, updateImages, updateDocuments]);

  // Safe update function that checks if storage is ready
  const safeUpdateImages = (newImages: ImageData[]) => {
    if (storageIsReady) {
      updateImages(newImages);
    } else {
      setPendingImagesUpdate(newImages);
    }
  };
  
  const safeUpdateDocuments = (newDocuments: DocumentData[]) => {
    if (storageIsReady) {
      updateDocuments(newDocuments);
    } else {
      setPendingDocumentsUpdate(newDocuments);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const files = e.target.files;
      if (!files || files.length === 0) return;
  
      const newImages: ImageData[] = [];
      
      const readFile = (file: File): Promise<string> => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });
      };
  
      (async () => {
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          if (file) {
            const base64 = await readFile(file);
          
          newImages.push({
            url: base64, // Base64 string
            alt: file.name || `Image ${noteImages.length + i + 1}`,
            source: 'local'
          });
        }
  
        const updatedImages = [...noteImages, ...newImages];
        setNoteImages(updatedImages);
        safeUpdateImages(updatedImages);
        setShowMediaOptions(false);
        
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }})();
    } catch (error) {
      console.error("Error handling image upload:", error);
      setShowMediaOptions(false);
    }
  };
  
  const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const files = e.target.files;
      if (!files || files.length === 0) return;
  
      const newDocuments: DocumentData[] = [];
      
      const readFile = (file: File): Promise<string> => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => {
            // Make sure we have a valid data URL that can be shared
            const result = e.target?.result as string;
            resolve(result);
          };
          reader.readAsDataURL(file);
        });
      };
  
      (async () => {
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          //@ts-expect-error
          const base64 = await readFile(file);
          
          newDocuments.push({
            url: base64,
            //@ts-expect-error
            name: file.name || `Document ${noteDocuments.length + i + 1}`,
            //@ts-expect-error
            type: file.type,
            //@ts-expect-error
            size: file.size,
            id: `doc-${Date.now()}-${i}`
          });
        }
  
        const updatedDocuments = [...noteDocuments, ...newDocuments];
        setNoteDocuments(updatedDocuments);
        safeUpdateDocuments(updatedDocuments);
        setShowMediaOptions(false);
        setActiveTab('documents');
        
        if (docInputRef.current) {
          docInputRef.current.value = '';
        }
      })();
    } catch (error) {
      console.error("Error handling document upload:", error);
      setShowMediaOptions(false);
    }
  };
  useEffect(() => {
    // This ensures our local state matches Liveblocks whenever layer.documents changes
    if (layer.media && JSON.stringify(layer.media) !== JSON.stringify(noteDocuments)) {
      console.log("Syncing documents from storage", layer.media);
      //@ts-expect-error
      setNoteDocuments(layer.media);
    }
  }, [layer.media]);
  const searchUnsplashImages = async () => {
    if (!searchQuery.trim()) return;
    
    try {
      setIsSearching(true);
      
      const response = await fetch(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(searchQuery)}&per_page=8&client_id=${process.env.NEXT_PUBLIC_IMAGE}`);
      const data = await response.json();
      
      // Transform the API response to your ImageData format
      const results: ImageData[] = data.results.map((result: any) => ({
        url: result.urls.regular,
        alt: result.alt_description || `${searchQuery} image`,
        source: 'unsplash'
      }));
      
      setSearchResults(results);
      setShowSearchResults(true);
    } catch (error) {
      console.error("Error searching images:", error);
      // Fallback to demo data if API fails
      const demoResults: ImageData[] = Array(6).fill(null).map((_, i) => ({
        url: `/api/placeholder/400/320?text=${encodeURIComponent(`${searchQuery} ${i+1}`)}`,
        alt: `${searchQuery} image ${i+1}`,
        source: 'unsplash'
      }));
      setSearchResults(demoResults);
      setShowSearchResults(true);
    } finally {
      setIsSearching(false);
    }
  };

  const addImageFromSearch = (image: ImageData) => {
    const updatedImages = [...noteImages, image];
    setNoteImages(updatedImages);
    safeUpdateImages(updatedImages);
    setShowSearchResults(false);
    setSearchQuery("");
  };

  const removeImage = (index: number, e?: React.MouseEvent) => {
    try {
      if (e) {
        e.stopPropagation();
      }
      
      if (index >= 0 && index < noteImages.length) {
        const updatedImages = [...noteImages];
        updatedImages.splice(index, 1);
        setNoteImages(updatedImages);
        safeUpdateImages(updatedImages);
        setSelectedImageIndex(null);
        
        // Update fullsize index if needed
        if (imageViewMode === 'fullsize') {
          if (updatedImages.length === 0) {
            setImageViewMode('grid');
          } else if (currentFullsizeIndex >= updatedImages.length) {
            setCurrentFullsizeIndex(updatedImages.length - 1);
          }
        }
      }
    } catch (error) {
      console.error("Error removing image:", error);
    }
  };
  
  const removeDocument = (index: number, e?: React.MouseEvent) => {
    try {
      if (e) {
        e.stopPropagation();
      }
      
      if (index >= 0 && index < noteDocuments.length) {
        const updatedDocuments = [...noteDocuments];
        updatedDocuments.splice(index, 1);
        setNoteDocuments(updatedDocuments);
        safeUpdateDocuments(updatedDocuments);
        setSelectedDocumentIndex(null);
        
        // Close preview if open
        if (openDocPreview && noteDocuments[index] === openDocPreview) {
          setOpenDocPreview(null);
        }
      }
    } catch (error) {
      console.error("Error removing document:", error);
    }
  };

  const handleToolbarClick = (e: React.MouseEvent) => {
    // Prevent the click from triggering the note's onPointerDown
    e.stopPropagation();
  };

  const openFileDialog = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };
  
  const openDocDialog = () => {
    if (docInputRef.current) {
      docInputRef.current.click();
    }
  };

  const navigateFullsizeImage = (direction: 'next' | 'prev') => {
    if (noteImages.length === 0) return;
    
    let newIndex = currentFullsizeIndex;
    if (direction === 'next') {
      newIndex = (currentFullsizeIndex + 1) % noteImages.length;
    } else {
      newIndex = (currentFullsizeIndex - 1 + noteImages.length) % noteImages.length;
    }
    
    setCurrentFullsizeIndex(newIndex);
  };
  
  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };
  
  const getDocumentIcon = (type: string) => {
    const mimeType = type.toLowerCase();
    
    if (mimeType.includes('pdf')) {
      return <FileText size={24} className="text-red-500" />;
    } else if (mimeType.includes('word') || mimeType.includes('document')) {
      return <FileText size={24} className="text-blue-500" />;
    } else if (mimeType.includes('sheet') || mimeType.includes('excel')) {
      return <FileText size={24} className="text-green-500" />;
    } else if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) {
      return <FileText size={24} className="text-orange-500" />;
    } else if (mimeType.includes('text')) {
      return <FileText size={24} className="text-gray-500" />;
    } else {
      return <FileIcon size={24} className="text-gray-500" />;
    }
  };
  
  const downloadDocument = (doc: DocumentData) => {
    // Create an anchor element and dispatch a click event
    const link = document.createElement('a');
    link.href = doc.url;
    link.download = doc.name;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <g
      transform={`rotate(${rotation} ${centerX} ${centerY})`}
      onPointerDown={onPointerDown}
      onMouseEnter={() => setShowToolbar(true)}
      onMouseLeave={() => {
        setShowToolbar(false);
        setShowMediaOptions(false);
        setShowSearchResults(false);
      }}
    >
      <foreignObject
        x={x}
        y={y}
        height={height}
        width={width}
        style={{
          outline: selectionColor ? `2px solid ${selectionColor}` : "none",
        }}
      >
        <div
          className={`${font.className} relative bg-yellow-50 h-full rounded-md shadow-md overflow-hidden flex flex-col`}
        >
          {/* Main toolbar */}
          {showToolbar && (
            <div 
              className="absolute top-2 right-2 bg-white rounded-md shadow-md z-10 flex space-x-1 p-1"
              onClick={handleToolbarClick}
            >
              <button
                onClick={() => setShowMediaOptions(!showMediaOptions)}
                className="bg-gray-100 hover:bg-gray-200 p-1 rounded-md transition-colors relative"
                title="Add media"
              >
                <PlusCircle size={16} className="text-gray-700" />
              </button>
              
              {activeTab === 'images' && selectedImageIndex !== null && (
                <button
                  onClick={() => removeImage(selectedImageIndex)}
                  className="bg-red-50 hover:bg-red-100 p-1 rounded-md transition-colors"
                  title="Remove selected image"
                >
                  <Trash size={16} className="text-red-600" />
                </button>
              )}
              
              {activeTab === 'documents' && selectedDocumentIndex !== null && (
                <button
                  onClick={() => removeDocument(selectedDocumentIndex)}
                  className="bg-red-50 hover:bg-red-100 p-1 rounded-md transition-colors"
                  title="Remove selected document"
                >
                  <Trash size={16} className="text-red-600" />
                </button>
              )}

              {activeTab === 'images' && noteImages.length > 0 && (
                <>
                  <button
                    onClick={() => setImageViewMode(imageViewMode === 'grid' ? 'fullsize' : 'grid')}
                    className="bg-gray-100 hover:bg-gray-200 p-1 rounded-md transition-colors"
                    title={imageViewMode === 'grid' ? "View full size" : "View grid"}
                  >
                    {imageViewMode === 'grid' ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
                  </button>
                </>
              )}
              
              {(noteImages.length > 0 || noteDocuments.length > 0) && (
                <button
                  onClick={() => setShowMediaPanel(!showMediaPanel)}
                  className="bg-gray-100 hover:bg-gray-200 p-1 rounded-md transition-colors"
                  title={showMediaPanel ? "Hide media" : "Show media"}
                >
                  {showMediaPanel ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
              )}
            </div>
          )}

          {/* Media options dropdown */}
          {showMediaOptions && (
            <div 
              className="absolute top-12 right-2 bg-white rounded-md shadow-md z-20 p-2 w-64"
              onClick={handleToolbarClick}
            >
              <div className="flex flex-col space-y-2">
                <button
                  onClick={openFileDialog}
                  className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 p-2 rounded-md transition-colors w-full"
                >
                  <ImageIcon size={16} />
                  <span>Upload images</span>
                </button>
                
                <button
                  onClick={openDocDialog}
                  className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 p-2 rounded-md transition-colors w-full"
                >
                  <FilePlus size={16} />
                  <span>Upload documents</span>
                </button>
                
                <div className="border-t border-gray-200 pt-2">
                  <div className="flex space-x-1">
                    <input
                      ref={searchInputRef}
                      type="text"
                      placeholder="Search images..."
                      className="flex-1 p-2 border border-gray-300 rounded-md text-sm"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && searchUnsplashImages()}
                    />
                    <button 
                      onClick={searchUnsplashImages}
                      className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-md"
                      disabled={isSearching}
                    >
                      {isSearching ? <Loader size={16} className="animate-spin" /> : <Search size={16} />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Search web images</p>
                </div>
              </div>
            </div>
          )}

          {/* Search results */}
          {showSearchResults && (
            <div 
              className="absolute top-12 right-2 bg-white rounded-md shadow-md z-20 p-2 w-72"
              onClick={handleToolbarClick}
            >
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-medium">Search results</h3>
                <button 
                  onClick={() => setShowSearchResults(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={16} />
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                {searchResults.map((img, index) => (
                  <div 
                    key={index} 
                    className="relative cursor-pointer rounded-md overflow-hidden hover:opacity-80 transition-opacity"
                    onClick={() => addImageFromSearch(img)}
                  >
                    <div className="relative h-24 w-full">
                      <Image
                        src={img.url}
                        alt={img.alt}
                        fill
                        sizes="150px"
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              
              {searchResults.length === 0 && !isSearching && (
                <p className="text-center text-gray-500 py-4">No results found</p>
              )}
              
              {isSearching && (
                <div className="flex justify-center items-center py-8">
                  <Loader size={24} className="animate-spin text-blue-500" />
                </div>
              )}
            </div>
          )}

          {/* Hidden file inputs */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageUpload}
            accept="image/*"
            multiple
            className="hidden"
          />
          
          <input
            type="file"
            ref={docInputRef}
            onChange={handleDocumentUpload}
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.rtf"
            multiple
            className="hidden"
          />

          {/* Tab navigation - only show if there are any media items */}
          {(noteImages.length > 0 || noteDocuments.length > 0) && showMediaPanel && (
            <div className="flex border-b border-gray-200">
              <button
                className={`flex-1 py-2 px-4 text-sm font-medium ${
                  activeTab === 'images' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'
                }`}
                onClick={() => setActiveTab('images')}
              >
                Images ({noteImages.length})
              </button>
              <button
                className={`flex-1 py-2 px-4 text-sm font-medium ${
                  activeTab === 'documents' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'
                }`}
                onClick={() => setActiveTab('documents')}
              >
                Documents ({noteDocuments.length})
              </button>
            </div>
          )}

          {/* Main content area */}
          <div className="flex-1 overflow-hidden flex flex-col">
            {/* Document preview overlay */}
            {openDocPreview && (
              <div className="absolute inset-0 bg-white z-30 flex flex-col">
                <div className="flex items-center justify-between p-2 bg-gray-100 border-b">
                  <h3 className="font-medium text-sm truncate flex-1">{openDocPreview.name}</h3>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => downloadDocument(openDocPreview)}
                      className="bg-blue-500 hover:bg-blue-600 text-white p-1 rounded-md"
                      title="Download"
                    >
                      <Download size={16} />
                    </button>
                    <button
                      onClick={() => setOpenDocPreview(null)}
                      className="bg-gray-200 hover:bg-gray-300 p-1 rounded-md"
                      title="Close"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
                <div className="flex-1 overflow-auto p-2">
                  {openDocPreview.type.includes('pdf') ? (
                    <iframe 
                      src={openDocPreview.url} 
                      className="w-full h-full" 
                      title={openDocPreview.name}
                    />
                  ) : openDocPreview.type.includes('image') ? (
                    <div className="h-full flex items-center justify-center">
                      <div className="relative max-w-full max-h-full">
                        <Image
                          src={openDocPreview.url}
                          alt={openDocPreview.name}
                          width={500}
                          height={500}
                          style={{ objectFit: "contain", maxHeight: "100%", maxWidth: "100%" }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full flex-col">
                      {getDocumentIcon(openDocPreview.type)}
                      <p className="mt-2 text-gray-500">Preview not available</p>
                      <button
                        onClick={() => downloadDocument(openDocPreview)}
                        className="mt-2 bg-blue-500 hover:bg-blue-600 text-white py-1 px-3 rounded-md text-sm"
                      >
                        Download File
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Empty state */}
            {noteImages.length === 0 && noteDocuments.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center p-4 text-gray-400">
                  <div className="flex justify-center space-x-4">
                    <button
                      onClick={openFileDialog}
                      className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                    >
                      <ImageIcon size={32} className="mb-2 text-blue-500" />
                      <p>Add Images</p>
                    </button>
                    
                    <button
                      onClick={openDocDialog}
                      className="flex flex-col items-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
                    >
                      <FileText size={32} className="mb-2 text-blue-500" />
                      <p>Add Documents</p>
                    </button>
                  </div>
                </div>
              </div>
            ) : showMediaPanel ? (
              <>
                {/* Images tab content */}
                {activeTab === 'images' && (
                  <div className="flex-1 overflow-auto">
                    {imageViewMode === 'grid' ? (
                      <div className="p-2 flex flex-wrap gap-2 content-start w-full">
                        {noteImages.map((img, index) => (
                          <div 
                            key={index} 
                            className={`relative cursor-pointer rounded-md overflow-hidden group ${
                              selectedImageIndex === index ? 'ring-2 ring-blue-500' : ''
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedImageIndex(index === selectedImageIndex ? null : index);
                            }}
                          >
                            <div className="relative h-24 w-32">
                              <Image
                                src={img.url}
                                alt={img.alt}
                                fill
                                sizes="128px"
                                style={{ objectFit: "cover" }}
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity flex items-center justify-center">
                                <button 
                                  onClick={(e) => removeImage(index, e)}
                                  className="opacity-0 group-hover:opacity-100 bg-red-500 text-white rounded-full p-1 transition-opacity"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            </div>
                            {img.source && (
                              <div className="absolute bottom-0 right-0 bg-black bg-opacity-50 text-white text-xs p-0.5 rounded-tl-md">
                                {img.source === 'unsplash' ? 'Web' : 'Local'}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="relative w-full h-full flex items-center justify-center">
                        {noteImages.length > 0 && noteImages[currentFullsizeIndex] && (
                          <>
                            <div className="relative w-full h-full">
                              <Image
                                src={noteImages[currentFullsizeIndex].url}
                                alt={noteImages[currentFullsizeIndex].alt}
                                fill
                                sizes="100vw"
                                style={{ objectFit: "contain" }}
                              />
                            </div>
                            
                            {/* Navigation controls for fullsize view */}
                            <div className="absolute bottom-2 left-0 right-0 flex justify-center items-center space-x-2">
                              <button 
                                onClick={() => navigateFullsizeImage('prev')}
                                className="bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full p-1"
                              >
                                <ChevronDown className="rotate-90" size={20} />
                              </button>
                              <span className="bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-md">
                                {currentFullsizeIndex + 1} / {noteImages.length}
                              </span>
                              <button 
                                onClick={() => navigateFullsizeImage('next')}
                                className="bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full p-1"
                              >
                                <ChevronDown className="rotate-270" size={20} />
                              </button>
                            </div>
                            
                            {/* Delete button for fullsize view */}
                            <button 
                              onClick={() => removeImage(currentFullsizeIndex)}
                              className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1"
                            >
                              <Trash size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                )}
                
                {/* Documents tab content */}
                {activeTab === 'documents' && (
                  <div className="flex-1 overflow-auto p-2">
                    <div className="space-y-2">
                      {noteDocuments.map((doc, index) => (
                        <div 
                          key={index} 
                          className={`flex items-center p-2 rounded-md cursor-pointer ${
                            selectedDocumentIndex === index ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-100 border border-transparent'
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDocumentIndex(index === selectedDocumentIndex ? null : index);
                          }}
                        >
                          {getDocumentIcon(doc.type)}
                          <div className="ml-3 flex-1 min-w-0">
                            <div className="font-medium text-sm truncate">{doc.name}</div>
                            <div className="text-xs text-gray-500">
                              {doc.size ? formatFileSize(doc.size) : ''}
                            </div>
                          </div>
                          <div className="flex space-x-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenDocPreview(doc);
                              }}
                              className="bg-gray-100 hover:bg-gray-200 p-1 rounded-md"
                              title="Preview"
                            >
                              <Search size={16} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                downloadDocument(doc);
                              }}
                              className="bg-blue-50 hover:bg-blue-100 p-1 rounded-md"
                              title="Download"
                            >
                              <Download size={16} />
                            </button>
                            <button
                              onClick={(e) => removeDocument(index, e)}
                              className="bg-red-50 hover:bg-red-100 p-1 rounded-md"
                              title="Delete"
                            >
                              <Trash size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                      
                      {noteDocuments.length === 0 && (
                        <div className="text-center py-8 text-gray-400">
                          <FileText size={36} className="mx-auto mb-2" />
                          <p>No documents added yet</p>
                          <button
                            onClick={openDocDialog}
                            className="mt-2 text-blue-500 hover:text-blue-600 text-sm"
                          >
                            Upload documents
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="p-2 text-center text-sm text-gray-500">
                {(noteImages.length > 0 || noteDocuments.length > 0) && (
                  <p>Media panel hidden. Click to expand.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </foreignObject>
    </g>
  );
};