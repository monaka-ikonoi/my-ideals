import type { TFunction } from 'i18next';
import type { CollectionContextData } from '@/contexts/collection';
import type { TemplateCollectionItem } from '@/domain/template';
import {
  type RecordField,
  type RecordValue,
  type RecordFieldView,
  DEFAULT_FIELD_ID,
} from '@/domain/profile';
import { COUNT_MODE_OWNED_ID, COUNT_MODE_WANTED_ID } from '@/misc/CountMode';

export const readFieldView = (
  fieldView: RecordFieldView,
  context: CollectionContextData,
  item: TemplateCollectionItem
): RecordValue => {
  const value = fieldView.source.get(context.records[item.id]);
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
