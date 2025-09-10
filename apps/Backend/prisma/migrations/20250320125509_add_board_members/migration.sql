/*
  Warnings:

  - You are about to drop the `BoardMembers` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "BoardMembers" DROP CONSTRAINT "BoardMembers_authorId_fkey";

-- DropForeignKey
ALTER TABLE "BoardMembers" DROP CONSTRAINT "BoardMembers_boardId_fkey";

-- DropTable
DROP TABLE "BoardMembers";
