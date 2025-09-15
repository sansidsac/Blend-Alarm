export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  reliabilityScore: number;
  punishmentCount: number;
}

export interface Group {
  id: string;
  name: string;
  code: string;
  members: User[];
  createdBy: string;
  createdAt: Date;
}

export interface Alarm {
  id: string;
  groupId: string;
  name: string;
  time: string; // HH:MM format
  days: number[]; // 0-6 (Sunday-Saturday)
  isActive: boolean;
  createdAt: Date;
}

export interface AlarmInstance {
  id: string;
  alarmId: string;
  groupId: string;
  scheduledTime: Date;
  responses: AlarmResponse[];
  status: 'pending' | 'active' | 'dismissed' | 'failed';
}

export interface AlarmResponse {
  userId: string;
  respondedAt?: Date;
  status: 'pending' | 'responded' | 'failed';
  punishment?: PunishmentTask;
}

export interface PunishmentTask {
  id: string;
  type: 'typing' | 'memory' | 'voice' | 'math';
  difficulty: number;
  completed: boolean;
  startedAt: Date;
  completedAt?: Date;
  data?: any; // Task-specific data
}

export interface AppState {
  user: User | null;
  groups: Group[];
  alarms: Alarm[];
  currentPunishment: PunishmentTask | null;
  isAuthenticated: boolean;
}