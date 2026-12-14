/**
 * AI Arcade — Language-Ready i18n Dictionary
 */

import { getSettings } from './storage.js';

const STRINGS = {
  en: {
    nav_home: 'Home',
    nav_games: 'Games',
    nav_categories: 'Categories',
    nav_achievements: 'Achievements',
    nav_profile: 'Profile',
    nav_about: 'About',
    hero_badge: 'Zero-Reload Instant Engine',
    hero_cta_browse: 'Explore Games',
    search_placeholder: 'Search games, AI modes, or tags (e.g., Snake, Minimax, Reflex)...',
    daily_kicker: 'Daily Challenge',
    featured_title: 'Featured Games',
    new_releases_title: 'New Releases',
    trending_title: 'Trending Games',
    recent_title: 'Continue Playing',
    favorites_title: 'My Favorites',
    popular_cats_title: 'Popular Categories',
    profile_title: 'Player Profile',
    achievements_title: 'Achievements',
    settings_title: 'Arcade Settings'
  },
  es: {
    nav_home: 'Inicio',
    nav_games: 'Juegos',
    nav_categories: 'Categorías',
    nav_achievements: 'Logros',
    nav_profile: 'Perfil',
    nav_about: 'Acerca de',
    hero_badge: 'Motor Instantáneo Sin Recargas',
    hero_cta_browse: 'Explorar Juegos',
    search_placeholder: 'Buscar juegos, modos IA o etiquetas...',
    daily_kicker: 'Desafío Diario',
    featured_title: 'Juegos Destacados',
    new_releases_title: 'Nuevos Lanzamientos',
    trending_title: 'Juegos en Tendencia',
    recent_title: 'Continuar Jugando',
    favorites_title: 'Mis Favoritos',
    popular_cats_title: 'Categorías Populares',
    profile_title: 'Perfil del Jugador',
    achievements_title: 'Logros',
    settings_title: 'Ajustes del Arcade'
  },
  fr: {
    nav_home: 'Accueil',
    nav_games: 'Jeux',
    nav_categories: 'Catégories',
    nav_achievements: 'Succès',
    nav_profile: 'Profil',
    nav_about: 'À propos',
    hero_badge: 'Moteur Instantané Sans Rechargement',
    hero_cta_browse: 'Explorer les Jeux',
    search_placeholder: 'Rechercher des jeux, modes IA ou tags...',
    daily_kicker: 'Défi du Jour',
    featured_title: 'Jeux en Vedette',
    new_releases_title: 'Nouveautés',
    trending_title: 'Tendances',
    recent_title: 'Continuer à Jouer',
    favorites_title: 'Mes Favoris',
    popular_cats_title: 'Catégories Populaires',
    profile_title: 'Profil du Joueur',
    achievements_title: 'Succès',
    settings_title: 'Paramètres Arcade'
  }
};

export const SUPPORTED_LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'es', label: 'Español' },
  { id: 'fr', label: 'Français' }
];

export function t(key) {
  const lang = getSettings().language || 'en';
  return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key;
}
