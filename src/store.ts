import { useState, useEffect } from 'react';
import { Client, ClientStatus, Activity, Task } from './types';

const STORAGE_KEY = 'clientnotes_crm_data';

export function useClients() {
  const [clients, setClients] = useState<Client[]>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        return parsed.map((c: any) => ({
          ...c,
          tags: c.tags || [],
          activities: c.activities || c.notes?.map((n: any) => ({ ...n, type: 'note' })) || [],
          tasks: c.tasks || [],
        }));
      } catch (e) {
        console.error('Failed to parse stored clients', e);
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
  }, [clients]);

  const addClient = (client: Omit<Client, 'id' | 'createdAt' | 'updatedAt' | 'activities' | 'tasks' | 'tags'>) => {
    const newClient: Client = {
      ...client,
      id: crypto.randomUUID(),
      tags: [],
      activities: [{
        id: crypto.randomUUID(),
        type: 'system',
        content: `Client added as ${client.status}`,
        createdAt: new Date().toISOString(),
      }],
      tasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setClients((prev) => [newClient, ...prev]);
  };

  const updateClient = (id: string, updates: Partial<Omit<Client, 'id' | 'createdAt' | 'activities' | 'tasks'>>) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          let newActivities = c.activities;
          if (updates.status && updates.status !== c.status) {
            newActivities = [
              {
                id: crypto.randomUUID(),
                type: 'system',
                content: `Status changed from ${c.status} to ${updates.status}`,
                createdAt: new Date().toISOString(),
              },
              ...newActivities,
            ];
          }
          return { ...c, ...updates, activities: newActivities, updatedAt: new Date().toISOString() };
        }
        return c;
      })
    );
  };

  const deleteClient = (id: string) => {
    setClients((prev) => prev.filter((c) => c.id !== id));
  };

  const addActivity = (clientId: string, content: string, type: 'note' | 'system' = 'note') => {
    const newActivity: Activity = {
      id: crypto.randomUUID(),
      type,
      content,
      createdAt: new Date().toISOString(),
    };
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? { ...c, activities: [newActivity, ...c.activities], updatedAt: new Date().toISOString() }
          : c
      )
    );
  };

  const deleteActivity = (clientId: string, activityId: string) => {
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? {
              ...c,
              activities: c.activities.filter((a) => a.id !== activityId),
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
  };

  const addTask = (clientId: string, content: string, dueDate?: string) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      content,
      dueDate,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? { ...c, tasks: [newTask, ...c.tasks], updatedAt: new Date().toISOString() }
          : c
      )
    );
  };

  const toggleTask = (clientId: string, taskId: string) => {
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? {
              ...c,
              tasks: c.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t),
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
  };

  const deleteTask = (clientId: string, taskId: string) => {
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? {
              ...c,
              tasks: c.tasks.filter(t => t.id !== taskId),
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    );
  };

  const importClients = (importedClients: Client[]) => {
    setClients(prev => {
      const existingIds = new Set(prev.map(c => c.id));
      const newClients = importedClients.filter(c => !existingIds.has(c.id));
      return [...newClients, ...prev];
    });
  };

  return {
    clients,
    addClient,
    updateClient,
    deleteClient,
    addActivity,
    deleteActivity,
    addTask,
    toggleTask,
    deleteTask,
    importClients,
  };
}
