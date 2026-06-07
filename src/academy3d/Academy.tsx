import { useEffect, useState } from 'react';
import { KidGeniusCanvas } from './three/KidGeniusCanvas';
import { Hud } from './ui/Hud';
import { WebGLFallback, isWebGLAvailable } from './ui/Fallback';
import { academyStore, useAcademy } from './state/store';
import { LANGUAGES, translate } from './i18n/strings';
import { audio } from './audio/AudioManager';
import { narrator } from './audio/Narrator';
import { useT } from './i18n/useT';

function IntroOverlay({ onEnter }: { onEnter: () => void }) {
  const t = useT();
  const language = useAcademy((s) => s.language);
  const dir = LANGUAGES.find((l) => l.id === language)?.dir ?? 'ltr';

  const enter = () => {
    audio.start();
    audio.fanfare();
    narrator.speak(translate('narrate.greeting', language), language);
    onEnter();
  };

  return (
    <div
      dir={dir}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        textAlign: 'center',
        padding: 24,
        color: 'white',
        fontFamily: 'Fredoka, system-ui, sans-serif',
        background: 'radial-gradient(circle at 50% 30%, rgba(58,47,110,0.85), rgba(20,15,48,0.95))',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div style={{ fontSize: 64 }}>🏛️✨</div>
      <h1 style={{ fontSize: 34, fontWeight: 800, margin: 0 }}>{t('academy.title')}</h1>
      <p style={{ maxWidth: 460, fontSize: 17, opacity: 0.92, lineHeight: 1.5 }}>{t('academy.intro')}</p>

      <div style={{ display: 'flex', gap: 8 }}>
        {LANGUAGES.map((l) => (
          <button
            key={l.id}
            onClick={() => academyStore.setLanguage(l.id)}
            style={{
              cursor: 'pointer',
              border: l.id === language ? '2px solid #ffd36e' : '2px solid rgba(255,255,255,0.25)',
              borderRadius: 12,
              padding: '8px 14px',
              fontWeight: 700,
              fontFamily: 'inherit',
              color: 'white',
              background: l.id === language ? 'rgba(255,211,110,0.22)' : 'rgba(255,255,255,0.08)',
            }}
          >
            {l.label}
          </button>
        ))}
      </div>

      <button
        onClick={enter}
        style={{
          cursor: 'pointer',
          marginTop: 6,
          border: 'none',
          borderRadius: 18,
          padding: '16px 34px',
          fontSize: 20,
          fontWeight: 800,
          fontFamily: 'inherit',
          color: '#2b1a00',
          background: 'linear-gradient(135deg, #ffd36e, #ff9d3c)',
          boxShadow: '0 12px 30px -8px rgba(255,157,60,0.6)',
        }}
      >
        ▶ {t('academy.start')}
      </button>
    </div>
  );
}

/**
 * Entry point for the continuous 3D KidGenius Academy. One persistent canvas
 * holds every world; a DOM HUD overlays navigation, language and progress.
 */
export default function Academy() {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    setSupported(isWebGLAvailable());
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 20%, #2b2358, #140f30)',
        touchAction: 'none',
      }}
    >
      {supported === false ? (
        <WebGLFallback />
      ) : supported ? (
        <>
          <KidGeniusCanvas />
          <Hud />
          {!entered && <IntroOverlay onEnter={() => setEntered(true)} />}
        </>
      ) : null}
    </div>
  );
}
