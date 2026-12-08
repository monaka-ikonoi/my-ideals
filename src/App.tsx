import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Navbar } from '@/components/Navbar';
import { useProfileSessionStore } from './stores/profileSessionStore';
import { GlobalDialogs } from './components/GlobalDialogs';
import { GlobalToaster } from './components/GlobalToaster';
import { GlobalBanners } from './components/GlobalBanners';
import { MainContent } from './components/MainContent';
import { usePwaUpdate } from './hooks/usePwaUpdate';
import { DEV_MODE, PREVIEW_DEPLOY } from './utils/appInfo';

export default function App() {
  const { t } = useTranslation();

  usePwaUpdate();

  useEffect(() => {
    document.title = `${t('app.name')} - ${t('app.tagline')}`;
    if (DEV_MODE) document.title = `[DEV] ${document.title}`;
    if (PREVIEW_DEPLOY) document.title = `[Preview] ${document.title}`;
  }, [t]);

  useEffect(() => {
    const flushSafely = () => {
      void useProfileSessionStore.getState().flush();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flushSafely();
    };

    window.addEventListener('beforeunload', flushSafely);
    window.addEventListener('pagehide', flushSafely);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      window.removeEventListener('beforeunload', flushSafely);
      window.removeEventListener('pagehide', flushSafely);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <div className="pb-safe flex min-h-screen flex-col bg-gray-50">
      <Navbar />
      <div className="pr-safe pl-safe flex flex-1 flex-col">
        <GlobalBanners />
        <MainContent />
      </div>
      <GlobalDialogs />
      <GlobalToaster />
    </div>
  );
}
