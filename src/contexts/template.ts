import { createContext, use } from 'react';
import type { Template, TemplateCollection, TemplateCollectionItem } from '@/domain/template';

type TemplateContextValue = Readonly<Template> & {
  collectionsById: ReadonlyMap<string, Readonly<TemplateCollection>>;
  formatImageUrl: (collectionId: string, item: TemplateCollectionItem) => string;
};

export const TemplateContext = createContext<TemplateContextValue>(null!);

export function buildTemplateContext(template: Template): TemplateContextValue {
  return {
    ...template,
    collectionsById: new Map(template.collections.map(collection => [collection.id, collection])),
    formatImageUrl(collectionId, item) {
      if (item.image) return item.image;
      if (!template.imageBaseUrl) return '';

      const { root, format } = template.imageBaseUrl;
      const filename = item.imageHash ? `${item.id}.${item.imageHash}` : item.id;
      return `${root.replace(/\/+$/, '')}/${collectionId}/${filename}.${format}`;
    },
  };
}

export function useTemplate(): TemplateContextValue {
  const template = use(TemplateContext);
  if (!template) throw new Error('useTemplate used outside a loaded profile');
  return template;
}
