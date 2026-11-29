import {
  MapPin,
  Mountain,
  Trees,
  Utensils,
  Waves,
  Tent,
  Landmark,
  Drama,
  Home,
  Sparkles,
  Droplets,
  type LucideIcon,
} from 'lucide-react';
import type { TourismCategory } from '../types/tourism';

export interface VillageCoordinate {
  name: string;
  latitude: number;
  longitude: number;
}

export const CISAGA_CENTER_COORDINATES = {
  lat: -7.3335,
  lng: 108.5065,
} as const;

export const CISAGA_VILLAGE_COORDINATES: readonly VillageCoordinate[] = [
  { name: 'Desa Cisaga', latitude: -7.3342, longitude: 108.5008 },
  { name: 'Desa Mekarmukti', latitude: -7.3358, longitude: 108.5452 },
  { name: 'Desa Karyamulya', latitude: -7.3326, longitude: 108.5321 },
  { name: 'Desa Sidamulya', latitude: -7.3494, longitude: 108.5344 },
  { name: 'Desa Kepel', latitude: -7.3025, longitude: 108.4712 },
  { name: 'Desa Wangunjaya', latitude: -7.3638, longitude: 108.5162 },
  { name: 'Desa Sukahurip', latitude: -7.3195, longitude: 108.4875 },
  { name: 'Desa Bangunharja', latitude: -7.3122, longitude: 108.5186 },
  { name: 'Desa Tanjungjaya', latitude: -7.3492, longitude: 108.4878 },
  { name: 'Desa Danasari', latitude: -7.3472, longitude: 108.5032 },
  { name: 'Desa Girimukti', latitude: -7.2998, longitude: 108.5295 },
] as const;

export interface TourismCategoryMeta {
  value: TourismCategory;
  shortLabel: string;
  icon: LucideIcon;
}

export const TOURISM_CATEGORY_META: readonly TourismCategoryMeta[] = [
  { value: 'Wisata Alam', shortLabel: 'Wisata Alam', icon: Trees },
  { value: 'Air Terjun dan Curug', shortLabel: 'Air Terjun & Curug', icon: Droplets },
  { value: 'Wisata Sungai', shortLabel: 'Wisata Sungai', icon: Waves },
  { value: 'Wisata Situ dan Bendungan', shortLabel: 'Situ & Bendungan', icon: Mountain },
  { value: 'Rekreasi Keluarga', shortLabel: 'Rekreasi Keluarga', icon: Sparkles },
  { value: 'Wisata Sejarah', shortLabel: 'Wisata Sejarah', icon: Landmark },
  { value: 'Wisata Budaya', shortLabel: 'Wisata Budaya', icon: Drama },
  { value: 'Wisata Desa', shortLabel: 'Wisata Desa', icon: Home },
  { value: 'Tempat Camping', shortLabel: 'Tempat Camping', icon: Tent },
  { value: 'Destinasi Kuliner', shortLabel: 'Destinasi Kuliner', icon: Utensils },
] as const;

export const DEFAULT_TOURISM_ICON = MapPin;
