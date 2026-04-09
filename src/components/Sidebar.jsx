import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  FiHome, 
  FiUser, 
  FiBriefcase, 
  FiCalendar, 
  FiSettings, 
  FiLogOut,
  FiChevronRight,
  FiX
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const EmployeeSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('employeeSidebarCollapsed') === 'true';
  });
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [hoverTimeout, setHoverTimeout] = useState(null);
  const [isHovering, setIsHovering] = useState(false);

  const employeeNavItems = [
    { path: '/employees/dashboard', icon: FiHome, text: 'Dashboard', id: 'dashboard' },
    { path: '/employees/profile', icon: FiUser, text: 'Profile', id: 'profile' },
    { path: '/employees/tasks', icon: FiBriefcase, text: 'Tasks', id: 'tasks' },
    { path: '/employees/attendance', icon: FiCalendar, text: 'Attendance', id: 'attendance' },
    { path: '/employees/leave', icon: FiCalendar, text: 'Leave', id: 'leave' },
    { path: '/employees/settings', icon: FiSettings, text: 'Settings', id: 'settings' }
  ];

  const handleLogout = () => {
    localStorage.removeItem('employeeToken');
    localStorage.removeItem('employeeRefreshToken');
    navigate('/employees/login');
  };

  const toggleSidebar = useCallback(() => {
    if (!collapsed) { // Only allow toggling when expanded
      setCollapsed(prev => {
        const newState = !prev;
        localStorage.setItem('employeeSidebarCollapsed', newState.toString());
        return newState;
      });
      setIsHovering(false);
    }
  }, [collapsed]);

  const handleMouseEnter = useCallback(() => {
    clearTimeout(hoverTimeout);
    setIsHovering(true);
  }, [hoverTimeout]);

  const handleMouseLeave = useCallback(() => {
    const timeout = setTimeout(() => {
      setIsHovering(false);
    }, 200);
    setHoverTimeout(timeout);
  }, []);

  useEffect(() => {
    return () => {
      if (hoverTimeout) clearTimeout(hoverTimeout);
    };
  }, [hoverTimeout]);

  const shouldShowFullContent = !collapsed || isHovering;

  return (
    <>
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: collapsed ? (isHovering ? 260 : 80) : 260,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed top-0 left-0 h-full bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shadow-lg z-40 overflow-hidden"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <div className="h-full flex flex-col">
          {/* Sidebar Header - Logo always visible */}
          <div 
            className={`flex items-center p-4 border-b border-gray-200 dark:border-gray-700 ${collapsed ? 'justify-center' : 'justify-between cursor-pointer'}`}
            onClick={toggleSidebar}
          >
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <FiUser className="text-white" size={18} />
              </div>
              {shouldShowFullContent && (
                <motion.span 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="ml-2 text-sm font-semibold text-gray-800 dark:text-gray-200"
                >
                  Employee
                </motion.span>
              )}
            </div>
            {shouldShowFullContent && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleSidebar();
                }}
                className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                aria-label="Collapse sidebar"
              >
                <FiX size={18} className="text-gray-600 dark:text-gray-300" />
              </button>
            )}
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {employeeNavItems.map((item) => (
              <Link
                key={item.id}
                to={item.path}
                className={`flex items-center ${shouldShowFullContent ? 'justify-between px-4' : 'justify-center'} py-3 rounded-lg transition-all duration-200 ${
                  location.pathname.startsWith(item.path)
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
                }`}
              >
                <div className="flex items-center">
                  {React.createElement(item.icon, {
                    size: 20,
                    className: location.pathname.startsWith(item.path) 
                      ? 'text-blue-600 dark:text-blue-400' 
                      : 'text-gray-500 dark:text-gray-400'
                  })}
                  {shouldShowFullContent && (
                    <motion.span 
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="ml-3 font-medium"
                    >
                      {item.text}
                    </motion.span>
                  )}
                </div>
                {shouldShowFullContent && location.pathname.startsWith(item.path) && (
                  <FiChevronRight className="text-blue-400" size={16} />
                )}
              </Link>
            ))}
          </nav>

          {/* Logout Button */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={() => setShowLogoutModal(true)}
              className={`flex items-center ${shouldShowFullContent ? 'justify-between px-4' : 'justify-center'} py-2 w-full rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 transition-all`}
            >
              <div className="flex items-center">
                <FiLogOut size={20} className="text-gray-500 dark:text-gray-400" />
                {shouldShowFullContent && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="ml-3 font-medium"
                  >
                    Logout
                  </motion.span>
                )}
              </div>
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Confirm Logout</h3>
                  <button
                    onClick={() => setShowLogoutModal(false)}
                    className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300 transition-colors"
                  >
                    <FiX size={24} />
                  </button>
                </div>
                <p className="text-gray-600 dark:text-gray-300 mb-6">
                  Are you sure you want to logout from your employee account?
                </p>
                <div className="flex justify-end gap-4">
                  <button
                    onClick={() => setShowLogoutModal(false)}
                    className="px-5 py-2.5 rounded-lg bg-gray-100 text-gray-800 hover:bg-gray-200 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleLogout}
                    className="px-5 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center shadow-md transition-colors"
                  >
                    <FiLogOut className="mr-2" />
                    Logout
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default EmployeeSidebar;