import type { RecommendationRelationship } from '@/types/recommendations';

export const RECOMMENDATION_RELATIONSHIP_LABELS: Record<
  RecommendationRelationship,
  string
> = {
  client: 'Client',
  manager: 'Manager',
  peer: 'Peer',
};
