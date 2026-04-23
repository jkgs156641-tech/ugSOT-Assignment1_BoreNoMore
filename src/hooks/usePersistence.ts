import { useState, useEffect } from 'react';
import type { UserPreferences, FavoriteActivity } from '../lib/utils';

export function usePersistence() {
  const [preferences, setPreferences] = useState<UserPreferences | null>(() => {
    const saved = localStorage.getItem('borenomore_preferences');
    return saved ? JSON.parse(saved) : null;
  });

  const [favorites, setFavorites] = useState<FavoriteActivity[]>(() => {
    const saved = localStorage.getItem('borenomore_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    if (preferences) {
      localStorage.setItem('borenomore_preferences', JSON.stringify(preferences));
    }
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem('borenomore_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const saveFavorite = (activity: FavoriteActivity) => {
    setFavorites(prev => {
      if (prev.find(f => f.id === activity.id)) return prev;
      return [...prev, activity];
    });
  };

  const removeFavorite = (id: string) => {
    setFavorites(prev => prev.filter(f => f.id !== id));
  };

  return {
    preferences,
    setPreferences,
    favorites,
    saveFavorite,
    removeFavorite
  };
}
