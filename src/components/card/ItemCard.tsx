import { memo, useCallback } from 'react';
import { useShallow } from 'zustand/shallow';
import { type TemplateCollectionItem } from '@/domain/template';
import { getPrimaryField, type ItemRecord, type RecordValue } from '@/domain/profile';
import { useImageOptions } from '@/contexts/imageOptions';
import { useTemplate } from '@/contexts/template';
import { useActiveProfile } from '@/stores/profileSessionStore';
import { debugLog } from '@/utils/debug';
import { normalizeStatusBoolean } from '@/utils/utils';
import { readField } from '@/utils/recordUtils';
import { ItemBadgeOverlay } from './ItemBadgeOverlay';
import { ItemCaption } from './ItemCaption';
import { ItemImage } from './ItemImage';
import { RecordFieldList } from './RecordFieldList';

type ItemCardBaseProps = {
  collectionId: string;
  item: TemplateCollectionItem;
  aspectRatio?: string;
  record: ItemRecord;
};

type ItemCardProps = ItemCardBaseProps &
  (
    | {
        mode: 'export';
        isToggled: boolean;
      }
    | {
        mode?: 'normal' | 'edit';
        isToggled?: never;
      }
  );

export const ItemCard = memo(function ItemCard(props: ItemCardProps) {
  const { collectionId, item, mode = 'normal', aspectRatio = '7/10', record } = props;
  debugLog.render.log(`ItemCard: ${collectionId} ${item.id}`);

  const imageOptions = useImageOptions();
  const { imageBaseUrl, formatImageUrl } = useTemplate();
  const { fields, recordMode, setFieldValue } = useActiveProfile(
    useShallow(state => ({
      fields: state.fields,
      recordMode: state.profile.mode,
      setFieldValue: state.setFieldValue,
    }))
  );

  const primaryField = getPrimaryField(fields);
  const primaryValue = readField(record, primaryField);
  const captionField = recordMode === 'standard' ? primaryField : undefined;
  const canToggle = captionField && mode !== 'export';

  const handleChange = useCallback(
    (fieldId: string, value: RecordValue) => setFieldValue(collectionId, item.id, fieldId, value),
    [setFieldValue, collectionId, item.id]
  );

  const handleCaptionToggle = useCallback(() => {
    if (!captionField) return;
    handleChange(captionField.id, !normalizeStatusBoolean(primaryValue));
  }, [captionField, handleChange, primaryValue]);

  const isToggled =
    props.mode === 'export'
      ? props.isToggled
      : mode === 'edit'
        ? Boolean(primaryValue)
        : fields.some(field => Boolean(readField(record, field)));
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
        {showBadges && <ItemBadgeOverlay item={item} />}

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
        <RecordFieldList item={item} record={record} mode={mode} onChange={handleChange} />
      )}
    </div>
  );
});
