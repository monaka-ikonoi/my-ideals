import { useMemo } from 'react';
import { useShallow } from 'zustand/shallow';
import { ProfileFieldsContext } from '@/contexts/profileFields';
import { buildRecordFieldViews } from '@/domain/profile';
import { useActiveProfile } from '@/stores/profileSessionStore';

export function ProfileFieldsProvider({ children }: { children: React.ReactNode }) {
  const { mode, fields, customFields, computedFields } = useActiveProfile(
    useShallow(state => ({
      mode: state.profile.mode,
      fields: state.fields,
      customFields: state.profile.customFields,
      computedFields: state.profile.computedFields,
    }))
  );
  const value = useMemo(
    () => ({
      mode,
      fields,
      fieldViews: buildRecordFieldViews(mode, fields, computedFields),
      raw: {
        customFields: customFields,
        computedFields: computedFields,
      },
    }),
    [mode, fields, customFields, computedFields]
  );

  return <ProfileFieldsContext value={value}>{children}</ProfileFieldsContext>;
}
