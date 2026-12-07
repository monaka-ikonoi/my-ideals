import type { RecordField } from '@/domain/profile/record';
import type { FieldViewTransform, TransformDefinition } from '@/domain/profile/recordView';
import { normalizeStatusNumber } from '@/utils/utils';
import { getCompStats } from './stats';

type BuiltTransform =
  | { resultType: 'boolean'; transformFn: FieldViewTransform<boolean> }
  | { resultType: 'number'; transformFn: FieldViewTransform<number> };

function compRemainder(source: RecordField, keepComps = Infinity): FieldViewTransform<number> {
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
): BuiltTransform {
  switch (definition.operation) {
    case 'compRemainder':
      return {
        resultType: 'number',
        transformFn: compRemainder(source, definition.keepComps),
      };
  }
}
