"use client";
import { Kalam } from "next/font/google";
import { TextLayer } from "../../../../../types/canvas";
import ContentEditable, { ContentEditableEvent } from "react-contenteditable";
import { useRef, useState, useEffect } from "react";
import { useMutation } from "@liveblocks/react";
import { colorToHex } from "../../../../../utils/Color";
import { 
  Search, Loader2, Brain, Maximize2, Minimize2, FileText, Edit, Eye, ChevronUp, 
  ChevronDown, MessageSquarePlus, RefreshCw, Zap, List, ListFilter, Sparkles,
  Type, GitMerge
} from "lucide-react";
import ReactMarkdown from 'react-markdown';
const font = Kalam({
  subsets: ["latin"],
  weight: ["400"]
});

interface TextProps {
  id: string;
  layer: TextLayer;
  onPointerDown: (e: React.PointerEvent) => void;
  selectionColor?: string;
  onTextChange?: (text: string) => void;
}

interface AITextLayer extends TextLayer {
  aiEnabled?: boolean;
}

interface AIMergeOption {
  value: string;
  label: string;
}

const calculateFontSize = (width: number, height: number, textLength: number) => {
  const maxFontSize = 15;
  const minFontSize = 10;
  const baseScale = 0.4;
  let baseSize = Math.min(width, height) * baseScale;
  if (textLength > 50) {
    const penalty = Math.min(0.6, (textLength - 50) / 500);
    baseSize *= 1 - penalty;
  }
  return Math.max(Math.min(baseSize, maxFontSize), minFontSize);
};
  
export const AINote = ({
  id,
  layer,
  onPointerDown,
  selectionColor,
  onTextChange
}: TextProps) => {
  const { x, y, width, height, color, text, textAlign, fontWeight, opacity, fontStyle, fontFamily, rotation = 0 } = layer as AITextLayer;
  const contentRef = useRef<HTMLDivElement>(null);
  const [currentText, setCurrentText] = useState(text || "");
  const [isGenerating, setIsGenerating] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMarkdownMode, setIsMarkdownMode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [internalSearchTerm, setInternalSearchTerm] = useState("");
  const [isInternalSearchActive, setIsInternalSearchActive] = useState(false);
  const [searchMatches, setSearchMatches] = useState<number[]>([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [searchMode, setSearchMode] = useState<'ai' | 'internal'>('ai');
  const [currentAIResults, setCurrentAIResults] = useState<string>("");
  const [mergeMode, setMergeMode] = useState<string>("append");
  const [showMergeOptions, setShowMergeOptions] = useState(false);
  const [aiPromptType, setAiPromptType] = useState<string>("general");
  const [showPromptTypes, setShowPromptTypes] = useState(false);
  const [savedHistory, setSavedHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const [setScrollPosition] = useState({ x: 0, y: 0 });
  
  const mergeOptions: AIMergeOption[] = [
    { value: "append", label: "Append to end" },
    { value: "prepend", label: "Add to beginning" },
    { value: "replace", label: "Replace content" },
    { value: "smart", label: "Smart merge" },
    { value: "insert", label: "Insert at cursor" }
  ];

  const promptTypes: AIMergeOption[] = [
    { value: "general", label: "General information" },
    { value: "expand", label: "Expand on topic" },
    { value: "summarize", label: "Summarize" },
    { value: "elaborate", label: "Elaborate details" },
    { value: "analyze", label: "Analyze critically" },
    { value: "examples", label: "Provide examples" },
    { value: "compare", label: "Compare & contrast" },
    { value: "creative", label: "Creative ideas" }
  ];

  const updateLayerPosition = useMutation((
    { storage },
    newX: number,
    newY: number,
  ) => {
    const liveLayer = storage.get("layers");
    liveLayer.get(id)?.update({
      x: newX,
      y: newY,
    });
  }, [id]);

  useEffect(() => {
    setCurrentText(text || "");
  }, [text]);

  useEffect(() => {
    if (internalSearchTerm && isInternalSearchActive) {
      performInternalSearch();
    } else {
      setSearchMatches([]);
      setCurrentMatchIndex(0);
    }
  }, [internalSearchTerm, currentText, isInternalSearchActive]);

  // Save history when text changes significantly
  useEffect(() => {
    if (currentText && (savedHistory.length === 0 || currentText !== savedHistory[savedHistory.length - 1])) {
      const lastSaved = savedHistory.length > 0 ? savedHistory[savedHistory.length - 1] : "";
      //
      if (Math.abs(currentText.length - lastSaved.length) > 20 || historyIndex === -1) {
        setSavedHistory(prev => [...prev.slice(0, historyIndex + 1), currentText]);
        setHistoryIndex(prev => prev + 1);
      }
    }
  }, [currentText]);

  const updateText = useMutation((
    { storage },
    newText: string,
  ) => {
    const liveLayer = storage.get("layers");
    liveLayer.get(id)?.set("text", newText);
  }, [id]);

  const handleChange = (e: ContentEditableEvent) => {
    const newText = e.target.value;
    setCurrentText(newText);
    updateText(newText);
    
    if (onTextChange) {
      onTextChange(newText);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newText = e.target.value;
    setCurrentText(newText);
    updateText(newText);
    
    if (onTextChange) {
      onTextChange(newText);
    }
  };

  const toggleSearchBar = () => {
    setIsSearchVisible(prev => !prev);
    if (!isSearchVisible) {
      setSearchMode('ai');
      setIsInternalSearchActive(false);
    } else {
      setIsInternalSearchActive(false);
      setInternalSearchTerm("");
      setSearchMatches([]);
    }
  };

  const toggleMaximize = () => {
    setIsMaximized(prev => !prev);
  };

  const toggleMarkdownMode = () => {
    setIsMarkdownMode(prev => !prev);
    setIsEditing(false);
  };

  const toggleEditMode = () => {
    setIsEditing(prev => !prev);
  };

  const toggleMergeOptions = () => {
    setShowMergeOptions(prev => !prev);
    // Hide prompt types if showing merge options
    if (!showMergeOptions) {
      setShowPromptTypes(false);
    }
  };

  const togglePromptTypes = () => {
    setShowPromptTypes(prev => !prev);
    // Hide merge options if showing prompt types
    if (!showPromptTypes) {
      setShowMergeOptions(false);
    }
  };

  const selectMergeOption = (option: string) => {
    setMergeMode(option);
    setShowMergeOptions(false);
  };

  const selectPromptType = (option: string) => {
    setAiPromptType(option);
    setShowPromptTypes(false);
  };
  
  const generateAIContent = async () => {
    try {
      setIsGenerating(true);
      
      const topic = searchTerm.trim() !== "" ? searchTerm : 
             currentText.trim() !== "" ? currentText : 
             "";
      
      if (!topic) {
        throw new Error('No topic provided for content generation');
      }
  
      const OPENROUTER_API_KEY = process.env.NEXT_PUBLIC_AI;
      const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://yourdomain.com';
      const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Board Application';
      
      if (!OPENROUTER_API_KEY) {
        throw new Error('OpenRouter API key is not configured');
      }
  
      let prompt = "";
      switch (aiPromptType) {
        case "expand":
          prompt = `Expand the following topic with comprehensive, detailed information: "${topic}"
  
          Requirements:
          - Start with a clear definition
          - Break down into 3-5 key aspects
          - For each aspect, provide:
            * Detailed explanation (3-5 sentences)
            * Relevant examples
            * Practical implications
          - Include real-world applications
          - Mention any controversies or debates
          - Use markdown formatting with ## headings and bullet points
          - Minimum 800 words`;
          break;
          
        case "summarize":
          prompt = `Provide a concise yet comprehensive summary of: "${topic}"
  
          Requirements:
          - Begin with a one-sentence overview
          - Identify 3-5 key points
          - For each key point, include:
            * Main idea
            * Supporting evidence
            * Significance
          - End with overall implications
          - Keep it under 300 words
          - Use clear, simple language
          - Format with bullet points`;
          break;
          
        case "elaborate":
          prompt = `Elaborate on the following topic with specific, technical details: "${topic}"
  
          Requirements:
          - Start with basic concepts
          - Progress to advanced details
          - Include:
            * Technical specifications
            * Step-by-step processes
            * Diagrams or code examples (in markdown)
            * Common challenges
            * Best practices
          - Use ## headings for each major section
          - Include at least 5 examples
          - Minimum 1000 words`;
          break;
          
        case "analyze":
          prompt = `Critically analyze the following concept: "${topic}"
  
          Requirements:
          - Present multiple perspectives
          - Compare different theories/models
          - Include:
            * Strengths and weaknesses
            * Supporting evidence
            * Counterarguments
            * Case studies
          - Provide your own critical assessment
          - Suggest areas for further research
          - Use academic tone
          - Minimum 1200 words
          - Cite sources when possible (format: [1], [2])`;
          break;
          
        case "examples":
          prompt = `Provide diverse, practical examples of: "${topic}"
  
          Requirements:
          - Include 7-10 detailed examples
          - For each example:
            * Describe the scenario
            * Explain how it relates to the topic
            * Highlight unique aspects
            * Mention real-world applications
          - Categorize examples (e.g., Business, Technology, Everyday Life)
          - Use markdown tables for comparison when helpful
          - Include potential variations
          - Minimum 800 words`;
          break;
          
        case "compare":
          prompt = `Compare and contrast the following: "${topic}"
  
          Requirements:
          - Identify 3-5 comparison dimensions
          - For each dimension:
            * Explain similarities
            * Highlight differences
            * Provide examples
          - Create a comparison table
          - Include:
            * Historical context
            * Current applications
            * Future implications
          - Conclude with recommendations
          - Use ## headings for each dimension
          - Minimum 1000 words`;
          break;
          
        case "creative":
          prompt = `Generate innovative ideas about: "${topic}"
  
          Requirements:
          - Propose 5-7 creative concepts
          - For each concept:
            * Describe the idea
            * Explain its novelty
            * Suggest implementation
            * Potential challenges
          - Include:
            * Brainstorming techniques used
            * Inspiration sources
            * Unexpected connections
          - Use creative formatting (quotes, callouts)
          - Encourage out-of-the-box thinking
          - Minimum 600 words`;
          break;
          
        case "how-to":
          prompt = `Create a step-by-step guide for: "${topic}"
  
          Requirements:
          - List prerequisites
          - Provide detailed, numbered steps
          - Include for each step:
            * Clear instructions
            * Expected outcomes
            * Troubleshooting tips
            * Visual descriptions
          - Add safety considerations
          - Suggest alternative methods
          - Use markdown code blocks for commands
          - Include estimated time for completion
          - Minimum 800 words`;
          break;
          
        case "trends":
          prompt = `Analyze current and future trends for: "${topic}"
  
          Requirements:
          - Identify 3-5 major trends
          - For each trend:
            * Describe current state
            * Key drivers
            * Future projections (1, 3, 5 years)
            * Industry impact
          - Include:
            * Supporting data/statistics
            * Expert opinions
            * Potential disruptions
          - Use graphs/charts (describe in text)
          - Minimum 1000 words`;
          break;
          
        default:
          prompt = `Provide comprehensive information about: "${topic}"
  
          Requirements:
          - Well-structured overview
          - Historical background
          - Current applications
          - Future developments
          - Include:
            * Key facts
            * Important figures
            * Relevant studies
            * Practical implications
          - Use ## headings for sections
          - Minimum 700 words
          - Balance depth and accessibility`;
      }
      
      console.log(`Generating content with prompt type '${aiPromptType}': ${prompt.substring(0, 100)}...`);
      
      const response = await fetch(`${process.env.API_LINK}`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
          "HTTP-Referer": SITE_URL,
          "X-Title": SITE_NAME,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          "model": `${process.env.NEXT_AI}`,
          "messages": [{
            "role": "user",
            "content": prompt
          }],
          "temperature": aiPromptType === "creative" ? 0.8 : 0.5 // Higher temp for creative
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`OpenRouter API error: ${JSON.stringify(errorData)}`);
      }
  
      const data = await response.json();
      
      if (!data.choices?.[0]?.message?.content) {
        throw new Error('No content returned from AI service');
      }
  
      const aiContent = data.choices[0].message.content;
      
      // Store the AI-generated content
      setCurrentAIResults(aiContent);
      
      // Merge content based on selected merge mode
      mergeAIContent(aiContent);
      
      setSearchTerm("");
      
    } catch (error) {
      console.error("Error generating AI content:", error);
      const errorMessage = `Failed to generate content about "${searchTerm || currentText}". Please try again later.`;
      setCurrentText(errorMessage);
      updateText(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  const mergeAIContent = (aiContent: string) => {
    let newText = currentText;
    
    switch (mergeMode) {
      case "append":
        newText = currentText ? `${currentText}\n\n${aiContent}` : aiContent;
        break;
      case "prepend":
        newText = currentText ? `${aiContent}\n\n${currentText}` : aiContent;
        break;
      case "replace":
        newText = aiContent;
        break;
      case "smart":
        // Smart merge attempts to integrate content intelligently
        if (!currentText) {
          newText = aiContent;
        } else if (currentText.length < 100) {
          // For short texts, append
          newText = `${currentText}\n\n${aiContent}`;
        } else {
          // For longer texts, try to find a natural break point
          const paragraphs = currentText.split(/\n\n+/);
          if (paragraphs.length > 1) {
            // Insert after the first paragraph or header
            newText = `${paragraphs[0]}\n\n${aiContent}\n\n${paragraphs.slice(1).join("\n\n")}`;
          } else {
            // If no good break point, just append
            newText = `${currentText}\n\n${aiContent}`;
          }
        }
        break;
      case "insert":
        // Insert at cursor position would be implemented here
        // This is a simplified version since we don't have direct cursor position
        const midpoint = Math.floor(currentText.length / 2);
        newText = `${currentText.substring(0, midpoint)}\n\n${aiContent}\n\n${currentText.substring(midpoint)}`;
        break;
      default:
        newText = currentText ? `${currentText}\n\n${aiContent}` : aiContent;
    }
    
    // Update the text
    setCurrentText(newText);
    updateText(newText);
    if (onTextChange) {
      onTextChange(newText);
    }
  };

  const performInternalSearch = () => {
    if (!internalSearchTerm || internalSearchTerm.length < 1) {
      setSearchMatches([]);
      return; 
    }

    const matches: number[] = [];
    const searchTermLower = internalSearchTerm.toLowerCase();
    const textLower = currentText.toLowerCase();
    
    let position = 0;
    while (position < textLower.length) {
      const index = textLower.indexOf(searchTermLower, position);
      if (index === -1) break;
      matches.push(index);
      position = index + searchTermLower.length;
    }
    
    setSearchMatches(matches);
    setCurrentMatchIndex(matches.length > 0 ? 0 : -1);
  };

  const navigateToNextMatch = () => {
    if (searchMatches.length === 0) return;
    const nextIndex = (currentMatchIndex + 1) % searchMatches.length;
    setCurrentMatchIndex(nextIndex);
  };

  const navigateToPreviousMatch = () => {
    if (searchMatches.length === 0) return;
    const prevIndex = (currentMatchIndex - 1 + searchMatches.length) % searchMatches.length;
    setCurrentMatchIndex(prevIndex);
  };

  const toggleSearchMode = () => {
    setSearchMode(prevMode => prevMode === 'ai' ? 'internal' : 'ai');
    //
    setIsInternalSearchActive(prevMode => prevMode === 'internal' ? false : true);
    // Reset the opposite search when switching modes
    if (searchMode === 'ai') {
      setInternalSearchTerm("");
      setSearchMatches([]);
    } else {
      setSearchTerm("");
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchMode === 'ai' && searchTerm.trim().length > 0) {
      generateAIContent();
    } else if (searchMode === 'internal' && internalSearchTerm.trim().length > 0) {
      performInternalSearch();
    }
  };


  const formatText = () => {
    try {
      let formattedText = currentText;
      
      // Format headers if they don't have proper markdown
      const lines = formattedText.split('\n');
      const formattedLines = lines.map(line => {
        const trimmedLine = line.trim();
        // Detect potential headers that aren't properly formatted
        if (trimmedLine && !trimmedLine.startsWith('#') && 
            trimmedLine === trimmedLine.toUpperCase() && 
            trimmedLine.length < 50) {
          return `## ${trimmedLine}`;
        }
        // Add bullet points to lines that look like list items but don't have them
        if (trimmedLine && !trimmedLine.startsWith('-') && !trimmedLine.startsWith('*') &&
            (trimmedLine.startsWith('•') || /^[0-9]+\./.test(trimmedLine))) {
          return `- ${trimmedLine.replace(/^[•0-9]+\.?\s*/, '')}`;
        }
        return line;
      });
      
      formattedText = formattedLines.join('\n');
      
      // Add spacing between paragraphs if needed
      formattedText = formattedText.replace(/([^\n])\n([^\n])/g, '$1\n\n$2');
      
      // Set the formatted text
      setCurrentText(formattedText);
      updateText(formattedText);
      
      // Switch to markdown mode if not already
      if (!isMarkdownMode) {
        setIsMarkdownMode(true);
      }
    } catch (error) {
      console.error("Error formatting text:", error);
    }
  };

  const generateNewContent = () => {
    // Clear search term to generate fresh content based on current note
    setSearchTerm("");
    generateAIContent();
  };

  const fontSize = calculateFontSize(width, height, currentText.length);

  const containerStyle = isMaximized ? {
    position: 'fixed',
    top: '10%',
    left: '10%',
    width: '80%',
    height: '80%',
    zIndex: 9999,
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
  } as React.CSSProperties : {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    padding: '2px',
    overflow: 'hidden'
  } as React.CSSProperties;
  
  const textStyle = {
    fontSize: isMaximized ? Math.min(fontSize * 1.5, 16) : fontSize,
    color: color.r !== undefined ? `rgb(${color.r}, ${color.g}, ${color.b})` : colorToHex(color),
    opacity: opacity || 1,
    textAlign: textAlign || "left",
    fontWeight: fontWeight || "normal",
    fontStyle: fontStyle || "normal",
    fontFamily: fontFamily === "Kalam" ? "inherit" : fontFamily || "inherit",
    lineHeight: "1.4",
  };

  const markdownComponents = {
    h1: ({ node, ...props }: { node?: any; [x: string]: any }) => <h1 style={{ fontSize: `${fontSize * 2}px`, fontWeight: 'bold', marginBottom: '0.5em', marginTop: '0.5em' }} {...props} />,
    h2: ({ node, ...props }: { node?: any; [x: string]: any }) => <h2 style={{ fontSize: `${fontSize * 1.75}px`, fontWeight: 'bold', marginBottom: '0.5em', marginTop: '0.5em' }} {...props} />,
    h3: ({ node, ...props }: { node?: any; [x: string]: any }) => <h3 style={{ fontSize: `${fontSize * 1.5}px`, fontWeight: 'bold', marginBottom: '0.4em', marginTop: '0.4em' }} {...props} />,
    h4: ({ node, ...props }: { node?: any; [x: string]: any }) => <h4 style={{ fontSize: `${fontSize * 1.25}px`, fontWeight: 'bold', marginBottom: '0.3em', marginTop: '0.3em' }} {...props} />,
    h5: ({ node, ...props }: { node?: any; [x: string]: any }) => <h5 style={{ fontSize: `${fontSize * 1.1}px`, fontWeight: 'bold', marginBottom: '0.2em', marginTop: '0.2em' }} {...props} />,
    h6: ({ node, ...props }: { node?: any; [x: string]: any }) => <h6 style={{ fontSize: `${fontSize}px`, fontWeight: 'bold', marginBottom: '0.1em', marginTop: '0.1em' }} {...props} />,
    p: ({ node, ...props }: { node?: any; [x: string]: any }) => <p style={{ marginBottom: '0.5em' }} {...props} />,
    ul: ({ node, ...props }: { node?: any; [x: string]: any }) => <ul style={{ paddingLeft: '1.5em', marginBottom: '0.5em' }} {...props} />,
    ol: ({ node, ...props }: { node?: any; [x: string]: any }) => <ol style={{ paddingLeft: '1.5em', marginBottom: '0.5em' }} {...props} />,
    li: ({ node, ...props }: { node?: any; [x: string]: any }) => <li style={{ marginBottom: '0.2em' }} {...props} />,
    blockquote: ({ node, ...props }: { node?: any; [x: string]: any }) => <blockquote style={{ borderLeft: '3px solid #ccc', paddingLeft: '0.5em', margin: '0.5em 0' }} {...props} />,
    a: ({ node, ...props }: { node?: any; [x: string]: any }) => <a style={{ color: '#0066cc', textDecoration: 'underline' }} {...props} />,
    code: ({ node, inline, ...props }: { node?: any; inline?: boolean; [x: string]: any }) => 
      inline ? 
        <code style={{ backgroundColor: '#f0f0f0', padding: '0.1em 0.3em', borderRadius: '3px', fontFamily: 'monospace' }} {...props} /> : 
        <pre style={{ backgroundColor: '#f0f0f0', padding: '0.5em', borderRadius: '5px', overflow: 'auto', fontFamily: 'monospace', fontSize: `${fontSize * 0.9}px` }}><code {...props} /></pre>
  };

  const highlightedText = () => {
    if (!internalSearchTerm || searchMatches.length === 0 || !isInternalSearchActive) {
      return currentText;
    }

    let result = '';
    let lastIndex = 0;
    const termLength = internalSearchTerm.length;

    searchMatches.forEach((index, matchIndex) => {
      result += currentText.substring(lastIndex, index);
      
      const isCurrentMatch = matchIndex === currentMatchIndex;
      result += `<span style="background-color: ${isCurrentMatch ? '#ffcc00' : '#ffff00'}; color: black;">${currentText.substring(index, index + termLength)}</span>`;
      
      lastIndex = index + termLength;
    });

    result += currentText.substring(lastIndex);
    return result;
  };

  return (
    <g 
      transform={`rotate(${rotation} ${centerX} ${centerY})`}
      onPointerDown={!isMaximized ? onPointerDown : undefined}
    >
      <foreignObject
        x={x}
        y={y}
        height={isMaximized ? window.innerHeight : height}
        width={isMaximized ? window.innerWidth : width}
        style={{
          outline: selectionColor ? `2px solid ${selectionColor}` : "none",
          pointerEvents: isMaximized ? 'all' : 'auto',
        }}
      >
        <div
          className={`${fontFamily === "Kalam" ? font.className : ""} relative`}
          style={containerStyle}
        >
          <div 
            className="flex items-center justify-between p-1 border-b border-gray-200"
            style={{ backgroundColor: "rgba(0,0,0,0.03)" }}
          >
            <div className="flex items-center gap-1 flex-wrap">
              <button
                onClick={toggleSearchBar}
                className={`p-1 rounded hover:bg-gray-200 transition-colors ${isSearchVisible ? 'bg-blue-100' : ''}`}
                title="Search within or for AI content"
              >
                <Search size={14} />
              </button>
              
              <div className="relative">
                <button
                  onClick={generateAIContent}
                  className="p-1 rounded hover:bg-gray-200 transition-colors flex items-center gap-1"
                  title="Generate AI content"
                  disabled={isGenerating}
                >
                  {isGenerating ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Brain size={14} />
                  )}
                  <span className="text-xs">AI</span>
                </button>
              </div>
              
              <button
                onClick={togglePromptTypes}
                className={`p-1 rounded hover:bg-gray-200 transition-colors ${showPromptTypes ? 'bg-green-100' : ''}`}
                title="Select AI prompt type"
              >
                <List size={14} />
              </button>
              
              <button
                onClick={toggleMergeOptions}
                className={`p-1 rounded hover:bg-gray-200 transition-colors ${showMergeOptions ? 'bg-green-100' : ''}`}
                title="Select how to merge AI content"
              >
                <GitMerge size={14} />
              </button>
              
              <button
                onClick={formatText}
                className="p-1 rounded hover:bg-gray-200 transition-colors"
                title="Format text"
              >
                <Type size={14} />
              </button>
              
              <button
                onClick={generateNewContent}
                className="p-1 rounded hover:bg-gray-200 transition-colors"
                title="Generate fresh content based on current note"
              >
                <RefreshCw size={14} />
              </button>

              <button
                onClick={toggleMarkdownMode}
                className={`p-1 rounded hover:bg-gray-200 transition-colors ${isMarkdownMode ? 'bg-blue-100' : ''}`}
                title={isMarkdownMode ? "Switch to plain text mode" : "Switch to markdown view"}
              >
                {isMarkdownMode ? <Eye size={14} /> : <FileText size={14} />}
              </button>

              {isMarkdownMode && (
                <button
                  onClick={toggleEditMode}
                  className={`p-1 rounded hover:bg-gray-200 transition-colors ${isEditing ? 'bg-green-100' : ''}`}
                  title={isEditing ? "View markdown" : "Edit markdown"}
                >
                  <Edit size={14} />
                </button>
              )}

              <button
                onClick={toggleMaximize}
                className="p-1 rounded hover:bg-gray-200 transition-colors"
                title={isMaximized ? "Minimize" : "Maximize"}
              >
                {isMaximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
            </div>
            
            <div className="text-xs text-gray-500">
              {isGenerating ? "Generating..." : 
                isMarkdownMode ? (isEditing ? "Edit Markdown" : "Markdown View") : "Plain Text"}
            </div>
          </div>
          
          {/* Dropdown for AI Prompt Types */}
          {showPromptTypes && (
            <div className="absolute left-12 top-10 bg-white border border-gray-200 rounded shadow-lg z-10">
              <div className="p-1 border-b border-gray-200 bg-gray-50">
                <span className="text-xs font-medium">AI Prompt Type</span>
              </div>
              <div className="max-h-48 overflow-y-auto">
                {promptTypes.map(option => (
                  <button
                    key={option.value}
                    onClick={() => selectPromptType(option.value)}
                    className={`w-full text-left px-3 py-1 text-xs hover:bg-blue-50 flex items-center ${aiPromptType === option.value ? 'bg-blue-100' : ''}`}
                  >
                    {aiPromptType === option.value && <Sparkles size={10} className="mr-1 text-blue-500" />}
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {/* Dropdown for Merge Options */}
          {showMergeOptions && (
            <div className="absolute left-12 top-10 bg-white border border-gray-200 rounded shadow-lg z-10">
              <div className="p-1 border-b border-gray-200 bg-gray-50">
                <span className="text-xs font-medium">Merge Options</span>
              </div>
              <div className="max-h-48 overflow-y-auto">
                {mergeOptions.map(option => (
                  <button
                    key={option.value}
                    onClick={() => selectMergeOption(option.value)}
                    className={`w-full text-left px-3 py-1 text-xs hover:bg-blue-50 flex items-center ${mergeMode === option.value ? 'bg-blue-100' : ''}`}
                  >
                    {mergeMode === option.value && <Sparkles size={10} className="mr-1 text-blue-500" />}
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {isSearchVisible && (
            <form onSubmit={handleSearchSubmit} className="p-1 border-b border-gray-200">
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={toggleSearchMode}
                      className={`text-xs px-2 py-1 rounded transition-colors ${searchMode === 'internal' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                    >
                      Find Text
                    </button>
                    <button
                      type="button"
                      onClick={toggleSearchMode}
                      className={`text-xs px-2 py-1 rounded transition-colors ${searchMode === 'ai' ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                    >
                      AI Search
                    </button>
                  </div>
                  
                  {searchMode === 'ai' && (
                    <div className="flex items-center">
                      <span className="text-xs mr-2">{promptTypes.find(p => p.value === aiPromptType)?.label}</span>
                      <button
                        type="button"
                        className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200"
                        onClick={togglePromptTypes}
                      >
                        <span>Type</span>
                        <List size={10} />
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-1">
                  {searchMode === 'ai' ? (
                    <>
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search topic for AI content..."
                        className="text-xs flex-1 p-1 border border-gray-300 rounded"
                      />
                      <button 
                        type="submit"
                        className="p-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600 transition-colors flex items-center gap-1"
                        disabled={isGenerating || !searchTerm.trim()}
                      >
                        <Zap size={12} />
                        <span>Generate</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <input
                        type="text"
                        value={internalSearchTerm}
                        onChange={(e) => setInternalSearchTerm(e.target.value)}
                        placeholder="Find in text..."
                        className="text-xs flex-1 p-1 border border-gray-300 rounded"
                      />
                      {searchMatches.length > 0 && (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-gray-600">
                            {currentMatchIndex + 1}/{searchMatches.length}
                          </span>
                          <button
                            type="button"
                            onClick={navigateToPreviousMatch}
                            className="p-1 rounded hover:bg-gray-200 transition-colors"
                            title="Previous match"
                          >
                            <ChevronUp size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={navigateToNextMatch}
                            className="p-1 rounded hover:bg-gray-200 transition-colors"
                            title="Next match"
                          >
                            <ChevronDown size={14} />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
                
                {searchMode === 'ai' && (
                  <div className="flex items-center justify-between mt-1">
                    <div className="flex items-center gap-1">
                      <span className="text-xs">Merge:</span>
                      <button
                        type="button"
                        className="flex items-center gap-1 text-xs px-2 py-1 rounded bg-gray-100 hover:bg-gray-200"
                        onClick={toggleMergeOptions}
                      >
                        <span>{mergeOptions.find(m => m.value === mergeMode)?.label}</span>
                        <GitMerge size={10} />
                      </button>
                    </div>
                    
                    {currentAIResults && (
                      <button
                        type="button"
                        onClick={() => mergeAIContent(currentAIResults)}
                        className="p-1 bg-green-500 text-white rounded text-xs hover:bg-green-600 transition-colors flex items-center gap-1"
                        title="Re-apply last AI results with current merge settings"
                      >
                        <RefreshCw size={12} />
                        <span>Re-apply</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </form>
          )}
          
          <div className="flex-1 overflow-auto">
            {isMarkdownMode ? (
              isEditing ? (
                <textarea
                  ref={contentRef as any}
                  className="outline-none w-full h-full p-2 resize-none"
                  value={currentText}
                  onChange={handleTextareaChange}
                  disabled={isGenerating}
                  //
                  style={{
                    ...textStyle,
                    fontFamily: 'monospace',
                    whiteSpace: 'pre-wrap',
                  }}
                />
              ) : (
                <>
                {/* @ts-ignore */}
                <div 
                  ref={contentRef}
                  className="markdown-preview p-2 cursor-pointer"
                  onClick={() => !isGenerating && toggleEditMode()}
                  //
                  style={textStyle}
                
                >
                  
                  <ReactMarkdown components={markdownComponents}>
                    {currentText}
                  </ReactMarkdown>
                </div>
                </>
              )
            ) : (
              <>
                <ContentEditable
                  className="outline-none w-full h-full p-2 whitespace-pre-wrap"
                  innerRef={contentRef}
                  html={isInternalSearchActive && searchMatches.length > 0 ? highlightedText() : currentText}
                  onChange={handleChange}
                  disabled={isGenerating}
                  style={{
                    ...textStyle,
                    userSelect: "none",
                  }}
                />
              </>
            )}
          </div>
          
          {isGenerating && (
            <div className="absolute inset-0 bg-white bg-opacity-70 flex items-center justify-center">
              <div className="flex flex-col items-center">
                <div className="relative">
                  <Loader2 size={24} className="animate-spin text-blue-500" />
                  <Brain size={16} className="absolute inset-0 m-auto text-blue-700" />
                </div>
                <p className="text-xs mt-2 font-medium">
                  Generating {aiPromptType} content...
                </p>
                <p className="text-xs text-gray-500 mt-1 max-w-xs text-center">
                  {aiPromptType === 'analyze' ? 'Analyzing topic and creating insights...' :
                   aiPromptType === 'summarize' ? 'Condensing information into concise summary...' :
                   aiPromptType === 'expand' ? 'Expanding topic with detailed information...' :
                   aiPromptType === 'creative' ? 'Generating creative ideas and perspectives...' :
                   'Searching and creating content...'}
                </p>
              </div>
            </div>
          )}
        </div>
      </foreignObject>

      {selectionColor && !isMaximized && (
        <>
          <circle
            cx={centerX}
            cy={y - 20}
            r={4}
            fill={selectionColor}
            opacity={0.8}
            style={{ cursor: "grab" }}
          />
          <line
            x1={centerX}
            y1={y}
            x2={centerX}
            y2={y - 20}
            stroke={selectionColor}
            strokeWidth={1}
            strokeDasharray="2,2"
            opacity={0.8}
          />
        </>
      )}
    </g>
  );
};