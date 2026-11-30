import type { TFunction } from 'i18next';
import type { CollectionContextData } from '@/contexts/collection';
import type { TemplateCollectionItem } from '@/domain/template';
import {
  getRootField,
  type ItemRecord,
  type RecordField,
  type RecordValue,
  type RecordFieldView,
  DEFAULT_FIELD_ID,
} from '@/domain/profile';
import { COUNT_MODE_OWNED_ID, COUNT_MODE_WANTED_ID } from '@/misc/CountMode';

export const createDefaultRecord = (fields: RecordField[]): ItemRecord => {
  const rootField = getRootField(fields);
  if (rootField) return rootField.default;
  return Object.fromEntries(fields.map(field => [field.id, field.default]));
};

export const readField = (record: ItemRecord | undefined, field: RecordField): RecordValue => {
  if (record === undefined) return field.default;
  if (typeof record === 'object') {
    return Object.hasOwn(record, field.id) ? record[field.id] : field.default;
  }
  return field.root ? record : field.default;
};

export const writeField = (
  record: ItemRecord,
  field: RecordField,
  value: RecordValue
): ItemRecord =>
  field.root ? value : { ...(typeof record === 'object' ? record : {}), [field.id]: value };

export const readFieldView = (
  fieldView: RecordFieldView,
  context: CollectionContextData,
  item: TemplateCollectionItem
): RecordValue => {
  const value = readField(context.records[item.id], fieldView.source);
  return fieldView.transform ? fieldView.transform(value, context, item) : value;
};

export const resolveSpecialFieldName = (
  t: TFunction,
  field: Pick<RecordField, 'id' | 'name'>
): string => {
  switch (field.id) {
    case DEFAULT_FIELD_ID:
      return t('misc.count-mode.default-label');
    case COUNT_MODE_OWNED_ID:
      return t('misc.count-mode.owned-label');
    case COUNT_MODE_WANTED_ID:
      return t('misc.count-mode.wanted-label');
    default:
      return field.name;
  }
};
