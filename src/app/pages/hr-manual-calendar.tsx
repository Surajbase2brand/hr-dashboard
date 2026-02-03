import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Menu } from 'lucide-react';
import { useHRData } from '@/app/context/hr-data-context';
import { Sidebar } from '@/app/components/sidebar';

export default function HRManualCalendar() {
  const { manualAttendance, loading } = useHRData();
  const [currentMonth, setCurrentMonth] = useState(0);
  const [showSidebar, setShowSidebar] = useState(false);

  // Parse the data structure
  const parsedData = useMemo(() => {
    if (!manualAttendance || manualAttendance.length === 0) {
      return { employees: [], attendanceData: [], months: [] };
    }

    // Find the header row (has "Date" in Month field)
    const headerRowIndex = manualAttendance.findIndex((row: any) => row.Month === 'Date');
    
    if (headerRowIndex === -1) {
      return { employees: [], attendanceData: [], months: [] };
    }

    const headerRow = manualAttendance[headerRowIndex];
    
    // Extract employee names from header row
    const employees: Array<{ name: string; key: string }> = [];
    Object.keys(headerRow).forEach(key => {
      if (key !== 'Month' && headerRow[key] && headerRow[key] !== '' && headerRow[key] !== 'Working Hours') {
        employees.push({ name: headerRow[key], key });
      }
    });

    // Extract date rows (start after header, stop at empty rows)
    const dateRows = [];
    for (let i = headerRowIndex + 1; i < manualAttendance.length; i++) {
      const row = manualAttendance[i];
      if (!row.Month || row.Month === '' || row.Month.includes('Certain Leave') || row.Month.includes('Hours')) {
        break;
      }
      dateRows.push(row);
    }

    // Group by month
    const monthGroups: any = {};
    dateRows.forEach((row: any) => {
      const dateStr = row.Month;
      if (!dateStr) return;
      
      // Parse "January 1, 2026" format
      const match = dateStr.match(/(\w+)\s+(\d+),\s+(\d+)/);
      if (match) {
        const monthName = match[1];
        const day = parseInt(match[2]);
        const year = match[3];
        const monthKey = `${monthName} ${year}`;
        
        if (!monthGroups[monthKey]) {
          monthGroups[monthKey] = [];
        }
        
        monthGroups[monthKey].push({
          date: dateStr,
          day,
          data: row,
        });
      }
    });

    const months = Object.keys(monthGroups);

    return {
      employees,
      attendanceData: monthGroups,
      months,
    };
  }, [manualAttendance]);

  const { employees, attendanceData, months } = parsedData;
  const currentMonthKey = months[currentMonth] || '';
  const currentMonthData = attendanceData[currentMonthKey] || [];

  const handlePrevMonth = () => {
    if (currentMonth > 0) {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth < months.length - 1) {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const goToToday = () => {
    const today = new Date();
    const todayMonthKey = `${today.toLocaleDateString('en-US', { month: 'long' })} ${today.getFullYear()}`;
    const todayIndex = months.findIndex(m => m === todayMonthKey);
    if (todayIndex !== -1) {
      setCurrentMonth(todayIndex);
    }
  };

  const getCellContent = (dayData: any, employee: any) => {
    const row = dayData.data;
    const empKeyIndex = Object.keys(row).indexOf(employee.key);
    
    const inTime = row[employee.key] || '';
    const outTimeKey = Object.keys(row)[empKeyIndex + 1];
    const hoursKey = Object.keys(row)[empKeyIndex + 2];
    const outTime = row[outTimeKey] || '';
    const hours = row[hoursKey] || '';

    return { inTime, outTime, hours };
  };

  const getCellStatus = (content: any) => {
    const { inTime, hours } = content;
    
    if (!inTime || inTime === '') return 'absent';
    if (inTime.includes('Saturday') || inTime.includes('Sunday')) return 'weekend';
    if (inTime.includes('Holiday')) return 'holiday';
    if (inTime.includes('Uncertain Leave') || inTime.includes('Certain Leave')) return 'leave';
    if (inTime.includes('Not joined')) return 'not-joined';
    if (inTime.match(/\d+:\d+/)) return 'present';
    if (hours === '00:00') return 'absent';
    
    return 'absent';
  };

  const parseHours = (hoursStr: string): number => {
    if (!hoursStr) return 0;
    const match = hoursStr.match(/(\d+):(\d+)/);
    if (match) {
      const hours = parseInt(match[1]);
      const minutes = parseInt(match[2]);
      return hours + minutes / 60;
    }
    return 0;
  };

  const getDayName = (dateStr: string): string => {
    const match = dateStr.match(/(\w+)\s+(\d+),\s+(\d+)/);
    if (match) {
      const monthName = match[1];
      const day = parseInt(match[2]);
      const year = parseInt(match[3]);
      const monthIndex = new Date(`${monthName} 1, ${year}`).getMonth();
      const date = new Date(year, monthIndex, day);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    }
    return '';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-foreground">Loading HR manual calendar...</div>
        </div>
      </div>
    );
  }

  if (!employees.length || !months.length) {
    return (
      <div className="flex min-h-screen">
        <Sidebar onSidebarHide={() => setShowSidebar(false)} showSidebar={showSidebar} />
        
        <div className="flex w-full">
          <div className="w-full h-screen hidden sm:block sm:w-20 xl:w-60 flex-shrink-0" />
          
          <div className="h-screen flex-grow overflow-x-hidden overflow-auto flex flex-wrap content-start p-2">
            <div className="w-full p-2">
              <div className="bg-card border border-border rounded-lg p-12 text-center">
                <CalendarIcon className="w-16 h-16 mx-auto mb-4 text-foreground opacity-50" />
                <div className="text-foreground text-lg">No manual attendance data available</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar onSidebarHide={() => setShowSidebar(false)} showSidebar={showSidebar} />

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
                  <div className="text-3xl font-bold text-white">HR Manual Calendar</div>
                </div>
                <div className="flex items-center mt-1">
                  <CalendarIcon className="w-3 h-3 text-foreground" />
                  <div className="ml-2 text-foreground">
                    Monthly attendance manually maintained by HR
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
                  onClick={handlePrevMonth}
                  disabled={currentMonth === 0}
                  className="px-4 py-2 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Previous
                </button>

                <div className="flex items-center gap-4">
                  <div className="text-2xl font-bold text-white">
                    {currentMonthKey}
                  </div>
                  <button
                    onClick={goToToday}
                    className="px-4 py-2 bg-secondary hover:bg-muted text-white rounded-lg transition-colors"
                  >
                    Today
                  </button>
                </div>

                <button
                  onClick={handleNextMonth}
                  disabled={currentMonth === months.length - 1}
                  className="px-4 py-2 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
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
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-secondary">
                      <th className="sticky left-0 z-20 bg-secondary border border-border px-3 py-2 text-left text-xs font-bold text-white uppercase tracking-wider min-w-[120px]">
                        Date
                      </th>
                      {employees.map((employee, idx) => (
                        <th
                          key={idx}
                          className="border border-border px-3 py-2 text-left text-xs font-bold text-white uppercase tracking-wider min-w-[150px]"
                        >
                          <div>{employee.name}</div>
                          <div className="text-[10px] text-foreground font-normal mt-1">Working Hours</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentMonthData.length === 0 ? (
                      <tr>
                        <td colSpan={employees.length + 1} className="p-8 text-center text-foreground">
                          No data for this month
                        </td>
                      </tr>
                    ) : (
                      currentMonthData.map((dayData: any, idx: number) => {
                        const dayName = getDayName(dayData.date);
                        const isWeekend = dayName === 'Sat' || dayName === 'Sun';

                        return (
                          <motion.tr
                            key={idx}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: idx * 0.01 }}
                            className={isWeekend ? 'bg-red-500/10' : 'hover:bg-secondary/50'}
                          >
                            <td className={`sticky left-0 z-10 border border-border px-3 py-2 text-sm font-medium ${
                              isWeekend ? 'bg-red-500/20 text-red-400' : 'bg-card text-white'
                            }`}>
                              <div className="font-bold">{dayData.date}</div>
                              <div className="text-xs text-foreground mt-1">
                                {isWeekend ? (
                                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-red-500/30 text-red-400">
                                    {dayName === 'Sat' ? 'Saturday' : 'Sunday'}
                                  </span>
                                ) : (
                                  dayName
                                )}
                              </div>
                            </td>
                            {employees.map((employee, empIdx) => {
                              const content = getCellContent(dayData, employee);
                              const status = getCellStatus(content);
                              const hours = parseHours(content.hours);

                              return (
                                <td
                                  key={empIdx}
                                  className={`border border-border px-3 py-2 text-sm ${
                                    isWeekend ? 'bg-red-500/10' : ''
                                  }`}
                                >
                                  {isWeekend ? (
                                    <div className="text-center">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-red-500/20 text-red-400">
                                        {dayName === 'Sat' ? 'Saturday' : 'Sunday'}
                                      </span>
                                    </div>
                                  ) : status === 'leave' ? (
                                    <div className="text-center">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-orange-500/20 text-orange-400">
                                        {content.inTime}
                                      </span>
                                    </div>
                                  ) : status === 'holiday' ? (
                                    <div className="text-center">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-blue-500/20 text-blue-400">
                                        Holiday
                                      </span>
                                    </div>
                                  ) : status === 'not-joined' ? (
                                    <div className="text-center">
                                      <span className="inline-flex items-center px-2 py-1 rounded text-xs font-semibold bg-gray-500/20 text-gray-400">
                                        Not joined
                                      </span>
                                    </div>
                                  ) : status === 'present' ? (
                                    <div className="space-y-1">
                                      <div className="text-xs text-foreground">
                                        {content.inTime} - {content.outTime}
                                      </div>
                                      <div className={`text-xs font-bold ${
                                        hours >= 9 ? 'text-green-500' : hours >= 8 ? 'text-blue-500' : 'text-red-500'
                                      }`}>
                                        {content.hours || '0h 0m'}
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="text-center text-muted-foreground text-xs">-</div>
                                  )}
                                </td>
                              );
                            })}
                          </motion.tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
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
