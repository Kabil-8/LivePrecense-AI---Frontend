import React, { useEffect, useState } from 'react';
import axios from '../api/axiosInstance';
import * as XLSX from 'xlsx';

const TaskTimeLogTable = ({ task }) => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await axios.get('/employees/task-time-logs/');
        const filtered = res.data.filter((log) => log.task === task.id);
        setLogs(filtered);
      } catch (err) {
        console.error('Failed to fetch logs:', err);
      }
    };

    if (task?.id) fetchLogs();
  }, [task]);

  const totalHours = logs.reduce((sum, log) => sum + (parseFloat(log.hours_spent) || 0), 0);

  const formatDate = (str) => {
    const date = new Date(str);
    return isNaN(date) ? 'Invalid Date' : date.toLocaleDateString('en-IN') + ' ' + date.toLocaleTimeString('en-IN');
  };

  const exportToExcel = () => {
    const metadata = [
      ['Task Name:', task.name],
      ['Task Status:', task.status],
      ['Task Start Date:', task.created_at ? formatDate(task.created_at) : 'Not Available'],
      ['Total Hours Spent:', totalHours.toFixed(2)],
      [],
    ];

    const headers = ['Start Time', 'End Time', 'Hours Spent', 'Description'];
    const rows = logs.map((log) => [
      formatDate(log.start_time),
      formatDate(log.end_time),
      (parseFloat(log.hours_spent) || 0).toFixed(2),
      log.description || '',
    ]);

    const worksheetData = [...metadata, headers, ...rows];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Task Logs');
    const fileName = `TaskLog_${task.name.replace(/\s+/g, '_')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  return (
    <div className="mt-3">
      {logs.length === 0 ? (
        <p className="text-sm text-slate-400">No logs yet for this task.</p>
      ) : (
        <div className="overflow-x-auto border border-slate-300 dark:border-slate-600 rounded-lg shadow-md">
          {/* Header */}
          <div className="flex justify-between items-center px-3 py-2 bg-slate-100 dark:bg-slate-800 border-b border-slate-300 dark:border-slate-700">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Total Hours: {totalHours.toFixed(2)}
            </span>
            <button
              onClick={exportToExcel}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1 rounded-md transition"
            >
              Export Excel
            </button>
          </div>

          {/* Table */}
          <table className="w-full text-xs text-left table-fixed">
            <thead className="bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100 sticky top-0 z-10">
              <tr>
                <th className="px-3 py-2">Start</th>
                <th className="px-3 py-2">End</th>
                <th className="px-3 py-2">Hours</th>
                <th className="px-3 py-2">Description</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, index) => (
                <tr
                  key={log.id}
                  className={`border-t border-slate-200 dark:border-slate-600 ${
                    index % 2 === 0 ? 'bg-slate-50 dark:bg-slate-800' : 'bg-white dark:bg-slate-900'
                  }`}
                >
                  <td className="px-3 py-2 whitespace-nowrap">{formatDate(log.start_time)}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    {log.end_time ? formatDate(log.end_time) : <span className="text-slate-400">—</span>}
                  </td>
                  <td className="px-3 py-2">{(parseFloat(log.hours_spent) || 0).toFixed(2)}</td>
                  <td className="px-3 py-2">
                    {log.description ? (
                      log.description
                    ) : (
                      <span className="italic text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TaskTimeLogTable;
