import { useMemo } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  days?: number;
}

const StreakCalendar = ({ days = 28 }: Props) => {
  const { language } = useLanguage();

  const dayNames: Record<string, string[]> = {
    he: ["א", "ב", "ג", "ד", "ה", "ו", "ש"],
    ar: ["أ", "إ", "ث", "أ", "خ", "ج", "س"],
    en: ["S", "M", "T", "W", "T", "F", "S"],
  };

  const calendarData = useMemo(() => {
    // Load from localStorage
    const saved = localStorage.getItem('orchard-daily-activity');
    const activity: Record<string, number> = saved ? JSON.parse(saved) : {};

    const data: { date: string; active: boolean; intensity: number }[] = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      const xp = activity[dateStr] || 0;
      data.push({ date: dateStr, active: xp > 0, intensity: Math.min(xp / 50, 1) });
    }
    return data;
  }, [days]);

  return (
    <div>
      <h3 className="font-display text-sm font-bold mb-3 flex items-center gap-2">
        📅 {language === 'he' ? 'לוח פעילות' : language === 'ar' ? 'تقويم النشاط' : 'Activity Calendar'}
      </h3>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {(dayNames[language] || dayNames.en).map((name, i) => (
          <div key={i} className="text-center text-[10px] font-display font-semibold text-muted-foreground">{name}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {(() => {
          const firstDate = new Date(calendarData[0]?.date || Date.now());
          return Array.from({ length: firstDate.getDay() }, (_, i) => <div key={`pad-${i}`} className="aspect-square" />);
        })()}

        {calendarData.map((day, i) => {
          const date = new Date(day.date);
          const isToday = day.date === new Date().toISOString().slice(0, 10);

          return (
            <motion.div
              key={day.date}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.01 }}
              className={`aspect-square rounded-lg flex items-center justify-center text-[10px] font-display font-bold relative ${
                isToday ? "ring-2 ring-primary ring-offset-1 ring-offset-background" : ""
              } ${
                day.active
                  ? day.intensity > 0.7 ? "bg-primary/80 text-primary-foreground"
                    : day.intensity > 0.3 ? "bg-primary/40 text-foreground"
                    : "bg-primary/15 text-foreground"
                  : "bg-muted/30 text-muted-foreground"
              }`}
            >
              {date.getDate()}
              {day.active && (
                <motion.div className="absolute -top-0.5 -end-0.5 w-1.5 h-1.5 rounded-full bg-success"
                  animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2, repeat: Infinity }} />
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-3 mt-3">
        {[
          { bg: "bg-muted/30", label: { he: "לא פעיל", ar: "غير نشط", en: "Inactive" } },
          { bg: "bg-primary/15", label: { he: "מעט", ar: "قليل", en: "Light" } },
          { bg: "bg-primary/40", label: { he: "בינוני", ar: "متوسط", en: "Medium" } },
          { bg: "bg-primary/80", label: { he: "חזק", ar: "قوي", en: "Strong" } },
        ].map(item => (
          <div key={item.label.en} className="flex items-center gap-1">
            <div className={`w-3 h-3 rounded ${item.bg}`} />
            <span className="text-[10px] text-muted-foreground font-display">{item.label[language]}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StreakCalendar;