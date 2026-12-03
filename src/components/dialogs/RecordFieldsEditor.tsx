import { useTranslation } from 'react-i18next';
import { PlusIcon } from '@heroicons/react/24/outline';
import { RECORD_FIELDS_MAX } from '@/domain/profile';
import { normalizeStatusBoolean, normalizeStatusNumber } from '@/utils/utils';
import { FieldTypes, newRecordFieldDraftEntry, type DraftField } from './RecordFieldDrafts';
import { FieldCardActions, FieldIdentityInputs } from './FieldEditorControls';
import { DropdownSelect } from '../ui/DropdownSelect';
import { IntegerInput } from '../ui/IntegerInput';

const inputClass = `rounded-lg border px-3 py-2 text-sm focus:ring-1 focus:outline-none
  disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-50
  disabled:text-gray-500`;
const validClass = 'border-gray-300 focus:border-blue-500 focus:ring-blue-500';
const labelClass = 'block text-xs font-medium text-gray-500';
const controlBoxClass = 'mt-1 flex h-[38px] items-center justify-center';

type RecordFieldCardProps = {
  draft: DraftField;
  isIdDuplicate: boolean;
  isFirst: boolean;
  isLast: boolean;
  canRemove: boolean;
  canMakePrimary: boolean;
  onChange: (patch: Partial<DraftField>) => void;
  onMakePrimary: () => void;
  onMove: (offset: number) => void;
  onRemove: () => void;
};

function RecordFieldCard({
  draft,
  isIdDuplicate,
  isFirst,
  isLast,
  canRemove,
  canMakePrimary,
  onChange,
  onMakePrimary,
  onMove,
  onRemove,
}: RecordFieldCardProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-xl border border-gray-200 p-3">
      <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
        <FieldIdentityInputs draft={draft} isIdDuplicate={isIdDuplicate} onChange={onChange} />

        <div>
          <label className={labelClass}>{t('dialog.record-fields.primary-label')}</label>
          <div className={controlBoxClass}>
            <input
              type="radio"
              checked={draft.primary}
              disabled={!canMakePrimary}
              onChange={onMakePrimary}
              className="h-4 w-4 accent-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>{t('dialog.record-fields.type-label')}</label>
          <DropdownSelect
            className="mt-1 w-32"
            options={FieldTypes.map(type => ({
              value: type,
              label: t(`dialog.record-fields.type-${type}`),
            }))}
            value={draft.type}
            onChange={type =>
              onChange({
                type,
                default:
                  type === 'number'
                    ? normalizeStatusNumber(draft.default)
                    : normalizeStatusBoolean(draft.default),
              })
            }
          />
        </div>

        <div>
          <label className={labelClass}>{t('dialog.record-fields.default-label')}</label>
          {draft.type === 'number' ? (
            <IntegerInput
              defaultValue={normalizeStatusNumber(draft.default)}
              onValueChange={value => onChange({ default: value })}
              className={`mt-1 w-14 text-center ${inputClass} ${validClass}`}
            />
          ) : (
            <div className={`${controlBoxClass} w-14`}>
              <input
                type="checkbox"
                checked={normalizeStatusBoolean(draft.default)}
                onChange={e => onChange({ default: e.target.checked })}
                className="h-4 w-4 accent-blue-600"
              />
            </div>
          )}
        </div>

        <FieldCardActions
          isFirst={isFirst}
          isLast={isLast}
          canRemove={canRemove}
          onMove={onMove}
          onRemove={onRemove}
        />
      </div>

      {draft.isInherited && (
        <p className="mt-2 text-xs text-gray-500">{t('dialog.record-fields.inherited-hint')}</p>
      )}

      {draft.savedType && draft.savedType !== draft.type && (
        <p className="mt-2 text-xs text-amber-600">{t('dialog.record-fields.type-change-hint')}</p>
      )}
    </div>
  );
}

type RecordFieldsEditorProps = {
  drafts: DraftField[];
  duplicateIds: ReadonlySet<string>;
  onChange: (drafts: DraftField[]) => void;
};

export function RecordFieldsEditor({ drafts, duplicateIds, onChange }: RecordFieldsEditorProps) {
  const { t } = useTranslation();

  const hasInheritedField = drafts.some(draft => draft.isInherited);

  const patchDraft = (key: string, patch: Partial<DraftField>) =>
    onChange(drafts.map(draft => (draft.key === key ? { ...draft, ...patch } : draft)));

  const makePrimary = (key: string) =>
    onChange(drafts.map(draft => ({ ...draft, primary: draft.key === key })));

  const moveDraft = (index: number, offset: number) => {
    const target = index + offset;
    if (target < 0 || target >= drafts.length) return;

    const next = [...drafts];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const removeDraft = (key: string) => {
    const next = drafts.filter(draft => draft.key !== key);
    onChange(
      next.some(draft => draft.primary)
        ? next
        : next.map((draft, index) => (index === 0 ? { ...draft, primary: true } : draft))
    );
  };

  const addDraft = () => onChange([...drafts, newRecordFieldDraftEntry(false)]);

  return (
    <>
      <p className="mb-3 text-xs text-gray-500">{t('dialog.record-fields.hint')}</p>
      <div className="space-y-2">
        {drafts.map((draft, index) => (
          <RecordFieldCard
            key={draft.key}
            draft={draft}
            isIdDuplicate={duplicateIds.has(draft.id)}
            isFirst={index === 0}
            isLast={index === drafts.length - 1}
            canRemove={drafts.length > 1 && !draft.isInherited}
            canMakePrimary={!hasInheritedField}
            onChange={patch => patchDraft(draft.key, patch)}
            onMakePrimary={() => makePrimary(draft.key)}
            onMove={offset => moveDraft(index, offset)}
            onRemove={() => removeDraft(draft.key)}
          />
        ))}
      </div>

      {drafts.length < RECORD_FIELDS_MAX && (
        <button
          type="button"
          onClick={addDraft}
          className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg border
            border-dashed border-gray-300 py-3 text-sm text-gray-500 transition
            hover:border-gray-400 hover:bg-gray-50 hover:text-gray-700"
        >
          <PlusIcon className="h-4 w-4" />
          {t('dialog.record-fields.add')}
        </button>
      )}
    </>
  );
}
