import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { produceItems } from '@/data/produceData';
import { ProduceImage } from '@/components/ProduceImage';
import { playSound } from '@/utils/sounds';
import { Puzzle, RotateCcw, Lightbulb, CheckCircle2 } from 'lucide-react';

// Spatial puzzle: arrange produce items on a grid to match a pattern
interface GridCell {
  id: string;
  targetProduceId: string;
  currentProduceId: string | null;
  row: number;
  col: number;
}

export function PuzzleGame() {
  const { addScore, incrementStreak, resetStreak, nextQuestion, currentQuestion, questionsPerRound, soundEnabled, shuffleArray, discoverProduce } = useGame();
  const { language, t } = useLanguage();
  const [grid, setGrid] = useState<GridCell[]>([]);
  const [availablePieces, setAvailablePieces] = useState<string[]>([]);
  const [selectedPiece, setSelectedPiece] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hintCell, setHintCell] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);

  const gridSize = useMemo(() => {
    if (currentQuestion <= 3) return 2; // 2x2
    if (currentQuestion <= 6) return 3; // 3x3 (use 4 items)
    return 3; // 3x3 full
  }, [currentQuestion]);

  const itemCount = useMemo(() => Math.min(gridSize * gridSize, 6), [gridSize]);

  // Generate puzzle
  useEffect(() => {
    const items = shuffleArray([...produceItems]).slice(0, itemCount);
    const newGrid: GridCell[] = [];
    let idx = 0;
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if (idx < items.length) {
          newGrid.push({
            id: `${r}-${c}`,
            targetProduceId: items[idx].id,
            currentProduceId: null,
            row: r, col: c,
          });
          idx++;
        }
      }
    }
    setGrid(newGrid);
    setAvailablePieces(shuffleArray(items.map(i => i.id)));
    setSelectedPiece(null);
    setCompleted(false);
    setShowHint(false);
    setHintCell(null);
    setFeedback(null);
  }, [currentQuestion, gridSize, itemCount, shuffleArray]);

  const handlePieceSelect = useCallback((pieceId: string) => {
    if (completed) return;
    setSelectedPiece(pieceId);
    if (soundEnabled) playSound('pickup');
  }, [completed, soundEnabled]);

  const handleCellClick = useCallback((cellId: string) => {
    if (!selectedPiece || completed) return;
    const cell = grid.find(c => c.id === cellId);
    if (!cell || cell.currentProduceId) return;

    if (cell.targetProduceId === selectedPiece) {
      // Correct placement
      setGrid(prev => prev.map(c => c.id === cellId ? { ...c, currentProduceId: selectedPiece } : c));
      setAvailablePieces(prev => prev.filter(p => p !== selectedPiece));
      setSelectedPiece(null);
      setFeedback('correct');
      if (soundEnabled) playSound('correct');
      incrementStreak();
      addScore(15);
      discoverProduce(cell.targetProduceId);

      // Check if puzzle complete
      const remaining = availablePieces.filter(p => p !== selectedPiece);
      if (remaining.length === 0) {
        setCompleted(true);
        if (soundEnabled) playSound('complete');
        addScore(30);
        setTimeout(() => nextQuestion(), 1500);
      }
      setTimeout(() => setFeedback(null), 600);
    } else {
      // Wrong placement
      setFeedback('incorrect');
      if (soundEnabled) playSound('incorrect');
      resetStreak();
      setTimeout(() => setFeedback(null), 600);
    }
  }, [selectedPiece, completed, grid, availablePieces, soundEnabled, incrementStreak, addScore, resetStreak, nextQuestion, discoverProduce]);

  const handleHint = useCallback(() => {
    if (!selectedPiece) return;
    const target = grid.find(c => c.targetProduceId === selectedPiece && !c.currentProduceId);
    if (target) {
      setHintCell(target.id);
      setShowHint(true);
      setTimeout(() => { setShowHint(false); setHintCell(null); }, 2000);
    }
  }, [selectedPiece, grid]);

  const handleReset = useCallback(() => {
    setGrid(prev => prev.map(c => ({ ...c, currentProduceId: null })));
    const allTargets = grid.map(c => c.targetProduceId);
    setAvailablePieces(shuffleArray(allTargets));
    setSelectedPiece(null);
    setCompleted(false);
  }, [grid, shuffleArray]);

  const puzzleTitle = language === 'he' ? 'פאזל הפרדס' : language === 'ar' ? 'أحجية البستان' : 'Orchard Puzzle';
  const hintText = language === 'he' ? 'רמז' : language === 'ar' ? 'تلميح' : 'Hint';
  const resetText = language === 'he' ? 'התחל מחדש' : language === 'ar' ? 'إعادة' : 'Reset';

  return (
    <div className="max-w-lg mx-auto p-4">
      {/* Title */}
      <motion.div className="flex items-center justify-center gap-2 mb-6"
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Puzzle className="w-6 h-6 text-primary" />
        <h2 className="text-xl font-display font-bold text-foreground">{puzzleTitle}</h2>
      </motion.div>

      {/* Grid */}
      <motion.div
        className="grid gap-3 mx-auto mb-6"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)`, maxWidth: gridSize * 110 }}
        initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      >
        {grid.map((cell) => {
          const isHinted = showHint && hintCell === cell.id;
          const isFilled = !!cell.currentProduceId;
          return (
            <motion.button
              key={cell.id}
              onClick={() => handleCellClick(cell.id)}
              className="relative aspect-square rounded-2xl border-2 border-dashed flex items-center justify-center overflow-hidden"
              style={{
                borderColor: isHinted ? 'hsl(var(--primary))' : isFilled ? 'hsl(var(--success))' : selectedPiece ? 'hsl(var(--accent))' : 'hsl(var(--border))',
                background: isFilled ? 'hsl(var(--success) / 0.1)' : isHinted ? 'hsl(var(--primary) / 0.15)' : 'hsl(var(--muted) / 0.3)',
              }}
              animate={{
                scale: isHinted ? [1, 1.05, 1] : 1,
                boxShadow: isHinted ? '0 0 20px hsl(var(--primary) / 0.4)' : isFilled ? '0 0 12px hsl(var(--success) / 0.3)' : 'none',
              }}
              transition={isHinted ? { duration: 0.8, repeat: Infinity } : {}}
              whileHover={!isFilled ? { scale: 1.05 } : {}}
              whileTap={{ scale: 0.95 }}
            >
              <AnimatePresence>
                {isFilled ? (
                  <motion.div
                    key="filled"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="w-16 h-16"
                  >
                    <ProduceImage id={cell.currentProduceId!} className="w-full h-full object-contain" />
                    <motion.div className="absolute top-1 end-1"
                      initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 }}>
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    </motion.div>
                  </motion.div>
                ) : (
                  <motion.span className="text-muted-foreground/30 text-3xl font-bold">?</motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Available pieces */}
      <div className="flex flex-wrap justify-center gap-3 mb-4">
        {availablePieces.map((pieceId) => {
          const item = produceItems.find(p => p.id === pieceId);
          const isSelected = selectedPiece === pieceId;
          return (
            <motion.button
              key={pieceId}
              onClick={() => handlePieceSelect(pieceId)}
              className="relative w-16 h-16 rounded-xl flex items-center justify-center overflow-hidden"
              style={{
                background: isSelected ? 'hsl(var(--primary) / 0.2)' : 'hsl(var(--card))',
                border: `2px solid ${isSelected ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`,
                boxShadow: isSelected ? '0 0 16px hsl(var(--primary) / 0.4)' : '0 2px 8px rgba(0,0,0,0.1)',
              }}
              animate={{
                scale: isSelected ? 1.1 : 1,
                y: isSelected ? -4 : 0,
              }}
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.95 }}
              layout
            >
              <ProduceImage id={pieceId} className="w-12 h-12 object-contain" />
              {item && (
                <motion.div
                  className="absolute -bottom-1 left-0 right-0 text-center text-[8px] font-bold py-0.5 rounded-b-xl"
                  style={{ background: 'hsl(var(--card) / 0.9)' }}
                >
                  {t(item.nameKey)}
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-3">
        <motion.button
          onClick={handleHint}
          disabled={!selectedPiece}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-30"
          style={{ background: 'hsl(var(--primary) / 0.15)', color: 'hsl(var(--primary))' }}
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        >
          <Lightbulb className="w-3.5 h-3.5" /> {hintText}
        </motion.button>
        <motion.button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold"
          style={{ background: 'hsl(var(--muted))', color: 'hsl(var(--muted-foreground))' }}
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
        >
          <RotateCcw className="w-3.5 h-3.5" /> {resetText}
        </motion.button>
      </div>

      {/* Feedback overlay */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            className="fixed inset-0 pointer-events-none flex items-center justify-center z-50"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.div
              className="text-7xl"
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1.2, rotate: 0 }}
              exit={{ scale: 0, rotate: 30 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            >
              {feedback === 'correct' ? '✅' : '❌'}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Completed overlay */}
      <AnimatePresence>
        {completed && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-40 pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.div
              className="text-center"
              initial={{ scale: 0 }} animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            >
              <div className="text-6xl mb-2">🧩</div>
              <div className="text-2xl font-display font-bold text-foreground">
                {language === 'he' ? 'פאזל הושלם!' : language === 'ar' ? 'اكتملت الأحجية!' : 'Puzzle Complete!'}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
