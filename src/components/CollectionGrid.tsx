import { memo, useMemo } from 'react';
import { type TemplateCollection } from '@/domain/template';
import { useTemplate } from '@/contexts/template';
import { debugLog } from '@/utils/debug';
import {
  computeGaps,
  resolveAspectRatio,
  resolveColumns,
  type ResolvedLayout,
} from '@/utils/layoutUtils';
import { ImageGrid } from './ImageGrid';
import { type ItemCardMode } from './card/types';
import { type RecordFieldView } from '@/domain/profile';

type CollectionGridProps = {
  collection: TemplateCollection;
  columns?: [number, number, number];
  mode?: ItemCardMode;
  selectedFieldViews?: readonly RecordFieldView[];
};

export const CollectionGrid = memo(function CollectionGrid({
  collection,
  columns,
  ...modeProps
}: CollectionGridProps) {
  debugLog.render.log(`CollectionGrid: ${collection.id}`);

  const { collectionsById, layout: templateLayout } = useTemplate();
  const originalCollection = collectionsById.get(collection.id)!;
  const content = useMemo(
    () => [{ collection: originalCollection, items: collection.items }],
    [originalCollection, collection.items]
  );

  const collectionLayout = collection.layout;
  const computedLayout = useMemo<ResolvedLayout>(() => {
    const computedColumns = columns ? columns : resolveColumns(collectionLayout, templateLayout);
    return {
      aspectRatio: resolveAspectRatio(collectionLayout, templateLayout),
      columns: computedColumns,
      gaps: computeGaps(computedColumns),
    };
  }, [columns, collectionLayout, templateLayout]);
  return <ImageGrid content={content} layout={computedLayout} {...modeProps} />;
});
