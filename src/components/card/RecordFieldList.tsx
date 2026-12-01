import { useShallow } from 'zustand/shallow';
import type { ItemRecord, RecordFieldView, RecordValue } from '@/domain/profile';
import type { TemplateCollectionItem } from '@/domain/template';
import { useCollectionContext } from '@/contexts/collection';
import { useActiveProfile } from '@/stores/profileSessionStore';
import { readField, readFieldView } from '@/utils/recordUtils';
import { type ItemCardMode } from './types';
import { ItemCounter } from './ItemCounter';

type RecordFieldRowProps = {
  name: string;
  value: RecordValue;
  showLabel: boolean;
  mode: ItemCardMode;
} & (
  | { readonly?: false; onChange: (value: RecordValue) => void }
  | { readonly: true; onChange?: never }
);

export function RecordFieldRow({
  name,
  value,
  showLabel,
  mode,
  readonly,
  onChange,
}: RecordFieldRowProps) {
  return (
    <div className="flex items-stretch">
      {showLabel && mode !== 'edit' && (
        <span
          className="h-8 w-2/5 shrink-0 overflow-hidden bg-gray-100 px-2 text-xs leading-8 text-clip
            whitespace-nowrap text-gray-500"
        >
          {name}
        </span>
      )}

      {readonly ? (
        <span
          className="flex h-8 min-w-0 flex-1 items-center justify-center bg-gray-100 text-base
            font-semibold text-gray-700 tabular-nums"
        >
          {typeof value === 'number' ? (
            value
          ) : (
            <input
              type="checkbox"
              disabled
              checked={value}
              aria-label={name}
              className="h-4 w-4 accent-blue-600"
            />
          )}
        </span>
      ) : (
        <div className="min-w-0 flex-1">
          {typeof value === 'number' ? (
            <ItemCounter
              value={value}
              setValue={onChange}
              mode={mode === 'edit' ? 'edit' : 'normal'}
            />
          ) : (
            <button
              type="button"
              onClick={() => onChange(!value)}
              className={`flex w-full items-center justify-center bg-gray-100 transition
                hover:bg-gray-200 active:bg-gray-300 ${mode === 'edit' ? 'h-10' : 'h-8'}`}
            >
              <input
                readOnly
                type="checkbox"
                checked={value}
                className={`pointer-events-none accent-blue-600
                  ${mode === 'edit' ? 'h-5 w-5' : 'h-4 w-4'}`}
              />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

type ComputedFieldRowsProps = {
  views: RecordFieldView[];
  item: TemplateCollectionItem;
  showLabel: boolean;
  mode: ItemCardMode;
};

function ComputedFieldRows({ views, item, showLabel, mode }: ComputedFieldRowsProps) {
  const context = useCollectionContext();
  return views.map(view => (
    <RecordFieldRow
      key={view.id}
      name={view.name}
      value={readFieldView(view, context, item)}
      showLabel={showLabel}
      mode={mode}
      readonly
    />
  ));
}

type RecordFieldListProps = {
  item: TemplateCollectionItem;
  record: ItemRecord | undefined;
  mode: ItemCardMode;
  onChange: (fieldId: string, value: RecordValue) => void;
};

export function RecordFieldList({ item, record, mode, onChange }: RecordFieldListProps) {
  const { fields, fieldViews, recordMode } = useActiveProfile(
    useShallow(state => ({
      fields: state.fields,
      fieldViews: state.fieldViews,
      recordMode: state.profile.mode,
    }))
  );
  const showLabel = recordMode === 'custom';
  const visibleFields = mode === 'edit' ? fields.filter(field => field.primary) : fields;
  const computedFields =
    recordMode === 'custom' && mode !== 'edit' ? fieldViews.filter(view => view.transform) : [];

  return (
    <div className="flex flex-col gap-px">
      {visibleFields.map(field => (
        <RecordFieldRow
          key={field.id}
          name={field.name}
          value={readField(record, field)}
          showLabel={showLabel}
          mode={mode}
          onChange={value => onChange(field.id, value)}
        />
      ))}
      {computedFields.length > 0 && (
        <ComputedFieldRows views={computedFields} item={item} showLabel={showLabel} mode={mode} />
      )}
    </div>
  );
}
