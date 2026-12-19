import { useSyncExternalStore } from 'react';

// Même seuil que les règles « téléphone » de home.css.
const QUERY = '(max-width:760px)';

const subscribe = (notify: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};

export const usePhone = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false);
