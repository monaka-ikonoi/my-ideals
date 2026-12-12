import type { CollectionContextData } from '@/contexts/collection';
import type { TemplateCollectionItem } from '@/domain/template';
import type { RecordField, RecordMode, RecordValue } from './record';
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

const COMPUTED_VIEW_PREFIX = '_computed_';

export type FieldViewTransform<T = RecordValue> = (
  value: RecordValue,
  item: TemplateCollectionItem,
  context: CollectionContextData
) => T;

/**
 * A view binds its source field and reads records from the supplied context.
 * Identity views keep their field IDs for saved badges and filters. Custom computed
 * views use prefixed IDs without changing the persisted ComputedField configuration.
 */
export type RecordFieldView = {
  id: string;
  name: string;
  source: RecordField;
  type: RecordField['type'];
  computed: boolean;
  read: (item: TemplateCollectionItem, context: CollectionContextData) => RecordValue;
};

export const buildRecordFieldViews = (
  mode: RecordMode,
  fields: readonly RecordField[],
  computedFields?: ComputedField[]
): RecordFieldView[] => {
  const identityViews: RecordFieldView[] = fields.map(field => ({
    id: field.id,
    name: field.name,
    source: field,
    type: field.type,
    computed: false,
    read: (item, { records }) => field.get(records[item.id]),
  }));

  if (mode === 'count') return [...identityViews, ...countModeFieldViews(fields[0])];
  if (mode !== 'custom' || !computedFields) return identityViews;

  const computedViews: RecordFieldView[] = [];
  for (const field of computedFields) {
    const sourceView = identityViews.find(view => view.id === field.source);
    if (!sourceView) continue;
    const { resultType, transformFn } = buildTransform(sourceView.source, field.transform);
    computedViews.push({
      id: `${COMPUTED_VIEW_PREFIX}${field.id}`,
      name: field.name,
      source: sourceView.source,
      type: resultType,
      computed: true,
      read: (item, context) => transformFn(sourceView.read(item, context), item, context),
    });
  }

  return [...identityViews, ...computedViews];
};
