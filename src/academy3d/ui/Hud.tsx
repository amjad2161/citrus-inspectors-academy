import { useEffect, useRef } from 'react';
import { academyStore, useAcademy } from '../state/store';
import { WORLD_LIST, WORLDS } from '../worlds/worldRegistry';
import { LANGUAGES, translate } from '../i18n/strings';
import { useT } from '../i18n/useT';
import { audio } from '../audio/AudioManager';
import { narrator } from '../audio/Narrator';

/** Narrates the active world whenever the child arrives somewhere new. */
function NarrationController() {
  const language = useAcademy((s) => s.language);
  const currentWorld = useAcademy((s) => s.currentWorld);
  const travelling = useAcademy((s) => s.travelling);
  const last = useRef<string>('');

  useEffect(() => {
    if (travelling) return;
    const key = currentWorld === 'hub' ? 'narrate.greeting' : WORLDS[currentWorld].promptKey;
    const sig = `${currentWorld}:${language}`;
    if (last.current === sig) return;
    last.current = sig;
    const id = window.setTimeout(() => narrator.speak(translate(key, language), language), 500);
    return () => window.clearTimeout(id);
  }, [currentWorld, travelling, language]);

  return null;
}

const panel: React.CSSProperties = {
  pointerEvents: 'auto',
  fontFamily: 'Fredoka, system-ui, sans-serif',
  background: 'rgba(20, 18, 45, 0.55)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255,255,255,0.15)',
  borderRadius: 16,
  color: 'white',
};

export function Hud() {
  const t = useT();
  const language = useAcademy((s) => s.language);
  const muted = useAcademy((s) => s.muted);
  const stars = useAcademy((s) => s.stars);
  const currentWorld = useAcademy((s) => s.currentWorld);
  const travelling = useAcademy((s) => s.travelling);
  const completed = useAcademy((s) => s.completed);

  const dir = LANGUAGES.find((l) => l.id === language)?.dir ?? 'ltr';
  const current = WORLD_LIST.find((w) => w.id === currentWorld)!;

  return (
    <div
      dir={dir}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 16,
        zIndex: 10,
      }}
    >
      <NarrationController />
      {/* Top bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ ...panel, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>🏛️</span>
          <strong style={{ fontSize: 18 }}>{t('academy.title')}</strong>
          <span style={{ marginInlineStart: 10, fontSize: 16 }}>⭐ {stars}</span>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ ...panel, padding: 6, display: 'flex', gap: 4 }}>
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                onClick={() => {
                  audio.start();
                  audio.click();
                  academyStore.setLanguage(l.id);
                }}
                style={{
                  pointerEvents: 'auto',
                  cursor: 'pointer',
                  border: 'none',
                  borderRadius: 10,
                  padding: '6px 10px',
                  fontWeight: 700,
                  fontFamily: 'inherit',
                  color: 'white',
                  background: l.id === language ? 'rgba(255,255,255,0.28)' : 'transparent',
                }}
              >
                {l.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              audio.start();
              audio.click();
              const key = currentWorld === 'hub' ? 'narrate.greeting' : current.promptKey;
              narrator.speak(t(key), language);
            }}
            style={{ ...panel, pointerEvents: 'auto', cursor: 'pointer', padding: '8px 12px', fontWeight: 700, fontFamily: 'inherit' }}
            aria-label={t('academy.replay')}
            title={t('academy.replay')}
          >
            🗣️
          </button>
          <button
            onClick={() => {
              audio.start();
              audio.click();
              const next = !muted;
              academyStore.toggleMute();
              audio.setMuted(next);
              if (next) narrator.stop();
            }}
            style={{ ...panel, pointerEvents: 'auto', cursor: 'pointer', padding: '8px 12px', fontWeight: 700, fontFamily: 'inherit' }}
            aria-label={muted ? t('academy.unmute') : t('academy.mute')}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      </div>

      {/* Center prompt */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...panel, padding: '12px 22px', maxWidth: 560, textAlign: 'center', fontSize: 18 }}>
          {travelling ? `✨ ${t('academy.travelling')}` : `${current.emoji} ${t(current.promptKey)}`}
        </div>
      </div>

      {/* Bottom dock */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...panel, padding: 8, display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', maxWidth: '95vw' }}>
          {WORLD_LIST.map((w) => {
            const active = w.id === currentWorld;
            const done = completed.includes(`world:${w.id}`);
            return (
              <button
                key={w.id}
                onClick={() => {
                  audio.start();
                  audio.click();
                  academyStore.navigateTo(w.id);
                }}
                title={t(w.nameKey)}
                style={{
                  pointerEvents: 'auto',
                  cursor: 'pointer',
                  border: active ? '2px solid #ffd36e' : '2px solid transparent',
                  borderRadius: 14,
                  width: 48,
                  height: 48,
                  fontSize: 22,
                  background: active ? 'rgba(255,211,110,0.25)' : 'rgba(255,255,255,0.08)',
                  position: 'relative',
                }}
              >
                {w.emoji}
                {done && (
                  <span style={{ position: 'absolute', top: -4, insetInlineEnd: -4, fontSize: 12 }}>✅</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
