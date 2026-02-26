import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGame } from '@/contexts/GameContext';
import { produceItems, ProduceItem, categoryInfo, ProduceCategory } from '@/data/produceData';
import { X, Lock, Heart, Sun, Globe, Sparkles, BookOpen, Leaf, ChevronLeft } from 'lucide-react';
import { ProduceImage } from '@/components/ProduceImage';

interface ProduceDexProps {
  onClose: () => void;
}

const categoryOrder: ProduceCategory[] = ['citrus', 'tropical', 'vegetables', 'greens'];

export default function ProduceDex({ onClose }: ProduceDexProps) {
  const { t, language } = useLanguage();
  const { discoveredProduce, discoverProduce } = useGame();
  const lang = language as 'he' | 'ar' | 'en';
  const [selectedItem, setSelectedItem] = useState<ProduceItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<ProduceCategory | null>(null);

  const totalDiscovered = discoveredProduce.length;
  const totalItems = produceItems.length;
  const progressPercent = Math.round((totalDiscovered / totalItems) * 100);

  const isDiscovered = (id: string) => discoveredProduce.includes(id);

  const title = language === 'he' ? 'ספר הידע שלי' : language === 'ar' ? 'كتاب معرفتي' : 'My Knowledge Book';
  const subtitle = language === 'he'
    ? `גילית ${totalDiscovered} מתוך ${totalItems} פריטים`
    : language === 'ar'
    ? `اكتشفت ${totalDiscovered} من ${totalItems} عنصر`
    : `Discovered ${totalDiscovered} of ${totalItems} items`;

  const displayItems = activeCategory
    ? produceItems.filter(p => p.category === activeCategory)
    : produceItems;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Main panel */}
      <motion.div
        className="relative z-10 w-full max-w-2xl max-h-[85vh] rounded-2xl border border-primary/20 overflow-hidden flex flex-col"
        style={{
          background: 'hsl(var(--card))',
          boxShadow: 'var(--shadow-elevated), 0 0 60px hsl(var(--primary) / 0.1)',
        }}
        initial={{ scale: 0.85, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.85, y: 30 }}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      >
        {/* Header */}
        <div className="p-4 pb-3 border-b border-border/50" style={{ background: 'hsl(var(--primary) / 0.05)' }}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary" />
              <h2 className="font-display text-lg font-bold text-foreground">{title}</h2>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-muted flex items-center justify-center hover:bg-muted-foreground/20 transition-colors"
            >
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>

          {/* Progress bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2.5 rounded-full bg-muted overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--gold)))' }}
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            </div>
            <span className="text-xs font-bold text-muted-foreground whitespace-nowrap">{subtitle}</span>
          </div>

          {/* Category tabs */}
          <div className="flex gap-1.5 mt-3 overflow-x-auto">
            <button
              onClick={() => setActiveCategory(null)}
              className={`px-3 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
                !activeCategory ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted-foreground/15'
              }`}
            >
              {language === 'he' ? 'הכל' : language === 'ar' ? 'الكل' : 'All'} ({totalItems})
            </button>
            {categoryOrder.map(cat => {
              const info = categoryInfo[cat];
              const count = produceItems.filter(p => p.category === cat).length;
              const discovered = produceItems.filter(p => p.category === cat && isDiscovered(p.id)).length;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
                    activeCategory === cat ? 'text-white' : 'bg-muted text-muted-foreground hover:bg-muted-foreground/15'
                  }`}
                  style={activeCategory === cat ? { background: info.color } : undefined}
                >
                  {info.emoji} {t(info.nameKey)} ({discovered}/{count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          <AnimatePresence mode="wait">
            {selectedItem ? (
              <ProduceDetail
                key="detail"
                item={selectedItem}
                lang={lang}
                discovered={isDiscovered(selectedItem.id)}
                onBack={() => setSelectedItem(null)}
                t={t}
              />
            ) : (
              <motion.div
                key="grid"
                className="grid grid-cols-4 sm:grid-cols-5 gap-2.5"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {displayItems.map((item, i) => {
                  const discovered = isDiscovered(item.id);
                  return (
                    <motion.button
                      key={item.id}
                      onClick={() => { setSelectedItem(item); if (!discovered) discoverProduce(item.id); }}
                      className={`relative p-2.5 rounded-xl border text-center transition-all ${
                        discovered
                          ? 'border-primary/20 hover:border-primary/40'
                          : 'border-border/30 hover:border-border/50'
                      }`}
                      style={{
                        background: discovered
                          ? `${item.color}10`
                          : 'hsl(var(--muted) / 0.3)',
                      }}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.02 }}
                      whileHover={{ scale: 1.06, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {discovered ? (
                        <>
                          <ProduceImage id={item.id} emoji={item.emoji} size="sm" className="block mb-1" />
                          <span className="text-[10px] sm:text-xs font-bold text-foreground leading-tight block">{t(item.nameKey)}</span>
                          <Sparkles className="absolute top-1 right-1 w-3 h-3 text-gold" />
                        </>
                      ) : (
                        <>
                          <div className="text-2xl sm:text-3xl mb-1 opacity-20">❓</div>
                          <span className="text-[10px] sm:text-xs text-muted-foreground">???</span>
                          <Lock className="absolute top-1 right-1 w-3 h-3 text-muted-foreground/40" />
                        </>
                      )}
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}

function ProduceDetail({
  item, lang, discovered, onBack, t,
}: {
  item: ProduceItem; lang: 'he' | 'ar' | 'en'; discovered: boolean; onBack: () => void; t: (key: string) => string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
    >
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4 font-medium"
      >
        <ChevronLeft className="w-4 h-4" />
        {lang === 'he' ? 'חזרה' : lang === 'ar' ? 'رجوع' : 'Back'}
      </button>

      {/* Hero */}
      <div className="text-center mb-5">
        <motion.div
          className="text-6xl sm:text-7xl mb-2 inline-block"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 12 }}
        >
          <ProduceImage id={item.id} emoji={item.emoji} size="xl" />
        </motion.div>
        <h3 className="font-display text-xl sm:text-2xl font-bold text-foreground">{t(item.nameKey)}</h3>
        <div className="flex items-center justify-center gap-2 mt-1.5">
          <span
            className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white"
            style={{ background: categoryInfo[item.category].color }}
          >
            {categoryInfo[item.category].emoji} {t(categoryInfo[item.category].nameKey)}
          </span>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Vitamins */}
        <InfoCard
          icon={<Sparkles className="w-4 h-4 text-gold" />}
          title={lang === 'he' ? 'ויטמינים' : lang === 'ar' ? 'فيتامينات' : 'Vitamins'}
          color={item.color}
        >
          <div className="flex gap-1.5 flex-wrap">
            {item.vitamins.map(v => (
              <span key={v} className="px-2 py-0.5 rounded-md text-xs font-bold bg-primary/10 text-primary">{v}</span>
            ))}
          </div>
        </InfoCard>

        {/* Season */}
        <InfoCard
          icon={<Sun className="w-4 h-4 text-amber-500" />}
          title={lang === 'he' ? 'עונה' : lang === 'ar' ? 'موسم' : 'Season'}
          color={item.color}
        >
          <p className="text-sm text-foreground">{item.season[lang]}</p>
        </InfoCard>

        {/* Origin */}
        <InfoCard
          icon={<Globe className="w-4 h-4 text-blue-500" />}
          title={lang === 'he' ? 'מוצא' : lang === 'ar' ? 'أصل' : 'Origin'}
          color={item.color}
        >
          <p className="text-sm text-foreground">{item.origin[lang]}</p>
        </InfoCard>

        {/* Health */}
        <InfoCard
          icon={<Heart className="w-4 h-4 text-red-500" />}
          title={lang === 'he' ? 'תועלת בריאותית' : lang === 'ar' ? 'فائدة صحية' : 'Health Benefit'}
          color={item.color}
        >
          <p className="text-sm text-foreground leading-relaxed">{item.healthBenefit[lang]}</p>
        </InfoCard>
      </div>

      {/* Fun fact */}
      <motion.div
        className="mt-4 p-3 rounded-xl border border-gold/20"
        style={{ background: 'hsl(var(--gold) / 0.05)' }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-start gap-2">
          <span className="text-lg">💡</span>
          <div>
            <p className="text-xs font-bold text-gold mb-0.5">
              {lang === 'he' ? 'ידעת?' : lang === 'ar' ? 'هل تعلم؟' : 'Did you know?'}
            </p>
            <p className="text-sm text-foreground leading-relaxed">{item.funFact[lang]}</p>
          </div>
        </div>
      </motion.div>

      {/* Letters */}
      <motion.div
        className="mt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <p className="text-xs font-bold text-muted-foreground mb-2">
          {lang === 'he' ? 'איות:' : lang === 'ar' ? 'تهجئة:' : 'Spelling:'}
        </p>
        <div className="flex gap-1.5 flex-wrap justify-center" dir={lang === 'en' ? 'ltr' : 'rtl'}>
          {item.letters[lang].map((letter, i) => (
            <motion.span
              key={i}
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm border border-primary/20 text-foreground"
              style={{ background: `${item.color}15` }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.05 }}
            >
              {letter}
            </motion.span>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

function InfoCard({ icon, title, color, children }: { icon: React.ReactNode; title: string; color: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-3 border border-border/30" style={{ background: `${color}08` }}>
      <div className="flex items-center gap-1.5 mb-1.5">
        {icon}
        <span className="text-xs font-bold text-muted-foreground">{title}</span>
      </div>
      {children}
    </div>
  );
}
