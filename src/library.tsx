import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

export type Movie = { id: number; title: string; year?: string; poster: string | null };
export type ListKey = 'collection' | 'watchlist' | 'wishlist';
type Lists = Record<ListKey, Movie[]>;

export const LISTS: Record<ListKey, { label: string; action: string; empty: string }> = {
  collection: { label: 'Vidéothèque', action: "Je l'ai", empty: 'Aucun film dans ta vidéothèque.' },
  watchlist: { label: 'À voir', action: 'À voir', empty: 'Rien à voir pour le moment.' },
  wishlist: { label: 'Souhaits', action: 'Je le veux', empty: 'Ta liste de souhaits est vide.' },
};

const STORAGE_KEY = 'cinetheque:lists';
const EMPTY: Lists = { collection: [], watchlist: [], wishlist: [] };

type Library = { lists: Lists; has: (list: ListKey, id: number) => boolean; toggle: (list: ListKey, movie: Movie) => void };
const LibraryContext = createContext<Library | null>(null);

async function load(): Promise<Lists> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return { ...EMPTY, ...(raw ? JSON.parse(raw) : {}) };
}

export function toggled(movies: Movie[], movie: Movie) {
  return movies.some((m) => m.id === movie.id) ? movies.filter((m) => m.id !== movie.id) : [movie, ...movies];
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [lists, setLists] = useState<Lists | null>(null);

  useEffect(() => {
    load().then(setLists);
  }, []);
  useEffect(() => {
    if (lists) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
  }, [lists]);

  if (!lists) return null;

  const library: Library = {
    lists,
    has: (list, id) => lists[list].some((m) => m.id === id),
    toggle: (list, movie) => setLists((l) => l && { ...l, [list]: toggled(l[list], movie) }),
  };
  return <LibraryContext.Provider value={library}>{children}</LibraryContext.Provider>;
}

export const useLibrary = () => useContext(LibraryContext)!;
