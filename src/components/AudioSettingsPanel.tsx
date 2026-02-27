import React, { useState, useEffect } from 'react';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Volume2, VolumeX, Music, Zap } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import {
  getMusicVolume,
  getSfxVolume,
  setMusicVolume,
  setSfxVolume,
} from '@/utils/sounds';

const translations = {
  audioSettings: { he: 'הגדרות שמע', ar: 'إعدادات الصوت', en: 'Audio Settings' },
  music: { he: 'מוזיקה', ar: 'الموسيقى', en: 'Music' },
  sfx: { he: 'אפקטי סאונד', ar: 'المؤثرات الصوتية', en: 'Sound Effects' },
  muteAll: { he: 'השתק הכל', ar: 'كتم الكل', en: 'Mute All' },
  unmuteAll: { he: 'בטל השתקה', ar: 'إلغاء الكتم', en: 'Unmute All' },
};

export function AudioSettingsPanel() {
  const { soundEnabled, toggleSound, projectorMode } = useGame();
  const { language } = useLanguage();
  const t = (key: keyof typeof translations) => translations[key][language];

  const [musicVol, setMusicVol] = useState(getMusicVolume() * 100);
  const [sfxVol, setSfxVol] = useState(getSfxVolume() * 100);

  // Sync sliders when panel opens
  useEffect(() => {
    setMusicVol(getMusicVolume() * 100);
    setSfxVol(getSfxVolume() * 100);
  }, [soundEnabled]);

  const handleMusicChange = (value: number[]) => {
    const v = value[0];
    setMusicVol(v);
    setMusicVolume(v / 100);
  };

  const handleSfxChange = (value: number[]) => {
    const v = value[0];
    setSfxVol(v);
    setSfxVolume(v / 100);
  };

  const isMuted = !soundEnabled;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size={projectorMode ? 'lg' : 'icon'}
          className={`rounded-xl bg-card shadow-soft hover:shadow-card transition-all ${projectorMode ? 'px-6' : ''}`}
        >
          {soundEnabled ? (
            <Volume2 className={projectorMode ? 'w-6 h-6' : 'w-5 h-5'} />
          ) : (
            <VolumeX className={`${projectorMode ? 'w-6 h-6' : 'w-5 h-5'} text-muted-foreground`} />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-72 p-0 rounded-2xl shadow-2xl border-border"
        align="end"
        sideOffset={8}
      >
        {/* Header */}
        <div className="px-5 py-3 border-b border-border bg-muted/50 rounded-t-2xl">
          <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-primary" />
            {t('audioSettings')}
          </h3>
        </div>

        <div className="p-5 space-y-5">
          {/* Music Volume */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Music className="w-4 h-4 text-primary" />
                {t('music')}
              </label>
              <span className="text-xs font-bold text-muted-foreground tabular-nums w-8 text-end">
                {Math.round(musicVol)}%
              </span>
            </div>
            <Slider
              value={[musicVol]}
              onValueChange={handleMusicChange}
              max={100}
              step={1}
              disabled={isMuted}
              className={isMuted ? 'opacity-40' : ''}
            />
          </div>

          {/* SFX Volume */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" />
                {t('sfx')}
              </label>
              <span className="text-xs font-bold text-muted-foreground tabular-nums w-8 text-end">
                {Math.round(sfxVol)}%
              </span>
            </div>
            <Slider
              value={[sfxVol]}
              onValueChange={handleSfxChange}
              max={100}
              step={1}
              disabled={isMuted}
              className={isMuted ? 'opacity-40' : ''}
            />
          </div>

          {/* Mute All */}
          <Button
            onClick={toggleSound}
            variant={isMuted ? 'default' : 'outline'}
            className="w-full rounded-xl gap-2"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4" />
                {t('unmuteAll')}
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                {t('muteAll')}
              </>
            )}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
