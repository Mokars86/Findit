export type FileCategory = 'image' | 'video' | 'document' | 'audio' | 'apk' | 'download' | 'archive';

export interface VirtualFile {
  id: string;
  name: string;
  category: FileCategory;
  extension: string;
  size: number; // in bytes
  folder: string;
  modifiedAt: string;
  isFavorite: boolean;
  isLocked: boolean; // Managed inside the Secure Vault
  description?: string; // Semantic descriptions for Gemini search
  tags?: string[];
}

export interface SearchResult {
  file: VirtualFile;
  relevanceScore: number;
  aiExplanation?: string;
}

export interface CategoryStats {
  category: FileCategory;
  count: number;
  size: number;
  label: string;
  color: string;
}

export interface StorageStats {
  totalSecured: number;
  totalSize: number; // e.g. 128GB total
  usedSize: number;
  categoryStats: CategoryStats[];
}

export interface Recommendation {
  id: string;
  title: string;
  description: string;
  type: 'duplicate' | 'large_file' | 'unused_apk' | 'junk_cache';
  filesAffected: string[]; // File IDs
  severity: 'low' | 'medium' | 'high';
  potentialSavings: number; // bytes
}

export interface UserProfile {
  name: string;
  avatarUrl?: string;
  isPremium: boolean;
  permissions: {
    storage: boolean;
    media: boolean;
    notifications: boolean;
    microphone: boolean;
  };
}

export interface AppState {
  currentStep: 'splash' | 'onboarding' | 'permission' | 'scanning' | 'main';
  activeTab: 'home' | 'search' | 'categories' | 'storage' | 'profile';
  selectedFile: VirtualFile | null;
  vaultUnlocked: boolean;
  isSecureVaultOpen: boolean;
}
