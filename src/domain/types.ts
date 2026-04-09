export type ChallengeStatus = 'active' | 'failed' | 'completed';
export type DayStatus = 'in_progress' | 'completed' | 'failed';

export type Rule = {
  id: string;
  text: string;
  sortOrder: number;
};

export type DayRecord = {
  dayIndex: number; // 1..durationDays
  dateKey: string; // YYYY-MM-DD (local)
  ruleCompletions: Record<string, boolean>; // ruleId -> checked
  status: DayStatus;
  note?: string;
};

export type Challenge = {
  id: string;
  name: string;
  durationDays: number;
  startDateKey: string; // YYYY-MM-DD (local)
  strictMode: boolean;
  rules: Rule[];
  status: ChallengeStatus;
  failedOnDay?: number;
  completedOnDay?: number;
  daysByIndex: Record<number, DayRecord>;
};

export type AppStateV1 = {
  version: 1;
  activeChallengeId?: string;
  challengesById: Record<string, Challenge>;
};

