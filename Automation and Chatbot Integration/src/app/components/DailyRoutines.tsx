import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { CalendarCheck, CheckCircle2, Circle, Clock, AlertCircle, Plus, X } from 'lucide-react';
import { Task } from '../types';

const DAILY_ROUTINE_TEMPLATES = [
  { title: 'System entry: Log all new confirmations and stage changes', owner: 'Hassan Ali', priority: 'high' as const },
  { title: 'Status update: Update all campaign statuses within 5 minutes', owner: 'Ahmed Hassan', priority: 'high' as const },
  { title: 'Coverage check: Log all new posting coverage received', owner: 'Layla Ibrahim', priority: 'high' as const },
  { title: 'SLA review: Check for upcoming SLA breaches', owner: 'Ahmed Hassan', priority: 'high' as const },
  { title: 'Reply logging: Log all influencer/client replies within 5 minutes', owner: 'Fatima Khan', priority: 'medium' as const },
  { title: 'Missing coverage follow-up: Chase outstanding coverage', owner: 'Layla Ibrahim', priority: 'high' as const },
  { title: 'Daily handover: Prepare and send shift update', owner: 'Ahmed Hassan', priority: 'medium' as const },
];

const TEAM_MEMBERS = ['Ahmed Hassan', 'Sarah Al-Mansour', 'Fatima Khan', 'Layla Ibrahim', 'Noor Rashid', 'Khalid Rashed', 'Yara Mohammed', 'Hassan Ali', 'Omar Khalid', 'Amira Salem', 'Lina Abdullah'];

export default function DailyRoutines() {
  const { tasks, addTask, updateTask, currentUser } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', owner: currentUser.name, priority: 'medium' as Task['priority'] });

  const today = format(new Date(), 'yyyy-MM-dd');
  const dailyTasks = tasks.filter(t => t.tags?.includes('daily'));
  const todayTasks = tasks.filter(t => t.deadline === today && t.status !== 'completed');
  const completedToday = tasks.filter(t => t.deadline === today && t.status === 'completed');

  const addRoutineTask = (template: typeof DAILY_ROUTINE_TEMPLATES[0]) => {
    addTask({
      id: `task-${Date.now()}`,
      title: template.title,
      description: 'Daily routine task',
      owner: template.owner,
      status: 'pending',
      priority: template.priority,
      deadline: today,
      tags: ['daily'],
      createdAt: new Date().toISOString(),
    });
  };

  const handleAddCustom = () => {
    if (!form.title) return;
    addTask({
      id: `task-${Date.now()}`,
      title: form.title,
      description: form.description,
      owner: form.owner,
      status: 'pending',
      priority: form.priority,
      deadline: today,
      tags: ['daily'],
      createdAt: new Date().toISOString(),
    });
    setShowAddForm(false);
    setForm({ title: '', description: '', owner: currentUser.name, priority: 'medium' });
  };

  const completionRate = todayTasks.length + completedToday.length > 0
    ? Math.round((completedToday.length / (todayTasks.length + completedToday.length)) * 100)
    : 0;

  return (
    <div className="p-6 max-w-[1200px] space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-blue-600" />
            Daily Routines
          </h1>
          <p className="text-zinc-500 text-sm mt-0.5">{format(new Date(), 'EEEE, MMMM d, yyyy')} · {completionRate}% complete</p>
        </div>
        <button onClick={() => setShowAddForm(true)} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm">
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {/* Progress bar */}
      <div className="bg-white border border-zinc-200 rounded p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Today's Progress</span>
          <span className="text-sm text-zinc-500">{completedToday.length} / {todayTasks.length + completedToday.length} tasks</span>
        </div>
        <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
          <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${completionRate}%` }} />
        </div>
      </div>

      {/* Quick Add from templates */}
      <div className="bg-white border border-zinc-200 rounded">
        <div className="px-4 py-3 border-b border-zinc-200">
          <h2 className="font-medium text-sm">Daily Routine Templates</h2>
          <p className="text-xs text-zinc-500 mt-0.5">Add standard daily tasks to today's queue</p>
        </div>
        <div className="divide-y divide-zinc-100">
          {DAILY_ROUTINE_TEMPLATES.map(template => {
            const alreadyAdded = todayTasks.some(t => t.title === template.title) || completedToday.some(t => t.title === template.title);
            return (
              <div key={template.title} className="p-4 flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-sm">{template.title}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{template.owner}</div>
                </div>
                <button
                  onClick={() => !alreadyAdded && addRoutineTask(template)}
                  disabled={alreadyAdded}
                  className={`text-xs px-3 py-1.5 rounded shrink-0 transition-colors ${alreadyAdded ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'}`}
                >
                  {alreadyAdded ? '✓ Added' : '+ Add to Today'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Today's task list */}
      <div className="bg-white border border-zinc-200 rounded">
        <div className="px-4 py-3 border-b border-zinc-200">
          <h2 className="font-medium text-sm">Today's Tasks ({todayTasks.length} pending, {completedToday.length} done)</h2>
        </div>

        {/* Pending */}
        {todayTasks.length === 0 && completedToday.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-400">No tasks for today. Add routine tasks above.</div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {todayTasks.map(task => (
              <div key={task.id} className={`p-4 flex items-start gap-3 ${task.status === 'blocked' ? 'bg-red-50/50' : ''}`}>
                <button onClick={() => updateTask(task.id, { status: 'completed' })} className="mt-0.5 shrink-0">
                  {task.status === 'in_progress' ? (
                    <Clock className="w-5 h-5 text-blue-600" />
                  ) : task.status === 'blocked' ? (
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-zinc-300 hover:text-zinc-500 transition-colors" />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm">{task.title}</div>
                  {task.description && task.description !== 'Daily routine task' && (
                    <div className="text-xs text-zinc-500 mt-0.5">{task.description}</div>
                  )}
                  <div className="flex items-center gap-3 mt-1 text-xs text-zinc-400">
                    <span>{task.owner}</span>
                    <span className={`px-1.5 py-0.5 rounded ${task.priority === 'critical' ? 'bg-red-100 text-red-700' : task.priority === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-zinc-100 text-zinc-600'}`}>
                      {task.priority}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {completedToday.map(task => (
              <div key={task.id} className="p-4 flex items-start gap-3 opacity-50">
                <button onClick={() => updateTask(task.id, { status: 'pending' })} className="mt-0.5 shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </button>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm line-through">{task.title}</div>
                  <div className="text-xs text-zinc-400 mt-0.5">{task.owner} · Completed</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Task Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b border-zinc-200">
              <h2 className="font-semibold">Add Daily Task</h2>
              <button onClick={() => setShowAddForm(false)} className="p-1 hover:bg-zinc-100 rounded"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Task Title *</label>
                <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Task description" className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2} className="w-full px-3 py-2 border border-zinc-300 rounded text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Owner</label>
                  <select value={form.owner} onChange={e => setForm(p => ({ ...p, owner: e.target.value }))} className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {TEAM_MEMBERS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Priority</label>
                  <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value as any }))} className="w-full px-3 py-2 border border-zinc-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-zinc-200">
              <button onClick={() => setShowAddForm(false)} className="flex-1 py-2 border border-zinc-300 rounded text-sm hover:bg-zinc-50">Cancel</button>
              <button onClick={handleAddCustom} disabled={!form.title} className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-300 text-white rounded text-sm">Add Task</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
