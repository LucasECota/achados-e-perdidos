-- AlterTable
ALTER TABLE "Conversation" ADD COLUMN "ownerDeletedAt" DATETIME;
ALTER TABLE "Conversation" ADD COLUMN "requesterDeletedAt" DATETIME;
