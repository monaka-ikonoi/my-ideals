import type { CollectionContextData } from '@/contexts/collection';
import type { RecordFieldView } from '@/domain/profile';
import type { TemplateCollectionItem } from '@/domain/template';
import { readFieldView } from '@/utils/recordUtils';
import { normalizeStatusBoolean, normalizeStatusNumber } from '@/utils/utils';

export const NumberFilterOperators = ['gt', 'gte', 'eq', 'lte', 'lt'] as const;
type NumberFilterOperator = (typeof NumberFilterOperators)[number];

export type FieldCondition =
  | { fieldId: string; type: 'boolean'; value: boolean }
  | { fieldId: string; type: 'number'; op: NumberFilterOperator; value: number };

export type FilterNode = FieldCondition | FilterGroup;

export type FilterGroup = {
  type: 'group';
  operator: 'and' | 'or';
  children: FilterNode[];
};

export type FilterExpression = FilterGroup | null;

export type RecordPredicate = (
  context: CollectionContextData,
  item: TemplateCollectionItem
) => boolean;

const compareNumber = (value: number, op: NumberFilterOperator, threshold: number): boolean => {
  switch (op) {
    case 'gt':
      return value > threshold;
    case 'gte':
      return value >= threshold;
    case 'eq':
      return value === threshold;
    case 'lte':
      return value <= threshold;
    case 'lt':
      return value < threshold;
  }
};

const buildConditionPredicate = (
  fieldView: RecordFieldView,
  condition: FieldCondition
): RecordPredicate =>
  condition.type === 'boolean'
    ? (context, item) =>
        normalizeStatusBoolean(readFieldView(fieldView, context, item)) === condition.value
    : (context, item) =>
        compareNumber(
          normalizeStatusNumber(readFieldView(fieldView, context, item)),
          condition.op,
          condition.value
        );

export function buildFilterPredicate(
  fieldViews: RecordFieldView[],
  expression: FilterExpression
): RecordPredicate | null {
  if (!expression) return null;

  const fieldViewsById = new Map(fieldViews.map(view => [view.id, view]));

  const compile = (node: FilterNode): RecordPredicate | null => {
    if (node.type !== 'group') {
      const fieldView = fieldViewsById.get(node.fieldId);
      return fieldView ? buildConditionPredicate(fieldView, node) : null;
    }

    const predicates = node.children
      .map(child => compile(child))
      .filter(predicate => predicate !== null);
    if (predicates.length === 0) return null;

    return node.operator === 'and'
      ? (context, item) => predicates.every(predicate => predicate(context, item))
      : (context, item) => predicates.some(predicate => predicate(context, item));
  };

  return compile(expression);
}

export function countFilterConditions(
  fieldViews: RecordFieldView[],
  expression: FilterExpression
): number {
  if (!expression) return 0;

  const fieldIds = new Set(fieldViews.map(view => view.id));
  const count = (node: FilterNode): number =>
    node.type === 'group'
      ? node.children.reduce((total, child) => total + count(child), 0)
      : Number(fieldIds.has(node.fieldId));

  return count(expression);
}
