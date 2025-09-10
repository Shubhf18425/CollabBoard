/*
  Warnings:

  - The values [TEAM,PUBLIC,PRIVATE] on the enum `BoardCategory` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "BoardCategory_new" AS ENUM ('SELF', 'EdUCATION', 'WORK', 'PROJECT', 'OTHER');
ALTER TABLE "Board" ALTER COLUMN "category" DROP DEFAULT;
ALTER TABLE "Board" ALTER COLUMN "category" TYPE "BoardCategory_new" USING ("category"::text::"BoardCategory_new");
ALTER TYPE "BoardCategory" RENAME TO "BoardCategory_old";
ALTER TYPE "BoardCategory_new" RENAME TO "BoardCategory";
DROP TYPE "BoardCategory_old";
ALTER TABLE "Board" ALTER COLUMN "category" SET DEFAULT 'SELF';
COMMIT;
