/*
  Warnings:

  - You are about to drop the column `faculty` on the `timetable_slots` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "timetable_slots" DROP COLUMN "faculty",
ADD COLUMN     "facultyMasterId" TEXT;

-- CreateIndex
CREATE INDEX "timetable_slots_facultyMasterId_idx" ON "timetable_slots"("facultyMasterId");

-- AddForeignKey
ALTER TABLE "timetable_slots" ADD CONSTRAINT "timetable_slots_facultyMasterId_fkey" FOREIGN KEY ("facultyMasterId") REFERENCES "faculty_master"("id") ON DELETE SET NULL ON UPDATE CASCADE;
