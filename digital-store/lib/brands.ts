import { siAdobe, siYoutube, siNetflix, siSpotify, siTelegram } from 'simple-icons';
import type { StaticImageData } from 'next/image';
import canvaImg from '../public/brand/canva.png';
import capcutImg from '../public/brand/capcut-white.png';

/**
 * Official brand marks come from simple-icons (https://simpleicons.org).
 * Brands without an official mark in that library fall back to a wordmark.
 */
export type BrandKey = 'canva' | 'adobe' | 'youtube' | 'netflix' | 'spotify' | 'telegram' | 'capcut';

export interface BrandMark {
  name: string;
  hex: string; // official brand color, used for glows
  path?: string; // official SVG path
  img?: StaticImageData; // supplied logo artwork (used when present)
  fill?: string; // fill override when the official color is unreadable on dark UI
  wordmark?: string; // text fallback when no official mark exists
}

export const BRANDS: Record<BrandKey, BrandMark> = {
  canva: { name: 'Canva', hex: '#00C4CC', img: canvaImg },
  adobe: { name: 'Adobe', hex: '#FF0000', path: siAdobe.path },
  youtube: { name: 'YouTube', hex: '#FF0000', path: siYoutube.path },
  netflix: { name: 'Netflix', hex: '#E50914', path: siNetflix.path },
  spotify: { name: 'Spotify', hex: '#1DB954', path: siSpotify.path },
  telegram: { name: 'Telegram', hex: '#26A5E4', path: siTelegram.path },
  capcut: { name: 'CapCut', hex: '#FFFFFF', img: capcutImg },
};

/** Maps a catalog product id to its brand. Products added later fall back to an initial. */
export const PRODUCT_BRAND: Record<string, BrandKey> = {
  'sub-canva-pro': 'canva',
  'sub-capcut-pro': 'capcut',
  'sub-youtube-premium': 'youtube',
  'sub-netflix-uhd': 'netflix',
  'sub-spotify-premium': 'spotify',
  'sub-adobe-creative-cloud': 'adobe',
  'sub-telegram-premium': 'telegram',
};

export function brandFor(productId: string): BrandKey | undefined {
  return PRODUCT_BRAND[productId];
}
