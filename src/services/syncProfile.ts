import {
  buildRecordFields,
  getRecordAccessor,
  type Profile,
  EMPTY_COLLECTION_RECORDS,
} from '@/domain/profile';
import { type Template } from '@/domain/template';
import { debugLog } from '../utils/debug';

export type ItemChange = {
  id: string;
  name?: string;
};

export type CollectionChange = {
  id: string;
  name?: string;
  items: ItemChange[];
};

export type ProfileTemplateDiff = {
  added: CollectionChange[];
  removed: CollectionChange[];
};

export function diffProfileWithTemplate(profile: Profile, template: Template): ProfileTemplateDiff {
  const added: CollectionChange[] = [];
  const removed: CollectionChange[] = [];
  const collectionDiffMap = new Map<string, { name: string; itemIds: Set<string> }>();

  // Collect additions in template order and index each collection for the removal pass.
  for (const collection of template.collections) {
    const { id, name } = collection;
    const records = Object.hasOwn(profile.collections, id)
      ? profile.collections[id]
      : EMPTY_COLLECTION_RECORDS;
    const itemIds = new Set<string>();
    const items: ItemChange[] = [];

    for (const item of collection.items) {
      itemIds.add(item.id);
      if (!Object.hasOwn(records, item.id)) {
        items.push({ id: item.id, name: item.name });
      }
    }
    collectionDiffMap.set(id, { name, itemIds });
    if (items.length) added.push({ id, name, items });
  }

  for (const id in profile.collections) {
    const collection = collectionDiffMap.get(id);
    const items: ItemChange[] = [];
    for (const itemId in profile.collections[id]) {
      if (!collection?.itemIds.has(itemId)) items.push({ id: itemId });
    }
    if (items.length) removed.push({ id, name: collection?.name, items });
  }

  debugLog.sync.log(
    `Template rev ${profile.template.revision} -> ${template.revision}, Added ${added.length}, Removed ${removed.length}`
  );

  return { added, removed };
}

export function syncProfileWithTemplate(
  profile: Profile,
  template: Template,
  cleanup: boolean
): Profile {
  debugLog.sync.log(
    `Sync template ${template.id} from ${profile.template.revision} to ${template.revision}`
  );

  const fields = buildRecordFields(profile.mode, profile.customFields);
  const { createDefaultRecord } = getRecordAccessor(profile.mode);
  debugLog.sync.log(
    `${template.id}: default record: ${JSON.stringify(createDefaultRecord(fields))}`
  );

  if (template.revision < profile.template.revision) {
    console.warn(
      `SyncProfile: Template revision ${template.revision} is less than profile recorded ${profile.template.revision}`
    );
  }

  let collections: Profile['collections'] = {};

  if (cleanup) {
    // Remove entries not in template and add new entries
    for (const tc of template.collections) {
      const existing = profile.collections[tc.id] ?? EMPTY_COLLECTION_RECORDS;
      collections[tc.id] = {};

      for (const item of tc.items) {
        collections[tc.id][item.id] = existing[item.id] ?? createDefaultRecord(fields);
      }
    }
  } else {
    // Keep unchanged records shared so selectors and stats caches can reuse them.
    collections = { ...profile.collections };
    for (const tc of template.collections) {
      const existing = Object.hasOwn(collections, tc.id) ? collections[tc.id] : undefined;
      let records = existing ?? {};

      for (const item of tc.items) {
        if (Object.hasOwn(records, item.id)) continue;
        if (records === existing) records = { ...records };
        records[item.id] = createDefaultRecord(fields);
      }

      if (records !== existing) collections[tc.id] = records;
    }
  }

  return {
    ...profile,
    collections,
    template: {
      ...profile.template,
      revision: template.revision,
    },
  };
}
