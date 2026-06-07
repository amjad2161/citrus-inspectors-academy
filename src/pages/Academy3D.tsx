import { lazy, Suspense } from 'react';
import { Loading } from '@/academy3d/ui/Fallback';

// Lazy-load so the heavy three.js bundle is only fetched on the /academy route.
const Academy = lazy(() => import('@/academy3d/Academy'));

export default function Academy3D() {
  return (
    <Suspense fallback={<Loading />}>
      <Academy />
    </Suspense>
  );
}
