import type { CollectionContextData } from '@/contexts/collection';
import type { TemplateCollectionItem } from '@/domain/template';
import {
  buildRecordFields,
  type RecordField,
  type RecordModeSource,
  type RecordValue,
} from './record';
import { countModeFieldViews } from '@/misc/CountMode';
import { buildTransform } from '@/services/recordTransform';

export type TransformDefinition = {
  operation: 'compRemainder';
  keepComps?: number;
};

export type ComputedField = {
  id: string;
  name: string;
  source: string;
  transform: TransformDefinition;
};

/**
 * Read-only logical access; values are stored, written and migrated through RecordField.
 * Each field has exactly one same-ID identity view, preserving its name, type,
 * default and value semantics without a transform. Transform views have distinct
 * IDs from all fields and other views.
 */

export type RecordFieldView = {
  id: string;
  name: string;
  source: RecordField;
  transform?: (
    value: RecordValue,
    context: CollectionContextData,
    item: TemplateCollectionItem
  ) => RecordValue;
};

export const buildRecordFieldViews = (
  source: RecordModeSource & { computedFields?: ComputedField[] }
): RecordFieldView[] => {
  const fields = buildRecordFields(source);
  const identityViews: RecordFieldView[] = fields.map(field => ({
    id: field.id,
    name: field.name,
    source: field,
  }));

  if (source.mode === 'count') return [...identityViews, ...countModeFieldViews(fields[0])];

  if (source.mode === 'custom' && source.computedFields) {
    const computedViews = source.computedFields.reduce<RecordFieldView[]>(
      (result, computedField) => {
        const sourceField = fields.find(field => field.id === computedField.source);
        if (!sourceField) return result;
        const transform = buildTransform(sourceField, computedField.transform);
        if (transform) result.push({ ...computedField, source: sourceField, transform });
        return result;
      },
      []
    );
    return [...identityViews, ...computedViews];
  }

  return identityViews;
};
