import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';

import { FiCheckCircle, FiClock, FiUser } from 'react-icons/fi';
import TasksChart from '../components/TasksChart';
import ProfileSection from '../components/ProfileSection';

const EmployeeDashboard = () => {
  const { employeeId } = useParams();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [taskSummary, setTaskSummary] = useState({
    completed: 0,
    inProgress: 0,
    pendingReview: 0,
  });

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await axiosInstance.get(`employees/employees/${employeeId}/`);
        setEmployee(res.data);
      } catch (err) {
        console.error('Failed to fetch employee:', err);
        if (err.response?.status === 401) {
          setError('Unauthorized. Token may be expired.');
        } else if (err.response?.status === 404) {
          setError('Employee not found.');
        } else {
          setError('Something went wrong.');
        }
      } finally {
        setLoading(false);
      }
    };

    const fetchTasks = async () => {
  try {
    const res = await axiosInstance.get(`boarding/tasks/`);
    const allTasks = res.data;

    // Filter tasks by logged-in employee
    const myTasks = allTasks.filter(task =>
      String(task.assignee || task.assigned_to) === String(employeeId)
    );

    const summary = { completed: 0, inProgress: 0, pendingReview: 0 };

    myTasks.forEach(task => {
      const status = task.status?.toLowerCase();
      if (status === 'completed') summary.completed += 1;
      else if (status === 'in_progress') summary.inProgress += 1;
      else if (status === 'pending_approval') summary.pendingReview += 1;
    });

    setTaskSummary(summary);
  } catch (err) {
    console.error('Error fetching tasks:', err);
  }
};


    if (employeeId) {
      fetchEmployee().then(fetchTasks);
    }
  }, [employeeId]);

  if (loading) return <div className="text-center mt-20 text-gray-500 dark:text-gray-400">Loading dashboard...</div>;
  if (error) return <div className="text-center mt-20 text-red-500 dark:text-red-400">{error}</div>;

  return (
    <div className="w-full min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white font-sans space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-6 shadow-xl flex flex-col md:flex-row items-center md:items-start gap-6">
        {employee?.profile_picture ? (
          <img
            src={employee.profile_picture}
            alt="Profile"
            className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-200 object-cover"
          />
        ) : (
          <div className="w-24 h-24 bg-blue-500 flex items-center justify-center text-3xl font-bold rounded-full border-4 border-white dark:border-gray-200">
            {employee?.first_name?.[0] || 'E'}{employee?.last_name?.[0] || ''}
          </div>
        )}
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-extrabold text-white dark:text-gray-100">Welcome, {employee.first_name} 👋</h1>
          <p className="text-white/80 dark:text-gray-200">{employee.email}</p>
          <p className="text-xs text-white/60 dark:text-gray-300 mt-1">Joined on {employee.date_of_joining || 'N/A'}</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { 
            label: 'Completed Tasks', 
            value: taskSummary.completed, 
            icon: <FiCheckCircle className="text-2xl" />, 
            bg: 'bg-green-600 dark:bg-green-700', 
            shadow: 'shadow-green-400 dark:shadow-green-600' 
          },
          { 
            label: 'In Progress', 
            value: taskSummary.inProgress, 
            icon: <FiClock className="text-2xl" />, 
            bg: 'bg-yellow-500 dark:bg-yellow-600', 
            shadow: 'shadow-yellow-300 dark:shadow-yellow-500' 
          },
          { 
            label: 'Pending Reviews', 
            value: taskSummary.pendingReview, 
            icon: <FiUser className="text-2xl" />, 
            bg: 'bg-red-600 dark:bg-red-700', 
            shadow: 'shadow-red-400 dark:shadow-red-600' 
          },
        ].map(({ label, value, icon, bg, shadow }) => (
          <div
            key={label}
            className={`${bg} p-6 rounded-xl text-white shadow-md hover:shadow-lg hover:${shadow} transition-all duration-300 hover:scale-[1.02]`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-lg font-semibold">{label}</span>
              <span className="text-2xl">{icon}</span>
            </div>
            <p className="text-4xl font-bold tracking-wider">{value}</p>
          </div>
        ))}
      </div>

      {/* Profile + Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold mb-4 text-teal-600 dark:text-teal-400">Profile Summary</h2>
          <ProfileSection employee={employee} />
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold mb-4 text-teal-600 dark:text-teal-400">Task Overview</h2>
          <TasksChart taskSummary={taskSummary} />
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;