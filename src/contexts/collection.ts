import { createContext, use } from 'react';
import { type ProfileCollection, EMPTY_COLLECTION_RECORDS } from '@/domain/profile/collection';
import { type TemplateCollection } from '@/domain/template';

export type CollectionContextData = {
  collection: Readonly<TemplateCollection>;
  records: Readonly<ProfileCollection[string]>;
};

export const CollectionContext = createContext<CollectionContextData>(null!);

export function buildCollectionContext(
  collection: Readonly<TemplateCollection>,
  records: Readonly<ProfileCollection[string]> = EMPTY_COLLECTION_RECORDS
): CollectionContextData {
  return { collection, records };
}

export function useCollectionContext(): CollectionContextData {
  const context = use(CollectionContext);
  if (!context) throw new Error('useCollectionContext used outside a valid collection');
  return context;
}
