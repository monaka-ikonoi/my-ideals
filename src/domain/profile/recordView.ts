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
 * A view keeps its source field private and reads from the supplied context.
 * Identity views keep their field IDs for saved badges and filters. Custom computed
 * views use prefixed IDs without changing the persisted ComputedField configuration.
 */
export type RecordFieldView = {
  id: string;
  name: string;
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
    type: field.type,
    computed: false,
    read: (item, { records }) => field.get(records[item.id]),
  }));

  if (mode === 'count') return [...identityViews, ...countModeFieldViews(fields[0])];
  if (mode !== 'custom' || !computedFields?.length) return identityViews;

  const computedViews: RecordFieldView[] = [];
  for (const field of computedFields) {
    const source = fields.find(candidate => candidate.id === field.source);
    if (!source) continue;
    const { resultType, transformFn } = buildTransform(source, field.transform);
    computedViews.push({
      id: `${COMPUTED_VIEW_PREFIX}${field.id}`,
      name: field.name,
      type: resultType,
      computed: true,
      read: (item, context) => transformFn(source.get(context.records[item.id]), item, context),
    });
  }

  return [...identityViews, ...computedViews];
};
