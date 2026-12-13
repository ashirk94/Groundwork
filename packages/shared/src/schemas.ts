import { z } from 'zod';

/**
 * Domain schemas shared by the web app (forms, demo store) and the API (request validation).
 * Each schema describes the *input* shape of a record; stored records add an `id`.
 */

export const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const required = z.string().trim().min(1, 'Required');
const optionalText = z.string().optional();
const tagList = z.array(z.string().trim().min(1));
const minutes = z.number({ error: 'Enter a number' }).int().positive('Must be more than 0');
const count = z.number({ error: 'Enter a number' }).int().min(0, 'Cannot be negative');

/** Color themes used for project and certification cards. */
export const ACCENTS = ['indigo', 'violet', 'cyan', 'emerald', 'amber', 'rose'] as const;
export const accentSchema = z.enum(ACCENTS);
export type Accent = z.infer<typeof accentSchema>;

// ─── Job experience ──────────────────────────────────────────────────────────

export const JOB_CATEGORIES = [
  'software_engineering',
  'qa',
  'it_support',
  'ai_training',
  'data',
  'devops',
  'other',
] as const;
export type JobCategory = (typeof JOB_CATEGORIES)[number];
export const JOB_CATEGORY_LABELS: Record<JobCategory, string> = {
  software_engineering: 'Software Engineering',
  qa: 'QA / Testing',
  it_support: 'IT / Help Desk',
  ai_training: 'AI Training',
  data: 'Data & Analytics',
  devops: 'DevOps / Cloud',
  other: 'Other Tech',
};

export const EMPLOYMENT_TYPES = ['full_time', 'part_time', 'contract', 'internship', 'freelance'] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  full_time: 'Full-time',
  part_time: 'Part-time',
  contract: 'Contract',
  internship: 'Internship',
  freelance: 'Freelance',
};

export const jobExperienceSchema = z.object({
  title: required,
  company: required,
  location: optionalText,
  category: z.enum(JOB_CATEGORIES),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  startDate: isoDate,
  /** `null` means the job is current. */
  endDate: isoDate.nullable(),
  summary: optionalText,
  highlights: tagList,
  skills: tagList,
});

// ─── Projects ────────────────────────────────────────────────────────────────

export const PROJECT_STATUSES = ['planning', 'in_progress', 'completed'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  planning: 'Planning',
  in_progress: 'In progress',
  completed: 'Completed',
};

export const projectSchema = z.object({
  title: required,
  summary: required,
  description: optionalText,
  techStack: tagList,
  status: z.enum(PROJECT_STATUSES),
  featured: z.boolean(),
  accent: accentSchema,
  repoUrl: optionalText,
  liveUrl: optionalText,
  startDate: isoDate,
});

/** Time spent working on a project. */
export const projectSessionSchema = z.object({
  projectId: required,
  date: isoDate,
  minutes,
  notes: optionalText,
});

// ─── Coding challenges ───────────────────────────────────────────────────────

export const PLATFORMS = ['leetcode', 'hackerrank', 'codewars', 'codesignal', 'other'] as const;
export type Platform = (typeof PLATFORMS)[number];
export const PLATFORM_LABELS: Record<Platform, string> = {
  leetcode: 'LeetCode',
  hackerrank: 'HackerRank',
  codewars: 'Codewars',
  codesignal: 'CodeSignal',
  other: 'Other',
};

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export const codingChallengeSchema = z.object({
  platform: z.enum(PLATFORMS),
  title: required,
  difficulty: z.enum(DIFFICULTIES),
  date: isoDate,
  minutes,
  solved: z.boolean(),
  topics: tagList,
  url: optionalText,
});

// ─── Networking ──────────────────────────────────────────────────────────────

export const EVENT_TYPES = ['meetup', 'conference', 'career_fair', 'webinar', 'workshop', 'other'] as const;
export type EventType = (typeof EVENT_TYPES)[number];
export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  meetup: 'Meetup',
  conference: 'Conference',
  career_fair: 'Career fair',
  webinar: 'Webinar',
  workshop: 'Workshop',
  other: 'Other',
};

export const networkingEventSchema = z.object({
  name: required,
  type: z.enum(EVENT_TYPES),
  date: isoDate,
  minutes,
  location: optionalText,
  contactsMade: count,
  notes: optionalText,
});

/** A day's worth of LinkedIn outreach. */
export const linkedInOutreachSchema = z.object({
  date: isoDate,
  messagesSent: z.number({ error: 'Enter a number' }).int().positive('Must be more than 0'),
  repliesReceived: count,
  notes: optionalText,
});

/** A video call introduction with someone in the industry. */
export const videoIntroSchema = z.object({
  contactName: required,
  role: optionalText,
  company: required,
  date: isoDate,
  minutes,
  notes: optionalText,
});

// ─── Certifications ──────────────────────────────────────────────────────────

export const CERT_STATUSES = ['earned', 'in_progress'] as const;
export type CertStatus = (typeof CERT_STATUSES)[number];
export const CERT_STATUS_LABELS: Record<CertStatus, string> = {
  earned: 'Earned',
  in_progress: 'In progress',
};

export const certificationSchema = z.object({
  name: required,
  issuer: required,
  status: z.enum(CERT_STATUSES),
  issueDate: isoDate.optional(),
  expiryDate: isoDate.optional(),
  credentialId: optionalText,
  credentialUrl: optionalText,
  skills: tagList,
  accent: accentSchema,
});
