import { useState } from 'react';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';
import { Tabs } from '../ui/Tabs';
import type { DraftComputedField } from './ComputedFieldDrafts';
import { ComputedFieldsEditor } from './ComputedFieldsEditor';
import type { DraftField } from './RecordFieldDrafts';
import { RecordFieldsEditor } from './RecordFieldsEditor';

type ProfileFieldsEditorProps = {
  recordDrafts: DraftField[];
  computedDrafts: DraftComputedField[];
  recordFieldsValid: boolean;
  computedFieldsValid: boolean;
  onRecordDraftsChange: (drafts: DraftField[]) => void;
  onComputedDraftsChange: (drafts: DraftComputedField[]) => void;
};

export function ProfileFieldsEditor({
  recordDrafts,
  computedDrafts,
  recordFieldsValid,
  computedFieldsValid,
  onRecordDraftsChange,
  onComputedDraftsChange,
}: ProfileFieldsEditorProps) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<'record' | 'computed'>('record');
  const invalidFieldsStatus = <ExclamationCircleIcon className="size-5 shrink-0 text-red-500" />;

  return (
    <Tabs
      value={tab}
      onChange={setTab}
      tabs={[
        {
          value: 'record',
          label: t('dialog.record-fields.title'),
          tag: String(recordDrafts.length),
          status: recordFieldsValid ? undefined : invalidFieldsStatus,
          content: <RecordFieldsEditor drafts={recordDrafts} onChange={onRecordDraftsChange} />,
        },
        {
          value: 'computed',
          label: t('dialog.computed-fields.title'),
          tag: String(computedDrafts.length),
          status: computedFieldsValid ? undefined : invalidFieldsStatus,
          content: (
            <ComputedFieldsEditor
              drafts={computedDrafts}
              recordDrafts={recordDrafts}
              onChange={onComputedDraftsChange}
            />
          ),
        },
      ]}
    />
  );
}
