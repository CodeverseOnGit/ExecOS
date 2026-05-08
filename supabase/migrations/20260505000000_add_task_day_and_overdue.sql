-- Add day_number column to tasks table
ALTER TABLE tasks
ADD COLUMN IF NOT EXISTS day_number INTEGER DEFAULT 1 NOT NULL;

-- Add overdue_days column to track how many days a task has been overdue
ALTER TABLE tasks
ADD COLUMN IF NOT EXISTS overdue_days INTEGER DEFAULT 0 NOT NULL;

-- Create index for day_number for efficient queries
CREATE INDEX IF NOT EXISTS tasks_day_number_idx ON tasks(day_number);

-- Create index for overdue_days to find overdue tasks
CREATE INDEX IF NOT EXISTS tasks_overdue_days_idx ON tasks(overdue_days);
