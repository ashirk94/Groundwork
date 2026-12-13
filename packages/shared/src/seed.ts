import type { Database, Entity } from './collections';
import { addDays, toISODate } from './dates';
import type { Difficulty, EventType } from './schemas';

/** The fictional person shown in demo mode. */
export const DEMO_PROFILE = {
  name: 'Jordan Rivera',
  headline: 'QA Analyst → Software Engineer · AI Training · Cloud',
  location: 'Remote · Open to hybrid',
  bio: 'I test software for a living and build it for fun. Moving into full-time software engineering with a focus on reliable, well-tested web apps.',
  targetRoles: ['Junior Software Engineer', 'QA Automation Engineer', 'Cloud Support Associate'],
};
export type Profile = typeof DEMO_PROFILE;

/** Small seeded random generator so demo data is the same on every reset. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LEETCODE: [string, Difficulty, string[]][] = [
  ['Two Sum', 'easy', ['Array', 'Hash Table']],
  ['Valid Parentheses', 'easy', ['Stack', 'String']],
  ['Merge Two Sorted Lists', 'easy', ['Linked List']],
  ['Best Time to Buy and Sell Stock', 'easy', ['Array', 'Greedy']],
  ['Valid Anagram', 'easy', ['Hash Table', 'Sorting']],
  ['Binary Search', 'easy', ['Binary Search']],
  ['Reverse Linked List', 'easy', ['Linked List']],
  ['Maximum Depth of Binary Tree', 'easy', ['Tree', 'DFS']],
  ['Climbing Stairs', 'easy', ['Dynamic Programming']],
  ['Longest Substring Without Repeating Characters', 'medium', ['Sliding Window', 'String']],
  ['Group Anagrams', 'medium', ['Hash Table', 'String']],
  ['Top K Frequent Elements', 'medium', ['Heap', 'Hash Table']],
  ['Product of Array Except Self', 'medium', ['Array', 'Prefix Sum']],
  ['3Sum', 'medium', ['Two Pointers', 'Sorting']],
  ['Container With Most Water', 'medium', ['Two Pointers']],
  ['Number of Islands', 'medium', ['Graph', 'BFS']],
  ['Course Schedule', 'medium', ['Graph', 'Topological Sort']],
  ['Coin Change', 'medium', ['Dynamic Programming']],
  ['Binary Tree Level Order Traversal', 'medium', ['Tree', 'BFS']],
  ['LRU Cache', 'medium', ['Design', 'Hash Table']],
  ['Kth Largest Element in an Array', 'medium', ['Heap']],
  ['Merge Intervals', 'medium', ['Array', 'Sorting']],
  ['Median of Two Sorted Arrays', 'hard', ['Binary Search']],
  ['Trapping Rain Water', 'hard', ['Two Pointers', 'Stack']],
  ['Merge k Sorted Lists', 'hard', ['Heap', 'Linked List']],
  ['Word Ladder', 'hard', ['BFS', 'Graph']],
];

const HACKERRANK: [string, Difficulty, string[]][] = [
  ['Sock Merchant', 'easy', ['Hash Table']],
  ['Counting Valleys', 'easy', ['String']],
  ['Jumping on the Clouds', 'easy', ['Greedy']],
  ['Repeated String', 'easy', ['String']],
  ['New Year Chaos', 'medium', ['Array']],
  ['Minimum Swaps 2', 'medium', ['Array', 'Graph']],
  ['Sherlock and Anagrams', 'medium', ['Hash Table', 'String']],
  ['Frequency Queries', 'medium', ['Hash Table']],
  ['Array Manipulation', 'hard', ['Prefix Sum']],
];

const EVENTS: [string, EventType, string][] = [
  ['Downtown JavaScript Meetup', 'meetup', 'Innovation Hub, Room 2B'],
  ['Cloud Native Community Night', 'meetup', 'Online'],
  ['Regional Tech Career Fair', 'career_fair', 'Convention Center'],
  ['AI Engineering in Practice', 'webinar', 'Online'],
  ['Python User Group: Testing with pytest', 'meetup', 'Public Library Makerspace'],
  ['QA & Test Automation Summit', 'conference', 'Riverside Conference Hall'],
  ['Resume & LinkedIn Workshop for Tech Careers', 'workshop', 'Online'],
  ['Hack Night: Build with LLM APIs', 'workshop', 'Coworking Loft'],
  ['Tech Mixer for Career Changers', 'meetup', 'Brewpub Downtown'],
];

const INTROS: [string, string, string, string][] = [
  ['Priya Natarajan', 'Staff Engineer', 'Northwind Cloud', 'Walked through her path from support to SWE. Suggested contributing to open-source CLI tools.'],
  ['Marcus Chen', 'QA Manager', 'Brightline Software', 'Their team is hiring an SDET in Q1. Sent my Playwright project afterwards.'],
  ['Elena Rossi', 'Engineering Manager', 'Harbor Fintech', 'Mock behavioral interview. Feedback: tighten STAR stories and quantify impact.'],
  ['Sam Okafor', 'Senior SRE', 'Atlas Data', 'Talked about on-call culture and which AWS services to learn first.'],
  ['Hannah Kim', 'Technical Recruiter', 'Pioneer Health', 'Resume review. Move projects above education; add live links.'],
  ['Diego Alvarez', 'Frontend Lead', 'Copperleaf Studios', 'Reviewed my React portfolio. Recommended adding tests and accessibility checks.'],
  ['Aisha Rahman', 'ML Engineer', 'Quanta Labs', 'Discussed how AI training work translates into ML evaluation roles.'],
  ['Tom Becker', 'IT Director', 'Summit County IT', 'Offered to be a reference. Mentioned a cloud support opening.'],
  ['Lena Fischer', 'Developer Advocate', 'OpenGrid', 'Invited me to speak at a lightning-talk night about test automation.'],
];

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** Builds a realistic, deterministic demo database with activity spread over the last 12 weeks. */
export function createSeedData(today: Date = new Date()): Database {
  const rand = mulberry32(20261213);
  const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)];
  const day = (daysAgo: number) => toISODate(addDays(today, -daysAgo));
  let counter = 0;
  const id = (prefix: string) => `${prefix}_${(++counter).toString(36).padStart(4, '0')}`;
  const year = today.getFullYear();
  const DAYS = 84;

  const jobs: Entity<'jobs'>[] = [
    {
      id: id('job'),
      title: 'AI Training Specialist (Code Evaluation)',
      company: 'Nimbus AI Labs',
      location: 'Remote',
      category: 'ai_training',
      employmentType: 'contract',
      startDate: `${year - 1}-02-12`,
      endDate: null,
      summary: 'Improve code-generation models by evaluating and writing high-quality programming responses.',
      highlights: [
        'Evaluate and rank model-written code in Python, JavaScript and SQL against detailed rubrics',
        'Write tricky prompts and reference solutions that expose reasoning gaps',
        'Keep a 98% quality score across 1,200+ reviewed tasks',
      ],
      skills: ['Python', 'JavaScript', 'SQL', 'Prompt Engineering', 'Code Review'],
    },
    {
      id: id('job'),
      title: 'QA Analyst',
      company: 'Brightpath Health Tech',
      location: 'Hybrid',
      category: 'qa',
      employmentType: 'full_time',
      startDate: `${year - 3}-03-06`,
      endDate: `${year - 1}-01-27`,
      summary: 'Owned manual and automated testing for a patient-scheduling web app.',
      highlights: [
        'Built a Playwright regression suite that cut release testing from 3 days to 4 hours',
        'Wrote 400+ test cases and triaged bugs with developers in two-week sprints',
        'Added API tests with Postman and Newman to the CI pipeline',
      ],
      skills: ['Playwright', 'TypeScript', 'Postman', 'Jira', 'SQL', 'CI/CD'],
    },
    {
      id: id('job'),
      title: 'IT Support Technician',
      company: 'Cedar Valley School District',
      location: 'On-site',
      category: 'it_support',
      employmentType: 'full_time',
      startDate: `${year - 5}-08-15`,
      endDate: `${year - 3}-02-24`,
      summary: 'Supported 1,800 staff and students across six campuses.',
      highlights: [
        'Resolved 30+ tickets a day covering hardware, networking and Active Directory',
        'Wrote PowerShell scripts that automated laptop imaging for 600 devices',
        'Built a self-service knowledge base that cut repeat tickets by 25%',
      ],
      skills: ['Windows', 'Active Directory', 'PowerShell', 'Networking', 'Help Desk'],
    },
    {
      id: id('job'),
      title: 'Software Engineering Intern',
      company: 'Lumen Logistics',
      location: 'On-site',
      category: 'software_engineering',
      employmentType: 'internship',
      startDate: `${year - 6}-06-01`,
      endDate: `${year - 6}-08-20`,
      summary: 'Worked on the internal shipment-tracking dashboard.',
      highlights: [
        'Built React components for a shipment status dashboard used by 40 dispatchers',
        'Added REST endpoints in Node.js/Express with unit tests',
      ],
      skills: ['React', 'Node.js', 'Express', 'Git'],
    },
  ];

  const projects: Entity<'projects'>[] = [
    {
      id: id('proj'),
      title: 'Groundwork',
      summary: 'Job-search progress tracker with dashboards, animated portfolio and activity logging.',
      description: 'A TypeScript monorepo with a React front end, Express API and shared Zod schemas. Runs fully offline in demo mode.',
      techStack: ['React', 'TypeScript', 'Express', 'PostgreSQL', 'Tailwind'],
      status: 'in_progress',
      featured: true,
      accent: 'indigo',
      repoUrl: 'https://github.com/your-username/groundwork',
      startDate: day(70),
    },
    {
      id: id('proj'),
      title: 'Transit Pulse',
      summary: 'Real-time bus arrival map using public GTFS feeds and websockets.',
      description: 'Streams vehicle positions every 15 seconds and predicts arrivals using historical delay data.',
      techStack: ['Next.js', 'WebSockets', 'Mapbox', 'Redis'],
      status: 'completed',
      featured: true,
      accent: 'cyan',
      repoUrl: 'https://github.com/your-username/transit-pulse',
      liveUrl: 'https://transit-pulse.example.com',
      startDate: `${year - 1}-05-02`,
    },
    {
      id: id('proj'),
      title: 'QA Autopilot',
      summary: 'Generates Playwright tests from recorded user sessions with an LLM assist.',
      description: 'Records clicks, turns them into readable test steps and suggests assertions.',
      techStack: ['Playwright', 'TypeScript', 'OpenAI API', 'Node.js'],
      status: 'in_progress',
      featured: true,
      accent: 'violet',
      repoUrl: 'https://github.com/your-username/qa-autopilot',
      startDate: day(55),
    },
    {
      id: id('proj'),
      title: 'Pantry Pal',
      summary: 'Recipe finder that suggests meals from what is already in your kitchen.',
      techStack: ['React Native', 'Expo', 'Supabase'],
      status: 'completed',
      featured: true,
      accent: 'emerald',
      repoUrl: 'https://github.com/your-username/pantry-pal',
      liveUrl: 'https://pantry-pal.example.com',
      startDate: `${year - 1}-09-10`,
    },
    {
      id: id('proj'),
      title: 'Homelab Monitor',
      summary: 'Grafana dashboards and alerting for a Raspberry Pi cluster running k3s.',
      techStack: ['Kubernetes', 'Prometheus', 'Grafana', 'Docker'],
      status: 'completed',
      featured: true,
      accent: 'amber',
      repoUrl: 'https://github.com/your-username/homelab-monitor',
      startDate: `${year - 1}-11-20`,
    },
    {
      id: id('proj'),
      title: 'Algo Flashcards',
      summary: 'Spaced-repetition flashcards for algorithm patterns.',
      techStack: ['Svelte', 'IndexedDB', 'PWA'],
      status: 'planning',
      featured: false,
      accent: 'rose',
      startDate: day(10),
    },
  ];

  const activeProjects = projects.slice(0, 3);
  const projectSessions: Entity<'projectSessions'>[] = [];
  const sessionNotes = ['Fixed failing tests', 'Built new UI screen', 'Refactored data layer', 'Wrote README and docs', 'Added CI workflow', 'Paired with a friend on a bug', 'Polished animations'];
  for (let d = DAYS - 1; d >= 0; d--) {
    if (rand() < 0.5) {
      const project = d < 12 ? pick([...activeProjects, projects[5]]) : pick(activeProjects);
      projectSessions.push({ id: id('ps'), projectId: project.id, date: day(d), minutes: int(3, 12) * 15, notes: pick(sessionNotes) });
    }
  }

  const challenges: Entity<'challenges'>[] = [];
  for (let d = DAYS - 1; d >= 0; d--) {
    // The last week always has practice, so the demo shows a live streak.
    if (rand() > 0.68 && d > 6) continue;
    const perDay = rand() < 0.3 ? 2 : 1;
    for (let i = 0; i < perDay; i++) {
      const isLeet = rand() < 0.75;
      const [title, difficulty, topics] = pick(isLeet ? LEETCODE : HACKERRANK);
      const range = { easy: [10, 30], medium: [25, 60], hard: [45, 100] }[difficulty];
      challenges.push({
        id: id('cc'),
        platform: isLeet ? 'leetcode' : 'hackerrank',
        title,
        difficulty,
        date: day(d),
        minutes: int(range[0], range[1]),
        solved: d <= 6 || rand() < (difficulty === 'hard' ? 0.6 : 0.92),
        topics,
        url: isLeet ? `https://leetcode.com/problems/${slug(title)}/` : undefined,
      });
    }
  }

  const eventDays = [3, 9, 16, 24, 31, 38, 49, 60, 74];
  const events: Entity<'events'>[] = EVENTS.map(([name, type, location], i) => ({
    id: id('ev'),
    name,
    type,
    date: day(eventDays[i]),
    minutes: type === 'conference' ? 420 : type === 'career_fair' ? 180 : int(4, 10) * 15,
    location,
    contactsMade: type === 'webinar' ? int(0, 2) : int(2, 9),
    notes: pick(['Great talks; followed up with two speakers on LinkedIn.', 'Met a hiring manager looking for junior devs.', 'Practiced my 30-second intro. Got easier.', 'Learned about their tech stack and interview process.']),
  }));

  const linkedin: Entity<'linkedin'>[] = [];
  for (let d = DAYS - 1; d >= 0; d--) {
    if (rand() < 0.55) {
      const messagesSent = int(1, 8);
      linkedin.push({ id: id('li'), date: day(d), messagesSent, repliesReceived: int(0, Math.ceil(messagesSent / 2)) });
    }
  }

  const introDays = [2, 6, 11, 15, 22, 29, 37, 46, 58];
  const intros: Entity<'intros'>[] = INTROS.map(([contactName, role, company, notes], i) => ({
    id: id('vi'),
    contactName,
    role,
    company,
    date: day(introDays[i]),
    minutes: int(4, 9) * 5,
    notes,
  }));

  const certifications: Entity<'certifications'>[] = [
    {
      id: id('cert'),
      name: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      status: 'earned',
      issueDate: `${year - 1}-07-18`,
      expiryDate: `${year + 2}-07-18`,
      credentialId: 'AWS-CCP-58X2Q',
      skills: ['AWS', 'Cloud Concepts', 'Billing', 'Security'],
      accent: 'amber',
    },
    {
      id: id('cert'),
      name: 'CompTIA Security+',
      issuer: 'CompTIA',
      status: 'earned',
      issueDate: `${year - 2}-04-03`,
      expiryDate: `${year + 1}-04-03`,
      credentialId: 'COMP001021987654',
      skills: ['Network Security', 'Threats', 'Identity & Access'],
      accent: 'rose',
    },
    {
      id: id('cert'),
      name: 'ISTQB Certified Tester Foundation Level',
      issuer: 'ISTQB',
      status: 'earned',
      issueDate: `${year - 3}-10-21`,
      credentialId: 'CTFL-77311',
      skills: ['Test Design', 'Test Management', 'Defect Lifecycle'],
      accent: 'violet',
    },
    {
      id: id('cert'),
      name: 'CompTIA A+',
      issuer: 'CompTIA',
      status: 'earned',
      issueDate: `${year - 5}-06-12`,
      expiryDate: `${year - 2}-06-12`,
      credentialId: 'COMP001020123456',
      skills: ['Hardware', 'Operating Systems', 'Troubleshooting'],
      accent: 'cyan',
    },
    {
      id: id('cert'),
      name: 'Google IT Support Professional Certificate',
      issuer: 'Google / Coursera',
      status: 'earned',
      issueDate: `${year - 5}-02-28`,
      skills: ['Help Desk', 'Networking', 'System Administration'],
      accent: 'emerald',
    },
    {
      id: id('cert'),
      name: 'AWS Certified Solutions Architect – Associate',
      issuer: 'Amazon Web Services',
      status: 'in_progress',
      skills: ['AWS Architecture', 'VPC', 'High Availability'],
      accent: 'indigo',
    },
  ];

  return {
    jobs,
    projects,
    projectSessions: projectSessions.reverse(),
    challenges: challenges.reverse(),
    events,
    linkedin: linkedin.reverse(),
    intros,
    certifications,
  };
}
