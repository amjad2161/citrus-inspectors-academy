import React, { useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGame } from '@/contexts/GameContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Printer, Award, Star, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

const translations = {
  certificate: { he: 'תעודת הצטיינות', ar: 'شهادة تقدير', en: 'Certificate of Excellence' },
  awardedTo: { he: 'מוענקת ל:', ar: 'تُمنح إلى:', en: 'Awarded to:' },
  enterName: { he: 'הכניסו שם התלמיד/ה', ar: 'أدخل اسم الطالب/ة', en: 'Enter student name' },
  forAchieving: { he: 'על השגת', ar: 'لتحقيق', en: 'For achieving' },
  points: { he: 'נקודות', ar: 'نقطة', en: 'points' },
  citrusInspector: { he: 'מפקח/ת הדרים מוסמך/ת', ar: 'مفتش/ة حمضيات معتمد/ة', en: 'Certified Citrus Inspector' },
  printCertificate: { he: 'הדפסת תעודה', ar: 'طباعة الشهادة', en: 'Print Certificate' },
  preview: { he: 'תצוגה מקדימה', ar: 'معاينة', en: 'Preview' },
  date: { he: 'תאריך', ar: 'التاريخ', en: 'Date' },
  level: { he: 'דרגה', ar: 'المستوى', en: 'Level' },
  beginner: { he: 'מתחיל', ar: 'مبتدئ', en: 'Beginner' },
  intermediate: { he: 'בינוני', ar: 'متوسط', en: 'Intermediate' },
  advanced: { he: 'מתקדם', ar: 'متقدم', en: 'Advanced' },
  expert: { he: 'מומחה', ar: 'خبير', en: 'Expert' },
  master: { he: 'מאסטר', ar: 'ماستر', en: 'Master' },
};

export function PrintableCertificate() {
  const { language } = useLanguage();
  const { score, maxStreak, bossesDefeated } = useGame();
  const [studentName, setStudentName] = useState('');
  const certificateRef = useRef<HTMLDivElement>(null);

  const getLevel = () => {
    if (score >= 1000) return translations.master;
    if (score >= 500) return translations.expert;
    if (score >= 200) return translations.advanced;
    if (score >= 50) return translations.intermediate;
    return translations.beginner;
  };

  const level = getLevel();
  const currentDate = new Date().toLocaleDateString(
    language === 'he' ? 'he-IL' : language === 'ar' ? 'ar-SA' : 'en-US'
  );

  const handlePrint = () => {
    if (!certificateRef.current) return;
    
    const printContent = certificateRef.current.innerHTML;
    const printWindow = window.open('', '_blank');
    
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html dir="${language === 'en' ? 'ltr' : 'rtl'}">
        <head>
          <title>${translations.certificate[language]}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap');
            
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            body {
              font-family: 'Fredoka', sans-serif;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              background: white;
            }
            
            .certificate {
              width: 800px;
              padding: 60px;
              border: 8px solid #FF8C00;
              border-radius: 20px;
              background: linear-gradient(135deg, #FFFDF7 0%, #FFF8E7 100%);
              text-align: center;
              position: relative;
            }
            
            .certificate::before {
              content: '';
              position: absolute;
              inset: 10px;
              border: 3px dashed #FFE135;
              border-radius: 12px;
              pointer-events: none;
            }
            
            .header {
              font-size: 42px;
              font-weight: 700;
              color: #FF8C00;
              margin-bottom: 10px;
            }
            
            .emoji-row {
              font-size: 48px;
              margin: 20px 0;
            }
            
            .awarded-to {
              font-size: 18px;
              color: #666;
              margin-top: 30px;
            }
            
            .student-name {
              font-size: 48px;
              font-weight: 700;
              color: #333;
              margin: 15px 0 30px;
              border-bottom: 3px solid #FF8C00;
              display: inline-block;
              padding: 0 40px 10px;
            }
            
            .achievement {
              font-size: 20px;
              color: #555;
              margin: 15px 0;
            }
            
            .score {
              font-size: 64px;
              font-weight: 700;
              color: #FF8C00;
            }
            
            .level {
              display: inline-block;
              padding: 10px 30px;
              background: linear-gradient(135deg, #FF8C00, #FFE135);
              color: white;
              font-size: 24px;
              font-weight: 600;
              border-radius: 30px;
              margin: 20px 0;
            }
            
            .footer {
              display: flex;
              justify-content: space-between;
              margin-top: 40px;
              font-size: 14px;
              color: #888;
            }
            
            .seal {
              font-size: 60px;
              position: absolute;
              bottom: 40px;
              right: 60px;
            }
            
            @media print {
              body { 
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
            }
          </style>
        </head>
        <body>
          ${printContent}
        </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    }
  };

  return (
    <div className="space-y-6">
      {/* Name Input */}
      <div className="flex gap-4 items-center">
        <Input
          type="text"
          placeholder={translations.enterName[language]}
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          className="flex-1 text-lg"
          dir={language === 'en' ? 'ltr' : 'rtl'}
        />
        <Button
          onClick={handlePrint}
          disabled={!studentName.trim()}
          className="btn-citrus gap-2"
        >
          <Printer className="w-5 h-5" />
          {translations.printCertificate[language]}
        </Button>
      </div>

      {/* Certificate Preview */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="overflow-auto"
      >
        <Card className="max-w-3xl mx-auto border-4 border-primary">
          <CardContent className="p-0">
            <div 
              ref={certificateRef}
              className="certificate p-8 md:p-12 bg-gradient-to-br from-amber-50 to-orange-50 text-center relative"
              style={{ minHeight: '500px' }}
            >
              {/* Decorative border */}
              <div className="absolute inset-3 border-2 border-dashed border-secondary rounded-xl pointer-events-none" />
              
              {/* Header */}
              <div className="header text-3xl md:text-4xl font-bold text-primary mb-2">
                {translations.certificate[language]}
              </div>
              
              {/* Emoji row */}
              <div className="emoji-row text-4xl my-4">
                🍊 🍋 🍈 🫒 🍊
              </div>
              
              {/* Awarded to */}
              <div className="awarded-to text-muted-foreground mt-6">
                {translations.awardedTo[language]}
              </div>
              
              {/* Student name */}
              <div className="student-name text-3xl md:text-4xl font-bold text-foreground my-4 border-b-4 border-primary inline-block px-8 pb-2">
                {studentName || '________________'}
              </div>
              
              {/* Achievement */}
              <div className="achievement text-muted-foreground my-4">
                {translations.forAchieving[language]}
              </div>
              
              {/* Score */}
              <div className="score text-5xl md:text-6xl font-bold text-primary">
                {score}
              </div>
              <div className="text-lg text-muted-foreground">
                {translations.points[language]}
              </div>
              
              {/* Level badge */}
              <div className="level inline-block px-8 py-2 rounded-full text-xl font-semibold text-primary-foreground my-6"
                style={{ background: 'var(--gradient-citrus)' }}>
                {translations.level[language]}: {level[language]}
              </div>
              
              {/* Title */}
              <div className="text-lg font-medium text-foreground mt-4">
                {translations.citrusInspector[language]}
              </div>
              
              {/* Footer */}
              <div className="footer flex justify-between items-center mt-8 text-sm text-muted-foreground">
                <div>
                  {translations.date[language]}: {currentDate}
                </div>
                <div className="flex items-center gap-4">
                  <span>🔥 {maxStreak}</span>
                  <span>👑 {bossesDefeated}</span>
                </div>
              </div>
              
              {/* Seal */}
              <div className="seal absolute bottom-8 right-8 md:right-12 text-5xl">
                🏆
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
