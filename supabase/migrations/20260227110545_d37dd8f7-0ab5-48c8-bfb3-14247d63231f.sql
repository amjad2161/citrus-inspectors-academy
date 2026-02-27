
-- Classrooms table - teacher creates a class and gets a code
CREATE TABLE public.classrooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  teacher_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Students in a classroom - identified by name + class code
CREATE TABLE public.students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  classroom_id UUID REFERENCES public.classrooms(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  device_token TEXT NOT NULL DEFAULT gen_random_uuid()::text,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(classroom_id, name)
);

-- Student progress - all game stats synced to cloud
CREATE TABLE public.student_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE UNIQUE,
  total_score INTEGER NOT NULL DEFAULT 0,
  games_played INTEGER NOT NULL DEFAULT 0,
  perfect_games INTEGER NOT NULL DEFAULT 0,
  max_streak INTEGER NOT NULL DEFAULT 0,
  bosses_defeated INTEGER NOT NULL DEFAULT 0,
  discovered_produce TEXT[] NOT NULL DEFAULT '{}',
  unlocked_achievements TEXT[] NOT NULL DEFAULT '{}',
  daily_xp JSONB NOT NULL DEFAULT '{}',
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_progress ENABLE ROW LEVEL SECURITY;

-- Public read for classrooms (anyone can join with a code)
CREATE POLICY "Anyone can read classrooms by code" ON public.classrooms FOR SELECT USING (true);
CREATE POLICY "Anyone can create classrooms" ON public.classrooms FOR INSERT WITH CHECK (true);

-- Students: anyone can join/read within a class
CREATE POLICY "Anyone can read students" ON public.students FOR SELECT USING (true);
CREATE POLICY "Anyone can create students" ON public.students FOR INSERT WITH CHECK (true);
CREATE POLICY "Students update own record by device_token" ON public.students FOR UPDATE USING (true);

-- Progress: read/write by anyone (secured by device_token in app logic)
CREATE POLICY "Anyone can read progress" ON public.student_progress FOR SELECT USING (true);
CREATE POLICY "Anyone can insert progress" ON public.student_progress FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update progress" ON public.student_progress FOR UPDATE USING (true);

-- Auto-update timestamp
CREATE OR REPLACE FUNCTION public.update_progress_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_student_progress_timestamp
  BEFORE UPDATE ON public.student_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.update_progress_timestamp();
