import { z } from 'zod';
import {
  certificationSchema,
  codingChallengeSchema,
  jobExperienceSchema,
  linkedInOutreachSchema,
  networkingEventSchema,
  projectSchema,
  projectSessionSchema,
  videoIntroSchema,
} from './schemas';

/** Every collection the app stores, keyed by the name used in API routes. */
export const collectionSchemas = {
  jobs: jobExperienceSchema,
  projects: projectSchema,
  projectSessions: projectSessionSchema,
  challenges: codingChallengeSchema,
  events: networkingEventSchema,
  linkedin: linkedInOutreachSchema,
  intros: videoIntroSchema,
  certifications: certificationSchema,
} as const;

export type CollectionName = keyof typeof collectionSchemas;
export const COLLECTION_NAMES = Object.keys(collectionSchemas) as CollectionName[];

export type EntityInput<C extends CollectionName> = z.infer<(typeof collectionSchemas)[C]>;
export type Entity<C extends CollectionName> = EntityInput<C> & { id: string };
export type Database = { [C in CollectionName]: Entity<C>[] };

export type JobExperience = Entity<'jobs'>;
export type Project = Entity<'projects'>;
export type ProjectSession = Entity<'projectSessions'>;
export type CodingChallenge = Entity<'challenges'>;
export type NetworkingEvent = Entity<'events'>;
export type LinkedInOutreach = Entity<'linkedin'>;
export type VideoIntro = Entity<'intros'>;
export type Certification = Entity<'certifications'>;

export function isCollectionName(value: string): value is CollectionName {
  return Object.hasOwn(collectionSchemas, value);
}

/** Schema that validates a full new record for collection `c` (unknown keys such as `id` are stripped). */
export function inputSchemaFor<C extends CollectionName>(c: C): z.ZodType<EntityInput<C>> {
  return collectionSchemas[c] as unknown as z.ZodType<EntityInput<C>>;
}

/** Schema that validates a partial update for collection `c`. */
export function patchSchemaFor<C extends CollectionName>(c: C): z.ZodType<Partial<EntityInput<C>>> {
  return (collectionSchemas[c] as z.ZodObject).partial() as unknown as z.ZodType<Partial<EntityInput<C>>>;
}

/** When a parent record is deleted, these child records go with it. */
export const CASCADES: Partial<Record<CollectionName, { collection: CollectionName; foreignKey: string }[]>> = {
  projects: [{ collection: 'projectSessions', foreignKey: 'projectId' }],
};
