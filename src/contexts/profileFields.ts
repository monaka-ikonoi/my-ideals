import { createContext, use } from 'react';
import type { RecordMode, RecordField, RecordFieldView, ComputedField } from '@/domain/profile';

type ProfileFieldsContextData = {
  readonly mode: RecordMode;
  readonly fields: RecordField[];
  readonly fieldViews: RecordFieldView[];
  readonly raw: {
    readonly customFields?: RecordField[];
    readonly computedFields?: ComputedField[];
  };
};

export const ProfileFieldsContext = createContext<ProfileFieldsContextData | null>(null);

export function useProfileFields() {
  const context = use(ProfileFieldsContext);
  if (!context) throw new Error('ProfileFieldsProvider is missing');
  return context;
}
