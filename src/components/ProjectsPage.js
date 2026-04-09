import React, { useState, useEffect, useCallback } from 'react';
import axios from '../api/axiosInstance';
import {
  XMarkIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  PlayIcon,
  StopIcon,
  ListBulletIcon,
  SwatchIcon
} from '@heroicons/react/24/solid';
import TaskTimeLogTable from './TaskTimeLogTable';

const TaskManagement = () => {
  const [tasks, setTasks] = useState([]);
  const [timeLogs, setTimeLogs] = useState({});
  const [selectedTask, setSelectedTask] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Define a default configuration for unknown statuses/priorities
  const defaultStatusConfig = {
    bg: 'bg-gray-100 dark:bg-gray-700',
    border: 'border-gray-300 dark:border-gray-600',
    text: 'text-gray-700 dark:text-gray-300',
    icon: <ListBulletIcon className="h-4 w-4 text-gray-600 dark:text-gray-400" />,
    label: 'Unknown Status',
  };

  const defaultPriorityConfig = {
    bg: 'bg-gray-100 dark:bg-gray-700',
    border: 'border-gray-300 dark:border-gray-600',
    text: 'text-gray-700 dark:text-gray-300',
    icon: '❓',
    label: 'Unknown Priority',
  };

  const statusConfig = {
    not_started: {
      bg: 'bg-gray-100 dark:bg-gray-700',
      border: 'border-gray-300 dark:border-gray-600',
      text: 'text-gray-700 dark:text-gray-300',
      icon: <ListBulletIcon className="h-4 w-4 text-gray-600 dark:text-gray-400" />,
      label: 'Not Started',
    },
    in_progress: {
      bg: 'bg-blue-50 dark:bg-blue-700',
      border: 'border-blue-200 dark:border-blue-600',
      text: 'text-blue-600 dark:text-blue-100',
      icon: <ArrowPathIcon className="h-4 w-4 text-blue-500 dark:text-blue-200 animate-spin" />,
      label: 'In Progress',
    },
    pending_approval: {
      bg: 'bg-yellow-50 dark:bg-yellow-700',
      border: 'border-yellow-200 dark:border-yellow-600',
      text: 'text-yellow-600 dark:text-yellow-100',
      icon: <ExclamationTriangleIcon className="h-4 w-4 text-yellow-500 dark:text-yellow-200" />,
      label: 'Pending Approval',
    },
    completed: {
      bg: 'bg-green-50 dark:bg-green-700',
      border: 'border-green-200 dark:border-green-600',
      text: 'text-green-600 dark:text-green-100',
      icon: <CheckCircleIcon className="h-4 w-4 text-green-500 dark:text-green-200" />,
      label: 'Completed',
    },
    cancelled: {
      bg: 'bg-red-50 dark:bg-red-700',
      border: 'border-red-200 dark:border-red-600',
      text: 'text-red-600 dark:text-red-100',
      icon: <XMarkIcon className="h-4 w-4 text-red-500 dark:text-red-200" />,
      label: 'Cancelled',
    },
  };

  const priorityConfig = {
    high: {
      bg: 'bg-red-100 dark:bg-red-900/30',
      border: 'border-red-300 dark:border-red-700',
      text: 'text-red-700 dark:text-red-400',
      icon: '🔥',
      label: 'High Priority',
    },
    medium: {
      bg: 'bg-yellow-100 dark:bg-yellow-900/30',
      border: 'border-yellow-300 dark:border-yellow-700',
      text: 'text-yellow-700 dark:text-yellow-400',
      icon: '⚠️',
      label: 'Medium Priority',
    },
    low: {
      bg: 'bg-green-100 dark:bg-green-900/30',
      border: 'border-green-300 dark:border-green-700',
      text: 'text-green-700 dark:text-green-400',
      icon: '✅',
      label: 'Low Priority',
    },
  };
const employeeId = localStorage.getItem('employeeId');

  const filteredTasks = tasks.filter((task) => {
  const matchesAssignee = String(task.assignee) === String(employeeId);
  const matchesTab = activeTab === 'all' || task.status === activeTab;
  const matchesSearch =
    task.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    task.description?.toLowerCase().includes(searchQuery.toLowerCase());
 const match = matchesAssignee && matchesTab && matchesSearch;
  return match;
});



const fetchTasks = async () => {
  setIsLoading(true);
  try {
    const res = await axios.get('/boarding/tasks/');
    const enriched = res.data.map((task) => ({
      ...task,
      status: task.status?.toLowerCase() || 'not_started',
      priority: task.priority?.toLowerCase() || 'medium',
    }));
    // console.log('Enriched Tasks:', enriched);
    // console.log("Logged-in Employee ID:", employeeId);
console.log("Raw Tasks from API:", res.data);

    setTasks(enriched);
  } catch (err) {
    console.error('Failed to load tasks:', err.response?.data || err.message);
  } finally {
    setIsLoading(false);
  }
};


const startTimer = async (taskId) => {
  try {
    // First, get the task details to check the current status
    const task = tasks.find((t) => t.id === taskId);

    // If task is 'not_started', mark it as 'in_progress'
    if (task?.status === 'not_started') {
      await axios.patch(`/boarding/tasks/${taskId}/`, { status: 'in_progress' });

      // Update local state
      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, status: 'in_progress' } : t))
      );
    }

    // Start the timer
    const res = await axios.post('/employees/task-time-logs/start_time/', { task_id: taskId });
    setTimeLogs((prev) => ({ ...prev, [taskId]: res.data }));

    // Refresh task list (optional if state updated above)
    fetchTasks();
  } catch (err) {
    console.error('Start timer failed:', err);
  }
};


  const stopTimer = async (logId, taskId) => {
    try {
      await axios.post(`/employees/task-time-logs/${logId}/end_time/`);
      setTimeLogs((prev) => {
        const updated = { ...prev };
        delete updated[taskId];
        return updated;
      });
      fetchTasks();
    } catch (err) {
      console.error('Stop timer failed:', err);
    }
  };

  const updateTaskStatus = async (taskId, status) => {
  try {
    const payload = { status };

    // 👇 If marking as completed, add current date
    if (status === 'completed') {
      payload.completion_date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    }

    await axios.patch(`/boarding/tasks/${taskId}/`, payload);
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...payload } : t))
    );
  } catch (err) {
    console.error('Status update failed:', err);
  }
};


  const openModal = (task) => {
    setSelectedTask(task);
    setIsModalVisible(true);
  };

  const closeModal = useCallback(() => {
    setIsModalVisible(false);
    setTimeout(() => setSelectedTask(null), 300);
  }, []);

  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && closeModal();
    if (isModalVisible) window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isModalVisible, closeModal]);

  useEffect(() => {
    fetchTasks();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 dark:from-gray-800 dark:to-gray-900 text-gray-800 dark:text-gray-200 p-6">
      <div className="max-w-7xl mx-auto space-y-10">
        <h1 className="text-4xl font-extrabold text-gray-800 dark:text-white border-b-2 border-gray-300 dark:border-gray-700 pb-4">
          📋 Task Management Overview
        </h1>

        {/* Search & Refresh */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
          <input
            type="text"
            placeholder="🔍 Search tasks by name or description..."
            className="w-full md:w-1/2 px-5 py-2.5 rounded-lg bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-300 dark:focus:ring-blue-600 transition duration-200 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button
            onClick={fetchTasks}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md hover:shadow-lg transition transform duration-200 flex items-center gap-2 font-semibold group"
          >
            <ArrowPathIcon className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''} group-hover:rotate-180 transition duration-300`} />
            Refresh Tasks
          </button>
        </div>

        {/* Status Overview Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {Object.entries(statusConfig).map(([status, cfg]) => (
            <div
              key={status}
              className={`rounded-xl p-4 border ${cfg.border} ${cfg.bg} shadow-sm flex flex-col items-start transform transition duration-200 hover:scale-[1.02] hover:shadow-md`}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span className="text-sm font-semibold dark:text-gray-200">{cfg.label}</span>
                {cfg.icon}
              </div>
              <p className={`text-4xl font-bold mt-1 ${cfg.text}`}>
                {filteredTasks.filter((t) => t.status === status).length}

              </p>
            </div>
          ))}
        </div>

        {/* Tab Navigation for Filtering Tasks */}
        <div className="flex flex-wrap gap-3 mt-8 border-b border-gray-200 dark:border-gray-700 pb-3">
          {['all', ...Object.keys(statusConfig)].map((tab) => {
            const isAllTab = tab === 'all';
            const tabLabel = isAllTab ? 'All Tasks' : statusConfig[tab]?.label || defaultStatusConfig.label;
            const tabIcon = isAllTab ? <SwatchIcon className="h-5 w-5 mr-1" /> : statusConfig[tab]?.icon || defaultStatusConfig.icon;

            const baseClasses = "px-5 py-2 rounded-lg text-sm font-medium transition duration-300 ease-in-out flex items-center shadow-sm";
            const activeClasses = "bg-teal-500 dark:bg-teal-700 text-white";
            const inactiveClasses = "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700";

            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`${baseClasses} ${activeTab === tab ? activeClasses : inactiveClasses}`}
              >
                {tabIcon} {tabLabel}
              </button>
            );
          })}
        </div>
        
        {/* Task Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTasks.map((task) => {
            const status = statusConfig[task.status] || defaultStatusConfig;
            const priority = priorityConfig[task.priority] || defaultPriorityConfig;
            const activeLog = timeLogs[task.id];

            return (
              <div
                key={task.id}
                onClick={() => openModal(task)}
                className={`cursor-pointer rounded-xl p-5 bg-white dark:bg-gray-800 shadow-lg transform transition duration-300 ease-in-out hover:scale-[1.02] hover:shadow-xl relative overflow-hidden group`}
              >
                {/* Status indicator as a left-side bar */}
                <div className={`absolute top-0 left-0 h-full w-1 ${status.bg} border-r ${status.border} group-hover:w-2 transition-all duration-300`}></div>
                
                <div className="pt-2">
                  <h2 className={`text-lg font-bold mb-1 text-gray-800 dark:text-white`}>{task.name}</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">{task.description}</p>
                  <div className="flex gap-2 flex-wrap mb-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${priority.bg} ${priority.text} border ${priority.border}`}>
                      {priority.icon} {priority.label}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status.bg} ${status.text} border ${status.border}`}>
                      {status.icon} {status.label}
                    </span>
                  </div>
                </div>
                <div className="flex justify-end gap-3 mt-auto pt-2 border-t border-gray-100 dark:border-gray-700" onClick={(e) => e.stopPropagation()}>
                  {task.status !== 'completed' && task.status !== 'cancelled' && (
                    <button
                      onClick={() => updateTaskStatus(task.id, 'completed')}
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 text-sm rounded-lg shadow-sm transition duration-200 flex items-center gap-1 font-medium"
                    >
                      <CheckCircleIcon className="h-4 w-4" /> Mark as Completed
                    </button>
                  )}
                 {task.status !== 'completed' && task.status !== 'cancelled' && (
  !activeLog ? (
    <button
      onClick={() => startTimer(task.id)}
      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 text-sm rounded-lg shadow-sm transition duration-200 flex items-center gap-1 font-medium"
    >
      <PlayIcon className="h-4 w-4" /> Start
    </button>
  ) : (
    <button
      onClick={() => stopTimer(activeLog.id, task.id)}
      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 text-sm rounded-lg shadow-sm transition duration-200 flex items-center gap-1 font-medium"
    >
      <StopIcon className="h-4 w-4" /> Stop
    </button>
  )
)}

                </div>
              </div>
            );
          })}
        </div>

        {/* Modal */}
        {isModalVisible && selectedTask && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-4xl w-full relative text-gray-900 dark:text-gray-200 shadow-2xl transform scale-95 animate-scale-in">
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition duration-200"
                aria-label="Close"
              >
                <XMarkIcon className="h-7 w-7" />
              </button>
              <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">{selectedTask.name}</h2>
              <p className="text-gray-700 dark:text-gray-300 mb-6 whitespace-pre-line text-base leading-relaxed">{selectedTask.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 border-t border-b border-gray-100 dark:border-gray-700 py-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Task Details</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    <span className="font-medium">Status:</span>{' '}
                    <span className={`px-2 py-1 rounded-md text-sm font-semibold ${(statusConfig[selectedTask.status] || defaultStatusConfig).bg} ${(statusConfig[selectedTask.status] || defaultStatusConfig).text}`}>
                      {(statusConfig[selectedTask.status] || defaultStatusConfig).label}
                    </span>
                  </p>
                  <p className="text-gray-600 dark:text-gray-300 mt-2">
                    <span className="font-medium">Priority:</span>{' '}
                    <span className={`px-2 py-1 rounded-md text-sm font-semibold ${(priorityConfig[selectedTask.priority] || defaultPriorityConfig).bg} ${(priorityConfig[selectedTask.priority] || defaultPriorityConfig).text}`}>
                      {(priorityConfig[selectedTask.priority] || defaultPriorityConfig).label}
                    </span>
                  </p>
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Time Logs</h3>
              <TaskTimeLogTable task={selectedTask} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskManagement;