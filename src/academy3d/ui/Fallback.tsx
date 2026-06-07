import { useT } from '../i18n/useT';

const center: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 16,
  textAlign: 'center',
  padding: 24,
  color: 'white',
  fontFamily: 'Fredoka, system-ui, sans-serif',
  background: 'radial-gradient(circle at 50% 30%, #3a2f6e, #160f33)',
};

export function Loading() {
  const t = useT();
  return (
    <div style={center}>
      <div style={{ fontSize: 48 }}>🏛️✨</div>
      <div style={{ fontSize: 20, fontWeight: 700 }}>{t('academy.loading')}</div>
    </div>
  );
}

export function WebGLFallback() {
  const t = useT();
  return (
    <div style={center}>
      <div style={{ fontSize: 48 }}>🧩</div>
      <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>{t('academy.webglTitle')}</h1>
      <p style={{ maxWidth: 420, opacity: 0.9 }}>{t('academy.webglBody')}</p>
      <a
        href="/"
        style={{
          marginTop: 8,
          background: 'rgba(255,255,255,0.18)',
          border: '1px solid rgba(255,255,255,0.3)',
          borderRadius: 14,
          padding: '12px 22px',
          color: 'white',
          fontWeight: 700,
          textDecoration: 'none',
        }}
      >
        {t('academy.classicGames')}
      </a>
    </div>
  );
}

export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}
