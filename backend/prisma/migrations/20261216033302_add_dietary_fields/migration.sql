-- AlterTable
ALTER TABLE "Recipe" ADD COLUMN     "dietaryTags" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "dietaryPreferences" TEXT[] DEFAULT ARRAY[]::TEXT[];
