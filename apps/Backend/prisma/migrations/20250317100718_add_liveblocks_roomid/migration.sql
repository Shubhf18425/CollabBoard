/*
  Warnings:

  - A unique constraint covering the columns `[roomId]` on the table `Board` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Board_roomId_key" ON "Board"("roomId");
