import { useMemo } from 'react';
import { useShallow } from 'zustand/shallow';
import { ProfileFieldsContext } from '@/contexts/profileFields';
import { buildRecordFields, buildRecordFieldViews } from '@/domain/profile';
import { useActiveProfile } from '@/stores/profileSessionStore';

export function ProfileFieldsProvider({ children }: { children: React.ReactNode }) {
  const source = useActiveProfile(
    useShallow(state => ({
      mode: state.profile.mode,
      customFields: state.profile.customFields,
      computedFields: state.profile.computedFields,
    }))
  );

  const fields = useMemo(() => buildRecordFields(source), [source]);
  const fieldViews = useMemo(() => buildRecordFieldViews(source), [source]);

  return (
    <ProfileFieldsContext
      value={{
        mode: source.mode,
        fields,
        fieldViews,
        raw: {
          customFields: source.customFields,
          computedFields: source.computedFields,
        },
      }}
    >
      {children}
    </ProfileFieldsContext>
  );
}
