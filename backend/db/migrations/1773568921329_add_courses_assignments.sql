-- Migration: Add Courses and Assignments tables

CREATE TABLE IF NOT EXISTS "Courses" (
    "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    "user_id" TEXT NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
    "name" TEXT NOT NULL,
    "emoji" TEXT NOT NULL DEFAULT '📚',
    "color" TEXT NOT NULL DEFAULT 'primary',
    "created_at" TIMESTAMP DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS "Courses_user_id_idx" ON "Courses"("user_id");

CREATE TABLE IF NOT EXISTS "Assignments" (
    "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    "user_id" TEXT NOT NULL REFERENCES "Users"("id") ON DELETE CASCADE,
    "course_id" TEXT NOT NULL REFERENCES "Courses"("id") ON DELETE CASCADE,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "deadline" TIMESTAMP NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'medium',
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "completed_at" TIMESTAMP,
    "created_at" TIMESTAMP DEFAULT NOW() NOT NULL,
    "updated_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

CREATE INDEX IF NOT EXISTS "Assignments_user_id_idx" ON "Assignments"("user_id");
CREATE INDEX IF NOT EXISTS "Assignments_course_id_idx" ON "Assignments"("course_id");
CREATE INDEX IF NOT EXISTS "Assignments_deadline_idx" ON "Assignments"("deadline");
CREATE INDEX IF NOT EXISTS "Assignments_user_completed_deadline_idx" ON "Assignments"("user_id", "completed", "deadline");
CREATE INDEX IF NOT EXISTS "Assignments_user_course_idx" ON "Assignments"("user_id", "course_id");

-- Add trigger to update updated_at automatically
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_courses_updated_at
BEFORE UPDATE ON "Courses"
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at();

CREATE TRIGGER update_assignments_updated_at
BEFORE UPDATE ON "Assignments"
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at();
