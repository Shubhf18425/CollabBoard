import express, { Request, Response, NextFunction } from 'express';
import { db } from '../prismalib/prisma';
import { BoardCategory } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const board = express.Router();
board.post('/addBoard', async (req: Request, res: Response) => {
    const { authorId, category, title } = req.body;
    const boardCode = uuidv4(); 
    try {
        const lastBoard = await db.board.findFirst({
            orderBy: { id: "desc" },
            select: { id: true },
        });

        const nextId = lastBoard ? lastBoard.id + 1 : 1;
        console.log(nextId , "id")
        const defaultTitle = `Untitled ${nextId}`;
        const addboard = await db.board.create({
            data: {
                authorId,
                category: category || "SELF",
                title: title || defaultTitle,
                BoardCode: boardCode,
            }
        }); 
        console.log(addboard , "board")
        res.status(201).json({ message: "Board created successfully", data: addboard });
    } catch (error) {
        console.error("Error creating board:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

board.get('/getBoards/', async (req: Request, res: Response) => {
    try {
        const { search, category , Id} = req.query;

        const boards = await db.board.findMany({
            where: {
                authorId:Id as string,
                AND: [
                    {
                        title: {
                            contains: search as string || "",
                            mode: "insensitive",
                        },
                    },
                    category 
                        ? { category: category as BoardCategory } 
                        : {},
                ],
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        res.status(200).json({ data: boards });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
board.get('/getId/' , async(req:Request , res: Response)=>{
    const {search} = req.query;
    try{
    const boards = await db.board.findMany({
        where: {
            id: search ? parseInt(search as string, 10) : undefined
        },
    });

    res.status(200).json({ data: boards });}
 catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
} 
})
//@ts-ignore
board.get('/getBoardroomId/', async(req: Request, res: Response) => {
    const { roomId } = req.query;
    try {
    const board = await db.board.findUnique({
        where: { roomId: String(roomId) }
    });

    if (!board) {
        return res.status(404).json({ message: "Board not found" });
    }

    res.json(board);
    } catch (error) {
        console.error("Error fetching board:", error);
        res.status(500).json({ message: "Server error" });
    }
});
//@ts-ignore
board.put('/updateBoard/:id', async (req: Request, res: Response) => {
    const { id } = req.params;
    const { title, category, authorId } = req.body;
    
    try {
        // Check if board exists and belongs to the user
        const existingBoard = await db.board.findFirst({
            where: {
                id: parseInt(id),
                authorId: authorId
            }
        });
        
        if (!existingBoard) {
            return res.status(404).json({ message: "Board not found or unauthorized" });
        }
        
        // Update the board
        const updatedBoard = await db.board.update({
            where: { id: parseInt(id) },
            data: {
                title: title || existingBoard.title,
                category: category || existingBoard.category
            }
        });
        
        res.status(200).json({ 
            message: "Board updated successfully", 
            data: updatedBoard 
        });
    } catch (error) {
        console.error("Error updating board:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

//@ts-ignore
board.delete('/deleteBoard/:id', async (req: Request, res: Response) => {
    const { id } = req.params;
    const { authorId } = req.body;
    
    try {
        // Check if board exists and belongs to the user
        const existingBoard = await db.board.findFirst({
            where: {
                id: parseInt(id),
                authorId: authorId
            }
        });
        
        if (!existingBoard) {
            return res.status(404).json({ message: "Board not found or unauthorized" });
        }
        
        // Delete the board
        await db.board.delete({
            where: { id: parseInt(id) }
        });
        
        res.status(200).json({ message: "Board deleted successfully" });
    } catch (error) {
        console.error("Error deleting board:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
export default board;
