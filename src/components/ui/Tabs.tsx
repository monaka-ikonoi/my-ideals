import type { ReactNode } from 'react';

type Tab<T> = {
  value: T;
  label: ReactNode;
  content: ReactNode;
  tag?: string;
  status?: ReactNode;
};

type TabsProps<T> = {
  tabs: readonly Tab<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function Tabs<T extends string>({ tabs, value, onChange }: TabsProps<T>) {
  return (
    <>
      <div className="mb-4 flex w-full gap-3 border-b border-gray-200">
        {tabs.map(tab => (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={`-mb-px flex min-w-0 items-center justify-center gap-1.5 border-b-2 px-3 py-2
            text-center text-sm font-medium transition-colors focus-visible:outline-2
            focus-visible:outline-blue-500 ${
              tab.value === value
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.label}
            {tab.tag && (
              <span
                className="min-w-5 shrink-0 rounded-full bg-gray-100 px-1.5 text-xs leading-5
                  tabular-nums"
              >
                {tab.tag}
              </span>
            )}
            {tab.status}
          </button>
        ))}
      </div>
      {tabs.map(tab => (
        <div key={tab.value} hidden={tab.value !== value}>
          {tab.content}
        </div>
      ))}
    </>
  );
}
