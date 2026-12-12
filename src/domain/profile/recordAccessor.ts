import type { ItemRecord, RecordObject, CustomField, RecordMode, RecordValue } from './record';

export type RecordAccessor = {
  readonly getField: (record: ItemRecord | undefined, field: CustomField) => RecordValue;
  readonly setField: (
    record: ItemRecord | undefined,
    field: CustomField,
    value: RecordValue
  ) => ItemRecord;
  readonly createDefaultRecord: (fields: readonly CustomField[]) => ItemRecord;
};

const primitiveAccessor: RecordAccessor = {
  getField: (record, field) => (record as RecordValue | undefined) ?? field.default,
  setField: (_record, _field, value) => value,
  createDefaultRecord: fields => fields[0].default,
};

const objectAccessor: RecordAccessor = {
  getField: (record, field) => {
    const data = record as RecordObject | undefined;
    return data && Object.hasOwn(data, field.id) ? data[field.id] : field.default;
  },
  setField: (record, field, value) => ({
    ...(record as RecordObject | undefined),
    [field.id]: value,
  }),
  createDefaultRecord: fields => Object.fromEntries(fields.map(field => [field.id, field.default])),
};

const RecordAccessor = {
  standard: primitiveAccessor,
  count: primitiveAccessor,
  custom: objectAccessor,
} satisfies Record<RecordMode, RecordAccessor>;

export const getRecordAccessor = (mode: RecordMode): RecordAccessor => RecordAccessor[mode];
