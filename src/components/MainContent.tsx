import { useMemo } from 'react';
import { useProfileSessionStore, useActiveProfile } from '@/stores/profileSessionStore';
import { useProfileListStore } from '@/stores/profileListStore';
import { ProfileFieldsProvider } from '@/contexts/profileFieldsProvider';
import { buildTemplateContext, TemplateContext } from '@/contexts/template';
import { ProfileErrorPage } from './ProfileErrorPage';
import { ProfilePage } from './ProfilePage';
import { ProfileDialogs } from './ProfileDialogs';
import { EmptyPage } from './EmptyPage';
import { LoadingPage } from './ui/LoadingPage';

function TemplateScope({ children }: { children: React.ReactNode }) {
  const template = useActiveProfile(state => state.template);

  if (!template) throw new Error('TemplateScope requires a loaded template');

  const value = useMemo(() => buildTemplateContext(template), [template]);
  return <TemplateContext value={value}>{children}</TemplateContext>;
}

export function MainContent() {
  const activeProfileId = useProfileListStore(state => state.activeId);
  const profileLoadState = useProfileSessionStore(state => state.loadState);

  if (!activeProfileId) {
    return <EmptyPage />;
  }

  if (profileLoadState.status === 'error' || profileLoadState.status === 'template-error') {
    return <ProfileErrorPage message={profileLoadState.message} />;
  }

  if (profileLoadState.status !== 'success') {
    return <LoadingPage />;
  }

  return (
    <TemplateScope>
      <ProfileFieldsProvider>
        <ProfileDialogs />
        <ProfilePage />
      </ProfileFieldsProvider>
    </TemplateScope>
  );
}
