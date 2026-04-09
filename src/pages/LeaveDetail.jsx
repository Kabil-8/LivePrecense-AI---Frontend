import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';

const LeaveDetail = () => {
  const { leaveId } = useParams();
  const navigate = useNavigate();
  const employeeId = localStorage.getItem('employeeId');

  const [leave, setLeave] = useState(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);

  const fetchLeave = useCallback(async () => {
    try {
      const res = await axiosInstance.get(`/leave/leaveRequest/${leaveId}/`);
      setLeave(res.data);
    } catch (err) {
      console.error('❌ Error fetching leave detail:', err);
    } finally {
      setLoading(false);
    }
  }, [leaveId]);

  useEffect(() => {
    if (leaveId) fetchLeave();
  }, [leaveId, fetchLeave]);

  const handleAddOrUpdateComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return alert('Comment cannot be empty');

    try {
      if (editingCommentId) {
        await axiosInstance.patch(`/leave/comment/${editingCommentId}/`, { comment: commentText });
        alert('✅ Comment updated!');
      } else {
        await axiosInstance.post(`/leave/leaveRequest/${leaveId}/add_comment/`, {
          employee: employeeId,
          comment: commentText,
        });
        alert('✅ Comment added!');
      }
      setCommentText('');
      setEditingCommentId(null);
      fetchLeave();
    } catch (err) {
      console.error('❌ Error saving comment:', err);
      alert('Failed to submit comment.');
    }
  };

  const handleDeleteComment = async (commentId) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this comment?');
    if (!confirmDelete) return;

    try {
      await axiosInstance.delete(`/leave/leaveCommen/${commentId}/`);
      alert('🗑️ Comment deleted!');
      fetchLeave();
    } catch (err) {
      console.error('❌ Error deleting comment:', err);
      alert('Failed to delete comment.');
    }
  };

  if (loading)
    return <div className="text-center mt-20 text-gray-500 dark:text-gray-400">Loading leave details...</div>;

  if (!leave)
    return <div className="text-center mt-20 text-red-500 dark:text-red-400">Leave not found.</div>;

  const emp = leave.employee;

  return (
    <div className="min-h-screen bg-white dark:bg-[#0f172a] text-gray-900 dark:text-white p-6 md:p-10 font-sans">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-teal-600 dark:text-teal-400">📝 Leave Request Details</h1>
        <button
          onClick={() => navigate('/leave')}
          className="bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white px-4 py-2 rounded shadow transition-all"
        >
          ⬅️ Back to Dashboard
        </button>
      </div>

      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-6 rounded-lg shadow-md space-y-4 text-sm">
        <div><span className="text-blue-600 dark:text-blue-400 font-semibold">👤 Employee:</span> {emp.first_name} {emp.last_name} ({emp.employee_id})</div>
        <div><span className="text-blue-600 dark:text-blue-400 font-semibold">📋 Leave Type:</span> {leave.leave_type?.name || leave.leave_type_name || '—'}</div>
        <div><span className="text-blue-600 dark:text-blue-400 font-semibold">📅 Start Date:</span> {leave.start_date}</div>
        <div><span className="text-blue-600 dark:text-blue-400 font-semibold">📅 End Date:</span> {leave.end_date}</div>
        <div><span className="text-blue-600 dark:text-blue-400 font-semibold">🧮 Days:</span> {leave.number_of_days}</div>
        <div><span className="text-blue-600 dark:text-blue-400 font-semibold">½ Half Day:</span> {leave.half_day ? 'Yes' : 'No'}</div>
        {leave.half_day && (
          <div><span className="text-blue-600 dark:text-blue-400 font-semibold">⏱️ Half Day Type:</span> {leave.half_day_type || '—'}</div>
        )}
        <div><span className="text-blue-600 dark:text-blue-400 font-semibold">📝 Reason:</span> {leave.reason}</div>
        <div>
          <span className="text-blue-600 dark:text-blue-400 font-semibold">🔄 Status:</span>{' '}
          <span className={`font-bold ${
            leave.status === 'APPROVED' ? 'text-green-500' :
            leave.status === 'REJECTED' ? 'text-red-500' :
            'text-yellow-500'
          }`}>{leave.status}</span>
        </div>

        {leave.status === 'APPROVED' && (
          <>
            <div><span className="text-blue-600 dark:text-blue-400 font-semibold">✅ Approved By:</span> {leave.approved_by_name || '—'}</div>
            <div><span className="text-blue-600 dark:text-blue-400 font-semibold">🕒 Approved At:</span> {leave.approved_at || '—'}</div>
          </>
        )}
        {leave.status === 'REJECTED' && (
          <div><span className="text-blue-600 dark:text-blue-400 font-semibold">❌ Rejection Reason:</span> {leave.rejection_reason || '—'}</div>
        )}

        {/* 💬 Comments Section */}
        <div className="pt-6">
          <h3 className="text-xl font-bold text-teal-600 dark:text-teal-400 mb-2">💬 Comments:</h3>

          {leave.comments?.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">No comments yet.</p>
          ) : (
            <ul className="space-y-3">
              {leave.comments.map((comment) => (
                <li key={comment.id} className="border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded p-3 shadow-sm">
                  <div>
                    <strong className="text-teal-600 dark:text-teal-400">
                      {comment.employee?.first_name} {comment.employee?.last_name}
                    </strong>: {comment.comment}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    At: {new Date(comment.created_at).toLocaleString()}
                  </div>
                  {String(comment.employee) === String(employeeId) && (
  <div className="mt-2 space-x-4 text-xs">
    <button
      onClick={() => handleDeleteComment(comment.id)}
      className="text-red-600 dark:text-red-400 hover:underline"
    >
      🗑️ Delete
    </button>
  </div>
)}

                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleAddOrUpdateComment} className="mt-6">
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={3}
              placeholder="Add your comment here..."
              className="w-full p-3 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <div className="flex items-center gap-4 mt-3">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded shadow"
              >
                {editingCommentId ? '💾 Update Comment' : '➕ Add Comment'}
              </button>
              {editingCommentId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingCommentId(null);
                    setCommentText('');
                  }}
                  className="bg-gray-400 hover:bg-gray-500 text-white px-4 py-2 rounded"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LeaveDetail;
