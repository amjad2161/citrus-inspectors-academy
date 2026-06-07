import { useEffect, useState } from 'react';
import { KidGeniusCanvas } from './three/KidGeniusCanvas';
import { Hud } from './ui/Hud';
import { WebGLFallback, isWebGLAvailable } from './ui/Fallback';

/**
 * Entry point for the continuous 3D KidGenius Academy. One persistent canvas
 * holds every world; a DOM HUD overlays navigation, language and progress.
 */
export default function Academy() {
  const [supported, setSupported] = useState<boolean | null>(null);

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
        </>
      ) : null}
    </div>
  );
}
