import React, { useState } from 'react';
import { Client, ClientStatus } from '../types';
import { ArrowLeft, Building, Mail, Phone, Calendar, Clock, Edit2, Check, X, Trash2, Tag, Plus, CheckCircle2, Circle, Activity, AlertCircle } from 'lucide-react';
import { StatusBadge } from './Dashboard';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { format, isPast, isToday } from 'date-fns';

interface ClientDetailProps {
  client: Client;
  onBack: () => void;
  onUpdate: (id: string, updates: Partial<Client>) => void;
  onAddActivity: (clientId: string, content: string, type?: 'note' | 'system') => void;
  onDeleteActivity: (clientId: string, activityId: string) => void;
  onAddTask: (clientId: string, content: string, dueDate?: string) => void;
  onToggleTask: (clientId: string, taskId: string) => void;
  onDeleteTask: (clientId: string, taskId: string) => void;
}

export default function ClientDetail({ 
  client, onBack, onUpdate, onAddActivity, onDeleteActivity, onAddTask, onToggleTask, onDeleteTask 
}: ClientDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(client);
  const [newNote, setNewNote] = useState('');
  const [newTask, setNewTask] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [newTag, setNewTag] = useState('');

  const handleSave = () => {
    onUpdate(client.id, editForm);
    setIsEditing(false);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (newNote.trim()) {
      onAddActivity(client.id, newNote, 'note');
      setNewNote('');
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask.trim()) {
      onAddTask(client.id, newTask, newTaskDueDate || undefined);
      setNewTask('');
      setNewTaskDueDate('');
    }
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTag.trim() && !editForm.tags.includes(newTag.trim())) {
      setEditForm({ ...editForm, tags: [...editForm.tags, newTag.trim()] });
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setEditForm({ ...editForm, tags: editForm.tags.filter(t => t !== tagToRemove) });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft size={16} />
        Back to Clients
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-200 bg-slate-50/50">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-indigo-100 flex items-center justify-center text-3xl font-bold text-indigo-600 shadow-inner">
                {client.name.charAt(0)}
              </div>
              
              {isEditing ? (
                <div className="space-y-4">
                  <input 
                    type="text" 
                    value={editForm.name}
                    onChange={e => setEditForm({...editForm, name: e.target.value})}
                    className="text-3xl font-bold text-slate-900 bg-white border border-slate-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                  <div className="flex items-center gap-4">
                    <select
                      value={editForm.status}
                      onChange={e => setEditForm({...editForm, status: e.target.value as ClientStatus})}
                      className="bg-white border border-slate-300 rounded-lg px-3 py-1 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Lead">Lead</option>
                      <option value="Potential">Potential</option>
                      <option value="Closed">Closed</option>
                      <option value="Lost">Lost</option>
                    </select>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500 font-medium">₹</span>
                      <input 
                        type="number" 
                        value={editForm.value}
                        onChange={e => setEditForm({...editForm, value: Number(e.target.value)})}
                        className="w-32 bg-white border border-slate-300 rounded-lg px-3 py-1 text-sm font-medium text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <div className="pt-2">
                    <div className="flex flex-wrap gap-2 mb-2">
                      {editForm.tags.map(tag => (
                        <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                          {tag}
                          <button type="button" onClick={() => removeTag(tag)} className="hover:text-indigo-900">
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                    <form onSubmit={handleAddTag} className="flex items-center gap-2">
                      <input 
                        type="text" 
                        value={newTag}
                        onChange={e => setNewTag(e.target.value)}
                        placeholder="Add tag..."
                        className="bg-white border border-slate-300 rounded-lg px-3 py-1 text-sm outline-none focus:ring-2 focus:ring-indigo-500 w-32"
                      />
                      <button type="submit" className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors">
                        <Plus size={16} />
                      </button>
                    </form>
                  </div>
                </div>
              ) : (
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">{client.name}</h1>
                  <div className="flex items-center gap-4 mb-3">
                    <StatusBadge status={client.status} />
                    <span className="text-lg font-semibold text-slate-700">
                      ₹{client.value.toLocaleString()}
                    </span>
                  </div>
                  {client.tags && client.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {client.tags.map(tag => (
                        <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                          <Tag size={12} />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              {isEditing ? (
                <>
                  <button 
                    onClick={() => {
                      setIsEditing(false);
                      setEditForm(client);
                    }}
                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <X size={20} />
                  </button>
                  <button 
                    onClick={handleSave}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
                  >
                    <Check size={16} />
                    Save Changes
                  </button>
                </>
              ) : (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
                >
                  <Edit2 size={16} />
                  Edit Client
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          <div className="p-8 lg:col-span-1 space-y-8 bg-white">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Contact Details</h3>
              <div className="space-y-4">
                <DetailItem 
                  icon={<Building size={18} />} 
                  label="Company" 
                  value={isEditing ? (
                    <input 
                      type="text" 
                      value={editForm.company}
                      onChange={e => setEditForm({...editForm, company: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-sm outline-none focus:border-indigo-500"
                    />
                  ) : client.company} 
                />
                <DetailItem 
                  icon={<Mail size={18} />} 
                  label="Email" 
                  value={isEditing ? (
                    <input 
                      type="email" 
                      value={editForm.email}
                      onChange={e => setEditForm({...editForm, email: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-sm outline-none focus:border-indigo-500"
                    />
                  ) : <a href={`mailto:${client.email}`} className="text-indigo-600 hover:underline">{client.email}</a>} 
                />
                <DetailItem 
                  icon={<Phone size={18} />} 
                  label="Phone" 
                  value={isEditing ? (
                    <input 
                      type="tel" 
                      value={editForm.phone}
                      onChange={e => setEditForm({...editForm, phone: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-sm outline-none focus:border-indigo-500"
                    />
                  ) : <a href={`tel:${client.phone}`} className="text-indigo-600 hover:underline">{client.phone}</a>} 
                />
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">To-Do List</h3>
              <form onSubmit={handleAddTask} className="mb-4 space-y-2">
                <input 
                  type="text" 
                  value={newTask}
                  onChange={e => setNewTask(e.target.value)}
                  placeholder="Add a task..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                <div className="flex items-center gap-2">
                  <input 
                    type="date" 
                    value={newTaskDueDate}
                    onChange={e => setNewTaskDueDate(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-600"
                  />
                  <button 
                    type="submit"
                    disabled={!newTask.trim()}
                    className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </form>
              <div className="space-y-2">
                {client.tasks?.length === 0 ? (
                  <p className="text-sm text-slate-500 italic">No tasks yet.</p>
                ) : (
                  client.tasks?.map(task => {
                    const isOverdue = task.dueDate && !task.completed && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate));
                    return (
                      <div key={task.id} className="flex items-start gap-3 group">
                        <button 
                          onClick={() => onToggleTask(client.id, task.id)}
                          className={`mt-0.5 flex-shrink-0 ${task.completed ? 'text-emerald-500' : 'text-slate-300 hover:text-indigo-500'} transition-colors`}
                        >
                          {task.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                        </button>
                        <div className="flex-1">
                          <div className={`text-sm ${task.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                            {task.content}
                          </div>
                          {task.dueDate && (
                            <div className={`text-xs mt-1 flex items-center gap-1 ${isOverdue ? 'text-rose-500 font-medium' : 'text-slate-400'}`}>
                              {isOverdue && <AlertCircle size={12} />}
                              Due {format(new Date(task.dueDate), 'MMM d, yyyy')}
                            </div>
                          )}
                        </div>
                        <button 
                          onClick={() => onDeleteTask(client.id, task.id)}
                          className="text-slate-400 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity p-1 mt-0.5"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">System Info</h3>
              <div className="space-y-4">
                <DetailItem 
                  icon={<Calendar size={18} />} 
                  label="Created" 
                  value={new Date(client.createdAt).toLocaleDateString()} 
                />
                <DetailItem 
                  icon={<Clock size={18} />} 
                  label="Last Updated" 
                  value={new Date(client.updatedAt).toLocaleDateString()} 
                />
              </div>
            </div>
          </div>

          <div className="p-8 lg:col-span-2 bg-slate-50/30">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Activity Timeline</h3>
            
            <form onSubmit={handleAddNote} className="mb-8">
              <div className="relative">
                <textarea 
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  placeholder="Add a note about this client... (Markdown supported)"
                  className="w-full bg-white border border-slate-200 rounded-xl p-4 pr-24 text-sm resize-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none shadow-sm min-h-[100px]"
                />
                <button 
                  type="submit"
                  disabled={!newNote.trim()}
                  className="absolute bottom-4 right-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
                >
                  Add Note
                </button>
              </div>
            </form>

            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
              {client.activities?.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-slate-200 border-dashed relative z-10">
                  <p className="text-slate-500 font-medium">No activity yet.</p>
                  <p className="text-sm text-slate-400 mt-1">Add a note above to keep track of interactions.</p>
                </div>
              ) : (
                client.activities?.map(activity => (
                  <div key={activity.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-slate-50 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm ${activity.type === 'system' ? 'bg-slate-200 text-slate-500' : 'bg-indigo-100 text-indigo-600'}`}>
                      {activity.type === 'system' ? <Activity size={16} /> : <Edit2 size={16} />}
                    </div>
                    
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl border border-slate-200 shadow-sm group-hover:border-indigo-200 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-medium text-slate-900 text-sm">
                          {activity.type === 'system' ? 'System Event' : 'Note Added'}
                        </div>
                        <time className="text-xs text-slate-500 font-medium">
                          {new Date(activity.createdAt).toLocaleDateString()}
                        </time>
                      </div>
                      <div className="text-slate-600 text-sm prose prose-sm max-w-none prose-indigo">
                        {activity.type === 'system' ? (
                          <p>{activity.content}</p>
                        ) : (
                          <Markdown remarkPlugins={[remarkGfm]}>{activity.content}</Markdown>
                        )}
                      </div>
                      {activity.type === 'note' && (
                        <div className="mt-2 text-right">
                          <button 
                            onClick={() => {
                              if (confirm('Delete this note?')) {
                                onDeleteActivity(client.id, activity.id);
                              }
                            }}
                            className="text-slate-400 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ icon, label, value }: { icon: React.ReactNode, label: string, value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-slate-400 mt-0.5">{icon}</div>
      <div className="flex-1">
        <div className="text-xs font-medium text-slate-500 mb-0.5">{label}</div>
        <div className="text-sm font-medium text-slate-900">{value}</div>
      </div>
    </div>
  );
}
