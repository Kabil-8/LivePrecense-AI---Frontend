import React, { useEffect, useState, useCallback } from 'react';
import axiosInstance from '../api/axiosInstance';
import { useNavigate } from 'react-router-dom';
import { message, Tag, Modal } from 'antd';
import {
  PlusOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './CalendarDark.css';

const LeaveDashboard = () => {
  const employeeId = localStorage.getItem('employeeId') || '22bae14a-00dd-40d5-a5b6-682667c1f406';
  const currentYear = new Date().getFullYear();
  const navigate = useNavigate();

  const [leaveTypes, setLeaveTypes] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState({
    leave_type: '',
    start_date: '',
    end_date: '',
    half_day: false,
    half_day_type: '',
    reason: '',
  });

  const fetchData = useCallback(async () => {
    try {
      const [typesRes, requestRes, balanceRes, holidayRes] = await Promise.all([
        axiosInstance.get('/leave/leaveType/'),
        axiosInstance.get(`/leave/leaveRequest/?employee=${employeeId}`),
        axiosInstance.get(`/leave/leaveBalance/employee_balances/?employee_id=${employeeId}&year=${currentYear}`),
        axiosInstance.get('/leave/Holiday/'),
      ]);

      setLeaveTypes(typesRes.data);
      setLeaveRequests(requestRes.data);
      setHolidays(holidayRes.data);

      const balanceMap = {};
      balanceRes.data.forEach((b) => {
        const key = b.leave_type?.id || b.leave_type_name;
        balanceMap[key] = {
          id: b.id,
          leave_type_name: b.leave_type?.name || b.leave_type_name || 'Unnamed',
          days_allowed: b.total_days ?? 0,
          used: b.used_days ?? 0,
          remaining: Math.max(0, (b.total_days ?? 0) - (b.used_days ?? 0)),
        };
      });

      const normalizedBalances = typesRes.data.map((type) => {
        const existing = balanceMap[type.id] || balanceMap[type.name];
        if (existing) return existing;

        return {
          id: `generated-${type.id}`,
          leave_type_name: type.name,
          days_allowed: type.total_days ?? 0,
          used: 0,
          remaining: type.total_days ?? 0,
        };
      });

      setLeaveBalances(normalizedBalances);
    } catch (error) {
      setErrorMessage('Failed to load leave data.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [employeeId, currentYear]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const getLeaveDates = () => {
    const approved = new Set();
    const pending = new Set();
    const rejected = new Set();

    leaveRequests.forEach(({ start_date, end_date, status }) => {
      let current = new Date(start_date);
      const end = new Date(end_date);
      while (current <= end) {
        const dateStr = current.toISOString().split('T')[0];
        if (status === 'APPROVED') approved.add(dateStr);
        else if (status === 'PENDING') pending.add(dateStr);
        else if (status === 'REJECTED') rejected.add(dateStr);
        current.setDate(current.getDate() + 1);
      }
    });

    return { approved, pending, rejected };
  };

  const { approved, pending, rejected } = getLeaveDates();
  const today = new Date().toISOString().split('T')[0];
  const allHolidayDates = new Set(holidays.map((h) => h.date));
  const tileClassName = ({ date }) => {
    const dateStr = date.toLocaleDateString('en-CA');
    if (approved.has(dateStr)) return 'approved-day';
    if (pending.has(dateStr)) return 'pending-day';
    if (rejected.has(dateStr)) return 'rejected-day';
    if (allHolidayDates.has(dateStr)) return 'holiday-day';
    return null;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    const { start_date, end_date, leave_type, half_day } = formData;
    const start = new Date(start_date);
    const end = new Date(end_date);

    if (start > end) {
      setErrorMessage('End date must be after or equal to the start date.');
      return;
    }

    const requestedDays = half_day ? 0.5 : ((end - start) / (1000 * 60 * 60 * 24)) + 1;

    const selectedBalance = leaveBalances.find(
      (b) => String(b.id) === String(leave_type) || String(b.leave_type_name) === String(leave_type)
    );

    if (!selectedBalance) {
      setErrorMessage('Please select a valid leave type.');
      return;
    }

    if (requestedDays > selectedBalance.remaining) {
      setErrorMessage(`You only have ${selectedBalance.remaining} day(s) remaining for ${selectedBalance.leave_type_name}.`);
      return;
    }

    const payload = {
      ...formData,
      employee: employeeId,
      status: 'PENDING',
    };

    try {
      await axiosInstance.post('/leave/leaveRequest/', payload);
      message.success('Leave request submitted!');
      setFormData({
        leave_type: '',
        start_date: '',
        end_date: '',
        half_day: false,
        half_day_type: '',
        reason: '',
      });
      setModalVisible(false);
      fetchData();
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to submit leave request.');
    }
  };

  const formattedDays = (days) => `${parseFloat(days).toFixed(0)} days`;

  const getStatusTag = (status) => {
    switch (status) {
      case 'APPROVED':
        return <Tag icon={<CheckCircleOutlined />} color="success">Approved</Tag>;
      case 'PENDING':
        return <Tag icon={<ClockCircleOutlined />} color="warning">Pending</Tag>;
      case 'REJECTED':
        return <Tag icon={<CloseCircleOutlined />} color="error">Rejected</Tag>;
      default:
        return <Tag color="default">{status}</Tag>;
    }
  };

  const handleDelete = async (id) => {
    try {
      await axiosInstance.delete(`/leave/leaveRequest/${id}/`);
      message.success('Leave request deleted!');
      fetchData();
    } catch (err) {
      console.error(err);
      setErrorMessage('Failed to delete leave request.');
    }
  };

  if (loading) {
    return <div className="text-center mt-10 text-gray-500 dark:text-gray-400">Loading Leave Dashboard...</div>;
  }

  return (
    <div className="w-full p-6 md:p-10 bg-gray-100 dark:bg-[#0f172a] text-gray-900 dark:text-white font-sans min-h-screen">
      {errorMessage && (
        <div className="mb-4 px-4 py-2 rounded bg-red-100 dark:bg-red-400/10 text-red-800 dark:text-red-300 border border-red-400 dark:border-red-500">
          <div className="flex justify-between items-center">
            <span>{errorMessage}</span>
            <button
              onClick={() => setErrorMessage('')}
              className="text-red-600 dark:text-red-300 font-bold px-2 hover:text-red-800"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-blue-600 dark:text-blue-400">Leave Management</h1>
        <button
          onClick={() => setModalVisible(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2"
        >
          <PlusOutlined /> Request Leave
        </button>
      </div>

      {/* Leave Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {leaveBalances.map((b) => (
          <div key={b.id} className="bg-white dark:bg-[#1e293b] rounded-lg p-4 shadow-md">
            <h2 className="font-semibold text-lg text-gray-700 dark:text-white">{b.leave_type_name}</h2>
            <p className="text-sm mt-2 text-gray-600 dark:text-gray-300">
              Total: <strong>{formattedDays(b.days_allowed)}</strong><br />
              Used: <strong>{formattedDays(b.used)}</strong><br />
              Remaining: <strong>{formattedDays(b.remaining)}</strong>
            </p>
            <div className="mt-2 bg-gray-200 dark:bg-gray-700 h-2 rounded">
              <div
                className="bg-blue-500 h-2 rounded"
                style={{ width: `${(b.used / b.days_allowed) * 100 || 0}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>

      {/* Calendar + Holiday */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-[#1e293b] p-6 rounded-lg shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold text-blue-600 dark:text-blue-300 mb-4">Leave Calendar</h2>
          <Calendar tileClassName={tileClassName} className="w-full calendar-dark" />
          <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-600 dark:text-gray-400">
            <span className="flex items-center gap-2"><span className="w-4 h-4 bg-green-500 rounded-full" /> Approved</span>
            <span className="flex items-center gap-2"><span className="w-4 h-4 bg-yellow-400 rounded-full" /> Pending</span>
            <span className="flex items-center gap-2"><span className="w-4 h-4 bg-red-500 rounded-full" /> Rejected</span>
            <span className="flex items-center gap-2"><span className="w-4 h-4 bg-blue-400 rounded-full" /> Holiday</span>
          </div>
        </div>
        <div className="bg-white dark:bg-[#1e293b] p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-blue-600 dark:text-blue-300 mb-4">Upcoming Holidays</h2>
          <ul className="space-y-2 text-sm">
            {holidays.filter((h) => h.date >= today).map((h) => (
              <li key={h.id} className="flex justify-between border-b border-gray-200 dark:border-gray-700 pb-1">
                <span>{h.name}</span>
                <span>{h.date}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Requests */}
      <div className="bg-white dark:bg-[#1e293b] rounded-lg p-6 shadow-md">
        <h2 className="text-xl font-semibold text-blue-600 dark:text-blue-300 mb-4">Leave Requests</h2>
        {leaveRequests.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">No leave requests found.</p>
        ) : (
          <div className="space-y-4">
            {leaveRequests.map((leave) => (
              <div
                key={leave.id}
                onClick={() => navigate(`/leave/detail/${leave.id}`)}
                className="cursor-pointer bg-gray-50 dark:bg-gray-800 p-4 rounded-lg shadow-sm flex justify-between items-center hover:ring-2 hover:ring-blue-400 transition-all"
              >
                <div>
                  <div className="mb-1">
                    <Tag color="blue">{leave.leave_type_name}</Tag> • {leave.number_of_days} days
                  </div>
                  <div className="font-semibold text-sm">
                    {leave.start_date} - {leave.end_date}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">{leave.reason}</div>
                </div>
                <div className="flex items-center gap-4">
                  {getStatusTag(leave.status)}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(leave.id);
                    }}
                    className="text-red-600 dark:text-red-400 text-sm hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal remains unchanged */}
         {/* Modal Form */}
      <Modal
        title={<span className="text-lg font-semibold text-gray-900 dark:text-white">Request Leave</span>}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnHidden
        className="custom-modal"
      >
        <form onSubmit={handleLeaveSubmit} className="grid grid-cols-1 gap-4 text-sm mt-2">
          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300">Leave Type</label>
            <select
              name="leave_type"
              value={formData.leave_type}
              onChange={handleInputChange}
              required
              className="w-full rounded px-2 py-1 border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1e293b] text-black dark:text-white"
            >
              <option value="">-- Select --</option>
              {leaveTypes.map((type) => (
                <option key={type.id} value={type.id}>{type.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300">Start Date</label>
            <input
              type="date"
              name="start_date"
              value={formData.start_date}
              onChange={handleInputChange}
              required
              className="w-full rounded px-2 py-1 border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1e293b] text-black dark:text-white"
            />
          </div>

          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300">End Date</label>
            <input
              type="date"
              name="end_date"
              value={formData.end_date}
              onChange={handleInputChange}
              required
              className="w-full rounded px-2 py-1 border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1e293b] text-black dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              name="half_day"
              checked={formData.half_day}
              onChange={handleInputChange}
              className="accent-blue-600"
            />
            <label className="text-gray-700 dark:text-gray-300">Half Day</label>
            {formData.half_day && (
              <select
                name="half_day_type"
                value={formData.half_day_type}
                onChange={handleInputChange}
                className="ml-4 rounded px-2 py-1 border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1e293b] text-black dark:text-white"
              >
                <option value="">Select</option>
                <option value="FIRST">First Half</option>
                <option value="SECOND">Second Half</option>
              </select>
            )}
          </div>

          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300">Reason</label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleInputChange}
              rows={2}
              required
              className="w-full rounded px-2 py-1 border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#1e293b] text-black dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalVisible(false)}
              className="text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded"
            >
              Submit
            </button>
          </div>
        </form>
      </Modal>
      

    </div>
  );
};

export default LeaveDashboard;
