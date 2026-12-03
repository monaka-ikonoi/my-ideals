import { useTranslation } from 'react-i18next';
import { ChevronDownIcon, ChevronUpIcon, TrashIcon } from '@heroicons/react/24/outline';
import {
  RECORD_FIELD_ID_MAX_LENGTH,
  RECORD_FIELD_NAME_MAX_LENGTH,
  RecordFieldIdSchema,
  RecordFieldNameSchema,
} from '@/domain/profile';

const inputClass = `mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:ring-1 focus:outline-none
  disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-50 disabled:text-gray-500`;
const validClass = 'border-gray-300 focus:border-blue-500 focus:ring-blue-500';
const invalidClass = 'border-red-300 focus:border-red-500 focus:ring-red-500';
const labelClass = 'block text-xs font-medium text-gray-500';
const errorClass = 'mt-1 text-xs break-words text-red-500';
const iconButtonClass = `rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600
  disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent`;

type FieldIdentityInputsProps = {
  draft: { id: string; name: string; isNew: boolean };
  isIdDuplicate: boolean;
  onChange: (patch: { id?: string; name?: string }) => void;
};

export function FieldIdentityInputs({ draft, isIdDuplicate, onChange }: FieldIdentityInputsProps) {
  const { t } = useTranslation();

  const idError = !RecordFieldIdSchema.safeParse(draft.id).success
    ? t('dialog.record-fields.error-id')
    : isIdDuplicate
      ? t('dialog.record-fields.error-id-duplicate')
      : null;
  const nameError = !RecordFieldNameSchema.safeParse(draft.name).success;

  return (
    <>
      <div className="w-32">
        <label className={labelClass}>{t('dialog.record-fields.id-label')}</label>
        <input
          type="text"
          value={draft.id}
          maxLength={RECORD_FIELD_ID_MAX_LENGTH}
          disabled={!draft.isNew}
          onChange={event => onChange({ id: event.target.value })}
          className={`font-mono ${inputClass} ${idError ? invalidClass : validClass}`}
        />
        {idError && <p className={errorClass}>{idError}</p>}
      </div>
      <div className="w-32">
        <label className={labelClass}>{t('dialog.record-fields.name-label')}</label>
        <input
          type="text"
          value={draft.name}
          maxLength={RECORD_FIELD_NAME_MAX_LENGTH}
          onChange={event => onChange({ name: event.target.value })}
          className={`${inputClass} ${nameError ? invalidClass : validClass}`}
        />
        {nameError && <p className={errorClass}>{t('dialog.record-fields.error-name')}</p>}
      </div>
    </>
  );
}

type FieldCardActionsProps = {
  isFirst: boolean;
  isLast: boolean;
  canRemove?: boolean;
  onMove: (offset: number) => void;
  onRemove: () => void;
};

export function FieldCardActions({
  isFirst,
  isLast,
  canRemove = true,
  onMove,
  onRemove,
}: FieldCardActionsProps) {
  const { t } = useTranslation();
  return (
    <div className="ml-auto">
      <span className={`${labelClass} invisible`}>&nbsp;</span>
      <div className="mt-1 flex h-[38px] items-center justify-center gap-1">
        <button
          type="button"
          onClick={() => onMove(-1)}
          disabled={isFirst}
          className={iconButtonClass}
          title={t('dialog.record-fields.move-up')}
        >
          <ChevronUpIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onMove(1)}
          disabled={isLast}
          className={iconButtonClass}
          title={t('dialog.record-fields.move-down')}
        >
          <ChevronDownIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          className={`ml-1 ${iconButtonClass} hover:text-red-600`}
          title={t('common.delete')}
        >
          <TrashIcon className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
