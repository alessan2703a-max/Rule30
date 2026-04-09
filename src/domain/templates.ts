export const TEMPLATES = {
  hard30: {
    id: 'hard30' as const,
    title: 'Rule30 Hard',
    name: 'Rule30',
    durationDays: 30,
    rules: ['Workout 1', 'Workout 2', 'Read 10 pages', 'No sweets', 'Only water and milk'],
  },
  focus30: {
    id: 'focus30' as const,
    title: 'Deep focus',
    name: '30 days of focus',
    durationDays: 30,
    rules: ['No social feeds', 'One deep-work block', 'Inbox zero by end of day', 'Sleep by set time'],
  },
  wellness30: {
    id: 'wellness30' as const,
    title: 'Wellness base',
    name: '30 day wellness',
    durationDays: 30,
    rules: ['Move 30 minutes', 'Steps or stretch', 'Whole-food meals', 'No alcohol'],
  },
} as const;

export type TemplateId = keyof typeof TEMPLATES;

export const TEMPLATE_OPTIONS = Object.values(TEMPLATES);
