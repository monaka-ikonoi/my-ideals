import { memo, useMemo } from 'react';
import { useShallow } from 'zustand/shallow';
import { type TemplateCollection, type TemplateCollectionItem } from '@/domain/template';
import { EMPTY_COLLECTION_RECORDS } from '@/domain/profile';
import { useActiveProfile } from '@/stores/profileSessionStore';
import { debugLog } from '@/utils/debug';
import { type ResolvedLayout } from '@/utils/layoutUtils';
import {
  CollectionContext,
  buildCollectionContext,
  type CollectionContextData,
} from '@/contexts/collection';
import { ItemCard } from './card/ItemCard';
import { type ItemCardMode } from './card/types';

type CollectionScopeProps = {
  collection: Readonly<TemplateCollection>;
  children: (context: CollectionContextData) => React.ReactNode;
};

function CollectionScope({ collection, children }: CollectionScopeProps) {
  const records = useActiveProfile(
    state => state.profile.collections[collection.id] ?? EMPTY_COLLECTION_RECORDS
  );
  const context = useMemo(() => buildCollectionContext(collection, records), [collection, records]);

  return <CollectionContext value={context}>{children(context)}</CollectionContext>;
}

export type ImageGridContent = {
  collection: Readonly<TemplateCollection>;
  items: readonly TemplateCollectionItem[];
};

type ImageGridProps = {
  content: readonly ImageGridContent[];
  layout: ResolvedLayout;
  mode?: ItemCardMode;
};

export const ImageGrid = memo(function ImageGrid({
  content,
  layout,
  mode = 'normal',
}: ImageGridProps) {
  debugLog.render.log(`ImageGrid: ${content.length} collections`);

  const { fields, fieldViews, recordMode } = useActiveProfile(
    useShallow(state => ({
      fields: state.fields,
      fieldViews: state.fieldViews,
      recordMode: state.profile.mode,
    }))
  );

  /* To make rotated item height = (column width) * (h/w), its width need to be height * (h/w).
  /* Column wideth is (100% - gap) / 2.
   */
  const rotatedWidthFactor = useMemo(() => {
    const [w, h] = layout.aspectRatio.split('/').map(Number);
    return (h / w) ** 2 / 2;
  }, [layout.aspectRatio]);

  return (
    <div
      className={
        mode === 'export'
          ? `mx-auto grid max-w-[1600px] grid-cols-[repeat(var(--cols),minmax(0,1fr))] items-start
            gap-[var(--gap)]`
          : `mx-auto grid max-w-[480px] grid-cols-[repeat(var(--cols),minmax(0,1fr))] items-start
            gap-[var(--gap)] [--cols:var(--cols-xs)] [--gap:var(--gap-xs)] md:max-w-[960px]
            md:[--cols:var(--cols-md)] md:[--gap:var(--gap-md)] 2xl:max-w-[1600px]
            2xl:[--cols:var(--cols-2xl)] 2xl:[--gap:var(--gap-2xl)]`
      }
      style={
        mode === 'export'
          ? ({
              '--cols': layout.columns[2],
              '--gap': `${layout.gaps[2]}px`,
            } as React.CSSProperties)
          : ({
              '--cols-xs': layout.columns[0],
              '--cols-md': layout.columns[1],
              '--cols-2xl': layout.columns[2],
              '--gap-xs': `${layout.gaps[0]}px`,
              '--gap-md': `${layout.gaps[1]}px`,
              '--gap-2xl': `${layout.gaps[2]}px`,
            } as React.CSSProperties)
      }
    >
      {content.map(({ collection, items }) => (
        <CollectionScope key={collection.id} collection={collection}>
          {({ records }) =>
            items.map(item => (
              <div
                key={item.id}
                className={item.rotated ? 'col-span-2 justify-self-center' : undefined}
                style={
                  item.rotated
                    ? // Limit the computed width of rotated items to 100% to avoid overflow.
                      { width: `min(calc((100% - var(--gap)) * ${rotatedWidthFactor}), 100%)` }
                    : undefined
                }
              >
                <ItemCard
                  collectionId={collection.id}
                  item={item}
                  mode={mode}
                  aspectRatio={layout.aspectRatio}
                  fields={fields}
                  fieldViews={fieldViews}
                  recordMode={recordMode}
                  record={records[item.id]}
                />
              </div>
            ))
          }
        </CollectionScope>
      ))}
    </div>
  );
});
