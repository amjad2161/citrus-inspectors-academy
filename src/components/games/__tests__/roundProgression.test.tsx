import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React, { useEffect } from 'react';

// Render framer-motion elements as plain DOM so jsdom doesn't choke on the
// animation frame loop (and spring keyframe quirks) during a logic-only test.
vi.mock('framer-motion', () => {
  const passthroughProps = (props: Record<string, unknown>) => {
    const {
      initial, animate, exit, transition, variants, layout, layoutId,
      whileHover, whileTap, whileFocus, whileInView, whileDrag, drag,
      dragConstraints, viewport, custom, ...rest
    } = props;
    return rest;
  };
  const motion = new Proxy(
    {},
    {
      get: (_target, tag: string) =>
        React.forwardRef((props: Record<string, unknown>, ref) =>
          React.createElement(tag, { ...passthroughProps(props), ref }),
        ),
    },
  );
  return {
    motion,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  };
});

// The Web Audio API is unavailable in jsdom, so replace the sound module with
// no-op functions for every export the games touch.
vi.mock('@/utils/sounds', () => {
  const noop = () => {};
  return {
    getMusicVolume: () => 0,
    getSfxVolume: () => 0,
    initAudio: noop,
    playCategorySound: noop,
    playCategoryZoneSound: noop,
    playComboSound: noop,
    playDiscoverySound: noop,
    playLetterPop: noop,
    playSound: noop,
    setMusicVolume: noop,
    setSfxVolume: noop,
    startAmbientMusic: noop,
    stopAmbientMusic: noop,
  };
});

import { LanguageProvider } from '@/contexts/LanguageContext';
import { GameProvider, useGame } from '@/contexts/GameContext';
import { TriviaGame } from '@/components/games/TriviaGame';

function Harness({ questionsPerRound }: { questionsPerRound: number }) {
  const { setQuestionsPerRound, currentQuestion } = useGame();
  useEffect(() => {
    setQuestionsPerRound(questionsPerRound);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <div data-testid="current-question">{currentQuestion}</div>
      <TriviaGame />
    </>
  );
}

describe('game round progression', () => {
  // Regression guard: with a 1-question round the player is immediately on the
  // FINAL question. Previously the per-game `currentQuestion < questionsPerRound`
  // guard meant nextQuestion() was never called, leaving currentQuestion stuck
  // at 1 so Index's `currentQuestion > questionsPerRound` completion never fired.
  it('advances past the final trivia question so the round can complete', async () => {
    render(
      <LanguageProvider>
        <GameProvider>
          <Harness questionsPerRound={1} />
        </GameProvider>
      </LanguageProvider>,
    );

    expect(screen.getByTestId('current-question').textContent).toBe('1');

    // Answer the (only/final) question by clicking the first option (label "A").
    const optionButton = screen.getByText('A').closest('button');
    expect(optionButton).not.toBeNull();
    fireEvent.click(optionButton!);

    // FeedbackMessage hides after 1500ms, then the game advances after 300ms.
    await waitFor(
      () => expect(screen.getByTestId('current-question').textContent).toBe('2'),
      { timeout: 4000 },
    );
  });
});
