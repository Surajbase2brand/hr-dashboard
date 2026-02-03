import { useState, useEffect } from 'react';
import { Sidebar } from '@/app/components/sidebar';
import { fetchAllHRData, Attendance as AttendanceType, Leave as LeaveType } from '@/app/services/hr-data-service';
import { Calendar as CalendarIcon, Menu, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';

export default function CalendarView() {
  const [showSidebar, setShowSidebar] = useState(false);
  const [attendance, setAttendance] = useState<AttendanceType[]>([]);
  const [leaves, setLeaves] = useState<LeaveType[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());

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
        setAttendance(data.timesheet);
        setLeaves(data.leaves);
        
        // Debug: Log ALL data to understand format
        console.log('=' .repeat(80));
        console.log('📊 ATTENDANCE DATA');
        console.log('=' .repeat(80));
        console.log('Total Records:', data.timesheet.length);
        console.log('Sample Records:', data.timesheet.slice(0, 3));
        console.log('All Employee Names:', [...new Set(data.timesheet.map(r => r['Employee Name']))].sort());
        console.log('All Dates:', [...new Set(data.timesheet.map(r => r.Date))].sort().slice(0, 10));
        
        console.log('\n' + '='.repeat(80));
        console.log('📋 LEAVES DATA');
        console.log('=' .repeat(80));
        console.log('Total Leaves:', data.leaves.length);
        console.log('Sample Leaves:', data.leaves.slice(0, 2));
        
        // Auto-detect the latest year/month from attendance data
        if (data.timesheet.length > 0) {
          const latestDate = data.timesheet
            .map(r => {
              const [month, day, year] = r.Date.split('/').map(Number);  // Fixed: MM/DD/YYYY format
              return new Date(year, month - 1, day);
            })
            .sort((a, b) => b.getTime() - a.getTime())[0];
          
          console.log('📅 Auto-selecting date:', latestDate);
          console.log('=' .repeat(80) + '\n');
          setCurrentDate(latestDate);
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Get unique employees (excluding ignored ones)
  const getUniqueEmployees = (): string[] => {
    const employeeSet = new Set<string>();
    attendance.forEach(record => {
      if (record['Employee Name'] && !shouldIgnoreEmployee(record['Employee Name'])) {
        employeeSet.add(record['Employee Name']);
      }
    });
    return Array.from(employeeSet).sort();
  };

  // Get all unique dates from attendance data
  const getAllUniqueDates = (): string[] => {
    const datesSet = new Set<string>();
    
    attendance.forEach(record => {
      if (record.Date) {
        datesSet.add(record.Date);
      }
    });
    
    // Sort dates chronologically (MM/DD/YYYY format)
    return Array.from(datesSet).sort((a, b) => {
      const [monthA, dayA, yearA] = a.split('/').map(Number);
      const [monthB, dayB, yearB] = b.split('/').map(Number);
      const dateA = new Date(yearA, monthA - 1, dayA);
      const dateB = new Date(yearB, monthB - 1, dayB);
      return dateA.getTime() - dateB.getTime();
    });
  };

  // Get days in current month
  const getDaysInMonth = (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  // Format date as MM/DD/YYYY to match API format
  const formatDate = (date: Date): string => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`; // MM/DD/YYYY format
  };

  // Parse date string to Date object (MM/DD/YYYY format)
  const parseDate = (dateStr: string): Date | null => {
    try {
      const [month, day, year] = dateStr.split('/').map(Number);
      return new Date(year, month - 1, day);
    } catch {
      return null;
    }
  };

  // Check if date is weekend (Saturday or Sunday)
  const isWeekend = (date: Date): boolean => {
    const day = date.getDay();
    return day === 0 || day === 6; // 0 = Sunday, 6 = Saturday
  };

  // Get day name
  const getDayName = (date: Date): string => {
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  // Calculate hours worked from In Time and Out Time
  const calculateHours = (inTime: string, outTime: string): number => {
    if (!inTime || !outTime) return 0;
    
    try {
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

  // Get attendance data for specific employee and date
  const getAttendanceForEmployeeAndDate = (employeeName: string, date: string): AttendanceType | undefined => {
    const record = attendance.find(record => 
      record['Employee Name'] === employeeName && record.Date === date
    );
    
    // Debug logging for first few dates only
    if (date === formatDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), 1))) {
      console.log(`🔍 Searching for: Employee="${employeeName}" Date="${date}"`);
      console.log(`📋 Found:`, record ? 'YES ✅' : 'NO ❌');
      if (!record) {
        const employeeRecords = attendance.filter(r => r['Employee Name'] === employeeName);
        console.log(`📊 ${employeeName} has ${employeeRecords.length} total records`);
        if (employeeRecords.length > 0) {
          console.log(`📅 Sample dates for ${employeeName}:`, employeeRecords.slice(0, 3).map(r => r.Date));
        }
      }
    }
    
    return record;
  };

  // Check if employee has leave on specific date and return leave info
  const getLeaveInfo = (employeeName: string, dateStr: string): { hasLeave: boolean; leaveType: string; duration: string; hours: string } => {
    // Parse date string from calendar (MM/DD/YYYY format)
    const [month, day, year] = dateStr.split('/').map(Number);
    if (!month || !day || !year) {
      return { hasLeave: false, leaveType: '', duration: '', hours: '' };
    }
    const checkDate = new Date(year, month - 1, day);
    checkDate.setHours(0, 0, 0, 0); // Normalize to midnight for accurate comparison
    
    // Find matching leave record
    const leaveRecord = leaves.find(leave => {
      // Match employee name (field has trailing space: "Name & ID ")
      const leaveName = leave['Name & ID ']?.trim();
      
      if (!leaveName || leaveName !== employeeName) return false;
      
      // Parse leave from date (field has trailing spaces: "From (Start Date)  ")
      const fromDateStr = leave['From (Start Date)  ']?.trim();
      if (!fromDateStr) return false;
      
      // API returns dates in M/D/YYYY format (e.g., "2/24/2026")
      const fromParts = fromDateStr.split('/').map(Number);
      if (!fromParts || fromParts.length !== 3) return false;
      const fromDate = new Date(fromParts[2], fromParts[0] - 1, fromParts[1]); // MM/DD/YYYY
      fromDate.setHours(0, 0, 0, 0);
      
      // Parse leave to date
      const toDateStr = leave['To (End Date)  ']?.trim();
      if (!toDateStr) return false;
      
      const toParts = toDateStr.split('/').map(Number);
      if (!toParts || toParts.length !== 3) return false;
      const toDate = new Date(toParts[2], toParts[0] - 1, toParts[1]); // MM/DD/YYYY
      toDate.setHours(0, 0, 0, 0);
      
      // Check if date is within leave range
      return checkDate >= fromDate && checkDate <= toDate;
    });

    if (!leaveRecord) {
      return { hasLeave: false, leaveType: '', duration: '', hours: '' };
    }

    // Extract leave details (with proper field names including trailing spaces)
    const leaveType = leaveRecord['Type of Leave  ']?.trim() || 'Leave';
    const timeDuration = leaveRecord['Specify the time duration (e.g., 10:00 AM - 12:00 PM)  ']?.trim() || '';
    const halfDayTiming = leaveRecord['Select your half-day timing  ']?.trim() || '';
    const hoursRequested = leaveRecord['How many hours are you requesting?  ']?.trim() || '';

    return {
      hasLeave: true,
      leaveType,
      duration: timeDuration || halfDayTiming,
      hours: hoursRequested
    };
  };

  // Navigation handlers
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const employees = getUniqueEmployees();
  const allUniqueDates = getAllUniqueDates();
  const daysInMonth = getDaysInMonth(currentDate);
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long' });
  const year = currentDate.getFullYear();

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
                  <div className="text-3xl font-bold text-white">Calendar View</div>
                </div>
                <div className="flex items-center mt-1">
                  <CalendarIcon className="w-3 h-3 text-foreground" />
                  <div className="ml-2 text-foreground">
                    Monthly attendance and leave overview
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
          </div>

          {/* Month Selector */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border p-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={goToPreviousMonth}
                  className="px-4 py-2 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Previous
                </button>

                <div className="flex items-center gap-4">
                  <div className="text-2xl font-bold text-white">
                    {monthName} {year}
                  </div>
                  <button
                    onClick={goToToday}
                    className="px-4 py-2 bg-secondary hover:bg-muted text-white rounded-lg transition-colors"
                  >
                    Today
                  </button>
                </div>

                <button
                  onClick={goToNextMonth}
                  className="px-4 py-2 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  Next
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border overflow-hidden">
              {loading ? (
                <div className="p-8 text-center text-foreground">Loading calendar data...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-secondary">
                        <th className="sticky left-0 z-20 bg-secondary border border-border px-3 py-2 text-left text-xs font-bold text-white uppercase tracking-wider min-w-[120px]">
                          Date
                        </th>
                        {employees.map((employee) => (
                          <th
                            key={employee}
                            className="border border-border px-3 py-2 text-left text-xs font-bold text-white uppercase tracking-wider min-w-[120px]"
                          >
                            <div>{employee}</div>
                            <div className="text-[10px] text-foreground font-normal mt-1">Working Hours</div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: daysInMonth }, (_, i) => {
                        const day = i + 1;
                        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                        const dateStr = formatDate(date);
                        const isWeekendDay = isWeekend(date);
                        const dayName = getDayName(date);

                        return (
                          <motion.tr
                            key={dateStr}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.01 }}
                            className={isWeekendDay ? 'bg-red-500/10' : 'hover:bg-secondary/50'}
                          >
                            <td className={`sticky left-0 z-10 border border-border px-3 py-2 text-sm font-medium ${
                              isWeekendDay ? 'bg-red-500/20 text-red-400' : 'bg-card text-white'
                            }`}>
                              <div className="font-bold">{dateStr}</div>
                              <div className="text-xs text-foreground mt-1">
                                {isWeekendDay ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-red-500/30 text-red-400">
                                    {dayName === 'Sat' ? 'Saturday' : 'Sunday'}
                                  </span>
                                ) : (
                                  dayName
                                )}
                              </div>
                            </td>
                            {employees.map((employee) => {
                              const attendanceRecord = getAttendanceForEmployeeAndDate(employee, dateStr);
                              const leaveInfo = getLeaveInfo(employee, dateStr);
                              const hours = attendanceRecord ? calculateHours(attendanceRecord['In Time'], attendanceRecord['Out Time']) : 0;

                              return (
                                <td
                                  key={employee}
                                  className={`border border-border px-3 py-2 text-sm ${
                                    isWeekendDay ? 'bg-red-500/10' : ''
                                  }`}
                                >
                                  {isWeekendDay ? (
                                    <div className="text-center">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-red-500/20 text-red-400">
                                        {dayName === 'Sat' ? 'Saturday' : 'Sunday'}
                                      </span>
                                    </div>
                                  ) : leaveInfo.hasLeave && attendanceRecord ? (
                                    // Has both leave and attendance (short leave/half day with working hours)
                                    <div className="space-y-1">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-[10px] font-semibold bg-orange-500/20 text-orange-400">
                                        {leaveInfo.leaveType}
                                      </span>
                                      {leaveInfo.duration && (
                                        <div className="text-[10px] text-foreground">
                                          ({leaveInfo.duration})
                                        </div>
                                      )}
                                      <div className="text-xs text-foreground mt-1">
                                        {attendanceRecord['In Time']} - {attendanceRecord['Out Time']}
                                      </div>
                                      <div className={`text-xs font-bold ${hours >= 9 ? 'text-green-500' : hours >= 8 ? 'text-blue-500' : 'text-red-500'}`}>
                                        {Math.floor(hours)}h {Math.round((hours % 1) * 60)}m worked
                                      </div>
                                    </div>
                                  ) : leaveInfo.hasLeave ? (
                                    // Has leave only (full day leave)
                                    <div className="text-center">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-orange-500/20 text-orange-400">
                                        {leaveInfo.leaveType}
                                      </span>
                                      {leaveInfo.duration && (
                                        <div className="text-[10px] text-foreground mt-1">
                                          {leaveInfo.duration}
                                        </div>
                                      )}
                                      {leaveInfo.hours && (
                                        <div className="text-[10px] text-foreground">
                                          ({leaveInfo.hours}h requested)
                                        </div>
                                      )}
                                    </div>
                                  ) : attendanceRecord ? (
                                    // Has attendance only
                                    <div className="space-y-1">
                                      <div className="text-xs text-foreground">
                                        {attendanceRecord['In Time']} - {attendanceRecord['Out Time']}
                                      </div>
                                      <div className={`text-xs font-bold ${hours >= 9 ? 'text-green-500' : hours >= 8 ? 'text-blue-500' : 'text-red-500'}`}>
                                        {Math.floor(hours)}h {Math.round((hours % 1) * 60)}m
                                      </div>
                                    </div>
                                  ) : (
                                    // No data
                                    <div className="text-center text-muted-foreground text-xs">-</div>
                                  )}
                                </td>
                              );
                            })}
                          </motion.tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Legend */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border p-4">
              <div className="text-sm font-bold text-white mb-3">Legend:</div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-red-500/20 border border-red-500/50"></div>
                  <span className="text-xs text-foreground">Weekend</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-orange-500/20 border border-orange-500/50"></div>
                  <span className="text-xs text-foreground">On Leave</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-500/20 border border-green-500/50"></div>
                  <span className="text-xs text-foreground">9+ Hours</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-blue-500/20 border border-blue-500/50"></div>
                  <span className="text-xs text-foreground">8-9 Hours</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-red-500/20 border border-red-500/50"></div>
                  <span className="text-xs text-foreground">&lt;8 Hours</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}