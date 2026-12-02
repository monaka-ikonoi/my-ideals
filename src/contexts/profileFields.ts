import { createContext, use } from 'react';
import type { RecordMode, RecordField, RecordFieldView } from '@/domain/profile';

type ProfileFieldsContextData = {
  readonly mode: RecordMode;
  readonly fields: RecordField[];
  readonly fieldViews: RecordFieldView[];
};

export const ProfileFieldsContext = createContext<ProfileFieldsContextData | null>(null);

export function useProfileFields() {
  const context = use(ProfileFieldsContext);
  if (!context) throw new Error('ProfileFieldsProvider is missing');
  return context;
}
