import React, { useState, useContext } from 'react';
import { CheckCircleIcon, XCircleIcon, MoonIcon, SunIcon, TrashIcon } from '@heroicons/react/24/outline';
import { ThemeContext } from '../components/ThemeContext';

const EmployeeSettingsPage = () => {
  const { darkMode, setDarkMode } = useContext(ThemeContext);

  const [language, setLanguage] = useState('en');
  const [newPassword, setNewPassword] = useState('');
  const [workingStart, setWorkingStart] = useState('09:00');
  const [workingEnd, setWorkingEnd] = useState('17:00');
  const [notifications, setNotifications] = useState({ email: true, sms: false, system: true });
  const [theme, setTheme] = useState(darkMode ? 'dark' : 'light');
  const [avatar, setAvatar] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleDeleteAvatar = () => {
    setAvatar(null);
    setPreviewUrl('');
  };

  const handleNotificationChange = (type) => {
    setNotifications((prev) => ({ ...prev, [type]: !prev[type] }));
  };

  const handleThemeToggle = () => {
    const next = darkMode ? 'light' : 'dark';
    setDarkMode(next === 'dark');
    setTheme(next);
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const payload = {
        language,
        theme,
        notifications,
        working_hours: { start: workingStart, end: workingEnd },
        ...(newPassword && { password: newPassword }),
      };

      console.log('🔧 Simulated payload:', payload);

      setMessage('Settings saved successfully!');
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setMessage('Failed to save settings.');
      setSuccess(false);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300 dark:from-gray-900 dark:to-gray-800 px-4 py-10 transition-colors">
      <div className="w-full max-w-3xl bg-white dark:bg-gray-900 rounded-xl shadow-lg p-6 sm:p-8 space-y-6 relative">

        {/* Theme Toggle */}
        <button
          onClick={handleThemeToggle}
          title="Toggle Theme"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center hover:ring-2 ring-blue-400 transition"
        >
          {darkMode ? (
            <SunIcon className="h-5 w-5 text-yellow-400" />
          ) : (
            <MoonIcon className="h-5 w-5 text-gray-800" />
          )}
        </button>

        {/* Header */}
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">Employee Settings</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">Manage your preferences and profile</p>
        </div>

        {/* Avatar Upload */}
        <div className="flex flex-col items-center">
          {previewUrl ? (
            <div className="relative group">
              <img
                src={previewUrl}
                alt="Avatar"
                className="h-20 w-20 rounded-full object-cover border-2 border-blue-500 shadow"
              />
              <button
                onClick={handleDeleteAvatar}
                className="absolute -top-2 -right-2 p-1 bg-white dark:bg-gray-700 rounded-full shadow hover:bg-red-600 hover:text-white transition"
                title="Remove Avatar"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="h-20 w-20 bg-blue-100 dark:bg-blue-300 text-blue-600 rounded-full flex items-center justify-center text-2xl font-semibold shadow-inner">
              👤
            </div>
          )}
          <label className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer hover:underline">
            Upload Photo
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>
        </div>

        {/* Settings Form */}
        <div className="grid sm:grid-cols-2 gap-6 text-black dark:text-white">

          {/* Language */}
          <div>
            <label className="block text-sm font-medium mb-1">Preferred Language</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 dark:text-white transition"
            >
              <option value="en">English</option>
              <option value="hi">Hindi</option>
              <option value="ta">Tamil</option>
            </select>
          </div>

          {/* Theme Preference */}
          <div>
            <label className="block text-sm font-medium mb-1">Theme</label>
            <select
              value={theme}
              onChange={(e) => {
                const selected = e.target.value;
                setTheme(selected);
                setDarkMode(selected === 'dark');
              }}
              className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 dark:text-white transition"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System Default</option>
            </select>
          </div>

          {/* Working Hours Start */}
          <div>
            <label className="block text-sm font-medium mb-1">Working Hours Start</label>
            <input
              type="time"
              value={workingStart}
              onChange={(e) => setWorkingStart(e.target.value)}
              className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white transition"
            />
          </div>

          {/* Working Hours End */}
          <div>
            <label className="block text-sm font-medium mb-1">Working Hours End</label>
            <input
              type="time"
              value={workingEnd}
              onChange={(e) => setWorkingEnd(e.target.value)}
              className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white transition"
            />
          </div>

          {/* Notifications */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-2">Notification Preferences</label>
            <div className="flex flex-wrap gap-4">
              {['email', 'sms', 'system'].map((type) => (
                <label key={type} className="flex items-center space-x-2 text-sm">
                  <input
                    type="checkbox"
                    checked={notifications[type]}
                    onChange={() => handleNotificationChange(type)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="capitalize text-gray-700 dark:text-gray-200">{type}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Password */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1">Change Password</label>
            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-md dark:bg-gray-700 dark:text-white transition"
            />
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={loading}
          className={`w-full mt-4 ${
            loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'
          } text-white px-6 py-2 rounded transition font-medium`}
        >
          {loading ? 'Saving...' : 'Save Settings'}
        </button>

        {/* Feedback */}
        {message && (
          <div className={`text-sm mt-3 text-center flex items-center justify-center space-x-2 ${success ? 'text-green-600' : 'text-red-600'}`}>
            {success ? <CheckCircleIcon className="h-5 w-5" /> : <XCircleIcon className="h-5 w-5" />}
            <span>{message}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeSettingsPage;
