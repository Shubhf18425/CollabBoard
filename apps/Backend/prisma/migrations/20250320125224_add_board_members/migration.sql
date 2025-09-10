/*
  Warnings:

  - A unique constraint covering the columns `[BoardCode]` on the table `Board` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Board" ADD COLUMN     "BoardCode" TEXT NOT NULL DEFAULT 'None';

-- CreateTable
CREATE TABLE "BoardMembers" (
    "id" SERIAL NOT NULL,
    "boardId" INTEGER NOT NULL,
    "authorId" TEXT NOT NULL,

    CONSTRAINT "BoardMembers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BoardMembers_boardId_authorId_key" ON "BoardMembers"("boardId", "authorId");

-- CreateIndex
CREATE UNIQUE INDEX "Board_BoardCode_key" ON "Board"("BoardCode");

-- AddForeignKey
ALTER TABLE "BoardMembers" ADD CONSTRAINT "BoardMembers_boardId_fkey" FOREIGN KEY ("boardId") REFERENCES "Board"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BoardMembers" ADD CONSTRAINT "BoardMembers_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("clerkId") ON DELETE CASCADE ON UPDATE CASCADE;
