import { createStore, type StoreApi } from 'zustand/vanilla';
import { immer } from 'zustand/middleware/immer';
import { produce } from 'immer';
import { debounce } from 'lodash-es';
import type { Profile, RecordField, RecordValue } from '@/domain/profile';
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
  setMode: (change: RecordModeChange) => void;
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

        setMode: change => {
          const { mode } = change;
          const { profile } = get();
          if (profile.mode !== mode || mode === 'custom') {
            debugLog.perf.time(`Apply record mode ${mode}`);
            const nextProfile = produce(profile, draft => {
              applyRecordMode(draft, change);
              touch(draft);
            });
            set({ profile: nextProfile });
            debugLog.perf.timeEnd(`Apply record mode ${mode}`);
            debugLog.store.log(`Profile ${profile.id} record mode set to ${mode}`);
          }
          if (profile.mode !== mode) {
            useSettingsStore.getState().clearProfileOptions(profile.id);
          }
          debouncedSave();
        },
      };
    })
  );
}
