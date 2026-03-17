export type Task = {
  id: number;
  title: string;
  description: string;
  priority: number;
  due_date: string;
  completed: boolean;
  user_id: number;
};

export type User = {
  id: number;
  username: string;
};

export function getTasks(): Task[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('tasks');
  return stored ? JSON.parse(stored) : [];
}

export function saveTasks(tasks: Task[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const stored = localStorage.getItem('current_user');
  return stored ? JSON.parse(stored) : null;
}

export function setCurrentUser(user: User | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem('current_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('current_user');
  }
}

export function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem('users');
  return stored ? JSON.parse(stored) : [];
}

export function saveUsers(users: User[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('users', JSON.stringify(users));
}
