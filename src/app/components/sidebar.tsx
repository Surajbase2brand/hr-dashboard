import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { LayoutDashboard, Users, Clock, FileText, X, ChevronDown, LogOut, Calendar, ClipboardCheck } from 'lucide-react';
import clsx from 'clsx';

const sidebarItems = [
  [
    { id: '0', title: 'Dashboard', icon: LayoutDashboard, notifications: false, path: '/' },
    { id: '1', title: 'Employees', icon: Users, notifications: false, path: '/employees' },
    { id: '2', title: 'Attendance', icon: Clock, notifications: false, path: '/attendance' },
    { id: '4', title: 'Calendar', icon: Calendar, notifications: false, path: '/calendar' },
    { id: '5', title: 'HR Manual Calendar', icon: Calendar, notifications: false, path: '/hr-manual-calendar' },
    { id: '6', title: 'Daily Tasks', icon: ClipboardCheck, notifications: false, path: '/daily-task-tracker' },
    { id: '3', title: 'Leaves', icon: FileText, notifications: false, path: '/leaves' },
  ],
  [],
];

interface SidebarProps {
  onSidebarHide: () => void;
  showSidebar: boolean;
}

export function Sidebar({ onSidebarHide, showSidebar }: SidebarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Determine selected based on current path
  const getSelectedId = () => {
    const allItems = [...sidebarItems[0], ...sidebarItems[1]];
    const matchedItem = allItems.find(item => item.path === location.pathname);
    return matchedItem?.id || '0';
  };

  const [selected, setSelected] = useState(getSelectedId());
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleMenuClick = (id: string, path?: string) => {
    setSelected(id);
    if (path) {
      navigate(path);
    }
  };

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem('isAuthenticated');
    navigate('/login');
  };

  const cancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  return (
    <div
      className={clsx(
        'fixed inset-y-0 left-0 bg-card w-full sm:w-20 xl:w-60 sm:flex flex-col z-10 border-r border-border',
        showSidebar ? 'flex' : 'hidden',
      )}
    >
      {/* Header */}
      <div className="flex-shrink-0 overflow-hidden p-2">
        <div className="flex items-center h-full justify-center p-2 border-b border-border">
          <img 
            src="https://shopify-base2brand.vercel.app/_next/static/media/newlogo1.e9cf2080.svg" 
            alt="Base2Brand Logo" 
            className="h-14 w-auto max-w-full object-contain px-2"
          />
          <button
            className="block sm:hidden absolute right-4"
            onClick={onSidebarHide}
          >
            <X className="w-6 h-6 text-foreground" />
          </button>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 flex flex-col">
        <div>
          {sidebarItems[0].map((i) => (
            <MenuItem
              key={i.id}
              item={i}
              onClick={handleMenuClick}
              selected={selected}
            />
          ))}
        </div>

        <div className="flex-grow" />

        {/* Logout Button */}
        <button
          className="w-full mt-3 flex items-center px-3 sm:px-0 xl:px-3 justify-start sm:justify-center xl:justify-start cursor-pointer transition-colors text-red-500 hover:text-red-400 border-r-2 border-transparent"
          onClick={handleLogout}
        >
          <LogOut className="w-6 h-6 sm:w-5 sm:h-5 xl:w-5 xl:h-5" />
          <div className="block sm:hidden xl:block ml-2">Logout</div>
        </button>
      </nav>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-background/20 backdrop-blur-sm flex items-center justify-center z-50">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-card border border-border rounded-lg p-6 max-w-sm mx-4"
          >
            <h3 className="text-lg font-bold text-white mb-2">Confirm Logout</h3>
            <p className="text-foreground mb-6">
              Are you sure you want to logout?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={cancelLogout}
                className="px-4 py-2 bg-secondary hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                Logout
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

interface MenuItemProps {
  item: {
    id: string;
    title: string;
    icon: any;
    notifications: number | false;
    path?: string;
  };
  onClick: (id: string, path?: string) => void;
  selected: string;
}

function MenuItem({ item: { id, title, icon: Icon, notifications, path }, onClick, selected }: MenuItemProps) {
  return (
    <div
      className={clsx(
        'w-full mt-6 sm:mt-3 flex items-center px-3 sm:px-0 xl:px-3 justify-start sm:justify-center xl:justify-start cursor-pointer transition-colors',
        selected === id
          ? 'text-white border-r-2 border-white'
          : 'text-foreground border-r-2 border-transparent hover:text-muted-foreground',
      )}
      onClick={() => onClick(id, path)}
    >
      <Icon className="w-6 h-6 sm:w-5 sm:h-5 xl:w-5 xl:h-5" />
      <div className="block sm:hidden xl:block ml-2">{title}</div>
      <div className="block sm:hidden xl:block flex-grow" />
      {notifications && (
        <div className="flex sm:hidden xl:flex bg-pink-600 w-5 h-5 items-center justify-center rounded-full mr-2">
          <div className="text-white text-sm">{notifications}</div>
        </div>
      )}
    </div>
  );
}