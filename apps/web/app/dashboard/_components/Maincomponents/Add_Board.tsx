"use client"
import { useState, useEffect } from "react";
import { BsPlusSquareFill, BsPin, BsPinFill, BsFilter } from "react-icons/bs";
import { FaUsers, FaTimes, FaRegClock, FaTags } from "react-icons/fa";
import { useUser } from '@clerk/nextjs';
import { useRouter } from "next/navigation";
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import Link from "next/link";

export default function Add_Board() {
    const { user } = useUser();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
    const [isBoardNameModalOpen, setIsBoardNameModalOpen] = useState(false);
    const [boardName, setBoardName] = useState("");
    const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
    const [boardCategory, setBoardCategory] = useState("SELF");
    const [filterCategory, setFilterCategory] = useState("ALL");
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    
    interface Board {
        id: number;
        roomId: string;
        title: string;
        updatedAt: string;
        isPinned: boolean;
        category: string;
    }
    
    const [recentBoards, setRecentBoards] = useState<Board[]>([]);
    const [filteredBoards, setFilteredBoards] = useState<Board[]>([]);
    const [pinnedBoards, setPinnedBoards] = useState<Board[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('recent'); // Toggle between 'recent' and 'pinned'
    const [showMoreRecent, setShowMoreRecent] = useState(false);
    const router = useRouter();

    const MAX_VISIBLE_BOARDS = 3;

    // Available categories
    const categories = [
        { value: "SELF", label: "Personal" },
        { value: "WORK", label: "Work" },
        { value: "EDUCATION", label: "Education" },
        { value: "PROJECT", label: "Project" },
        { value: "OTHER", label: "Other" }
    ];

    // Mock data for templates
    const templates = [
        { id: 1, name: "Todo", image: "./todo.png", category: "planning" },
        { id: 2, name: "Mind_Map", image: "./mind.png", category: "projects" },
        { id: 3, name: "Meeting_Notes", image: "./meeting.png", category: "bussiness" },
        { id: 4, name: "Flow_Chart", image: "./flow.png", category: "projects" },
        { id: 5, name: "Image_Doc", image: "./image_doc.png", category: "business" },
    ];

    // Fetch user's boards on component mount
    useEffect(() => {
        if (user?.id) {
            fetchUserBoards();
        }
    }, [user]);

    // Update filtered boards when filter category changes
    useEffect(() => {
        if (filterCategory === "ALL") {
            setFilteredBoards(recentBoards);
        } else {
            setFilteredBoards(recentBoards.filter(board => board.category === filterCategory));
        }
    }, [filterCategory, recentBoards]);

    // Function to fetch user's boards from the backend
    async function fetchUserBoards() {
        setIsLoading(true);
        try {
            const response = await axios.get(`${process.env.NEXT_PUBLIC_BackendURL}/board/getBoards/`, {
                params: {
                    Id: user?.id
                }
            });
            
            if (response.data?.data) {
                // Sort by most recently updated first
                const boards = response.data.data.sort((a:any, b:any) => 

                    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
                );
                const storedPins = JSON.parse(localStorage.getItem('pinnedBoards') || '[]');
                
                const boardsWithPinnedStatus = boards.map((board: { id: number; }) => ({
                    ...board,
                    isPinned: storedPins.includes(board.id)
                }));
                
                setRecentBoards(boardsWithPinnedStatus);
                setFilteredBoards(boardsWithPinnedStatus);
                setPinnedBoards(boardsWithPinnedStatus.filter((board: { isPinned: any; }) => board.isPinned));
            }
        } catch (error) {
            console.error("Error fetching boards:", error);
            toast.error("Failed to load your boards");
        } finally {
            setIsLoading(false);
        }
    }
    
    async function addTokenToBoard({roomId}: {roomId: string}) {
        try {
            const response = await axios.post(`${process.env.NEXT_PUBLIC_BackendURL}/live/api/liveblocks-auth`, {
                userId: user?.id,
                roomId: roomId,
            });
            if (response.data.error) {
                toast(response.data.error.message);
                return null;
            }
            localStorage.setItem('token', response.data.token);
            return response.data.token;
        } catch (error) {
            console.error("Error fetching Liveblocks token:", error);
            return null;
        }
    }
    
    const openBoardNameModal = (template: string | null | undefined = null) => {
        setSelectedTemplate(template);
        setBoardName(""); // Reset board name
        setBoardCategory("SELF"); // Reset to default category
        setIsBoardNameModalOpen(true);
    };

    const handleCreateBoard = async () => {
        if (!boardName.trim()) {
            toast.error("Please enter a board name");
            return;
        }

        try {
            toast.loading("Creating new board...");
            const response = await axios.post(`${process.env.NEXT_PUBLIC_BackendURL}/board/addBoard`, {
                authorId: user?.id,
                category: boardCategory,
                title: boardName.trim(),
            });
            toast.dismiss();
            
            if (response.data?.data?.id) {
                const roomId = response.data.data.roomId;
                await addTokenToBoard({ roomId });
                if (selectedTemplate) {
                    try {
                        toast.loading(`Applying ${selectedTemplate} template...`);
                        const templateResponse = await axios.post(`/api/templates`, {
                            roomId,
                            templateName: selectedTemplate,
                        });
                        
                        if (templateResponse.data?.error) {
                            throw new Error(templateResponse.data.error);
                        }
                    } catch (error) {
                        console.error("Error applying template:", error);
                        toast.error("Failed to apply template, but board was created");
                    }
                }
                
                toast.success("Board created successfully!");
                setIsBoardNameModalOpen(false);
                router.push(`/selfBoard/${roomId}`);
            } else {
                throw new Error("Invalid response data");
            }
        } catch (error) {
            toast.error("Failed to create board");
            console.log(error);
        }
    };

    function togglePinBoard(boardId:any) {
        // Update state
        const updatedBoards = recentBoards.map(board => 
            board.id === boardId ? {...board, isPinned: !board.isPinned} : board
        );
        setRecentBoards(updatedBoards);
        setPinnedBoards(updatedBoards.filter(board => board.isPinned));
        
        // Save pinned status to local storage
        const currentPins = JSON.parse(localStorage.getItem('pinnedBoards') || '[]');
        
        if (currentPins.includes(boardId)) {
            // Remove pin
            const updatedPins = currentPins.filter((id: any) => id !== boardId);
            localStorage.setItem('pinnedBoards', JSON.stringify(updatedPins));
            toast.success("Board unpinned!");
        } else {
            // Add pin
            currentPins.push(boardId);
            localStorage.setItem('pinnedBoards', JSON.stringify(currentPins));
            toast.success("Board pinned!");
        }
    }

    const JoinRoom = () => {
        const [roomCode, setRoomCode] = useState("");
        const [isJoining, setIsJoining] = useState(false);
    
        const handleJoin = async () => {
            if (!roomCode.trim()) {
                toast.error("Please enter a room code");
                return;
            }
            setIsJoining(true);
            toast.loading("Joining room...");
            const response_Token = await addTokenToBoard({ roomId: roomCode });
            setIsJoining(false);
            toast.dismiss();
            if (!response_Token) {
                toast.error("Invalid room code. No meeting exists");
            } else {
                toast.success("Joined successfully!");
                router.push(`/selfBoard/${roomCode}`);
            }
        };
    
        return (
            <div className="space-y-5 p-4">
                <h1 className="text-center font-bold text-2xl text-gray-800">Join Team Board</h1>
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Enter Room Code"
                        value={roomCode}
                        onChange={(e) => setRoomCode(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-purple-600 outline-none transition-all"
                    />
                    {roomCode && (
                        <button 
                            onClick={() => setRoomCode("")}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            <FaTimes />
                        </button>
                    )}
                </div>
                <button
                    onClick={handleJoin}
                    className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all font-bold flex items-center justify-center gap-2 shadow-lg"
                    disabled={isJoining}
                >
                    {isJoining ? "Connecting..." : "Join Room"}
                </button>
            </div>
        );
    };

    const BoardNameModal = () => {
        return (
            <div className="space-y-5 md:p-4 p-2">
                <h1 className="text-center font-bold text-2xl text-gray-800">Name Your Board</h1>
                
                {/* Board name input */}
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Enter Board Name"
                        value={boardName}
                        onChange={(e) => setBoardName(e.target.value)}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 outline-none transition-all"
                        autoFocus
                    />
                    {boardName && (
                        <button 
                            onClick={() => setBoardName("")}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                        >
                            <FaTimes />
                        </button>
                    )}
                </div>
                
                {/* Category selection */}
                <div>
                    <label className="block text-gray-700 font-medium mb-2">Category</label>
                    <div className="relative">
                        <select
                            value={boardCategory}
                            onChange={(e) => setBoardCategory(e.target.value)}
                            className="w-full px-4 py-3 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-blue-600 appearance-none outline-none transition-all"
                        >
                            {categories.map((category) => (
                                <option key={category.value} value={category.value}>
                                    {category.label}
                                </option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                            <svg className="h-5 w-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd"></path>
                            </svg>
                        </div>
                    </div>
                </div>
                
                <button
                    onClick={handleCreateBoard}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-800 text-white py-3 rounded-lg hover:from-blue-700 hover:to-blue-900 transition-all font-bold flex items-center justify-center gap-2 shadow-lg"
                >
                    Create Board
                </button>
                <div className="flex justify-center">
                    <button
                        onClick={() => setIsBoardNameModalOpen(false)}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        );
    };

    const TemplateGallery = () => {
        return (
            <div className="space-y-5 p-4">
                <h1 className="text-center font-bold text-2xl text-gray-800">Choose a Template</h1>
                <p className="text-center text-gray-600">Start with a pre-designed board template</p>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {templates.map(template => (
                        <div 
                            key={template.id}
                            className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-all transform hover:scale-105 cursor-pointer overflow-hidden"
                            onClick={() => {
                                setIsTemplatesOpen(false);
                                openBoardNameModal(template.name);
                            }}
                        >
                            <div className="h-24 bg-gray-100 overflow-hidden">
                                <img 
                                    src={template.image} 
                                    alt={template.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="p-3">
                                <h3 className="font-medium text-gray-800">{template.name}</h3>
                                <p className="text-xs text-gray-500">{template.category}</p>
                            </div>
                        </div>
                    ))}
                </div>
                
                <div className="flex justify-end mt-4">
                    <button
                        onClick={() => setIsTemplatesOpen(false)}
                        className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        );
    };

    // Format date to a more readable format
    const formatDate = ({dateString}:any) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    };

    // Get category label from value
    const getCategoryLabel = (categoryValue: string) => {
        const category = categories.find(cat => cat.value === categoryValue);
        return category ? category.label : categoryValue;
    };

    // Generate Board Card Component - reusable across tabs
    const BoardCard = ({ board }:any) => (
        <Link href={`/selfBoard/${board.roomId}`} key={board.id}>
            <div className={`border rounded-lg hover:shadow-md transition-all p-4 cursor-pointer 
                ${board.isPinned ? 'border-yellow-200 bg-yellow-50 hover:bg-white' : 'border-gray-200 bg-gray-50 hover:bg-white'} 
                relative`}>
                <button 
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        togglePinBoard(board.id);
                    }}
                    className={`absolute top-3 right-3 transition-colors ${board.isPinned ? 'text-yellow-500 hover:text-gray-400' : 'text-gray-400 hover:text-yellow-500'}`}
                    aria-label={board.isPinned ? "Unpin board" : "Pin board"}
                >
                    {board.isPinned ? <BsPinFill className="text-xl" /> : <BsPin className="text-xl" />}
                </button>

                <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-md flex items-center justify-center text-white font-bold
                        ${board.isPinned ? 'bg-gradient-to-br from-yellow-500 to-amber-600' : 'bg-gradient-to-br from-purple-500 to-indigo-600'}`}>
                        {board.title.charAt(0)}
                    </div>
                    <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{board.title}</h3>
                        <div className="flex items-center justify-between mt-1">
                            <div className="flex items-center text-xs text-gray-500">
                                <FaRegClock className="mr-1" />
                                <span>{formatDate({dateString: board.updatedAt})}</span>
                            </div>
                            <div className="flex items-center text-xs bg-gray-100 px-2 py-1 rounded-full">
                                <FaTags className="mr-1 text-gray-500" />
                                <span className="text-gray-600">{getCategoryLabel(board.category)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
    
    // Filter dropdown component
    const CategoryFilter = () => (
        <div className="absolute top-full right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 w-48 z-10 overflow-hidden">
            <div className="p-3 bg-gray-50 border-b border-gray-200">
                <h3 className="font-medium text-gray-700">Filter by Category</h3>
            </div>
            <div className="p-2">
                <div 
                    className={`px-3 py-2 rounded cursor-pointer ${filterCategory === "ALL" ? "bg-blue-50 text-blue-700" : "hover:bg-gray-50"}`}
                    onClick={() => {
                        setFilterCategory("ALL");
                        setIsFilterOpen(false);
                    }}
                >
                    All Categories
                </div>
                {categories.map(category => (
                    <div 
                        key={category.value}
                        className={`px-3 py-2 rounded cursor-pointer ${filterCategory === category.value ? "bg-blue-50 text-blue-700" : "hover:bg-gray-50"}`}
                        onClick={() => {
                            setFilterCategory(category.value);
                            setIsFilterOpen(false);
                        }}
                    >
                        {category.label}
                    </div>
                ))}
            </div>
        </div>
    );
    
    return (
        <div className="flex flex-col items-center max-w-5xl mx-auto p-6 gap-8">
            <Toaster 
                position="top-center"
                toastOptions={{
                    duration: 2000,
                    success: {
                        style: {
                            background: '#10B981',
                            color: 'white',
                            fontWeight: 'bold',
                        },
                    },
                    error: {
                        style: {
                            background: '#EF4444',
                            color: 'white',
                            fontWeight: 'bold',
                        },
                    },
                    loading: {
                        style: {
                            background: '#3B82F6',
                            color: 'white',
                            fontWeight: 'bold',
                        },
                    },
                }}
            />

            {/* Header section */}
            <div className="text-center w-full mb-4">
                <h1 className="md:text-3xl text-xl font-bold text-gray-800">Your Boards</h1>
                <p className="text-gray-600">
                    Welcome back, {user?.firstName || "User"}! Create or join a collaborative board.
                </p>
            </div>

            {/* Main buttons section */}
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 w-full">
                <button
                    className="relative w-full md:w-[300px] h-[250px] md:h-[300px] rounded-2xl shadow-xl overflow-hidden transition-transform transform hover:scale-105 hover:shadow-2xl border-2 border-blue-100"
                    style={{
                        backgroundImage: "url('/Add_board_background.png')",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                    }}
                    onClick={() => openBoardNameModal()}
                >
                    <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/30 backdrop-blur-[2px] rounded-2xl transition-all hover:backdrop-blur-[1px]"></div>
                    <div className="relative flex flex-col items-center justify-center h-full gap-4 text-center px-4">
                        <div className="bg-white/20 backdrop-blur-md p-4 rounded-full">
                            <BsPlusSquareFill className="text-blue-500 text-5xl drop-shadow-lg" />
                        </div>
                        <h1 className="text-2xl font-bold text-white drop-shadow-lg">Create New Board</h1>
                        <p className="text-gray-100 text-lg font-medium bg-black/30 px-4 py-1 rounded-full backdrop-blur-sm">
                            Start from scratch
                        </p>
                    </div>
                </button>

                <button
                    onClick={() => setIsModalOpen(true)}
                    className="relative w-full md:w-[300px] h-[250px] md:h-[300px] rounded-2xl shadow-xl overflow-hidden transition-transform transform hover:scale-105 hover:shadow-2xl border-2 border-purple-100"
                    style={{
                        backgroundImage: "url('/team_button.png')",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                    }}
                >
                    <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/30 backdrop-blur-[2px] rounded-2xl transition-all hover:backdrop-blur-[1px]"></div>
                    <div className="relative flex flex-col items-center justify-center h-full gap-4 text-center px-4">
                        <div className="bg-white/20 backdrop-blur-md p-4 rounded-full">
                            <FaUsers className="text-purple-500 text-5xl drop-shadow-lg" />
                        </div>
                        <h1 className="text-2xl font-bold text-white drop-shadow-lg">Join Team Board</h1>
                        <p className="text-gray-100 text-sm font-medium bg-black/30 px-4 py-1 rounded-full backdrop-blur-sm">
                            Collaborate in real-time
                        </p>
                    </div>
                </button>

                <button
                    onClick={() => setIsTemplatesOpen(true)}
                    className="relative w-full md:w-[300px] h-[250px] md:h-[300px] rounded-2xl shadow-xl overflow-hidden transition-transform transform hover:scale-105 hover:shadow-2xl border-2 border-green-100"
                    style={{
                        backgroundImage: "url('/api/placeholder/300/300')",
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                    }}
                >
                    <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/30 backdrop-blur-[2px] rounded-2xl transition-all hover:backdrop-blur-[1px]"></div>
                    <div className="relative flex flex-col items-center justify-center h-full gap-4 text-center px-4">
                        <div className="bg-white/20 backdrop-blur-md p-4 rounded-full">
                            {/* Icon placeholder */}
                        </div>
                        <h1 className="text-2xl font-bold text-white drop-shadow-lg">Use a Template</h1>
                        <p className="text-gray-100 text-sm font-medium bg-black/30 px-4 py-1 rounded-full backdrop-blur-sm">
                            Start with a pre-designed board
                        </p>
                    </div>
                </button>
            </div>

            {/* Boards Section with Tabs */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 w-full">
                {/* Tab and filter buttons */}
                <div className="flex justify-between items-center border-b border-gray-200 mb-6">
                    <div className="flex">
                        <button
                            className={`py-3 px-6 font-medium text-lg transition-colors border-b-2 ${
                                activeTab === 'recent' 
                                    ? 'border-purple-600 text-purple-700' 
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                            onClick={() => setActiveTab('recent')}
                        >
                            Recent Boards ({activeTab === 'recent' ? filteredBoards.length : recentBoards.length})
                        </button>
                        <button
                            className={`py-3 px-6 font-medium text-lg transition-colors border-b-2 ${
                                activeTab === 'pinned' 
                                    ? 'border-yellow-500 text-yellow-600' 
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                            onClick={() => setActiveTab('pinned')}
                        >
                            Pinned Boards ({pinnedBoards.length})
                        </button>
                    </div>
                    
                    {/* Filter button */}
                    <div className="relative">
                        <button 
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${
                                filterCategory !== "ALL" 
                                    ? 'bg-blue-50 text-blue-600 border-blue-200' 
                                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                            }`}
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                        >
                            <BsFilter className="text-lg" />
                            {filterCategory === "ALL" ? "Filter" : getCategoryLabel(filterCategory)}
                        </button>
                        
                        {isFilterOpen && <CategoryFilter />}
                    </div>
                </div>

                {/* Content based on active tab */}
                {isLoading ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700"></div>
                    </div>
                ) : (
                    <div>
                        {activeTab === 'recent' && (
                            <>
                                {filteredBoards.length > 0 ? (
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            {(showMoreRecent ? filteredBoards : filteredBoards.slice(0, MAX_VISIBLE_BOARDS)).map(board => (
                                                <BoardCard key={`recent-${board.id}`} board={board} />
                                            ))}
                                        </div>
                                        
                                        {filteredBoards.length > MAX_VISIBLE_BOARDS && (
                                            <div className="flex justify-center mt-4">
                                                <button
                                                    onClick={() => setShowMoreRecent(!showMoreRecent)}
                                                    className="px-4 py-2 text-purple-600 hover:text-purple-800 border border-purple-300 rounded-lg hover:bg-purple-50 transition-colors font-medium"
                                                >
                                                    {showMoreRecent ? 'Show Less' : `Show All (${filteredBoards.length})`}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="text-center py-10 bg-gray-50 rounded-lg">
                                        <p className="text-gray-500">
                                            {filterCategory !== "ALL" 
                                                ? `No boards found in the ${getCategoryLabel(filterCategory)} category.` 
                                                : "No boards found. Create a new board to get started!"}
                                        </p>
                                    </div>
                                )}
                            </>
                        )}

                        {activeTab === 'pinned' && (
                            <>
                                {pinnedBoards.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {pinnedBoards.map(board => (
                                            <BoardCard key={`pinned-${board.id}`} board={board} />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-10 bg-gray-50 rounded-lg">
                                        <p className="text-gray-500">No pinned boards. Pin your favorite boards to see them here!</p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Quick Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 w-full">
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-2">Total Boards</h3>
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-blue-100 rounded-full">
                            <BsPlusSquareFill className="text-blue-600 text-xl" />
                        </div>
                        <span className="text-3xl font-bold text-gray-800">{recentBoards.length}</span>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-2">Pinned Boards</h3>
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-yellow-100 rounded-full">
                            <BsPinFill className="text-yellow-600 text-xl" />
                        </div>
                        <span className="text-3xl font-bold text-gray-800">
                            {pinnedBoards.length}
                        </span>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                    <h3 className="font-semibold text-gray-800 mb-2">Active Filter</h3>
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-green-100 rounded-full">
                            <BsFilter className="text-green-600 text-xl" />
                        </div>
                        <span className="text-lg font-bold text-gray-800">
                            {filterCategory === "ALL" ? "All Categories" : getCategoryLabel(filterCategory)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {isModalOpen && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
                    <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-fadeIn">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-all"
                            aria-label="Close modal"
                        >
                            <FaTimes />
                        </button>
                        <JoinRoom />
                    </div>
                </div>
            )}

            {isTemplatesOpen && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
                    <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-2xl animate-fadeIn">
                        <button
                            onClick={() => setIsTemplatesOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-all"
                            aria-label="Close modal"
                        >
                            <FaTimes />
                        </button>
                        <TemplateGallery />
                    </div>
                </div>
            )}

            {/* Board Name Modal */}
            {isBoardNameModalOpen && (
                <div className="fixed inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4">
                    <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md animate-fadeIn">
                        <button
                            onClick={() => setIsBoardNameModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-all"
                            aria-label="Close modal"
                        >
                            <FaTimes />
                        </button>
                        <BoardNameModal />
                    </div>
                </div>
            )}
        </div>
    );
}