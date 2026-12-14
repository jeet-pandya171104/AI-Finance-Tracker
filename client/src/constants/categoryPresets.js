// client/src/constants/categoryPresets.js

/**
 * Curated Lucide icon set — all confirmed valid names in lucide-react v0.4xx.
 * If you add one that doesn't exist, the picker will render a blank square.
 * Test by importing from lucide-react first, or check lucide.dev.
 */
export const CATEGORY_ICONS = [
  'tag', 'utensils', 'shopping-cart', 'shopping-bag', 'car', 'home',
  'film', 'heart-pulse', 'briefcase', 'laptop', 'trending-up', 'gift',
  'coffee', 'pizza', 'plane', 'train', 'fuel', 'book',
  'graduation-cap', 'dumbbell', 'paw-print', 'baby', 'wrench', 'zap',
  'phone', 'wifi', 'music', 'camera', 'shirt', 'scissors',
];

export const CATEGORY_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
  '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#64748b',
];

/**
 * Map of kebab-case lucide name → React component.
 * Importing every icon individually is intentional — dynamic import
 * by string is slow and breaks tree-shaking in Vite.
 */
import {
  Tag, Utensils, ShoppingCart, ShoppingBag, Car, Home,
  Film, HeartPulse, Briefcase, Laptop, TrendingUp, Gift,
  Coffee, Pizza, Plane, Train, Fuel, Book,
  GraduationCap, Dumbbell, PawPrint, Baby, Wrench, Zap,
  Phone, Wifi, Music, Camera, Shirt, Scissors,
} from 'lucide-react';

export const ICON_MAP = {
  tag: Tag,
  utensils: Utensils,
  'shopping-cart': ShoppingCart,
  'shopping-bag': ShoppingBag,
  car: Car,
  home: Home,
  film: Film,
  'heart-pulse': HeartPulse,
  briefcase: Briefcase,
  laptop: Laptop,
  'trending-up': TrendingUp,
  gift: Gift,
  coffee: Coffee,
  pizza: Pizza,
  plane: Plane,
  train: Train,
  fuel: Fuel,
  book: Book,
  'graduation-cap': GraduationCap,
  dumbbell: Dumbbell,
  'paw-print': PawPrint,
  baby: Baby,
  wrench: Wrench,
  zap: Zap,
  phone: Phone,
  wifi: Wifi,
  music: Music,
  camera: Camera,
  shirt: Shirt,
  scissors: Scissors,
};

export const getCategoryIcon = (name) => ICON_MAP[name] ?? Tag;