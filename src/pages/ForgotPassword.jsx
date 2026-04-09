import React, { useState } from 'react';
import axiosInstance from '../api/axiosInstance';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendLink = async () => {
    setLoading(true);
    setMessage('');

    try {
      const response = await axiosInstance.post('/employees/auth/request-reset/', { email });

      // ✅ Assume success if we get here
      setMessage('✅ Reset link sent to your email!');
    } catch (error) {
      if (error.response && error.response.status === 400) {
        const detail = error.response.data?.detail || '';

        // ✅ Some Django backends send 400 even when the email is sent
        if (detail.includes('password reset e-mail has been sent')) {
          setMessage('✅ Reset link sent to your email!');
        } else {
          setMessage('❌ ' + detail);
        }
      } else {
        setMessage('❌ Network or server error. Please try again later.');
      }

      console.error('Error sending reset link:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800 p-4">
      <div className="max-w-md w-full bg-white shadow-2xl rounded-2xl p-8">
        <h2 className="text-3xl font-bold mb-6 text-center text-blue-700">Forgot Password</h2>

        <label className="block text-sm font-medium text-gray-700 mb-2">Email address</label>
        <input
          type="email"
          className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your registered email"
        />

        <button
          onClick={handleSendLink}
          disabled={!email || loading}
          className={`w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md transition duration-200 ${
            (!email || loading) && 'opacity-50 cursor-not-allowed'
          }`}
        >
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>

        {message && (
          <p className="mt-4 text-center text-sm font-medium text-gray-800">{message}</p>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
