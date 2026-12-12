import { getRecordAccessor } from './recordAccessor';

export type RecordValue = boolean | number;
export type RecordObject = Record<string, RecordValue>;
export type ItemRecord = RecordValue | RecordObject;

export const DEFAULT_FIELD_ID = '_value';

export const RECORD_FIELD_ID_PATTERN = /^[A-Za-z][A-Za-z0-9_-]*$/;
export const RECORD_FIELD_ID_MAX_LENGTH = 16;
export const RECORD_FIELD_NAME_MAX_LENGTH = 8;
export const RECORD_FIELDS_MAX = 16;

export type CustomField = {
  id: string;
  name: string;
  primary?: boolean;
  /** The record is this field's bare value rather than a `{ [id]: value }` entry. */
  root?: boolean;
} & ({ type: 'boolean'; default: boolean } | { type: 'number'; default: number });

/** Runtime accessors are bound to the profile mode. Only the definition is persisted. */
export type RecordField = Readonly<CustomField> & {
  readonly get: (record: ItemRecord | undefined) => RecordValue;
  readonly set: (record: ItemRecord | undefined, value: RecordValue) => ItemRecord;
};

export const RecordModes = ['standard', 'count', 'custom'] as const;

export type RecordMode = (typeof RecordModes)[number];

// name here is just a placeholder, it should never be shown
const PresetFields: Record<Exclude<RecordMode, 'custom'>, CustomField[]> = {
  standard: [
    { id: DEFAULT_FIELD_ID, name: '_', type: 'boolean', default: false, primary: true, root: true },
  ],
  count: [
    { id: DEFAULT_FIELD_ID, name: '_', type: 'number', default: 0, primary: true, root: true },
  ],
};

export function buildRecordFields(mode: RecordMode, customFields?: CustomField[]): RecordField[] {
  const fields = mode === 'custom' ? (customFields ?? []) : PresetFields[mode];
  const { getField, setField } = getRecordAccessor(mode);
  return fields.map(field => ({
    ...field,
    get: record => getField(record, field),
    set: (record, value) => setField(record, field, value),
  }));
}

export const getPrimaryField = (fields: RecordField[]): RecordField =>
  fields.find(field => field.primary)!;

export const getRootField = <T extends CustomField>(fields: readonly T[]): T | undefined =>
  fields.find(field => field.root);
