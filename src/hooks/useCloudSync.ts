import { useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface SyncableStats {
  totalScore: number;
  gamesPlayed: number;
  perfectGames: number;
  maxStreak: number;
  bossesDefeated: number;
  discoveredProduce: string[];
  unlockedAchievements: string[];
}

interface CloudSession {
  studentId: string;
  deviceToken: string;
  classroomCode: string;
  studentName: string;
}

const SESSION_KEY = 'citrus-cloud-session';

export function getCloudSession(): CloudSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function clearCloudSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function saveCloudSession(session: CloudSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function joinClassroom(code: string, name: string): Promise<{ session: CloudSession; stats: SyncableStats | null }> {
  // Find classroom
  const { data: classroom, error: classError } = await supabase
    .from('classrooms')
    .select('id')
    .eq('code', code.toUpperCase().trim())
    .maybeSingle();

  if (classError) throw new Error(classError.message);
  if (!classroom) throw new Error('CLASS_NOT_FOUND');

  // Check if student exists
  const { data: existing } = await supabase
    .from('students')
    .select('id, device_token')
    .eq('classroom_id', classroom.id)
    .eq('name', name.trim())
    .maybeSingle();

  let studentId: string;
  let deviceToken: string;

  if (existing) {
    studentId = existing.id;
    deviceToken = existing.device_token;
  } else {
    const { data: newStudent, error: insertErr } = await supabase
      .from('students')
      .insert({ classroom_id: classroom.id, name: name.trim() })
      .select('id, device_token')
      .single();
    if (insertErr) throw new Error(insertErr.message);
    studentId = newStudent.id;
    deviceToken = newStudent.device_token;
  }

  const session: CloudSession = {
    studentId,
    deviceToken,
    classroomCode: code.toUpperCase().trim(),
    studentName: name.trim(),
  };
  saveCloudSession(session);

  // Load existing progress
  const { data: progress } = await supabase
    .from('student_progress')
    .select('*')
    .eq('student_id', studentId)
    .maybeSingle();

  const stats: SyncableStats | null = progress ? {
    totalScore: progress.total_score,
    gamesPlayed: progress.games_played,
    perfectGames: progress.perfect_games,
    maxStreak: progress.max_streak,
    bossesDefeated: progress.bosses_defeated,
    discoveredProduce: progress.discovered_produce || [],
    unlockedAchievements: progress.unlocked_achievements || [],
  } : null;

  return { session, stats };
}

export async function createClassroom(name: string, teacherName?: string): Promise<string> {
  const code = generateCode();
  const { error } = await supabase
    .from('classrooms')
    .insert({ code, name, teacher_name: teacherName || null });
  if (error) throw new Error(error.message);
  return code;
}

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export function useCloudSync(stats: SyncableStats) {
  const session = getCloudSession();
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const lastSyncRef = useRef<string>('');

  const syncToCloud = useCallback(async () => {
    if (!session) return;
    const fingerprint = JSON.stringify(stats);
    if (fingerprint === lastSyncRef.current) return;
    lastSyncRef.current = fingerprint;

    try {
      const { data: existing } = await supabase
        .from('student_progress')
        .select('id')
        .eq('student_id', session.studentId)
        .maybeSingle();

      const payload = {
        student_id: session.studentId,
        total_score: stats.totalScore,
        games_played: stats.gamesPlayed,
        perfect_games: stats.perfectGames,
        max_streak: stats.maxStreak,
        bosses_defeated: stats.bossesDefeated,
        discovered_produce: stats.discoveredProduce,
        unlocked_achievements: stats.unlockedAchievements,
      };

      if (existing) {
        await supabase.from('student_progress').update(payload).eq('student_id', session.studentId);
      } else {
        await supabase.from('student_progress').insert(payload);
      }
    } catch (e) {
      console.error('Cloud sync failed:', e);
    }
  }, [session, stats]);

  useEffect(() => {
    if (!session) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(syncToCloud, 2000);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [stats, syncToCloud, session]);

  return { isConnected: !!session, session };
}
