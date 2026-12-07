import { createStore, type StoreApi } from 'zustand/vanilla';
import { immer } from 'zustand/middleware/immer';
import { debounce, isEqual } from 'lodash-es';
import type { ComputedField, Profile, RecordField, RecordValue } from '@/domain/profile';
import { type Template } from '@/domain/template';
import { getProfileStorage } from '@/storage/ProfileStorage';
import { debugLog } from '@/utils/debug';
import { writeField } from '@/utils/recordUtils';
import { syncProfileWithTemplate } from '@/services/syncProfile';
import { applyRecordMode, type RecordModeChange } from '@/services/recordMigration';
import { useSettingsStore } from './settingsStore';

export type LoadedProfile = {
  profile: Profile;
  template: Template | null;
};

export type ProfileState = LoadedProfile & {
  flush: () => Promise<void>;
  syncWithTemplate: (cleanup: boolean) => Promise<void>;
  setFieldValue: (
    collectionId: string,
    itemId: string,
    field: RecordField,
    value: RecordValue
  ) => void;
  toggleMember: (member: string) => void;
  updateName: (name: string) => void;
  updateTemplateInfo: (url: string, templateId?: string) => void;
  setMode: (change: RecordModeChange & { computedFields?: ComputedField[] }) => void;
};

export type ProfileStore = StoreApi<ProfileState>;

export function createProfileStore(loaded: LoadedProfile): ProfileStore {
  return createStore<ProfileState>()(
    immer((set, get) => {
      const touch = (profile: Profile) => {
        profile.lastModified = Date.now();
      };

      const debouncedSave = debounce(async () => {
        const { profile } = get();
        await getProfileStorage().setProfile(profile);
        debugLog.store.log(`Profile ${profile.id} saved`);
      }, 500);

      return {
        profile: loaded.profile,
        template: loaded.template,

        flush: async () => {
          await Promise.resolve(debouncedSave.flush());
        },

        syncWithTemplate: async (cleanup: boolean) => {
          const { profile, template } = get();
          if (!template) return;

          const synced = syncProfileWithTemplate(profile, template, cleanup);
          touch(synced);
          await getProfileStorage().setProfile(synced);

          set(state => {
            state.profile = synced;
          });
        },

        setFieldValue: (collectionId, itemId, field, value) => {
          if (typeof value !== field.type) return;
          if (typeof value === 'number' && !Number.isInteger(value)) return;

          set(state => {
            if (!state.profile.collections[collectionId]) {
              state.profile.collections[collectionId] = {};
            }

            const record = state.profile.collections[collectionId][itemId];
            state.profile.collections[collectionId][itemId] = writeField(record, field, value);
            touch(state.profile);
          });

          debouncedSave();
        },

        toggleMember: (member: string) => {
          set(state => {
            const selectedMembers = state.profile.selectedMembers;
            if (selectedMembers.includes(member)) {
              state.profile.selectedMembers = selectedMembers.filter(m => m !== member);
            } else {
              state.profile.selectedMembers = [...selectedMembers, member];
            }
            touch(state.profile);
          });
          debouncedSave();
        },

        updateName: (name: string) => {
          set(state => {
            state.profile.name = name;
            touch(state.profile);
          });
          debouncedSave();
        },

        updateTemplateInfo: (url: string, templateId?: string) => {
          set(state => {
            state.profile.template.link = url;
            debugLog.store.log(`Profile ${state.profile.id} template link updated to ${url}`);
            if (templateId && state.profile.template.id !== templateId) {
              state.profile.template.id = templateId;
              state.profile.template.revision = -1; // Force sync
              debugLog.store.log(
                `Profile ${state.profile.id} template id updated to ${templateId} forcefully`
              );
            }
            touch(state.profile);
          });
          debouncedSave();
        },

        setMode: ({ computedFields, ...change }) => {
          const { mode } = change;
          const { profile } = get();
          const modeChanged = profile.mode !== mode;
          const shouldMigrate =
            modeChanged || (mode === 'custom' && !isEqual(profile.customFields, change.fields));
          const computedFieldsChanged =
            mode === 'custom' && computedFields?.length
              ? !isEqual(profile.computedFields, computedFields)
              : Object.hasOwn(profile, 'computedFields');
          if (!shouldMigrate && !computedFieldsChanged) return;

          set(({ profile: draft }) => {
            if (shouldMigrate) {
              const label = `Apply record mode ${mode}`;
              debugLog.perf.time(label);
              applyRecordMode(draft, change);
              debugLog.perf.timeEnd(label);
              debugLog.store.log(`Profile ${profile.id} record mode set to ${mode}`);
            }
            if (mode === 'custom' && computedFields?.length) {
              draft.computedFields = computedFields;
            } else {
              delete draft.computedFields;
            }
            touch(draft);
          });

          if (modeChanged) {
            useSettingsStore.getState().clearProfileOptions(profile.id);
          }
          debouncedSave();
        },
      };
    })
  );
}
