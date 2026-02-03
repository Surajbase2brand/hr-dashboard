import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ClipboardList, TrendingUp, Users, Clock } from 'lucide-react';
import { useHRData } from '@/app/context/hr-data-context';
import { useMemo } from 'react';

interface MonthlyStats {
  month: string;
  attendance: number;
  totalHours: number;
  avgHours: number;
  uniqueEmployees: number;
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload as MonthlyStats;

  return (
    <div className="rounded-xl overflow-hidden bg-[#1d1d1d] shadow-lg border border-border">
      <div className="bg-[#252525] p-3">
        <div className="text-white font-bold mb-2">{data.month}</div>
        <div className="space-y-1 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-foreground flex items-center gap-1">
              <ClipboardList className="w-3 h-3" />
              Attendance:
            </span>
            <span className="text-blue-400 font-semibold">{data.attendance}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Total Hours:
            </span>
            <span className="text-purple-400 font-semibold">
              {Math.floor(data.totalHours)}h {Math.round((data.totalHours % 1) * 60)}m
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-foreground flex items-center gap-1">
              <Users className="w-3 h-3" />
              Employees:
            </span>
            <span className="text-green-400 font-semibold">{data.uniqueEmployees}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-foreground flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Avg Hours:
            </span>
            <span className="text-orange-400 font-semibold">
              {Math.floor(data.avgHours)}h {Math.round((data.avgHours % 1) * 60)}m
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AttendanceChart() {
  const { timesheet } = useHRData();

  const monthlyStats = useMemo<MonthlyStats[]>(() => {
    if (!timesheet || timesheet.length === 0) return [];

    // List of employees to ignore
    const IGNORED_EMPLOYEES = ['Arti', 'Pawan', 'Rakesh'];

    const shouldIgnoreEmployee = (employeeName: string): boolean => {
      if (!employeeName) return true;
      return IGNORED_EMPLOYEES.some(ignored => 
        employeeName.toLowerCase().includes(ignored.toLowerCase())
      ) || employeeName.includes('1');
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

    // Group by month
    const monthlyData: { 
      [key: string]: { 
        count: number; 
        totalHours: number; 
        employees: Set<string> 
      } 
    } = {};

    timesheet.forEach(record => {
      if (!record.Date || !record['Employee Name']) return;
      if (shouldIgnoreEmployee(record['Employee Name'])) return;

      // Parse date (MM/DD/YYYY format)
      const [month, day, year] = record.Date.split('/').map(Number);
      if (!month || !year) return;

      const monthKey = `${year}-${String(month).padStart(2, '0')}`;
      const hours = calculateHours(record['In Time'], record['Out Time']);

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { count: 0, totalHours: 0, employees: new Set() };
      }

      monthlyData[monthKey].count++;
      monthlyData[monthKey].totalHours += hours;
      monthlyData[monthKey].employees.add(record['Employee Name']);
    });

    // Convert to array and format
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return Object.entries(monthlyData)
      .map(([key, data]) => {
        const [year, month] = key.split('-');
        const monthIndex = parseInt(month) - 1;
        
        return {
          month: `${monthNames[monthIndex]} ${year}`,
          attendance: data.count,
          totalHours: data.totalHours,
          avgHours: data.count > 0 ? data.totalHours / data.count : 0,
          uniqueEmployees: data.employees.size,
        };
      })
      .sort((a, b) => {
        // Sort by year and month
        const aMonth = monthNames.indexOf(a.month.split(' ')[0]);
        const bMonth = monthNames.indexOf(b.month.split(' ')[0]);
        const aYear = parseInt(a.month.split(' ')[1]);
        const bYear = parseInt(b.month.split(' ')[1]);
        
        if (aYear !== bYear) return aYear - bYear;
        return aMonth - bMonth;
      });
  }, [timesheet]);

  // Calculate summary stats
  const totalAttendance = monthlyStats.reduce((sum, stat) => sum + stat.attendance, 0);
  const totalHours = monthlyStats.reduce((sum, stat) => sum + stat.totalHours, 0);
  const avgMonthlyAttendance = monthlyStats.length > 0 ? Math.round(totalAttendance / monthlyStats.length) : 0;

  return (
    <div className="w-full p-2 lg:w-2/3">
      <div className="rounded-lg bg-card border border-border p-4 h-80">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-white font-bold flex items-center">
              <ClipboardList className="w-5 h-5 mr-2" />
              Monthly Attendance
            </h3>
            <p className="text-xs text-foreground mt-1">
              Total: {totalAttendance} records • Avg: {avgMonthlyAttendance}/month
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-foreground">Total Hours</div>
            <div className="text-lg font-bold text-purple-400">
              {Math.floor(totalHours)}h {Math.round((totalHours % 1) * 60)}m
            </div>
          </div>
        </div>

        <div className="h-56">
          {monthlyStats.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-foreground">
                <ClipboardList className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <div>No attendance data available</div>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyStats}>
                <defs>
                  <linearGradient id="barGradientAttendance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6B8DE3" />
                    <stop offset="100%" stopColor="#2f49d0" />
                  </linearGradient>
                  <linearGradient id="barGradientHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#7c3aed" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" />
                <XAxis
                  dataKey="month"
                  stroke="#676767"
                  tick={{ fill: '#676767', fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  stroke="#676767" 
                  tick={{ fill: '#676767', fontSize: 12 }} 
                  yAxisId="left"
                />
                <YAxis 
                  stroke="#676767" 
                  tick={{ fill: '#676767', fontSize: 12 }} 
                  yAxisId="right"
                  orientation="right"
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#252525' }} />
                <Bar 
                  dataKey="attendance" 
                  fill="url(#barGradientAttendance)" 
                  radius={[8, 8, 0, 0]} 
                  yAxisId="left"
                  maxBarSize={40}
                />
                <Bar 
                  dataKey="totalHours" 
                  fill="url(#barGradientHours)" 
                  radius={[8, 8, 0, 0]} 
                  yAxisId="right"
                  maxBarSize={40}
                  opacity={0.7}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
