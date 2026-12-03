import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { PlusIcon } from '@heroicons/react/24/outline';
import { RECORD_FIELDS_MAX } from '@/domain/profile';
import { TransformSourceTypes } from '@/services/recordTransform';
import {
  defaultComputedFieldOperation,
  newComputedFieldDraftEntry,
  type DraftComputedField,
} from './ComputedFieldDrafts';
import { FieldCardActions, FieldIdentityInputs } from './FieldEditorControls';
import type { DraftField } from './RecordFieldDrafts';
import { DropdownSelect, type DropdownOption } from '../ui/DropdownSelect';
import { IntegerInput } from '../ui/IntegerInput';

const labelClass = 'block text-xs font-medium text-gray-500';
const errorClass = 'mt-1 text-xs break-words text-red-500';

type ComputedFieldCardProps = {
  draft: DraftComputedField;
  isIdDuplicate: boolean;
  sourceOptions: DropdownOption<string>[];
  isFirst: boolean;
  isLast: boolean;
  onChange: (patch: Partial<DraftComputedField>) => void;
  onMove: (offset: number) => void;
  onRemove: () => void;
};

function ComputedFieldCard({
  draft,
  isIdDuplicate,
  sourceOptions,
  isFirst,
  isLast,
  onChange,
  onMove,
  onRemove,
}: ComputedFieldCardProps) {
  const { t } = useTranslation();

  const { transform } = draft;
  const keepComps = transform.operation === 'compRemainder' ? transform.keepComps : undefined;
  const keepCompsMode = keepComps === undefined ? 'all' : 'limit';
  const lastKeepComps = useRef(1);
  const invalidSource = !sourceOptions.some(option => option.value === draft.sourceKey);

  return (
    <div className="flex flex-wrap items-start gap-2 rounded-xl border border-gray-200 p-3">
      <FieldIdentityInputs draft={draft} isIdDuplicate={isIdDuplicate} onChange={onChange} />
      {transform.operation === 'compRemainder' && (
        <div role="group" className="w-40 max-w-full">
          <span className={labelClass}>{t('dialog.computed-fields.transform')}</span>
          <DropdownSelect<typeof keepCompsMode>
            className="mt-1"
            options={[
              { value: 'all', label: t('dialog.computed-fields.keep-all') },
              { value: 'limit', label: t('dialog.computed-fields.keep-limit') },
            ]}
            value={keepCompsMode}
            onChange={mode => {
              if (keepComps !== undefined) lastKeepComps.current = keepComps;
              onChange({
                transform: {
                  operation: transform.operation,
                  ...(mode === 'limit' && { keepComps: lastKeepComps.current }),
                },
              });
            }}
          />
        </div>
      )}
      <div role="group" className="w-40 max-w-full">
        <span className={labelClass}>{t('dialog.computed-fields.source')}</span>
        <DropdownSelect
          className={invalidSource ? 'mt-1 rounded-lg ring-1 ring-red-300' : 'mt-1'}
          value={draft.sourceKey}
          options={sourceOptions}
          disabled={sourceOptions.length === 0}
          placeholder={t('dialog.computed-fields.source')}
          onChange={sourceKey => onChange({ sourceKey })}
        />
        {invalidSource && <p className={errorClass}>{t('dialog.computed-fields.error-source')}</p>}
      </div>
      {transform.operation === 'compRemainder' && keepComps !== undefined && (
        <div className="w-14">
          <label className={labelClass}>{t('dialog.computed-fields.maximum-comps')}</label>
          <IntegerInput
            min={0}
            step={1}
            defaultValue={keepComps}
            onValueChange={limit => onChange({ transform: { ...transform, keepComps: limit } })}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-center text-sm
              focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none"
          />
        </div>
      )}
      <FieldCardActions isFirst={isFirst} isLast={isLast} onMove={onMove} onRemove={onRemove} />
    </div>
  );
}

type ComputedFieldsEditorProps = {
  drafts: DraftComputedField[];
  recordDrafts: DraftField[];
  duplicateIds: ReadonlySet<string>;
  onChange: (drafts: DraftComputedField[]) => void;
};

export function ComputedFieldsEditor({
  drafts,
  recordDrafts,
  duplicateIds,
  onChange,
}: ComputedFieldsEditorProps) {
  const { t } = useTranslation();

  const fieldsByType = useMemo(() => {
    const toOption = ({ key, id, name }: DraftField) => ({ value: key, label: `${name} (${id})` });
    return {
      number: recordDrafts.filter(field => field.type === 'number').map(toOption),
      boolean: recordDrafts.filter(field => field.type === 'boolean').map(toOption),
    };
  }, [recordDrafts]);

  const defaultSourceKey =
    fieldsByType[TransformSourceTypes[defaultComputedFieldOperation]][0]?.value ?? null;

  const moveDraft = (index: number, offset: number) => {
    const target = index + offset;
    if (target < 0 || target >= drafts.length) return;
    const next = [...drafts];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-500">{t('dialog.computed-fields.hint')}</p>
      {drafts.map((draft, index) => (
        <ComputedFieldCard
          key={draft.key}
          draft={draft}
          isIdDuplicate={duplicateIds.has(draft.id)}
          sourceOptions={fieldsByType[TransformSourceTypes[draft.transform.operation]]}
          isFirst={index === 0}
          isLast={index === drafts.length - 1}
          onChange={patch =>
            onChange(
              drafts.map(other => (other.key === draft.key ? { ...other, ...patch } : other))
            )
          }
          onMove={offset => moveDraft(index, offset)}
          onRemove={() => onChange(drafts.filter(other => other.key !== draft.key))}
        />
      ))}

      {drafts.length < RECORD_FIELDS_MAX && (
        <button
          type="button"
          onClick={() => onChange([...drafts, newComputedFieldDraftEntry(defaultSourceKey)])}
          className="flex w-full items-center justify-center gap-1 rounded-lg border border-dashed
            border-gray-300 py-3 text-sm text-gray-500 transition hover:border-gray-400
            hover:bg-gray-50 hover:text-gray-700"
        >
          <PlusIcon className="h-4 w-4" />
          {t('dialog.computed-fields.add')}
        </button>
      )}
    </div>
  );
}
