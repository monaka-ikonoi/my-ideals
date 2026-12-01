import type { TemplateCollectionItem } from '@/domain/template';
import { useCollectionContext } from '@/contexts/collection';
import { useImageOptions } from '@/contexts/imageOptions';
import { useActiveProfile } from '@/stores/profileSessionStore';
import { getVisibleBadges, type BadgePosition, type VisibleBadge } from './BadgeProps';
import { ItemBadge } from './ItemBadge';
import { ItemBadgeGroup } from './ItemBadgeGroup';

function groupBadgesByPosition(badges: VisibleBadge[]): [BadgePosition, VisibleBadge[]][] {
  const groups = new Map<BadgePosition, VisibleBadge[]>();

  for (const badge of badges) {
    const group = groups.get(badge.config.position);
    if (group) group.push(badge);
    else groups.set(badge.config.position, [badge]);
  }

  return [...groups];
}

type ItemBadgeOverlayProps = {
  item: TemplateCollectionItem;
};

export function ItemBadgeOverlay({ item }: ItemBadgeOverlayProps) {
  const fieldViews = useActiveProfile(state => state.fieldViews);
  const context = useCollectionContext();
  const { badges, badgeArrangement } = useImageOptions();

  const groups = groupBadgesByPosition(getVisibleBadges(fieldViews, badges, context, item));

  return groups.map(([position, group]) => (
    <ItemBadgeGroup
      key={position}
      position={position}
      arrangement={badgeArrangement}
      rotated={item.rotated}
    >
      {group.map(({ fieldView, value, config }) => (
        <ItemBadge
          key={fieldView.id}
          fieldView={fieldView}
          value={value}
          config={config}
          rotated={item.rotated}
        />
      ))}
    </ItemBadgeGroup>
  ));
}
