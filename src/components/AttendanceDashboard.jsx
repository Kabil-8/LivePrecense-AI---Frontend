import React, { useEffect, useState } from 'react';
import axios from '../api/axiosInstance';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './CalendarStyles.css';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const AttendanceDashboard = () => {
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({ present: 0, absent: 0, late: 0 });
  const [loading, setLoading] = useState(true);
  const [labelColor, setLabelColor] = useState('#000');
  const [isDarkMode, setIsDarkMode] = useState(false);

  const employeeId = localStorage.getItem('employeeId');

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setIsDarkMode(isDark);
    setLabelColor(isDark ? '#f1f5f9' : '#1e293b');
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`employees/attendance/?employee_id=${employeeId}`);
        const data = res.data;
        setRecords(data);

        const count = { present: 0, absent: 0, late: 0 };
        data.forEach((entry) => {
          const status = entry.status?.toLowerCase();
          if (status === 'present') count.present += 1;
          else if (status === 'absent') count.absent += 1;
          else if (status === 'late') count.late += 1;
        });
        setSummary(count);
      } catch (err) {
        console.error('Error fetching attendance:', err);
      } finally {
        setLoading(false);
      }
    };

    if (employeeId) fetchData();
  }, [employeeId]);

  const handleCheckIn = async () => {
    try {
      await axios.post('employees/attendance/check_in/');
      alert('Checked in successfully!');
      window.location.reload();
    } catch {
      alert('Already checked in or failed.');
    }
  };

  const handleCheckOut = async () => {
    try {
      await axios.post('employees/attendance/check_out/');
      alert('Checked out successfully!');
      window.location.reload();
    } catch {
      alert('Check-out failed.');
    }
  };

  const chartData = {
    labels: ['Present', 'Absent', 'Late'],
    datasets: [
      {
        label: 'This Month',
        data: [summary.present, summary.absent, summary.late],
        backgroundColor: [
          '#34d399', // Green
          '#f43f5e', // Red
          '#fde047', // Yellow
        ],
      },
    ],
  };

  const chartOptions = {
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: labelColor,
        },
      },
    },
    scales: {
      x: {
        ticks: { color: labelColor },
        grid: { color: 'rgba(75,75,75,0.3)' },
      },
      y: {
        ticks: { color: labelColor },
        grid: { color: 'rgba(75,75,75,0.3)' },
      },
    },
  };

  // ✅ FIX: Use local timezone-based YYYY-MM-DD comparison
  const formatDateToLocalYMD = (date) => {
    return date.toLocaleDateString('en-CA'); // returns YYYY-MM-DD in local timezone
  };

  const getTileClass = ({ date, view }) => {
    if (view === 'month') {
      const localDateStr = formatDateToLocalYMD(date);
      const rec = records.find((r) => r.date === localDateStr);
      if (rec) {
        const status = rec.status.toLowerCase();
        if (status === 'present') return 'calendar-present';
        if (status === 'absent') return 'calendar-absent';
        if (status === 'late') return 'calendar-late';
      }
    }
    return null;
  };

  return (
    <div className="bg-white text-gray-900 dark:bg-[#0f172a] dark:text-white min-h-screen w-full p-6 font-sans transition-colors duration-300">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className={`text-3xl font-extrabold ${isDarkMode ? 'text-slate-100' : 'text-black'}`}>
          Attendance Dashboard
        </h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[
          ['Present', summary.present, 'bg-green-100 text-green-700 dark:bg-lime-500 dark:text-black'],
          ['Absent', summary.absent, 'bg-red-100 text-red-700 dark:bg-[#8b0000] dark:text-white'],
          ['Late', summary.late, 'bg-yellow-100 text-yellow-700 dark:bg-[#ffeb3b] dark:text-black'],
        ].map(([title, value, cardClass]) => (
          <div
            key={title}
            className={`p-6 rounded-xl text-center shadow transition-transform hover:shadow-lg hover:scale-[1.03] duration-300 ease-in-out ${cardClass}`}
          >
            <p className="text-xl">{title}</p>
            <p className="text-4xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>

      {/* Check In/Out */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={handleCheckIn}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          🔓 Check In
        </button>
        <button
          onClick={handleCheckOut}
          className="px-6 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
        >
          🔒 Check Out
        </button>
      </div>

      {/* Chart + Calendar side by side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Monthly Attendance Summary */}
        <div className="p-4 rounded-xl shadow bg-gray-100 dark:bg-gray-800">
          <h2 className={`text-lg font-semibold mb-3 ${isDarkMode ? 'text-slate-100' : 'text-black'}`}>
            Monthly Attendance Summary
          </h2>
          <div className="w-full h-[240px] flex items-center justify-center">
            <div className="w-[90%] h-full">
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Attendance Calendar */}
        <div className="p-4 rounded-xl shadow bg-white dark:bg-gray-800">
          <h2 className={`text-lg font-semibold mb-3 ${isDarkMode ? 'text-slate-100' : 'text-black'}`}>
            Attendance Calendar
          </h2>
          <div className="mb-3 flex gap-4 flex-wrap">
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-400 rounded-full" /> Present
            </span>
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-400 rounded-full" /> Absent
            </span>
            <span className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-300 rounded-full" /> Late
            </span>
          </div>
          <Calendar
            tileClassName={getTileClass}
            className="REACT-CALENDAR p-2 rounded-md w-full text-black dark:text-white"
          />
        </div>
      </div>

      {/* Attendance Table */}
      <div className="p-6 rounded-xl shadow bg-gray-100 dark:bg-gray-800">
        <h2 className={`text-xl font-semibold mb-4 ${isDarkMode ? 'text-slate-100' : 'text-black'}`}>
          Attendance Records
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b border-gray-300 dark:border-gray-600">
                <th className="py-2">Date</th>
                <th className="py-2">Status</th>
                <th className="py-2">Check-In Date</th>
                <th className="py-2">Check-In Time</th>
                <th className="py-2">Check-Out Date</th>
                <th className="py-2">Check-Out Time</th>
                <th className="py-2">Total Hours</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec) => {
                const checkInDate = rec.check_in ? new Date(rec.check_in) : null;
                const checkOutDate = rec.check_out ? new Date(rec.check_out) : null;
                return (
                  <tr
                    key={rec.id}
                    className="border-b border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td className="py-2">{rec.date}</td>
                    <td className="py-2">{rec.status}</td>
                    <td className="py-2">{checkInDate?.toLocaleDateString() || '—'}</td>
                    <td className="py-2">{checkInDate?.toLocaleTimeString() || '—'}</td>
                    <td className="py-2">{checkOutDate?.toLocaleDateString() || '—'}</td>
                    <td className="py-2">{checkOutDate?.toLocaleTimeString() || '—'}</td>
                    <td className="py-2">{rec.total_hours || '—'}</td>
                  </tr>
                );
              })}
              {!records.length && (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-gray-400">
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceDashboard;
