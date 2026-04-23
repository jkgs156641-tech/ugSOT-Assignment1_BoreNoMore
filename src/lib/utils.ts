import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type Category = 'Entertainment' | 'Studies' | 'Sports' | 'Creative' | 'Social' | 'Self-Care';

export interface UserPreferences {
  name: string;
  hobbies: string[];
  interests: string[];
  onboarded: boolean;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  category: Category;
  timestamp: number;
}

export interface FavoriteActivity extends Activity {
  savedAt: number;
}

export interface Squad {
  id: string;
  members: string[];
  lastActivity: Activity | null;
}
