import type { RecordField } from '@/domain/profile/record';
import type { RecordFieldView, TransformDefinition } from '@/domain/profile/recordView';
import { normalizeStatusNumber } from '@/utils/utils';
import { getCompStats } from './stats';

type FieldViewTransform = NonNullable<RecordFieldView['transform']>;

export const TransformSourceTypes: Record<TransformDefinition['operation'], RecordField['type']> = {
  compRemainder: 'number',
};

export function transformTypeCompatible(
  operation: TransformDefinition['operation'],
  sourceType: RecordField['type']
): boolean {
  return TransformSourceTypes[operation] === sourceType;
}

function compRemainder(source: RecordField, keepComps = Infinity): FieldViewTransform {
  return (value, { collection, records }, item) => {
    const { perMember } = getCompStats(collection, records, source);
    const members = Array.isArray(item.member) ? item.member : [item.member];
    // A shared item already counts toward each of its members' Comps.
    let compCount = 0;
    for (const member of members) compCount = Math.max(compCount, perMember.get(member) ?? 0);
    const reserved = Math.min(compCount, keepComps);
    return Math.max(0, normalizeStatusNumber(value) - reserved);
  };
}

export function buildTransform(
  source: RecordField,
  definition: TransformDefinition
): FieldViewTransform | undefined {
  if (!transformTypeCompatible(definition.operation, source.type)) return;
  switch (definition.operation) {
    case 'compRemainder':
      return compRemainder(source, definition.keepComps);
  }
}
