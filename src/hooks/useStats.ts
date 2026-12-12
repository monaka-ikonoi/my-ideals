import { useMemo, useDeferredValue } from 'react';
import { useShallow } from 'zustand/shallow';
import { type TemplateCollection } from '@/domain/template';
import { getPrimaryField, EMPTY_COLLECTION_RECORDS } from '@/domain/profile';
import { useActiveProfile } from '@/stores/profileSessionStore';
import { useProfileFields } from '@/contexts/profileFields';
import { debugLog } from '@/utils/debug';
import { calculateAggregatedCollectionStats, calculateCollectionStats } from '@/services/stats';

export function useCollectionStats(
  visibleCollections: TemplateCollection,
  baseCollection: TemplateCollection = visibleCollections
) {
  const statusMap = useActiveProfile(
    useShallow(state => state.profile.collections[baseCollection.id] ?? EMPTY_COLLECTION_RECORDS)
  );
  const primaryField = getPrimaryField(useProfileFields().fields);

  return useMemo(() => {
    debugLog.perf.time(`calculateCollectionStats: ${baseCollection.id}`);
    const stats = calculateCollectionStats(
      visibleCollections,
      baseCollection,
      statusMap,
      primaryField
    );
    debugLog.perf.timeEnd(`calculateCollectionStats: ${baseCollection.id}`);
    return stats;
  }, [baseCollection, visibleCollections, statusMap, primaryField]);
}

export function useAggregatedCollectionStats(
  visibleCollections: TemplateCollection[],
  baseCollectionMap?: Record<string, TemplateCollection>
) {
  const statusMaps = useActiveProfile(state => state.profile.collections);
  const primaryField = useDeferredValue(getPrimaryField(useProfileFields().fields));
  // Defer the statusMaps so rapid toggles don't block the main thread on large templates
  const deferredStatusMaps = useDeferredValue(statusMaps);
  const deferredCollections = useDeferredValue(visibleCollections);
  const deferredBaseMap = useDeferredValue(baseCollectionMap);

  return useMemo(() => {
    debugLog.perf.time(`calculateAggregatedCollectionStats`);
    const stats = calculateAggregatedCollectionStats(
      deferredCollections,
      deferredStatusMaps,
      primaryField,
      deferredBaseMap
    );
    debugLog.perf.timeEnd(`calculateAggregatedCollectionStats`);
    return stats;
  }, [deferredCollections, deferredBaseMap, deferredStatusMaps, primaryField]);
}
