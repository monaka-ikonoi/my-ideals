import { isEqual } from 'lodash-es';
import { useTranslation } from 'react-i18next';
import { FunnelIcon } from '@heroicons/react/24/outline';
import { countFilterConditions, type FilterExpression } from '@/services/filter';
import { DEFAULT_FIELD_ID } from '@/domain/profile';
import { useProfileSessionStore } from '@/stores/profileSessionStore';
import { useDialogStore } from '@/stores/dialogStore';
import { useProfileFields } from '@/contexts/profileFields';

const FilterStatuses = ['all', 'owned', 'unowned', 'wanted', 'custom'] as const;
type FilterStatus = (typeof FilterStatuses)[number];

export function CustomFilterButton() {
  const { t } = useTranslation();

  const fieldViews = useProfileFields().fieldViews;
  const activeCount = useProfileSessionStore(state =>
    countFilterConditions(fieldViews, state.filter)
  );

  return (
    <button
      type="button"
      onClick={() => useDialogStore.getState().openEditCollectionFilter()}
      className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium
        transition-colors ${
          activeCount > 0
            ? 'bg-blue-100 text-blue-600 hover:bg-blue-100'
            : 'bg-gray-100 text-gray-500 hover:text-gray-700'
        }`}
    >
      <FunnelIcon className="h-4 w-4" />
      {t('collection.filter.edit')}
      {activeCount > 0 && <span className="tabular-nums">{` (${activeCount})`}</span>}
    </button>
  );
}

export function CollectionStatusFilter() {
  const { t } = useTranslation();

  const { mode, fieldViews } = useProfileFields();
  const filter = useProfileSessionStore(state => state.filter);
  const setFilterExpression = useProfileSessionStore(state => state.setFilterExpression);

  // Booleans are converted to numbers and then filtered
  const predefinedOptions: Record<Exclude<FilterStatus, 'custom'>, FilterExpression> = {
    all: null,
    owned: {
      type: 'group',
      operator: 'and',
      children: [{ fieldId: DEFAULT_FIELD_ID, type: 'number', op: 'gt', value: 0 }],
    },
    unowned: {
      type: 'group',
      operator: 'and',
      children: [{ fieldId: DEFAULT_FIELD_ID, type: 'number', op: 'eq', value: 0 }],
    },
    wanted: {
      type: 'group',
      operator: 'and',
      children: [{ fieldId: DEFAULT_FIELD_ID, type: 'number', op: 'lt', value: 0 }],
    },
  };

  const selected =
    FilterStatuses.find(
      status => status !== 'custom' && isEqual(filter, predefinedOptions[status])
    ) ?? 'custom';
  const customConditionCount =
    selected === 'custom' ? countFilterConditions(fieldViews, filter) : 0;

  const select = (status: FilterStatus) => {
    if (status === 'custom') {
      useDialogStore.getState().openEditCollectionFilter();
      return;
    }
    setFilterExpression(predefinedOptions[status]);
  };

  return (
    <div className="inline-flex shrink-0 overflow-hidden rounded-lg bg-gray-100 text-sm">
      {FilterStatuses.filter(
        status => mode === 'count' || (status !== 'wanted' && status !== 'custom')
      ).map(status => (
        <button
          key={status}
          type="button"
          onClick={() => select(status)}
          aria-pressed={selected === status}
          className={`p-2 font-medium whitespace-nowrap -outline-offset-2 transition-colors sm:px-3
          ${
            selected === status
              ? 'bg-blue-100 text-blue-600 hover:bg-blue-100'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {t(`collection.filter.status.${status}`)}
          {status === 'custom' && customConditionCount > 0 && (
            <span className="tabular-nums">{` (${customConditionCount})`}</span>
          )}
        </button>
      ))}
    </div>
  );
}
