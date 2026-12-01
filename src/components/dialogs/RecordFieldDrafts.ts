import { nanoid } from 'nanoid';
import {
  RecordFieldsSchema,
  getRootField,
  type RecordField,
  type RecordValue,
} from '@/domain/profile';
import { normalizeStatusNumber } from '@/utils/utils';

export const FieldTypes = ['boolean', 'number'] as const;

export type DraftField = {
  key: string; // used at runtime only
  isNew: boolean;
  /** Takes over the previous mode's records, so it cannot be removed. */
  isInherited?: boolean;
  countSplitPart?: 'owned' | 'wanted';
  id: string;
  name: string;
  type: (typeof FieldTypes)[number];
  /** The type the existing records are stored as, absent for fields that have none yet. */
  savedType?: (typeof FieldTypes)[number];
  default: RecordValue;
  primary: boolean;
};

export const newRecordFieldDraftEntry = (primary = false): DraftField => ({
  key: nanoid(),
  isNew: true,
  id: '',
  name: '',
  type: 'boolean',
  default: false,
  primary,
});

export const buildRecordFieldDrafts = (fields?: RecordField[]): DraftField[] => {
  if (!fields) return [newRecordFieldDraftEntry(true)];

  const rootField = getRootField(fields);
  if (rootField) {
    return [
      {
        ...newRecordFieldDraftEntry(true),
        isInherited: true,
        type: rootField.type,
        savedType: rootField.type,
        default: rootField.default,
        primary: true,
        id: 'owned',
      },
    ];
  }

  return fields.map(field => ({
    key: nanoid(),
    isNew: false,
    id: field.id,
    name: field.name,
    type: field.type,
    savedType: field.type,
    default: field.default,
    primary: field.primary ?? false,
  }));
};

export const splitCountModeFields = (drafts: DraftField[], enabled: boolean): DraftField[] => {
  if (!enabled) {
    return drafts.flatMap(({ countSplitPart, ...draft }) =>
      countSplitPart === 'wanted' ? [] : [draft]
    );
  }

  const primary = drafts.find(draft => draft.primary && draft.isInherited);
  if (!primary || primary.countSplitPart) return drafts;

  const owned: DraftField = {
    ...primary,
    countSplitPart: 'owned',
    type: 'number',
    savedType: 'number',
    default: normalizeStatusNumber(primary.default),
  };
  const wanted: DraftField = {
    ...newRecordFieldDraftEntry(),
    isInherited: true,
    countSplitPart: 'wanted',
    id: 'wanted',
    type: 'number',
    savedType: 'number',
    default: 0,
  };

  return drafts.flatMap(draft => (draft.key === primary.key ? [owned, wanted] : [draft]));
};

export const validateRecordFieldDrafts = (drafts: DraftField[]): boolean =>
  RecordFieldsSchema.safeParse(drafts).success;

export const parseRecordFieldDrafts = (drafts: DraftField[]): RecordField[] =>
  RecordFieldsSchema.parse(drafts).map(({ primary, ...field }) => ({
    ...field,
    ...(primary && { primary: true }),
  }));
