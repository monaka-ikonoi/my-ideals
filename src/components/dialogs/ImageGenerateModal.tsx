import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useShallow } from 'zustand/shallow';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import type { TemplateCollection, TemplateCollectionItem } from '@/domain/template';
import {
  CollectionContext,
  buildCollectionContext,
  type CollectionContextData,
} from '@/contexts/collection';
import { ImageOptionsContext } from '@/contexts/imageOptions';
import { useProfileFields } from '@/contexts/profileFields';
import { useTemplate } from '@/contexts/template';
import { useActiveProfile } from '@/stores/profileSessionStore';
import { useSettingsStore, type ProfileOptions } from '@/stores/settingsStore';
import { DEFAULT_FIELD_ID } from '@/domain/profile';
import { readFieldView } from '@/utils/recordUtils';
import { downloadFile, shareAPISupported, shareFile } from '@/utils/fileUtils';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { FullScreenModal } from '../ui/FullScreenModal';
import { OffscreenCaptureArea, type CaptureResult } from '../ui/OffscreenCaptureArea';
import { CollectionImageContent } from '../CollectionImageContent';
import { ItemCard } from '../card/ItemCard';
import { type BadgeMap, BADGE_PROPS, getVisibleBadges } from '../card/BadgeProps';
import { BadgeOptionsEditor } from './BadgeOptionsEditor';
import { StepIndicator } from '../ui/StepIndicator';
import { OptionPicker } from '../ui/OptionPicker';
import { getErrorMessage } from '@/utils/error';
import { computeItemWidth, resolveLayout } from '@/utils/layoutUtils';
import { countModeBadgeProps } from '@/misc/CountMode';

type Step = 'select' | 'customize' | 'preview';

const NO_BADGES: BadgeMap = {};

type ImageGenerateModalProps = {
  collections: TemplateCollection[];
  onClose: () => void;
  preSelectedId?: string;
  maxItems?: number;
};

function buildSelectedIds(
  collections: TemplateCollection[],
  maxCollections: number | null,
  maxItems: number | null,
  existingIds: string[] = []
) {
  const selectedIds = new Set(existingIds);
  let totalItems = collections.reduce(
    (sum, collection) => sum + (selectedIds.has(collection.id) ? collection.items.length : 0),
    0
  );

  for (const collection of collections) {
    if (maxCollections && selectedIds.size >= maxCollections) break;
    if (selectedIds.has(collection.id)) continue;
    if (maxItems && totalItems + collection.items.length > maxItems) continue;

    selectedIds.add(collection.id);
    totalItems += collection.items.length;
  }

  return [...selectedIds];
}

export function ImageGenerateModal({
  collections,
  onClose,
  preSelectedId,
  maxItems = 180,
}: ImageGenerateModalProps) {
  const { t, i18n } = useTranslation();

  const { mode: recordMode, fieldViews } = useProfileFields();
  const { profileId, profileName, statusMap } = useActiveProfile(
    useShallow(state => ({
      profileId: state.profile.id,
      profileName: state.profile.name,
      statusMap: state.profile.collections,
    }))
  );
  const {
    name: templateName,
    id: templateId,
    layout: templateLayout,
    collectionsById,
  } = useTemplate();
  const availableFieldViews = useMemo(
    () =>
      recordMode === 'count' ? fieldViews.filter(view => view.id !== DEFAULT_FIELD_ID) : fieldViews,
    [recordMode, fieldViews]
  );

  const [step, setStep] = useState<Step>(() => (preSelectedId ? 'customize' : 'select'));

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    // Select 3 collections by default
    preSelectedId ? [preSelectedId] : buildSelectedIds(collections, 3, maxItems)
  );
  const [generating, setGenerating] = useState(false);
  const [captureTime, setCaptureTime] = useState('');
  const fileNameRef = useRef('');

  const imageOptions = useSettingsStore(state => state.imageOptions);
  const setImageOptions = useSettingsStore(state => state.setImageOptions);
  const setProfileOptions = useSettingsStore(state => state.setProfileOptions);
  const savedOptions: ProfileOptions | undefined = useSettingsStore(
    state => state.profileOptions[profileId]
  );

  // Standard mode shows ownership through the caption checkbox, so it has no badge to configure.
  const showBadges = recordMode !== 'standard';

  const savedBadges = savedOptions?.badges;
  const customBadges = useMemo(() => {
    if (savedBadges) return savedBadges;
    return recordMode === 'count' ? countModeBadgeProps(BADGE_PROPS.defaults) : NO_BADGES;
  }, [savedBadges, recordMode]);

  const { badges, selectedFieldViews } = useMemo(() => {
    if (!showBadges) return { badges: NO_BADGES, selectedFieldViews: availableFieldViews };
    const selectedFieldViews = availableFieldViews.filter(view =>
      Object.hasOwn(customBadges, view.id)
    );
    return {
      badges: Object.fromEntries(selectedFieldViews.map(view => [view.id, customBadges[view.id]])),
      selectedFieldViews,
    };
  }, [showBadges, availableFieldViews, customBadges]);
  const badgeArrangement = savedOptions?.badgeArrangement ?? BADGE_PROPS.defaults.arrangement;

  const previewOptions = useMemo(
    () => ({ ...imageOptions, badges, badgeArrangement }),
    [imageOptions, badges, badgeArrangement]
  );

  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  const collectionMap = useMemo(
    () => new Map(collections.map(collection => [collection.id, collection])),
    [collections]
  );

  const selectedIdSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const selectedCollections = useMemo(
    () => collections.filter(collection => selectedIdSet.has(collection.id)),
    [collections, selectedIdSet]
  );

  const selectedItemCount = useMemo(
    () => selectedCollections.reduce((sum, collection) => sum + collection.items.length, 0),
    [selectedCollections]
  );

  const canSelectMore = useMemo(
    () =>
      collections.some(
        collection =>
          !selectedIdSet.has(collection.id) &&
          selectedItemCount + collection.items.length <= maxItems
      ),
    [collections, selectedIdSet, selectedItemCount, maxItems]
  );

  const toggleCollection = useCallback(
    (collection: TemplateCollection) => {
      setSelectedIds(prev => {
        if (prev.includes(collection.id)) {
          return prev.filter(id => id !== collection.id);
        }

        const currentItemCount = prev.reduce(
          (sum, id) => sum + (collectionMap.get(id)?.items.length ?? 0),
          0
        );
        if (currentItemCount + collection.items.length > maxItems) return prev;

        return [...prev, collection.id];
      });
    },
    [collectionMap, maxItems]
  );

  const handleGenerate = useCallback(() => {
    if (selectedCollections.length === 0) return;

    setCaptureTime(new Date().toLocaleString(i18n.language, { timeZoneName: 'short' }));
    fileNameRef.current =
      selectedCollections.length === 1
        ? `${templateId}-${selectedCollections[0].id}.png`
        : `${templateId}-${profileId}.png`;

    setStep('preview');
    setGenerating(true);
  }, [i18n.language, selectedCollections, templateId, profileId]);

  // standard mode use the first checked one, others prefers the one with most visible badges.
  const previewItem = useMemo(() => {
    let candidate: { context: CollectionContextData; item: TemplateCollectionItem } | null = null;
    let maxBadgeCount = 0;

    for (const collection of selectedCollections) {
      const originalCollection = collectionsById.get(collection.id)!;
      const context = buildCollectionContext(originalCollection, statusMap[collection.id]);
      for (const item of collection.items) {
        if (!candidate) candidate = { context, item };

        if (recordMode === 'standard') {
          if (readFieldView(selectedFieldViews[0], context, item)) return { context, item };
          continue;
        }

        const badgeCount = getVisibleBadges(selectedFieldViews, badges, context, item).length;
        if (badgeCount > maxBadgeCount) {
          candidate = { context, item };
          maxBadgeCount = badgeCount;
        }
      }
    }

    return candidate;
  }, [selectedCollections, collectionsById, statusMap, recordMode, selectedFieldViews, badges]);

  const imageCardLayout = useMemo(
    () =>
      resolveLayout(
        imageOptions.flatten ? undefined : previewItem?.context.collection.layout,
        templateLayout
      ),
    [previewItem, templateLayout, imageOptions.flatten]
  );
  const imageCardWidth = useMemo(
    // Export grid width is 1600px
    () => computeItemWidth(1600, imageCardLayout, previewItem?.item?.rotated),
    [imageCardLayout, previewItem]
  );

  const imageCardHeight = useMemo(() => {
    const [width, height] = imageCardLayout.aspectRatio.split('/').map(Number);
    return imageCardWidth * (previewItem?.item?.rotated ? width / height : height / width);
  }, [imageCardLayout, imageCardWidth, previewItem]);

  const previewAreaRef = useRef<HTMLDivElement>(null);
  const [previewArea, setPreviewArea] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const element = previewAreaRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      setPreviewArea({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [step]);

  const previewScale = previewArea
    ? Math.min(1, previewArea.width / imageCardWidth, previewArea.height / imageCardHeight)
    : 1;

  const handleCapture = useCallback(
    (result: CaptureResult) => {
      setGenerating(false);

      if (result.success) {
        setImageUrl(URL.createObjectURL(result.blob));
        setImageBlob(result.blob);
      } else {
        setStep('customize');
        toast.error(t('toast.error', { error: result.error }));
      }
    },
    [t]
  );

  const handleSave = useCallback(() => {
    if (!imageBlob || !fileNameRef.current) return;
    const file = new File([imageBlob], fileNameRef.current, { type: imageBlob.type });
    downloadFile(file);
  }, [imageBlob]);

  const handleShare = useCallback(async () => {
    if (!imageBlob || !fileNameRef.current) return;
    if (!shareAPISupported) return;

    const file = new File([imageBlob], fileNameRef.current, { type: imageBlob.type });
    try {
      await shareFile(file);
    } catch (e) {
      toast.error(t('toast.error', { error: getErrorMessage(e) }));
    }
  }, [imageBlob, t]);

  return (
    <>
      <FullScreenModal isOpen onClose={onClose} title={t('collection.generate-image')}>
        <div className="flex h-full min-h-0 flex-col">
          <div className="shrink-0 px-4 py-2 md:px-6">
            <StepIndicator
              steps={[
                { key: 'select', label: t('dialog.image-generate.step-select') },
                { key: 'customize', label: t('dialog.image-generate.step-customize') },
                { key: 'preview', label: t('dialog.image-generate.step-preview') },
              ]}
              current={step}
            />
          </div>

          {step === 'select' && (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto border-t border-gray-100">
                {collections.length === 0 ? (
                  <div
                    className="flex h-full items-center justify-center px-6 text-sm text-gray-500"
                  >
                    {t('collection.no-result')}
                  </div>
                ) : (
                  <div className="px-4 md:px-6">
                    <div
                      className="sticky top-0 z-10 flex gap-4 border-b border-gray-100 bg-white
                        py-3"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedIds(prev =>
                            buildSelectedIds(collections, null, maxItems, prev)
                          )
                        }
                        disabled={!canSelectMore}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700
                          disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {t('common.select-all')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedIds([])}
                        disabled={selectedIds.length === 0}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700
                          disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {t('common.deselect-all')}
                      </button>
                    </div>
                    <div className="space-y-1 py-2">
                      {collections.map(collection => {
                        const checked = selectedIdSet.has(collection.id);
                        const disabled =
                          !checked && selectedItemCount + collection.items.length > maxItems;

                        return (
                          <label
                            key={collection.id}
                            className="flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2
                              hover:bg-gray-50"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={disabled}
                              onChange={() => toggleCollection(collection)}
                              className="mt-1 h-4 w-4 rounded border-gray-300 accent-blue-600
                                focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-4">
                                <span
                                  className={`truncate text-sm font-medium ${
                                    disabled && !checked ? 'text-gray-400' : 'text-gray-900'
                                  }`}
                                >
                                  {collection.name}
                                </span>
                                <span className="shrink-0 text-xs text-gray-400">
                                  {collection.items.length}
                                </span>
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Select step footer */}
              <div className="shrink-0 border-t border-gray-100 px-4 py-3 md:px-6 md:py-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm text-gray-400">
                    {t('dialog.image-generate.selected-count', {
                      collections: selectedCollections.length,
                      items: selectedItemCount,
                      maxItems,
                    })}
                  </p>
                  <button
                    type="button"
                    onClick={() => setStep('customize')}
                    disabled={selectedCollections.length === 0}
                    className="min-w-28 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium
                      text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                  >
                    {t('common.next')}
                  </button>
                </div>
              </div>
            </>
          )}

          {step === 'customize' && (
            <>
              <div className="flex min-h-0 flex-1 flex-col border-t border-gray-100 md:flex-row">
                {/* Preview */}
                <div
                  ref={previewAreaRef}
                  className="max-h-[33%] shrink-0 overflow-hidden border-b border-gray-100 p-4
                    md:h-full md:max-h-none md:self-start md:border-r md:border-b-0 md:p-6"
                >
                  <div className="flex justify-center md:justify-start">
                    {previewItem && (
                      <div
                        className="origin-top md:origin-top-left"
                        style={{
                          width: `${imageCardWidth}px`,
                          transform: `scale(${previewScale})`,
                        }}
                      >
                        <ImageOptionsContext value={previewOptions}>
                          <CollectionContext value={previewItem.context}>
                            <ItemCard
                              collectionId={previewItem.context.collection.id}
                              item={previewItem.item}
                              mode="export"
                              aspectRatio={imageCardLayout.aspectRatio}
                              record={previewItem.context.records[previewItem.item.id]}
                              isToggled={
                                !imageOptions.dimUntoggled ||
                                selectedFieldViews.length === 0 ||
                                selectedFieldViews.some(view =>
                                  readFieldView(view, previewItem.context, previewItem.item)
                                )
                              }
                            />
                          </CollectionContext>
                        </ImageOptionsContext>
                      </div>
                    )}
                  </div>
                </div>

                {/* Controls */}
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <div className="mx-auto w-full min-w-xs space-y-6 p-4 md:mx-0 md:p-6">
                    {/* Standard mode has no badgeable field at all */}
                    {showBadges && (
                      <div>
                        <p className="mb-2 text-sm font-medium text-gray-700">
                          {t('dialog.image-generate.options.badge-label')}
                        </p>
                        <BadgeOptionsEditor
                          fieldViews={availableFieldViews}
                          badges={badges}
                          onChange={next => setProfileOptions(profileId, { badges: next })}
                        />
                      </div>
                    )}

                    {showBadges && availableFieldViews.length > 1 && (
                      <div>
                        <p className="mb-2 text-sm font-medium text-gray-700">
                          {t('dialog.image-generate.options.badge-arrangement-label')}
                        </p>
                        <OptionPicker
                          columns={2}
                          options={BADGE_PROPS.arrangements.map(arrangement => ({
                            value: arrangement,
                            label: t(`dialog.image-generate.options.arrangement.${arrangement}`),
                          }))}
                          value={badgeArrangement}
                          onChange={arrangement =>
                            setProfileOptions(profileId, { badgeArrangement: arrangement })
                          }
                        />
                      </div>
                    )}

                    {/* Do not dim untoggled items checkbox */}
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={!imageOptions.dimUntoggled}
                        onChange={e => setImageOptions({ dimUntoggled: !e.target.checked })}
                        className="h-4 w-4 rounded border-gray-300 accent-blue-600
                          focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        {t('dialog.image-generate.options.not-dim-untoggled-label')}
                      </span>
                    </label>

                    {/* Flatten collections checkbox */}
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={imageOptions.flatten}
                        onChange={e => setImageOptions({ flatten: e.target.checked })}
                        className="h-4 w-4 rounded border-gray-300 accent-blue-600
                          focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        {t('dialog.image-generate.options.flatten-collections-label')}
                      </span>
                    </label>

                    {/* Use profile name as title checkbox */}
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={imageOptions.useProfileName}
                        onChange={e => setImageOptions({ useProfileName: e.target.checked })}
                        className="h-4 w-4 rounded border-gray-300 accent-blue-600
                          focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        {t('dialog.image-generate.options.use-profile-name')}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Options step footer */}
              <div className="shrink-0 border-t border-gray-100 px-4 py-3 md:px-6 md:py-4">
                <div className="flex items-center justify-between gap-4">
                  {preSelectedId ? (
                    <span />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setStep('select')}
                      className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium
                        text-gray-700 hover:bg-gray-100"
                    >
                      <ArrowLeftIcon className="h-4 w-4" />
                      {t('common.back')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={selectedCollections.length === 0}
                    className="min-w-28 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium
                      text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                  >
                    {t('dialog.image-generate.generate')}
                  </button>
                </div>
              </div>
            </>
          )}

          {step === 'preview' && (
            <>
              {/* Preview step body */}
              <div className="min-h-0 flex-1 overflow-auto border-t border-gray-100">
                <div className="flex min-h-full flex-col p-4">
                  {generating ? (
                    <div className="flex flex-1 items-center justify-center">
                      <div className="flex flex-col items-center gap-3">
                        <div
                          className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200
                            border-t-blue-600"
                        />
                        <span className="text-sm text-gray-500">
                          {t('dialog.image-generate.generating-hint')}
                        </span>
                      </div>
                    </div>
                  ) : (
                    imageUrl && (
                      <img
                        src={imageUrl}
                        className="h-auto max-w-full rounded-md border border-gray-200"
                      />
                    )
                  )}
                </div>
              </div>

              {/* Preview step footer */}
              <div className="shrink-0 border-t border-gray-100 px-4 py-3 md:px-6 md:py-4">
                <div className="flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => setStep('customize')}
                    disabled={generating}
                    className="flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium
                      text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed
                      disabled:opacity-50"
                  >
                    <ArrowLeftIcon className="h-4 w-4" />
                    {t('common.back')}
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleShare}
                      disabled={generating || !imageBlob || !shareAPISupported}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white
                        hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      {t('common.share')}
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={generating || !imageBlob}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white
                        hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                      {t('common.download')}
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </FullScreenModal>

      <OffscreenCaptureArea active={generating} onComplete={handleCapture} width={1664}>
        <CollectionImageContent
          templateName={templateName}
          templateId={templateId}
          profileId={profileId}
          profileName={profileName}
          collections={selectedCollections}
          captureTime={captureTime}
          imageOptions={previewOptions}
          selectedFieldViews={selectedFieldViews}
        />
      </OffscreenCaptureArea>
    </>
  );
}
