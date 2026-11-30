import type { ItemRecord } from './record';

export type ProfileCollection = Record<string, Record<string, ItemRecord>>;

export const EMPTY_COLLECTION_RECORDS: Readonly<ProfileCollection[string]> = Object.freeze({});
