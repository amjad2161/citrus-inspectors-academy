import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { joinClassroom, createClassroom, SyncableStats } from '@/hooks/useCloudSync';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Cloud, Users, Plus, LogIn, Loader2, X, Check, Copy } from 'lucide-react';
import { toast } from 'sonner';

const t = {
  title: { he: 'התחברות לענן', ar: 'الاتصال بالسحابة', en: 'Cloud Login' },
  joinClass: { he: 'הצטרפות לכיתה', ar: 'الانضمام للصف', en: 'Join Class' },
  createClass: { he: 'יצירת כיתה חדשה', ar: 'إنشاء صف جديد', en: 'Create New Class' },
  classCode: { he: 'קוד כיתה', ar: 'رمز الصف', en: 'Class Code' },
  yourName: { he: 'השם שלך', ar: 'اسمك', en: 'Your Name' },
  className: { he: 'שם הכיתה', ar: 'اسم الصف', en: 'Class Name' },
  teacherName: { he: 'שם המורה', ar: 'اسم المعلم/ة', en: 'Teacher Name' },
  join: { he: 'הצטרפות', ar: 'انضمام', en: 'Join' },
  create: { he: 'יצירת כיתה', ar: 'إنشاء صف', en: 'Create Class' },
  notFound: { he: 'קוד כיתה לא נמצא', ar: 'رمز الصف غير موجود', en: 'Class code not found' },
  joined: { he: 'מחובר לענן!', ar: 'متصل بالسحابة!', en: 'Connected to cloud!' },
  created: { he: 'כיתה נוצרה! הקוד:', ar: 'تم إنشاء الصف! الرمز:', en: 'Class created! Code:' },
  copyCode: { he: 'העתק קוד', ar: 'نسخ الرمز', en: 'Copy Code' },
  skip: { he: 'דלג — שחק בלי ענן', ar: 'تخطي — العب بدون سحابة', en: 'Skip — Play without cloud' },
  or: { he: 'או', ar: 'أو', en: 'or' },
  savedProgress: { he: 'נמצאה התקדמות שמורה! טוענים...', ar: 'تم العثور على تقدم محفوظ! جاري التحميل...', en: 'Saved progress found! Loading...' },
};

interface Props {
  onComplete: (stats: SyncableStats | null) => void;
  onSkip: () => void;
}

export default function ClassroomLogin({ onComplete, onSkip }: Props) {
  const { language } = useLanguage();
  const [mode, setMode] = useState<'choose' | 'join' | 'create'>('choose');
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const handleJoin = async () => {
    if (!code.trim() || !name.trim()) return;
    setLoading(true);
    try {
      const { stats } = await joinClassroom(code, name);
      if (stats) toast.success(t.savedProgress[language]);
      else toast.success(t.joined[language]);
      onComplete(stats);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg === 'CLASS_NOT_FOUND') toast.error(t.notFound[language]);
      else toast.error(msg);
    } finally { setLoading(false); }
  };

  const handleCreate = async () => {
    if (!className.trim()) return;
    setLoading(true);
    try {
      const newCode = await createClassroom(className, teacherName);
      setCreatedCode(newCode);
      toast.success(`${t.created[language]} ${newCode}`);
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : String(e)); }
    finally { setLoading(false); }
  };

  const copyCode = () => {
    if (createdCode) { navigator.clipboard.writeText(createdCode); toast.success('Copied!'); }
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onSkip} />
      <motion.div className="relative w-full max-w-md rounded-3xl border border-border/50 p-6 overflow-hidden"
        style={{ background: 'hsl(var(--card))', boxShadow: 'var(--shadow-elevated)' }}
        initial={{ scale: 0.85, y: 40 }} animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}>
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'var(--gradient-premium)' }}>
            <Cloud className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold text-foreground">{t.title[language]}</h2>
            <p className="text-xs text-muted-foreground">
              {language === 'he' ? 'שמרו התקדמות בין מכשירים' : language === 'ar' ? 'احفظ تقدمك بين الأجهزة' : 'Save progress across devices'}
            </p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {mode === 'choose' && !createdCode && (
            <motion.div key="choose" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-3">
              <Button onClick={() => setMode('join')} className="w-full h-14 text-lg gap-3 rounded-2xl" variant="default">
                <LogIn className="w-5 h-5" /> {t.joinClass[language]}
              </Button>
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground">{t.or[language]}</span>
                <div className="h-px flex-1 bg-border" />
              </div>
              <Button onClick={() => setMode('create')} className="w-full h-14 text-lg gap-3 rounded-2xl" variant="outline">
                <Plus className="w-5 h-5" /> {t.createClass[language]}
              </Button>
              <button onClick={onSkip} className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors mt-4 py-2">
                {t.skip[language]}
              </button>
            </motion.div>
          )}

          {mode === 'join' && (
            <motion.div key="join" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">{t.classCode[language]}</label>
                <Input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="ABC123"
                  className="text-center text-2xl font-mono tracking-[0.3em] h-14 rounded-2xl" maxLength={6} dir="ltr" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">{t.yourName[language]}</label>
                <Input value={name} onChange={e => setName(e.target.value)} placeholder={t.yourName[language]}
                  className="h-12 rounded-2xl" dir={language === 'en' ? 'ltr' : 'rtl'} />
              </div>
              <div className="flex gap-3">
                <Button onClick={() => setMode('choose')} variant="ghost" className="rounded-2xl">
                  <X className="w-4 h-4" />
                </Button>
                <Button onClick={handleJoin} disabled={!code.trim() || !name.trim() || loading}
                  className="flex-1 h-12 rounded-2xl gap-2 text-lg">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <LogIn className="w-5 h-5" />}
                  {t.join[language]}
                </Button>
              </div>
            </motion.div>
          )}

          {mode === 'create' && !createdCode && (
            <motion.div key="create" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">{t.className[language]}</label>
                <Input value={className} onChange={e => setClassName(e.target.value)} placeholder={t.className[language]}
                  className="h-12 rounded-2xl" dir={language === 'en' ? 'ltr' : 'rtl'} />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1 block">{t.teacherName[language]}</label>
                <Input value={teacherName} onChange={e => setTeacherName(e.target.value)} placeholder={t.teacherName[language]}
                  className="h-12 rounded-2xl" dir={language === 'en' ? 'ltr' : 'rtl'} />
              </div>
              <div className="flex gap-3">
                <Button onClick={() => setMode('choose')} variant="ghost" className="rounded-2xl">
                  <X className="w-4 h-4" />
                </Button>
                <Button onClick={handleCreate} disabled={!className.trim() || loading}
                  className="flex-1 h-12 rounded-2xl gap-2 text-lg">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Users className="w-5 h-5" />}
                  {t.create[language]}
                </Button>
              </div>
            </motion.div>
          )}

          {createdCode && (
            <motion.div key="created" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-correct/20 flex items-center justify-center mx-auto">
                <Check className="w-8 h-8 text-correct" />
              </div>
              <p className="text-lg font-display font-bold">{t.created[language]}</p>
              <div className="flex items-center justify-center gap-3">
                <span className="text-4xl font-mono font-bold tracking-[0.3em] text-primary" dir="ltr">{createdCode}</span>
                <Button onClick={copyCode} variant="ghost" size="icon" className="rounded-xl">
                  <Copy className="w-5 h-5" />
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                {language === 'he' ? 'שתפו את הקוד הזה עם התלמידים!' : language === 'ar' ? 'شارك هذا الرمز مع الطلاب!' : 'Share this code with your students!'}
              </p>
              <Button onClick={onSkip} className="w-full h-12 rounded-2xl gap-2">
                <Check className="w-5 h-5" />
                {language === 'he' ? 'סיום' : language === 'ar' ? 'تم' : 'Done'}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
