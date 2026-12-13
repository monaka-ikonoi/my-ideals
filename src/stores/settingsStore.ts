import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n from '@/i18n';
import type { FilterGroup } from '@/services/filter';
import type { StorageBackend } from '@/storage/runtime';
import type { BadgeArrangement, BadgeMap } from '@/components/card/BadgeProps';

export type ImageOptions = {
  dimUntoggled?: boolean; // v3
  flatten?: boolean; // v4
  useProfileName?: boolean; // v7
};

export const buildDefaultImageOptions = (): Required<ImageOptions> => ({
  dimUntoggled: true,
  flatten: false,
  useProfileName: false,
});

/** Settings that depend on a profile's fields, so they cannot be shared across profiles. */
export type ProfileOptions = {
  badges?: BadgeMap;
  badgeArrangement?: BadgeArrangement;
  filterHistory?: FilterGroup[];
};

type SettingsStore = {
  // State
  language: string;
  disclaimerAccepted: boolean;
  storageBackend: StorageBackend; // v1
  imageOptions: Required<ImageOptions>; // v2
  itpWarningDismissed: boolean; // v5
  installBannerDismissed: boolean; // v5
  profileOptions: Record<string, ProfileOptions>; // v6

  // Actions
  setLanguage: (code: string) => void;
  setStorageBackend: (backend: StorageBackend) => void; // v1
  setImageOptions: (options: ImageOptions) => void; // v2 / v3 / v4 / v7
  dismissItpWarning: () => void; // v5
  dismissInstallBanner: () => void; // v5
  setProfileOptions: (profileId: string, options: ProfileOptions) => void; // v6
  clearProfileOptions: (profileId: string) => void; // v6
};

function getBrowserLanguage() {
  const locale = new Intl.Locale(navigator.language || 'en');
  if (locale.language === 'zh' && locale.maximize().script === 'Hant') {
    return 'zh-Hant';
  }
  return locale.language;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    set => ({
      language: getBrowserLanguage(),
      disclaimerAccepted: false,

      setLanguage: (code: string) => {
        i18n.changeLanguage(code);
        set({ language: code });
      },

      // v1
      storageBackend: 'indexedDb',
      setStorageBackend: (backend: StorageBackend) => {
        set({ storageBackend: backend });
      },

      // v2 / v3 / v4 / v7
      imageOptions: buildDefaultImageOptions(),
      setImageOptions: (options: ImageOptions) => {
        set(state => ({ imageOptions: { ...state.imageOptions, ...options } }));
      },

      // v5
      itpWarningDismissed: false,
      dismissItpWarning: () => set({ itpWarningDismissed: true }),
      installBannerDismissed: false,
      dismissInstallBanner: () => set({ installBannerDismissed: true }),

      // v6
      profileOptions: {},
      setProfileOptions: (profileId: string, options: ProfileOptions) => {
        set(state => ({
          profileOptions: {
            ...state.profileOptions,
            [profileId]: { ...state.profileOptions[profileId], ...options },
          },
        }));
      },
      clearProfileOptions: (profileId: string) => {
        set(state => ({
          profileOptions: Object.fromEntries(
            Object.entries(state.profileOptions).filter(([id]) => id !== profileId)
          ),
        }));
      },
    }),
    {
      name: 'my-ideals:settings',
      version: 7,
      migrate: (persisted, version) => {
        const state = persisted as Partial<SettingsStore>;
        if (version === 0) {
          state.storageBackend = 'localStorage';
        }
        if (version < 2) {
          state.imageOptions = buildDefaultImageOptions();
        }
        if (version < 3) {
          state.imageOptions = {
            ...(state.imageOptions ?? buildDefaultImageOptions()),
            dimUntoggled: true,
          };
        }
        if (version < 4) {
          state.imageOptions = {
            ...(state.imageOptions ?? buildDefaultImageOptions()),
            flatten: false,
          };
        }
        if (version < 5) {
          state.itpWarningDismissed = false;
          state.installBannerDismissed = false;
        }
        if (version < 6) {
          state.profileOptions = {};
          state.imageOptions = {
            ...buildDefaultImageOptions(),
            dimUntoggled: state.imageOptions?.dimUntoggled ?? true,
            flatten: state.imageOptions?.flatten ?? false,
          };
        }
        if (version < 7) {
          state.imageOptions = {
            ...buildDefaultImageOptions(),
            ...state.imageOptions,
            useProfileName: false,
          };
        }
        return state;
      },
    }
  )
);
