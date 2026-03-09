export type ClientStatus = 'Lead' | 'Potential' | 'Closed' | 'Lost';

export interface Activity {
  id: string;
  type: 'note' | 'system';
  content: string;
  createdAt: string;
}

export interface Task {
  id: string;
  content: string;
  dueDate?: string;
  completed: boolean;
  createdAt: string;
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: ClientStatus;
  value: number;
  tags: string[];
  activities: Activity[];
  tasks: Task[];
  createdAt: string;
  updatedAt: string;
}
