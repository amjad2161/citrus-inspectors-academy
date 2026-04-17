import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGame } from '@/contexts/GameContext';

type FeedbackType = 'game_complete' | 'streak_milestone' | 'encouragement' | 'produce_discovery' | 'session_greeting';

interface FeedbackRequest {
  type: FeedbackType;
  gameName?: string;
  stats?: Record<string, unknown>;
  produceItem?: string;
}

export function useAIFeedback() {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { language } = useLanguage();
  const { ageGroup, totalScore, gamesPlayed, discoveredProduce } = useGame();
  const lastRequestTime = useRef(0);
  const cooldownMs = 5000; // 5s cooldown between requests

  const requestFeedback = useCallback(async (request: FeedbackRequest) => {
    const now = Date.now();
    if (now - lastRequestTime.current < cooldownMs) return null;
    lastRequestTime.current = now;

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-feedback', {
        body: {
          type: request.type,
          language,
          ageGroup: ageGroup || 'young',
          gameName: request.gameName || '',
          stats: {
            totalScore,
            gamesPlayed,
            discoveredCount: discoveredProduce.length,
            totalProduce: 20,
            ...request.stats,
          },
          produceItem: request.produceItem,
        },
      });

      if (error) throw error;
      const text = data?.feedback || null;
      setFeedback(text);
      return text;
    } catch (e) {
      console.error('AI feedback error:', e);
      setFeedback(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [language, ageGroup, totalScore, gamesPlayed, discoveredProduce]);

  const clearFeedback = useCallback(() => setFeedback(null), []);

  return { feedback, isLoading, requestFeedback, clearFeedback };
}
