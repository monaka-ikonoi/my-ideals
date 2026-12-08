import { type Profile, type RecordField } from '@/domain/profile';
import { EMPTY_COLLECTION_RECORDS } from '@/domain/profile/collection';
import { type TemplateCollection } from '@/domain/template';
import { readField } from '@/utils/recordUtils';
import { normalizeStatusNumber } from '@/utils/utils';

export type StatsCounter = {
  total: number;
  collected: number;
  owned: number;
};

export type CompStats = {
  counter: StatsCounter;
  perMember: ReadonlyMap<string, number>;
};

export type CollectionStats = {
  items: StatsCounter;
  comps: StatsCounter;
};

export type AggregatedCollectionStats = CollectionStats & {
  totalCollections: number;
};

type CollectionRecords = Profile['collections'][string];

type StatsCache<T> = WeakMap<
  TemplateCollection,
  WeakMap<Readonly<CollectionRecords>, WeakMap<RecordField, T>>
>;

const itemStatsCache: StatsCache<StatsCounter> = new WeakMap();
const compStatsCache: StatsCache<CompStats> = new WeakMap();

/* Immutable snapshot references provide cache invalidation without explicit cleanup. */
function getCachedStats<T>(
  cache: StatsCache<T>,
  calculate: (
    collection: TemplateCollection,
    records: Readonly<CollectionRecords>,
    field: RecordField
  ) => T,
  collection: TemplateCollection,
  records: Readonly<CollectionRecords>,
  field: RecordField
): T {
  let byRecords = cache.get(collection);
  if (!byRecords) {
    byRecords = new WeakMap();
    cache.set(collection, byRecords);
  }
  let byField = byRecords.get(records);
  if (!byField) {
    byField = new WeakMap();
    byRecords.set(records, byField);
  }
  const cached = byField.get(field);
  if (cached) return cached;

  const stats = calculate(collection, records, field);
  byField.set(field, stats);
  return stats;
}

function calculateItemStats(
  collection: TemplateCollection,
  records: Readonly<CollectionRecords>,
  field: RecordField
): StatsCounter {
  let collected = 0;
  let owned = 0;

  for (const item of collection.items) {
    const count = Math.max(0, normalizeStatusNumber(readField(records[item.id], field)));
    if (count > 0) collected++;
    owned += count;
  }

  return { total: collection.items.length, collected, owned };
}

function calculateCompStats(
  collection: TemplateCollection,
  records: Readonly<CollectionRecords>,
  field: RecordField
): CompStats {
  const memberMinCounts = new Map<string, number>();
  for (const item of collection.items) {
    const count = Math.max(0, normalizeStatusNumber(readField(records[item.id], field)));
    const members = Array.isArray(item.member) ? item.member : [item.member];
    for (const member of members) {
      memberMinCounts.set(member, Math.min(count, memberMinCounts.get(member) ?? Infinity));
    }
  }

  let collected = 0;
  let owned = 0;
  for (const count of memberMinCounts.values()) {
    if (count > 0) collected++;
    owned += count;
  }

  return { counter: { total: memberMinCounts.size, collected, owned }, perMember: memberMinCounts };
}

export function getCompStats(
  collection: TemplateCollection,
  records: Readonly<CollectionRecords>,
  field: RecordField
): CompStats {
  return getCachedStats(compStatsCache, calculateCompStats, collection, records, field);
}

export function calculateCollectionStats(
  visibleCollection: TemplateCollection,
  baseCollection: TemplateCollection,
  records: Readonly<CollectionRecords>,
  field: RecordField
): CollectionStats {
  return {
    items: getCachedStats(itemStatsCache, calculateItemStats, visibleCollection, records, field),
    comps: getCompStats(baseCollection, records, field).counter,
  };
}

function addStatsCounter(target: StatsCounter, source: StatsCounter) {
  target.total += source.total;
  target.collected += source.collected;
  target.owned += source.owned;
}

export function calculateAggregatedCollectionStats(
  visibleCollections: TemplateCollection[],
  recordsByCollection: Readonly<Profile['collections']>,
  field: RecordField,
  baseCollectionMap?: Record<string, TemplateCollection>
): AggregatedCollectionStats {
  const result: AggregatedCollectionStats = {
    totalCollections: visibleCollections.length,
    items: { total: 0, collected: 0, owned: 0 },
    comps: { total: 0, collected: 0, owned: 0 },
  };

  for (const collection of visibleCollections) {
    const baseCollection = baseCollectionMap?.[collection.id] ?? collection;
    const stats = calculateCollectionStats(
      collection,
      baseCollection,
      recordsByCollection[baseCollection.id] ?? EMPTY_COLLECTION_RECORDS,
      field
    );
    addStatsCounter(result.items, stats.items);
    addStatsCounter(result.comps, stats.comps);
  }

  return result;
}
