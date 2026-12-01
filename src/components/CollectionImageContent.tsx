import { useMemo } from 'react';
import type { RecordFieldView } from '@/domain/profile';
import type { TemplateCollection } from '@/domain/template';
import { ImageOptionsContext, type ImageRenderOptions } from '@/contexts/imageOptions';
import { useTemplate } from '@/contexts/template';
import { APP_NAME, LONG_VERSION } from '@/utils/appInfo';
import { resolveLayout } from '@/utils/layoutUtils';
import { CollectionGrid } from './CollectionGrid';
import { ImageGrid } from './ImageGrid';

type CollectionImageContentProps = {
  templateName: string;
  templateId: string;
  profileId: string;
  profileName: string;
  collections: TemplateCollection[];
  captureTime: string;
  imageOptions: ImageRenderOptions;
  selectedFieldViews: readonly RecordFieldView[];
};

function FlattenedCollectionGrid({
  collections,
  selectedFieldViews,
}: Pick<CollectionImageContentProps, 'collections' | 'selectedFieldViews'>) {
  const { collectionsById, layout: templateLayout } = useTemplate();

  const content = useMemo(
    () =>
      collections.map(collection => ({
        collection: collectionsById.get(collection.id)!,
        items: collection.items,
      })),
    [collections, collectionsById]
  );
  const layout = useMemo(() => resolveLayout(templateLayout), [templateLayout]);

  return (
    <ImageGrid
      content={content}
      layout={layout}
      mode="export"
      selectedFieldViews={selectedFieldViews}
    />
  );
}

export function CollectionImageContent({
  templateName,
  templateId,
  profileId,
  profileName,
  collections,
  captureTime,
  imageOptions,
  selectedFieldViews,
}: CollectionImageContentProps) {
  const singleCollection = !imageOptions.useProfileName && collections.length === 1;
  const title = imageOptions.useProfileName ? profileName : templateName;

  return (
    <ImageOptionsContext value={imageOptions}>
      <div className="bg-white text-gray-900">
        <div className="px-8 pt-6">
          <h1 className="text-3xl leading-tight font-semibold">
            {singleCollection && !imageOptions.flatten ? collections[0].name : title}
          </h1>
        </div>

        {imageOptions.flatten ? (
          <div className="px-8 py-4">
            <FlattenedCollectionGrid
              collections={collections}
              selectedFieldViews={selectedFieldViews}
            />
          </div>
        ) : (
          collections.map(collection => (
            <div key={collection.id} className="px-8">
              {singleCollection ? (
                <p className="mt-1 text-xl font-medium text-gray-700">{templateName}</p>
              ) : (
                <h2 className="mt-2 text-2xl font-semibold">{collection.name}</h2>
              )}

              <div className="py-4">
                <CollectionGrid
                  collection={collection}
                  mode="export"
                  selectedFieldViews={selectedFieldViews}
                />
              </div>
            </div>
          ))
        )}

        {/* Footer meta: left / right */}
        <div className="text-md px-8 pb-4 text-gray-500">
          <div className="grid grid-cols-[1fr_auto] items-end gap-4">
            <div>
              {`Template: ${templateId} / ${singleCollection ? `Collection: ${collections[0].id} / ` : ''} Profile: ${profileId}`}
            </div>
            <div className="text-right whitespace-nowrap">
              {APP_NAME} {LONG_VERSION} / {window.location.hostname} / {captureTime}
            </div>
          </div>
        </div>
      </div>
    </ImageOptionsContext>
  );
}
