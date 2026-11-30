import { useMemo, useState } from 'react';
import { useShallow } from 'zustand/shallow';
import {
  getActiveProfile,
  useActiveProfile,
  useProfileSessionStore,
} from '@/stores/profileSessionStore';
import { buildCollectionContext } from '@/contexts/collection';
import { useTemplate } from '@/contexts/template';
import { type TemplateCollection } from '@/domain/template';
import {
  type ProfileCollection,
  getPrimaryField,
  EMPTY_COLLECTION_RECORDS,
} from '@/domain/profile';
import { debugLog } from '@/utils/debug';
import { readField } from '@/utils/recordUtils';
import { normalizeStatusBoolean } from '@/utils/utils';
import { buildFilterPredicate, type RecordPredicate } from '@/services/filter';

type FilteredCollectionsResult = {
  filteredCollections: TemplateCollection[];
  hiddenCount: number;
};

function useFilteredCollections(
  collections: TemplateCollection[],
  cachedStatus: ProfileCollection,
  hideCompleted: boolean
): FilteredCollectionsResult {
  const { selectedMembers, primaryField } = useActiveProfile(
    useShallow(state => ({
      selectedMembers: state.profile.selectedMembers,
      primaryField: getPrimaryField(state.fields),
    }))
  );

  return useMemo((): FilteredCollectionsResult => {
    if (collections.length === 0) return { filteredCollections: [], hiddenCount: 0 };

    const selected = new Set(selectedMembers);

    if (selected.size === 0 && !hideCompleted)
      return { filteredCollections: collections, hiddenCount: 0 };

    debugLog.store.log(
      `Apply filter, members: [${[...selected].join(',')}], hideCompleted: ${hideCompleted}`
    );
    debugLog.perf.time('Apply filter');

    const result = collections.reduce<FilteredCollectionsResult>(
      (acc, collection) => {
        const items =
          selected.size === 0
            ? collection.items
            : collection.items.filter(item =>
                typeof item.member === 'string'
                  ? selected.has(item.member)
                  : item.member.some(m => selected.has(m))
              );

        if (items.length === 0) {
          return acc;
        }

        if (hideCompleted) {
          const status = cachedStatus[collection.id] ?? EMPTY_COLLECTION_RECORDS;

          if (
            items.every(
              item => normalizeStatusBoolean(readField(status[item.id], primaryField)) === true
            )
          ) {
            acc.hiddenCount++;
            return acc;
          }
        }

        // Reuse the original reference when items were not actually filtered
        acc.filteredCollections.push(
          items === collection.items ? collection : { ...collection, items }
        );
        return acc;
      },
      { filteredCollections: [], hiddenCount: 0 }
    );

    debugLog.perf.timeEnd('Apply filter');
    return result;
  }, [collections, cachedStatus, selectedMembers, hideCompleted, primaryField]);
}

function useVisibleCollections(
  cachedStatus: ProfileCollection,
  filteredCollections: TemplateCollection[],
  predicate: RecordPredicate | null
) {
  const { collectionsById } = useTemplate();
  return useMemo(() => {
    if (!predicate) return filteredCollections;

    debugLog.perf.time(`Apply visible filter`);
    const result = filteredCollections.reduce<TemplateCollection[]>((acc, collection) => {
      const originalCollection = collectionsById.get(collection.id)!;
      const context = buildCollectionContext(originalCollection, cachedStatus[collection.id]);
      const items = collection.items.filter(item => predicate(context, item));

      if (items.length > 0) {
        // Reuse the original reference when every item passed the filter.
        acc.push(items.length === collection.items.length ? collection : { ...collection, items });
      }
      return acc;
    }, []);

    debugLog.perf.timeEnd(`Apply visible filter`);
    return result;
  }, [filteredCollections, collectionsById, cachedStatus, predicate]);
}

export function useCollectionFilter() {
  const [hideCompleted, setHideCompleted] = useState(false);

  debugLog.perf.time('useCollectionFilter');
  const collections = useTemplate().collections;

  // Intentionally read via getState() instead of subscribing，the filter result
  // should stay stable while the user toggles items.
  const cachedStatus = getActiveProfile().profile.collections;

  const fieldViews = useActiveProfile(state => state.fieldViews);
  const filter = useProfileSessionStore(state => state.filter);

  const predicate = useMemo(() => buildFilterPredicate(fieldViews, filter), [fieldViews, filter]);

  const { filteredCollections, hiddenCount } = useFilteredCollections(
    collections,
    cachedStatus,
    hideCompleted
  );

  const visibleCollections = useVisibleCollections(cachedStatus, filteredCollections, predicate);

  const collectionMap = useMemo(() => {
    const map: Record<string, TemplateCollection> = {};
    for (const collection of filteredCollections) {
      map[collection.id] = collection;
    }
    return map;
  }, [filteredCollections]);
  debugLog.perf.timeEnd('useCollectionFilter');

  return {
    filterProps: {
      hideCompleted,
      setHideCompleted,
    },
    filteredCollections,
    visibleCollections,
    collectionMap,
    hiddenCount,
  };
}
