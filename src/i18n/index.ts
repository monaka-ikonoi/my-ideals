import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ja from './locales/ja.json';
import zh from './locales/zh.json';
import zhHant from './locales/zh-Hant.json';
import { useSettingsStore } from '@/stores/settingsStore';

const resources = {
  en: { translation: en },
  ja: { translation: ja },
  zh: { translation: zh },
  'zh-Hant': { translation: zhHant },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: useSettingsStore.getState().language,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  })
  .then(() => {
    document.documentElement.lang = i18n.language;
  });

i18n.on('languageChanged', lng => {
  document.documentElement.lang = lng;
});

export const supportedLanguages = Object.keys(resources) as (keyof typeof resources)[];

export default i18n;
