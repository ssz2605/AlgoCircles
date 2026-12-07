export interface User { id: string; name: string; email?: string; avatarColor?: string | null; online?: boolean }
export interface PUser { _id: string; name: string; avatarColor?: string | null }

export interface Scores { approach: number; edge_cases: number; complexity: number; clarity: number }
export interface Report {
  _id: string; status: 'pending' | 'processing' | 'ready' | 'failed';
  stage: 'queued' | 'transcribing' | 'analyzing' | 'done';
  overall_score?: number; scores?: Scores; strengths?: string[];
  gaps?: { topic: string; what_was_missed: string; suggestion: string }[];
  follow_up_problems?: { title: string; why: string }[];
  confidence_note?: string; model?: string; error?: string; shareId: string; createdAt: string;
}

export interface Session {
  _id: string; problemTitle: string; problemUrl: string; scheduledAt: string;
  status: 'scheduled' | 'live' | 'ended'; startedAt?: string; endedAt?: string;
  teacher: PUser; participants: (PUser | string)[]; consents: string[];
  circle: string | { _id: string; name: string };
  transcript?: { text: string; segments?: { start: number; end: number; text: string }[] };
  report?: { _id: string; status: Report['status']; overall_score?: number } | string;
}

export interface CircleCard {
  id: string; name: string; goal: string; weeklyTarget: number; myStatus: string; myRole: string;
  members: User[]; weekDone: number; nextSession: { id: string; problemTitle: string; scheduledAt: string } | null;
}

export interface Member extends User { role: 'owner' | 'member'; status: 'approved' | 'pending'; attended: number }
export interface CircleDetail {
  id: string; name: string; goal: string; weeklyTarget: number; inviteCode: string;
  myRole: 'owner' | 'member'; maxMembers: number; weekDone: number; monthTotal: number;
  members: Member[]; sessions: Session[];
}
