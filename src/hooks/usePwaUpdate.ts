import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useRegisterSW } from 'virtual:pwa-register/react';
import i18n from '@/i18n';
import { useDialogStore } from '@/stores/dialogStore';
import { useProfileSessionStore } from '@/stores/profileSessionStore';
import { LONG_VERSION } from '@/utils/appInfo';
import { debugLog } from '@/utils/debug';

const VERSION_KEY = `my-ideals:version`;
const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;
const PWA_ENABLED = import.meta.env.PROD && 'serviceWorker' in navigator;

export function usePwaUpdate() {
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const [needReload, setNeedReload] = useState(false);
  const shouldReload = useDialogStore(state => needReload && state.activeDialog.type === null);

  useRegisterSW({
    onNeedReload() {
      setNeedReload(true);
    },
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      registrationRef.current = registration;
      debugLog.network.log('Service worker registered');
    },
    onRegisterError(error) {
      debugLog.network.log('Service worker registration failed', error);
    },
  });

  useEffect(() => {
    if (!shouldReload) return;

    let cancelled = false;

    async function saveAndReload() {
      try {
        await useProfileSessionStore.getState().flush();
      } catch (error) {
        if (!cancelled) setNeedReload(false);
        debugLog.storage.error('Failed to save the active profile before updating', error);
        return;
      }

      // Another dialog may have opened while the profile was being saved.
      if (cancelled || useDialogStore.getState().activeDialog.type !== null) return;

      setNeedReload(false);
      window.location.reload();
    }

    void saveAndReload();
    return () => {
      cancelled = true;
    };
  }, [shouldReload]);

  useEffect(() => {
    if (!PWA_ENABLED) return;

    const checkForUpdate = () => {
      void registrationRef.current?.update().catch(error => {
        debugLog.network.log('Service worker update check failed', error);
      });
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') checkForUpdate();
    };

    const checkUpdateInterval = window.setInterval(checkForUpdate, UPDATE_CHECK_INTERVAL_MS);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('online', checkForUpdate);

    return () => {
      window.clearInterval(checkUpdateInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', checkForUpdate);
    };
  }, []);

  useEffect(() => {
    if (!PWA_ENABLED) return;

    try {
      const previousVersion = localStorage.getItem(VERSION_KEY);
      if (previousVersion === LONG_VERSION) return;

      localStorage.setItem(VERSION_KEY, LONG_VERSION);
      if (previousVersion !== null) {
        toast.success(i18n.t('toast.app-updated', { version: LONG_VERSION }), { duration: 5000 });
      }
    } catch (error) {
      debugLog.storage.log('Could not record the current PWA version', error);
    }
  }, []);
}
