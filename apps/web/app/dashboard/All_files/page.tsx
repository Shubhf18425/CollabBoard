"use client"
import axios from 'axios';
import { useUser } from '@clerk/nextjs'
import React, { useEffect, useState } from 'react';
import { FiSearch, FiX, FiGrid, FiClipboard, FiEdit2, FiShare2, FiTrash2 } from 'react-icons/fi';
import { liveblocks } from '../../selfBoard/[[...selfBoard]]/_components/liveblock';

interface BoardInter {
  id: string;
  title: string;
  authorId: string;
  roomId?: string;
}

export default function Page() {
  const [boards, setBoard] = useState<BoardInter[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isEditPopupOpen, setIsEditPopupOpen] = useState(false);
  const [currentBoard, setCurrentBoard] = useState<BoardInter | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const { user } = useUser();

  useEffect(() => {
    const fetchBoard = async () => {
      setIsLoading(true);
      try {
        const board = await axios.get(`${process.env.NEXT_PUBLIC_BackendURL}/board/getBoards/?Id=${user?.id}&search=${input}`);
        setBoard(board.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }
    
    const debounce = setTimeout(() => {
      if (user?.id) {
        fetchBoard();
      }
    }, 300);
    
    return () => clearTimeout(debounce);
  }, [input, user?.id]);

  const Redirect = async({ id }: { id: string }) => {
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BackendURL}/board/getId/?search=${id}`);
      const RoomId = response.data.data[0].roomId;
      window.location.replace(`/selfBoard/${RoomId}`);
    } catch (error) {
      console.error("Error redirecting to board:", error);
    }
  }

  const openEditPopup = (e: React.MouseEvent, board: BoardInter) => {
    e.stopPropagation();
    setCurrentBoard(board);
    setEditTitle(board.title);
    setIsEditPopupOpen(true);
  }

  const closeEditPopup = () => {
    setIsEditPopupOpen(false);
    setCurrentBoard(null);
  }

  const updateBoardTitle = async () => {
    if (!currentBoard) return;
    
    try {
      await axios.put(`${process.env.NEXT_PUBLIC_BackendURL}/board/updateBoard/${currentBoard.id}`, {
        id: currentBoard.id,
        title: editTitle,
        authorId: user?.id
      });
      
      // Update the board title in the local state
      setBoard(boards.map(board => 
        board.id === currentBoard.id ? {...board, title: editTitle} : board
      ));
      
      closeEditPopup();
    } catch (error) {
      console.error("Error updating board title:", error);
    }
  }

  const deleteBoard = async () => {
    if (!currentBoard) return;
    
    try {
      setIsDeleting(true);
      
      await axios.delete(`${process.env.NEXT_PUBLIC_BackendURL}/board/deleteBoard/${currentBoard.id}`, {
        data: { authorId: user?.id }
      });
      await liveblocks.deleteRoom(`${currentBoard.roomId}`);
      setBoard(boards.filter(board => board.id !== currentBoard.id));
      closeEditPopup();
    } catch (error) {
      console.error("Error deleting board:", error);
    } finally {
      setIsDeleting(false);
    }
  }

  const shareBoard = async () => {
    if (!currentBoard) return;
    
    try {
      const response = await axios.get(`${process.env.NEXT_PUBLIC_BackendURL}/board/getId/?search=${currentBoard.id}`);
      const shareLink = `${response.data.data[0].roomId}`;
      
      await navigator.clipboard.writeText(shareLink);
      alert("Share link copied to clipboard!");
    } catch (error) {
      console.error("Error sharing board:", error);
    }
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="sticky top-0 bg-white dark:bg-gray-800 z-10 p-5 shadow-md">
        <div className="max-w-5xl mx-auto">
          <h1 className="md:text-3xl text-xl font-bold text-amber-500  dark:text-white mb-4">Your Boards</h1>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="h-5 w-5 text-gray-400" />
            </div>
            <input
              className="w-full bg-gray-50 dark:bg-gray-700 placeholder:text-gray-400 text-gray-800 dark:text-white text-base border border-gray-200 dark:border-gray-600 rounded-lg pl-10 pr-10 py-3 transition duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
              placeholder="Search boards by name..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            {input && (
              <button 
                onClick={() => setInput("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                <FiX className="h-5 w-5 text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>
        </div>
      </div>
      
      {/* Board Content */}
      <div className="flex-1 overflow-auto p-5">
        <div className="max-w-5xl mx-auto">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-gray-100 dark:bg-gray-700 rounded-lg h-40 animate-pulse"></div>
              ))}
            </div>
          ) : boards.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-5">
              {boards.map((board) => (
                <div 
                  key={board.id} 
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700 overflow-hidden"
                >
                  <div 
                    onClick={() => Redirect({id: board.id})}
                    className="w-full h-full cursor-pointer p-6"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-md bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mr-3">
                          <FiClipboard className="h-5 w-5 text-blue-500" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-white truncate">
                          {board.title || "Untitled Board"}
                        </h3>
                      </div>
                      <button 
                        onClick={(e) => openEditPopup(e, board)}
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <FiEdit2 className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-700 mb-4">
                <FiGrid className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-medium text-gray-900 dark:text-white">No boards found</h3>
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                {input ? `No results matching "${input}"` : "Create a board to get started"}
              </p>
            </div>
          )}
        </div>
      </div>
      {isEditPopupOpen && (
        <div className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl dark:bg-gray-800 shadow-xl max-w-md w-full animate-fade-in">
            <div className="p-5 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Edit Board</h3>
            </div>
            
            <div className="p-5">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Board Name
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white border border-gray-200 dark:border-gray-600 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter board name"
                />
              </div>
              
              <button
                onClick={shareBoard}
                className="w-full mb-3 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-white py-2 px-4 rounded-lg transition-colors"
              >
                <FiShare2 className="h-4 w-4" />
                Share Board
              </button>
              
              <button
                onClick={deleteBoard}
                disabled={isDeleting}
                className="w-full flex items-center justify-center gap-2 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 py-2 px-4 rounded-lg transition-colors"
              >
                <FiTrash2 className="h-4 w-4" />
                {isDeleting ? "Deleting..." : "Delete Board"}
              </button>
            </div>
            
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
              <button
                onClick={closeEditPopup}
                className="py-2 px-4 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={updateBoardTitle}
                className="py-2 px-4 bg-gradient-to-b from-purple-900 to-blue-900 text-white rounded-lg transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}