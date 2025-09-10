"use client"
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
  } from "./components/ui/hover-card.js"
interface HoverCardProps {
    children: React.ReactNode,
    content: string
}
export const CustomHoverCard = ({children , content}:HoverCardProps)=>{
    return (
        <HoverCard>
        <HoverCardTrigger>{children}</HoverCardTrigger>
        <HoverCardContent className="p-3 bg-white  dark:bg-gray-800 rounded-lg shadow-md border-0 font-bold text-lg ">
        {content}
      </HoverCardContent>
        </HoverCard>

    )
}
  