import { useState, useEffect } from 'react';
import { Sidebar } from '@/app/components/sidebar';
import { fetchAllHRData, Attendance as AttendanceType } from '@/app/services/hr-data-service';
import { Calendar, Search, Menu, Award, Clock, ChevronLeft, ChevronRight, AlertTriangle, Filter, Users, X, BarChart3 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Attendance() {
  const [showSidebar, setShowSidebar] = useState(false);
  const [attendance, setAttendance] = useState<AttendanceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [dateFilter, setDateFilter] = useState('all');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState('all');
  const [showTotalHoursPanel, setShowTotalHoursPanel] = useState(false);
  const [panelDateFilter, setPanelDateFilter] = useState<'monthly' | 'custom'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [panelCustomStartDate, setPanelCustomStartDate] = useState('');
  const [panelCustomEndDate, setPanelCustomEndDate] = useState('');
  
  const ITEMS_PER_PAGE = 15;

  // List of employees to ignore/exclude
  const IGNORED_EMPLOYEES = ['Arti', 'Pawan', 'Rakesh', '1', '46'];

  // Helper function to check if employee should be ignored
  const shouldIgnoreEmployee = (employeeName: string): boolean => {
    if (!employeeName) return true;
    return IGNORED_EMPLOYEES.some(ignored => 
      employeeName.toLowerCase().includes(ignored.toLowerCase())
    );
  };

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = await fetchAllHRData();
        console.log('Timesheet data loaded:', data.timesheet);
        console.log('Timesheet count:', data.timesheet.length);
        if (data.timesheet.length > 0) {
          console.log('Sample record:', data.timesheet[0]);
        }
        setAttendance(data.timesheet);
      } catch (error) {
        console.error('Error loading attendance:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Calculate hours worked from In Time and Out Time
  const calculateHours = (inTime: string, outTime: string): number => {
    if (!inTime || !outTime) return 0;
    
    try {
      // Parse time in format "HH:MM:SS AM/PM"
      const parseTime = (timeStr: string): number => {
        const parts = timeStr.trim().split(' ');
        if (parts.length !== 2) return 0;
        
        const [time, period] = parts;
        const [hours, minutes, seconds] = time.split(':').map(Number);
        
        let totalHours = hours;
        if (period === 'PM' && hours !== 12) {
          totalHours += 12;
        } else if (period === 'AM' && hours === 12) {
          totalHours = 0;
        }
        
        return totalHours * 60 + minutes + (seconds || 0) / 60;
      };
      
      const inMinutes = parseTime(inTime);
      const outMinutes = parseTime(outTime);
      
      if (inMinutes === 0 && outMinutes === 0) return 0;
      
      const diffMinutes = outMinutes - inMinutes;
      return diffMinutes / 60;
    } catch {
      return 0;
    }
  };

  // Date filter logic
  const isDateInRange = (dateStr: string): boolean => {
    if (dateFilter === 'all') return true;
    if (!dateStr) return false;

    try {
      // Parse DD/MM/YYYY format
      const [day, month, year] = dateStr.split('/').map(Number);
      const recordDate = new Date(year, month - 1, day);
      recordDate.setHours(0, 0, 0, 0);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (dateFilter === 'today') {
        return recordDate.getTime() === today.getTime();
      }

      if (dateFilter === 'yesterday') {
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        return recordDate.getTime() === yesterday.getTime();
      }

      if (dateFilter === 'last7days') {
        const sevenDaysAgo = new Date(today);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        return recordDate >= sevenDaysAgo && recordDate <= today;
      }

      if (dateFilter === 'thismonth') {
        return recordDate.getMonth() === today.getMonth() && 
               recordDate.getFullYear() === today.getFullYear();
      }

      if (dateFilter === 'lastmonth') {
        const lastMonth = new Date(today);
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        return recordDate.getMonth() === lastMonth.getMonth() && 
               recordDate.getFullYear() === lastMonth.getFullYear();
      }

      if (dateFilter === 'custom') {
        if (!customStartDate || !customEndDate) return false;
        
        const startDate = new Date(customStartDate);
        startDate.setHours(0, 0, 0, 0);
        
        const endDate = new Date(customEndDate);
        endDate.setHours(0, 0, 0, 0);
        
        return recordDate >= startDate && recordDate <= endDate;
      }

      return true;
    } catch {
      return false;
    }
  };

  // Apply date filter first, then search filter
  const dateFilteredAttendance = attendance
    .filter(record => isDateInRange(record.Date))
    .filter(record => !shouldIgnoreEmployee(record['Employee Name'])); // Exclude ignored employees

  // Get unique employee names for dropdown (also filter out ignored employees)
  const uniqueEmployees = Array.from(
    new Set(attendance.map(record => record['Employee Name']).filter(Boolean))
  )
    .filter(name => !shouldIgnoreEmployee(name)) // Exclude ignored employees from dropdown
    .sort();

  // Apply employee filter
  const employeeFilteredAttendance = selectedEmployee === 'all' 
    ? dateFilteredAttendance 
    : dateFilteredAttendance.filter(record => record['Employee Name'] === selectedEmployee);

  // Get available months from attendance data
  const getAvailableMonths = (): { value: string; label: string }[] => {
    const monthsSet = new Set<string>();
    
    // Only use attendance data excluding ignored employees
    attendance
      .filter(record => !shouldIgnoreEmployee(record['Employee Name']))
      .forEach(record => {
        if (record.Date) {
          try {
            const [day, month, year] = record.Date.split('/').map(Number);
            const monthKey = `${year}-${String(month).padStart(2, '0')}`;
            monthsSet.add(monthKey);
          } catch {
            // Skip invalid dates
          }
        }
      });

    const months = Array.from(monthsSet).sort((a, b) => b.localeCompare(a)); // Sort descending (newest first)
    
    return months.map(monthKey => {
      const [year, month] = monthKey.split('-');
      const date = new Date(parseInt(year), parseInt(month) - 1);
      const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      return { value: monthKey, label };
    });
  };

  // Filter attendance by selected period for the panel
  const getPanelFilteredAttendance = (): AttendanceType[] => {
    // Start with all attendance data, excluding ignored employees
    const baseData = attendance.filter(record => !shouldIgnoreEmployee(record['Employee Name']));
    
    if (panelDateFilter === 'custom') {
      // Custom date range filter
      if (!panelCustomStartDate || !panelCustomEndDate) return [];
      
      return baseData.filter(record => {
        if (!record.Date) return false;
        try {
          const [day, month, year] = record.Date.split('/').map(Number);
          const recordDate = new Date(year, month - 1, day);
          recordDate.setHours(0, 0, 0, 0);
          
          const startDate = new Date(panelCustomStartDate);
          startDate.setHours(0, 0, 0, 0);
          
          const endDate = new Date(panelCustomEndDate);
          endDate.setHours(0, 0, 0, 0);
          
          return recordDate >= startDate && recordDate <= endDate;
        } catch {
          return false;
        }
      });
    } else {
      // Monthly filter
      if (!selectedMonth) return [];
      
      return baseData.filter(record => {
        if (!record.Date) return false;
        try {
          const [day, month, year] = record.Date.split('/').map(Number);
          const recordMonth = `${year}-${String(month).padStart(2, '0')}`;
          return recordMonth === selectedMonth;
        } catch {
          return false;
        }
      });
    }
  };

  // Get display name for selected period
  const getPanelPeriodName = (): string => {
    if (panelDateFilter === 'custom') {
      if (!panelCustomStartDate || !panelCustomEndDate) return 'Select Date Range';
      const start = new Date(panelCustomStartDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      const end = new Date(panelCustomEndDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      return `${start} - ${end}`;
    }
    if (!selectedMonth) return 'All Time';
    const [year, month] = selectedMonth.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const availableMonths = getAvailableMonths();
  const panelFilteredAttendance = getPanelFilteredAttendance();

  const filteredAttendance = employeeFilteredAttendance.filter(record => 
    record['Employee Name']?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record['Depart.']?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.Date?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredAttendance.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const displayedAttendance = filteredAttendance.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  // Calculate stats
  const lowHoursCount = attendance.filter(record => {
    const hours = calculateHours(record['In Time'], record['Out Time']);
    return hours > 0 && hours < 9;
  }).length;

  const goodHoursCount = attendance.filter(record => {
    const hours = calculateHours(record['In Time'], record['Out Time']);
    return hours >= 9 && hours < 10;
  }).length;

  const hardWorkerCount = attendance.filter(record => {
    const hours = calculateHours(record['In Time'], record['Out Time']);
    return hours >= 10;
  }).length;

  return (
    <div className="flex min-h-screen">
      <Sidebar
        onSidebarHide={() => setShowSidebar(false)}
        showSidebar={showSidebar}
      />

      {/* Main Content Area */}
      <div className="flex w-full">
        {/* Spacer for sidebar on larger screens */}
        <div className="w-full h-screen hidden sm:block sm:w-20 xl:w-60 flex-shrink-0" />

        {/* Scrollable Content */}
        <div className="h-screen flex-grow overflow-x-hidden overflow-auto flex flex-wrap content-start p-2">
          {/* Header */}
          <div className="w-full sm:flex p-2 items-end">
            <div className="sm:flex-grow flex justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <div className="text-3xl font-bold text-white">Attendance</div>
                  {/* Total Hours Summary Button */}
                  <button
                    onClick={() => setShowTotalHoursPanel(true)}
                    className="inline-flex items-center gap-2 bg-primary hover:bg-primary/80 text-white rounded-lg transition-all shadow-lg hover:shadow-xl m-[0px] px-[14px] py-[5px]"
                    title="View Total Hours Summary"
                  >
                    <BarChart3 className="w-5 h-5" />
                    <span className="hidden sm:inline font-semibold">Total Hours</span>
                  </button>
                </div>
                <div className="flex items-center mt-1">
                  <Calendar className="w-3 h-3 text-foreground" />
                  <div className="ml-2 text-foreground">
                    {new Date().toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </div>
              <button
                className="block sm:hidden p-2"
                onClick={() => setShowSidebar(true)}
              >
                <Menu className="w-6 h-6 text-foreground" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="w-full sm:w-56 mt-4 sm:mt-0 relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-2 pr-2 block w-full rounded-lg bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="search attendance..."
              />
            </div>
          </div>

          {/* Compact Filter Section */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border p-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-primary" />
                  <span className="font-bold text-white">Date Filter:</span>
                </div>

                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-4 py-2 rounded-lg bg-secondary border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer hover:bg-muted transition-colors"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="last7days">Last 7 Days</option>
                  <option value="thismonth">This Month</option>
                  <option value="lastmonth">Last Month</option>
                  <option value="custom">Custom Range</option>
                </select>

                {dateFilter === 'custom' && (
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="px-4 py-2 rounded-lg bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="px-4 py-2 rounded-lg bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  <span className="font-bold text-white">Employee:</span>
                </div>

                <select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className="px-4 py-2 rounded-lg bg-secondary border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer hover:bg-muted transition-colors"
                >
                  <option value="all">All Employees</option>
                  {uniqueEmployees.map((employee) => (
                    <option key={employee} value={employee}>
                      {employee}
                    </option>
                  ))}
                </select>

                <div className="ml-auto text-sm text-foreground">
                  Filtered: {employeeFilteredAttendance.length} records
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="w-full p-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-lg bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-foreground mb-1">Total Records</div>
                  <div className="text-4xl font-bold text-white">{dateFilteredAttendance.length}</div>
                  <div className="text-xs text-muted-foreground mt-1">Filtered entries</div>
                </div>
                <div className="w-16 h-16 rounded-lg flex items-center justify-center bg-[#6B8DE3]">
                  <Clock className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-foreground mb-1">Low Hours</div>
                  <div className="text-4xl font-bold text-red-500">
                    {dateFilteredAttendance.filter(record => {
                      const hours = calculateHours(record['In Time'], record['Out Time']);
                      return hours > 0 && hours < 9;
                    }).length}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">Less than 9 hours</div>
                </div>
                <div className="w-16 h-16 rounded-lg flex items-center justify-center bg-red-500">
                  <AlertTriangle className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-foreground mb-1">Good Hours</div>
                  <div className="text-4xl font-bold text-green-500">
                    {dateFilteredAttendance.filter(record => {
                      const hours = calculateHours(record['In Time'], record['Out Time']);
                      return hours >= 9 && hours < 10;
                    }).length}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">9-10 hours worked</div>
                </div>
                <div className="w-16 h-16 rounded-lg flex items-center justify-center bg-green-500">
                  <Clock className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-foreground mb-1">Hard Workers</div>
                  <div className="text-4xl font-bold text-blue-500">
                    {dateFilteredAttendance.filter(record => {
                      const hours = calculateHours(record['In Time'], record['Out Time']);
                      return hours >= 10;
                    }).length}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">10+ hours worked</div>
                </div>
                <div className="w-16 h-16 rounded-lg flex items-center justify-center bg-blue-500">
                  <Clock className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Attendance Table */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Attendance Records</h2>
                <div className="text-sm text-foreground">
                  Showing {displayedAttendance.length} of {filteredAttendance.length} records
                </div>
              </div>

              {loading ? (
                <div className="p-8 text-center text-foreground">Loading attendance...</div>
              ) : filteredAttendance.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="text-foreground text-lg mb-2">No attendance records found</div>
                  {searchQuery && (
                    <div className="text-muted-foreground text-sm">
                      Try adjusting your search query
                    </div>
                  )}
                  {!searchQuery && attendance.length === 0 && (
                    <div className="text-muted-foreground text-sm">
                      No attendance data available
                    </div>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-secondary">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Employee Name
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Department
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          In Time
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Out Time
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Hours Worked
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {displayedAttendance.map((record, index) => {
                        const hours = calculateHours(record['In Time'], record['Out Time']);
                        const isLowHours = hours > 0 && hours < 9;
                        const isGoodHours = hours >= 9 && hours < 10;
                        const isHardWorker = hours >= 10;

                        // Format hours to HH:MM format
                        const formatHoursMinutes = (totalHours: number): string => {
                          const h = Math.floor(totalHours);
                          const m = Math.round((totalHours - h) * 60);
                          return `${h}h ${m}m`;
                        };

                        return (
                          <tr
                            key={index}
                            className="hover:bg-secondary transition-colors"
                          >
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                              {record.Date || 'N/A'}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">
                              {record['Employee Name'] || 'N/A'}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                              <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-[#6B8DE3] text-white">
                                {record['Depart.'] || 'N/A'}
                              </span>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                              {record['In Time'] || 'N/A'}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                              {record['Out Time'] || 'N/A'}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm">
                              {hours > 0 ? (
                                <div className="flex items-center gap-2">
                                  <span className={
                                    isLowHours ? 'text-red-500 font-semibold' : 
                                    isGoodHours ? 'text-green-500 font-semibold' : 
                                    isHardWorker ? 'text-blue-500 font-semibold' : 
                                    'text-foreground font-semibold'
                                  }>
                                    {formatHoursMinutes(hours)}
                                  </span>
                                  {isLowHours && (
                                    <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-red-500/20 text-red-500">
                                      <AlertTriangle className="w-3 h-3 mr-1" />
                                      Low
                                    </span>
                                  )}
                                  {isGoodHours && (
                                    <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-500/20 text-green-500">
                                      <Clock className="w-3 h-3 mr-1" />
                                      Good
                                    </span>
                                  )}
                                  {isHardWorker && (
                                    <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-blue-500/20 text-blue-500">
                                      <Award className="w-3 h-3 mr-1" />
                                      Hard Worker
                                    </span>
                                  )}
                                </div>
                              ) : (
                                <span className="text-muted-foreground">N/A</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {!loading && filteredAttendance.length > ITEMS_PER_PAGE && (
                <div className="p-4 border-t border-border flex items-center justify-between">
                  <div className="text-sm text-foreground">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="inline-flex items-center px-3 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground"
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Previous
                    </button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        const showPage = 
                          page === 1 || 
                          page === totalPages || 
                          (page >= currentPage - 1 && page <= currentPage + 1);
                        
                        const showEllipsis = 
                          (page === currentPage - 2 && currentPage > 3) ||
                          (page === currentPage + 2 && currentPage < totalPages - 2);

                        if (showEllipsis) {
                          return (
                            <span key={page} className="px-2 text-foreground">
                              ...
                            </span>
                          );
                        }

                        if (!showPage) return null;

                        return (
                          <button
                            key={page}
                            onClick={() => goToPage(page)}
                            className={`px-3 py-2 rounded-lg transition-colors ${
                              currentPage === page
                                ? 'bg-primary text-white font-bold'
                                : 'bg-secondary hover:bg-muted text-foreground'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="inline-flex items-center px-3 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground"
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Sliding Panel for Total Hours Summary */}
          <AnimatePresence>
            {showTotalHoursPanel && (
              <>
                {/* Backdrop */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowTotalHoursPanel(false)}
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                />

                {/* Panel */}
                <motion.div
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                  className="fixed right-0 top-0 h-full w-[90vw] sm:w-[500px] md:w-[600px] lg:w-[700px] bg-card border-l border-border shadow-2xl z-50 flex flex-col"
                >
                  {/* Panel Header */}
                  <div className="p-6 border-b border-border bg-secondary">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                          <BarChart3 className="w-6 h-6 text-primary" />
                          Total Hours Summary
                        </h2>
                        <p className="text-sm text-foreground mt-1">
                          {getPanelPeriodName()} - Employee-wise total working hours
                        </p>
                      </div>
                      <button
                        onClick={() => setShowTotalHoursPanel(false)}
                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                      >
                        <X className="w-6 h-6 text-foreground" />
                      </button>
                    </div>
                    
                    {/* Period Filter */}
                    <div className="space-y-3">
                      {/* Filter Type Selector */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Filter className="w-4 h-4 text-primary" />
                          <span className="font-bold text-white">Filter:</span>
                        </div>
                        <select
                          value={panelDateFilter}
                          onChange={(e) => {
                            setPanelDateFilter(e.target.value as 'monthly' | 'custom');
                            if (e.target.value === 'custom') {
                              setPanelCustomStartDate('');
                              setPanelCustomEndDate('');
                            }
                          }}
                          className="flex-1 px-4 py-2 rounded-lg bg-card border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer hover:bg-muted transition-colors"
                        >
                          <option value="monthly">Monthly</option>
                          <option value="custom">Custom Date Range</option>
                        </select>
                      </div>
                      
                      {/* Conditional Filter Inputs */}
                      {panelDateFilter === 'monthly' ? (
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-primary" />
                            <span className="font-bold text-white">Month:</span>
                          </div>
                          <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(e.target.value)}
                            className="flex-1 px-4 py-2 rounded-lg bg-card border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer hover:bg-muted transition-colors"
                          >
                            {availableMonths.map((month) => (
                              <option key={month.value} value={month.value}>
                                {month.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4 text-primary" />
                              <span className="font-bold text-white">Range:</span>
                            </div>
                            <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center gap-2">
                              <input
                                type="date"
                                value={panelCustomStartDate}
                                onChange={(e) => setPanelCustomStartDate(e.target.value)}
                                max={panelCustomEndDate || undefined}
                                className="w-full sm:flex-1 px-4 py-2 rounded-lg bg-card border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary"
                              />
                              <span className="text-foreground hidden sm:inline">to</span>
                              <input
                                type="date"
                                value={panelCustomEndDate}
                                onChange={(e) => setPanelCustomEndDate(e.target.value)}
                                min={panelCustomStartDate || undefined}
                                className="w-full sm:flex-1 px-4 py-2 rounded-lg bg-card border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary"
                              />
                            </div>
                          </div>
                          {(!panelCustomStartDate || !panelCustomEndDate) && (
                            <div className="text-xs text-yellow-500 flex items-center gap-1 ml-auto">
                              <AlertTriangle className="w-3 h-3" />
                              Please select both start and end dates
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Panel Content */}
                  <div className="flex-1 overflow-y-auto p-6">
                    {!loading && panelFilteredAttendance.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-secondary sticky top-0">
                            <tr>
                              <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                                Employee Name
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                                Total Days
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                                Total Hours
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                                Avg Hours/Day
                              </th>
                              <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                                Status
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {(() => {
                              // Calculate employee-wise totals
                              const employeeTotals: { [key: string]: { totalHours: number; days: number } } = {};
                              
                              panelFilteredAttendance.forEach(record => {
                                const empName = record['Employee Name'];
                                if (!empName) return;
                                
                                const hours = calculateHours(record['In Time'], record['Out Time']);
                                if (hours > 0) {
                                  if (!employeeTotals[empName]) {
                                    employeeTotals[empName] = { totalHours: 0, days: 0 };
                                  }
                                  employeeTotals[empName].totalHours += hours;
                                  employeeTotals[empName].days += 1;
                                }
                              });

                              // Sort by total hours (descending)
                              const sortedEmployees = Object.entries(employeeTotals)
                                .sort((a, b) => b[1].totalHours - a[1].totalHours);

                              const formatHoursMinutes = (totalHours: number): string => {
                                const h = Math.floor(totalHours);
                                const m = Math.round((totalHours - h) * 60);
                                return `${h}h ${m}m`;
                              };

                              return sortedEmployees.map(([empName, data], index) => {
                                const avgHours = data.totalHours / data.days;
                                const isTopPerformer = index === 0;
                                const isLowAverage = avgHours < 8;

                                return (
                                  <motion.tr
                                    key={empName}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className={`hover:bg-secondary transition-colors ${isTopPerformer ? 'bg-yellow-500/10' : ''}`}
                                  >
                                    <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">
                                      <div className="flex items-center gap-2">
                                        {isTopPerformer && (
                                          <Award className="w-4 h-4 text-yellow-500" />
                                        )}
                                        {empName}
                                      </div>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                                      {data.days} days
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                                      <span className={`font-bold ${isTopPerformer ? 'text-yellow-500' : 'text-white'}`}>
                                        {formatHoursMinutes(data.totalHours)}
                                      </span>
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                                      {formatHoursMinutes(avgHours)}
                                    </td>
                                    <td className="px-4 py-4 whitespace-nowrap text-sm">
                                      {isTopPerformer && (
                                        <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-yellow-500/20 text-yellow-500">
                                          <Award className="w-3 h-3 mr-1" />
                                          Top Performer
                                        </span>
                                      )}
                                      {!isTopPerformer && avgHours >= 9 && (
                                        <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-green-500/20 text-green-500">
                                          <Clock className="w-3 h-3 mr-1" />
                                          Excellent
                                        </span>
                                      )}
                                      {!isTopPerformer && avgHours >= 8 && avgHours < 9 && (
                                        <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-blue-500/20 text-blue-500">
                                          <Clock className="w-3 h-3 mr-1" />
                                          Good
                                        </span>
                                      )}
                                      {isLowAverage && (
                                        <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-red-500/20 text-red-500">
                                          <AlertTriangle className="w-3 h-3 mr-1" />
                                          Below Average
                                        </span>
                                      )}
                                    </td>
                                  </motion.tr>
                                );
                              });
                            })()}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                        <div className="text-lg font-semibold text-foreground">No Data Available</div>
                        <div className="text-sm text-muted-foreground mt-2">
                          No attendance records found for the selected filters
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}