import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Download, X, Smartphone, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const translations = {
  installApp: { he: 'התקינו את האפליקציה', ar: 'ثبّت التطبيق', en: 'Install App' },
  installDesc: { he: 'שחקו גם בלי אינטרנט!', ar: 'العب بدون إنترنت!', en: 'Play offline too!' },
  install: { he: 'התקן', ar: 'تثبيت', en: 'Install' },
  later: { he: 'אחר כך', ar: 'لاحقاً', en: 'Later' },
  installed: { he: 'האפליקציה מותקנת!', ar: 'التطبيق مثبت!', en: 'App installed!' },
  iosInstructions: { he: 'לחצו על "שתף" ואז "הוסף למסך הבית"', ar: 'اضغط على "مشاركة" ثم "إضافة إلى الشاشة الرئيسية"', en: 'Tap "Share" then "Add to Home Screen"' },
};

export function InstallPWA() {
  const { language } = useLanguage();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      return;
    }

    // Check if iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(isIOSDevice);

    // Listen for install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      
      // Show prompt after a delay
      const dismissed = localStorage.getItem('pwa-prompt-dismissed');
      if (!dismissed) {
        setTimeout(() => setShowPrompt(true), 3000);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Listen for successful install
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('pwa-prompt-dismissed', 'true');
  };

  if (isInstalled) return null;

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
          className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:max-w-sm"
        >
          <Card className="border-2 border-primary shadow-xl">
            <CardContent className="p-4">
              <button
                onClick={handleDismiss}
                className="absolute top-2 right-2 p-1 rounded-full hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>

              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
                  style={{ background: 'var(--gradient-citrus)' }}
                >
                  🍊
                </div>
                
                <div className="flex-1">
                  <h3 className="font-bold text-foreground flex items-center gap-2">
                    <Smartphone className="w-4 h-4" />
                    {translations.installApp[language]}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {isIOS ? translations.iosInstructions[language] : translations.installDesc[language]}
                  </p>
                  
                  {!isIOS && deferredPrompt && (
                    <div className="flex gap-2 mt-3">
                      <Button
                        onClick={handleInstall}
                        size="sm"
                        className="btn-citrus gap-2 py-2 px-4"
                      >
                        <Download className="w-4 h-4" />
                        {translations.install[language]}
                      </Button>
                      <Button
                        onClick={handleDismiss}
                        variant="ghost"
                        size="sm"
                      >
                        {translations.later[language]}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function InstallBanner() {
  const { language } = useLanguage();
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }
  }, []);

  if (isInstalled) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-correct/20 text-correct rounded-full">
        <CheckCircle2 className="w-4 h-4" />
        <span className="text-sm font-medium">{translations.installed[language]}</span>
      </div>
    );
  }

  return null;
}
