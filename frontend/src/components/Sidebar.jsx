import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Sidebar({ isOpen, toggleSidebar }) {
  const location = useLocation();
  const { user } = useAuth();

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  // Define menu items based on role
  const getMenuItems = () => {
    const baseItems = [
      { 
        path: `/dashboard/${user?.role?.toLowerCase()}`, 
        icon: '📊', 
        label: 'Dashboard',
        roles: ['ADMIN', 'TEACHER', 'STUDENT']
      }
    ];

    const adminTeacherItems = [
      { path: '/students', icon: '👨‍🎓', label: 'Students', roles: ['ADMIN', 'TEACHER'] },
      { path: '/teachers', icon: '👨‍🏫', label: 'Teachers', roles: ['ADMIN'] },
      { path: '/courses', icon: '📚', label: 'Courses', roles: ['ADMIN', 'TEACHER', 'STUDENT'] },
      { path: '/classes', icon: '🏫', label: 'Classes', roles: ['ADMIN', 'TEACHER', 'STUDENT'] },
      { path: '/attendance', icon: '✅', label: 'Attendance', roles: ['ADMIN', 'TEACHER'] },
      { path: '/grades', icon: '📝', label: 'Grades', roles: ['ADMIN', 'TEACHER'] },
      { path: '/reports', icon: '📊', label: 'Reports', roles: ['ADMIN', 'TEACHER'] },
      { path: '/notifications', icon: '🔔', label: 'Notifications', roles: ['ADMIN', 'TEACHER', 'STUDENT'] },
      { path: '/messages', icon: '💬', label: 'Messages', roles: ['ADMIN', 'TEACHER', 'STUDENT'] },
      { path: '/timetable', icon: '📅', label: 'Timetable', roles: ['ADMIN', 'TEACHER', 'STUDENT'] },
      { path: '/accounting/dashboard', icon: '💰', label: 'Accounting', roles: ['ADMIN', 'ACCOUNTANT'] },
      { path: '/accounting/accounts', icon: '📒', label: 'Chart of Accounts', roles: ['ADMIN', 'ACCOUNTANT'] },
      { path: '/accounting/fees', icon: '💵', label: 'Student Fees', roles: ['ADMIN', 'ACCOUNTANT'] },
      { path: '/accounting/payments', icon: '💳', label: 'Payments', roles: ['ADMIN', 'ACCOUNTANT'] },
      { path: '/accounting/salaries', icon: '💼', label: 'Salaries', roles: ['ADMIN', 'ACCOUNTANT'] },
      { path: '/accounting/reports', icon: '📈', label: 'Financial Reports', roles: ['ADMIN', 'ACCOUNTANT'] },
      { path: '/profile', icon: '👤', label: 'Profile', roles: ['ADMIN', 'ACCOUNTANT', 'TEACHER', 'STUDENT'] },
      { path: '/settings', icon: '⚙️', label: 'Settings', roles: ['ADMIN', 'ACCOUNTANT', 'TEACHER', 'STUDENT'] },
      { path: '/admin', icon: '🛡️', label: 'Admin Panel', roles: ['ADMIN'] },
    ];

    const allItems = [...baseItems, ...adminTeacherItems];

    // Filter based on user role
    return allItems.filter(item => item.roles.includes(user?.role));
  };

  const menuItems = getMenuItems();

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header - Fixed */}
        <div className="flex items-center justify-between p-6 border-b flex-shrink-0">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="text-xl font-bold text-gray-800">SMS</span>
          </div>
          <button
            onClick={toggleSidebar}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* User Info - Fixed */}
        <div className="p-4 border-b bg-gray-50 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
              <span className="text-indigo-600 font-semibold text-lg">
                {user?.email?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.email}
              </p>
              <p className="text-xs text-gray-500">
                {user?.role}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Menu - Scrollable */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-2">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => window.innerWidth < 1024 && toggleSidebar()}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive(item.path)
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Sidebar Footer - Fixed */}
        <div className="p-4 border-t bg-gray-50 flex-shrink-0">
          <div className="text-xs text-gray-500 text-center">
            School Management System
            <br />
            v1.0.0 - Phase 8
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
