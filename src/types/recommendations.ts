import type recommendationsData from '@/data/recommendations/structured/recommendations.json';

export type RecommendationId =
  keyof (typeof recommendationsData)['recommendations'];

export type RecommendationRelationship = 'client' | 'manager' | 'peer';

export interface Recommendation {
  name: string;
  /** The recommender's LinkedIn headline, as written there. */
  headline: string;
  /** The recommender's LinkedIn profile. */
  url: string;
  relationship: RecommendationRelationship;
  /** ISO 8601 date the recommendation was given, e.g. "2026-09-07". */
  date: string;
  /** BCP 47 language tag of `lines`. */
  language: string;
  /** Verbatim from LinkedIn. */
  lines: string[];
}

export interface RecommendationsData {
  recommendations: Record<RecommendationId, Recommendation>;
}
