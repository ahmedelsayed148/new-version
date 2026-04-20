import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { format } from 'date-fns';
import { Clock, AlertCircle, CheckCircle2, Circle } from 'lucide-react';

export default function Tasks() {
  const { tasks, updateTask, currentUser } = useApp();
  const [filter, setFilter] = useState<'all' | 'my' | 'critical'>('all');

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'my') return task.owner === currentUser.name;
    if (filter === 'critical') return task.priority === 'critical';
    return true;
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-700';
      case 'high':
        return 'bg-orange-100 text-orange-700';
      case 'medium':
        return 'bg-blue-100 text-blue-700';
      default:
        return 'bg-zinc-100 text-zinc-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'in_progress':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'blocked':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Circle className="w-5 h-5 text-zinc-400" />;
    }
  };

  const groupedTasks = {
    overdue: filteredTasks.filter(
      (t) =>
        new Date(t.deadline) < new Date() &&
        t.status !== 'completed'
    ),
    today: filteredTasks.filter(
      (t) =>
        t.deadline === format(new Date(), 'yyyy-MM-dd') &&
        t.status !== 'completed'
    ),
    upcoming: filteredTasks.filter(
      (t) =>
        new Date(t.deadline) > new Date() &&
        t.deadline !== format(new Date(), 'yyyy-MM-dd') &&
        t.status !== 'completed'
    ),
    completed: filteredTasks.filter((t) => t.status === 'completed'),
  };

  const handleToggleComplete = (taskId: string, currentStatus: string) => {
    updateTask(taskId, {
      status: currentStatus === 'completed' ? 'pending' : 'completed',
    });
  };

  return (
    <div className="p-8 max-w-[1600px]">
      <div className="mb-8">
        <h1 className="font-semibold text-3xl mb-2">Task Management</h1>
        <p className="text-zinc-600">{filteredTasks.length} tasks</p>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          All Tasks ({tasks.length})
        </button>
        <button
          onClick={() => setFilter('my')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'my'
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          My Tasks ({tasks.filter((t) => t.owner === currentUser.name).length})
        </button>
        <button
          onClick={() => setFilter('critical')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'critical'
              ? 'bg-blue-600 text-white'
              : 'bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-50'
          }`}
        >
          Critical ({tasks.filter((t) => t.priority === 'critical').length})
        </button>
      </div>

      <div className="space-y-6">
        {groupedTasks.overdue.length > 0 && (
          <div>
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2 text-red-600">
              <AlertCircle className="w-5 h-5" />
              Overdue ({groupedTasks.overdue.length})
            </h2>
            <div className="space-y-3">
              {groupedTasks.overdue.map((task) => (
                <div
                  key={task.id}
                  className="bg-white border border-red-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => handleToggleComplete(task.id, task.status)}
                      className="mt-1"
                    >
                      {getStatusIcon(task.status)}
                    </button>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-lg">{task.title}</h3>
                        <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="text-zinc-600 mb-3">{task.description}</p>
                      <div className="flex items-center gap-4 text-sm text-zinc-500">
                        <span>Owner: {task.owner}</span>
                        <span className="text-red-600">
                          Due: {format(new Date(task.deadline), 'MMM d, yyyy')}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs ${
                            task.status === 'blocked'
                              ? 'bg-red-100 text-red-700'
                              : task.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-zinc-100 text-zinc-700'
                          }`}
                        >
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {groupedTasks.today.length > 0 && (
          <div>
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-orange-600" />
              Due Today ({groupedTasks.today.length})
            </h2>
            <div className="space-y-3">
              {groupedTasks.today.map((task) => (
                <div
                  key={task.id}
                  className="bg-white border border-zinc-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => handleToggleComplete(task.id, task.status)}
                      className="mt-1"
                    >
                      {getStatusIcon(task.status)}
                    </button>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-lg">{task.title}</h3>
                        <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="text-zinc-600 mb-3">{task.description}</p>
                      <div className="flex items-center gap-4 text-sm text-zinc-500">
                        <span>Owner: {task.owner}</span>
                        <span>Due: Today</span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs ${
                            task.status === 'blocked'
                              ? 'bg-red-100 text-red-700'
                              : task.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-zinc-100 text-zinc-700'
                          }`}
                        >
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {groupedTasks.upcoming.length > 0 && (
          <div>
            <h2 className="font-semibold text-lg mb-4">Upcoming ({groupedTasks.upcoming.length})</h2>
            <div className="space-y-3">
              {groupedTasks.upcoming.map((task) => (
                <div
                  key={task.id}
                  className="bg-white border border-zinc-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => handleToggleComplete(task.id, task.status)}
                      className="mt-1"
                    >
                      {getStatusIcon(task.status)}
                    </button>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-lg">{task.title}</h3>
                        <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="text-zinc-600 mb-3">{task.description}</p>
                      <div className="flex items-center gap-4 text-sm text-zinc-500">
                        <span>Owner: {task.owner}</span>
                        <span>Due: {format(new Date(task.deadline), 'MMM d, yyyy')}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs ${
                            task.status === 'blocked'
                              ? 'bg-red-100 text-red-700'
                              : task.status === 'in_progress'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-zinc-100 text-zinc-700'
                          }`}
                        >
                          {task.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {groupedTasks.completed.length > 0 && (
          <div>
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-600">
              <CheckCircle2 className="w-5 h-5" />
              Completed ({groupedTasks.completed.length})
            </h2>
            <div className="space-y-3">
              {groupedTasks.completed.map((task) => (
                <div
                  key={task.id}
                  className="bg-white border border-zinc-200 rounded-lg p-6 opacity-60 hover:opacity-100 transition-opacity"
                >
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => handleToggleComplete(task.id, task.status)}
                      className="mt-1"
                    >
                      {getStatusIcon(task.status)}
                    </button>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-medium text-lg line-through">{task.title}</h3>
                        <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>
                      <p className="text-zinc-600 mb-3">{task.description}</p>
                      <div className="flex items-center gap-4 text-sm text-zinc-500">
                        <span>Owner: {task.owner}</span>
                        <span>Completed</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
