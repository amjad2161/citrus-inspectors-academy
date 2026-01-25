import React, { useState } from 'react';
import { Volume2, VolumeX, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { speak, isSpeechSupported, cancelSpeech } from '@/utils/speech';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion, AnimatePresence } from 'framer-motion';

interface SpeakButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'ghost' | 'outline';
  className?: string;
}

export function SpeakButton({ 
  text, 
  size = 'md', 
  variant = 'ghost',
  className = '' 
}: SpeakButtonProps) {
  const { language } = useLanguage();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState(false);

  if (!isSpeechSupported()) {
    return null;
  }

  const handleSpeak = async () => {
    if (isSpeaking) {
      cancelSpeech();
      setIsSpeaking(false);
      return;
    }

    setIsSpeaking(true);
    setError(false);

    try {
      await speak(text, language);
    } catch (e) {
      console.error('Speech error:', e);
      setError(true);
    } finally {
      setIsSpeaking(false);
    }
  };

  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';
  const buttonSize = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  return (
    <Button
      variant={variant}
      size="icon"
      onClick={handleSpeak}
      className={`${buttonSize} rounded-full relative ${className}`}
      title={language === 'he' ? 'הקראה' : language === 'ar' ? 'استماع' : 'Listen'}
    >
      <AnimatePresence mode="wait">
        {isSpeaking ? (
          <motion.div
            key="speaking"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <Loader2 className={`${iconSize} animate-spin text-primary`} />
          </motion.div>
        ) : error ? (
          <motion.div
            key="error"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <VolumeX className={`${iconSize} text-destructive`} />
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Volume2 className={`${iconSize} text-primary`} />
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Pulse animation when speaking */}
      {isSpeaking && (
        <motion.div
          className="absolute inset-0 rounded-full bg-primary/20"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.5, 0, 0.5],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
          }}
        />
      )}
    </Button>
  );
}
