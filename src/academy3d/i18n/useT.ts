import { useAcademy } from '../state/store';
import { translate } from './strings';

/** Returns a translator bound to the current academy language. */
export function useT() {
  const language = useAcademy((s) => s.language);
  return (key: string) => translate(key, language);
}
