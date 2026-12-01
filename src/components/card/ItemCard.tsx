import { memo, useCallback } from 'react';
import { type TemplateCollectionItem } from '@/domain/template';
import {
  getPrimaryField,
  type ItemRecord,
  type RecordField,
  type RecordMode,
  type RecordValue,
  type RecordFieldView,
} from '@/domain/profile';
import { useImageOptions } from '@/contexts/imageOptions';
import { useTemplate } from '@/contexts/template';
import { getActiveProfile } from '@/stores/profileSessionStore';
import { debugLog } from '@/utils/debug';
import { normalizeStatusBoolean, normalizeStatusNumber } from '@/utils/utils';
import { readField } from '@/utils/recordUtils';
import { ItemBadgeOverlay } from './ItemBadgeOverlay';
import { ItemCaption } from './ItemCaption';
import { ItemImage } from './ItemImage';
import { RecordFieldList } from './RecordFieldList';
import { type ItemCardMode } from './types';

type ItemCardProps = {
  collectionId: string;
  item: TemplateCollectionItem;
  mode?: ItemCardMode;
  aspectRatio?: string;
  fields: RecordField[];
  fieldViews: RecordFieldView[];
  recordMode: RecordMode;
  record: ItemRecord;
};

export const ItemCard = memo(function ItemCard({
  collectionId,
  item,
  mode = 'normal',
  aspectRatio = '7/10',
  fields,
  fieldViews,
  recordMode,
  record,
}: ItemCardProps) {
  debugLog.render.log(`ItemCard: ${collectionId} ${item.id}`);

  const imageOptions = useImageOptions();
  const { imageBaseUrl, formatImageUrl } = useTemplate();

  const primaryField = getPrimaryField(fields);
  const primaryValue = readField(record, primaryField);
  const captionField = recordMode === 'standard' ? primaryField : undefined;
  const canToggle = captionField && mode !== 'export';

  const handleChange = useCallback(
    (fieldId: string, value: RecordValue) =>
      getActiveProfile().setFieldValue(collectionId, item.id, fieldId, value),
    [collectionId, item.id]
  );

  const handleCaptionToggle = useCallback(() => {
    if (!captionField) return;
    handleChange(captionField.id, !normalizeStatusBoolean(primaryValue));
  }, [captionField, handleChange, primaryValue]);

  // normalizeStatusBoolean returns false on negative numbers, so use normalizeStatusNumber here
  const isToggled = fields.some(field => normalizeStatusNumber(readField(record, field)) !== 0);
  const dimmed = mode === 'export' && !imageOptions.dimUntoggled ? false : !isToggled;
  const showBadges = mode === 'export' || mode === 'edit';

  return (
    <div
      className={`flex w-full flex-col overflow-hidden rounded-md
        ${canToggle ? 'cursor-pointer' : ''}`}
      onClick={canToggle ? handleCaptionToggle : undefined}
    >
      <ItemImage
        src={formatImageUrl(collectionId, item)}
        fallbackSrc={imageBaseUrl?.fallback}
        alt={item.name}
        aspectRatio={item.rotated ? aspectRatio.split('/').reverse().join('/') : aspectRatio}
        dimmed={dimmed}
        eager={mode === 'export'}
      >
        {showBadges && <ItemBadgeOverlay fieldViews={fieldViews} item={item} />}

        <ItemCaption name={item.name} mode={mode}>
          {captionField && (
            <input
              id={`dummy-${collectionId}-${item.id}`}
              readOnly
              type="checkbox"
              checked={normalizeStatusBoolean(primaryValue)}
              className="pointer-events-none accent-blue-600"
            />
          )}
        </ItemCaption>
      </ItemImage>

      {mode !== 'export' && !captionField && (
        <RecordFieldList
          fields={fields}
          computedFields={
            recordMode === 'custom' ? fieldViews.filter(view => view.transform) : undefined
          }
          item={item}
          record={record}
          showLabel={recordMode === 'custom'}
          mode={mode}
          onChange={handleChange}
        />
      )}
    </div>
  );
});
