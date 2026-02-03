import { motion } from 'motion/react';
import { useHRData } from '@/app/context/hr-data-context';
import { useMemo } from 'react';
import { Clock } from 'lucide-react';

const map = (value: number, sMin: number, sMax: number, dMin: number, dMax: number) => {
  return dMin + ((value - sMin) / (sMax - sMin)) * (dMax - dMin);
};

const pi = Math.PI;
const tau = 2 * pi;

export function AttendanceRate() {
  const { timesheet, employees } = useHRData();

  const { percentage, dashOffset } = useMemo(() => {
    if (!timesheet || timesheet.length === 0 || !employees || employees.length === 0) {
      return { percentage: 0, dashOffset: 785.4 };
    }

    // List of employees to ignore
    const IGNORED_EMPLOYEES = ['Arti', 'Pawan', 'Rakesh'];

    const shouldIgnoreEmployee = (employeeName: string): boolean => {
      if (!employeeName) return true;
      return IGNORED_EMPLOYEES.some(ignored => 
        employeeName.toLowerCase().includes(ignored.toLowerCase())
      ) || employeeName.includes('1');
    };

    // Get current month
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    // Calculate working days in current month (excluding weekends)
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    let workingDays = 0;
    
    for (let day = 1; day <= today.getDate(); day++) {
      const date = new Date(currentYear, currentMonth, day);
      const dayOfWeek = date.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday or Saturday
        workingDays++;
      }
    }

    // Count unique employee-day combinations
    const attendanceSet = new Set<string>();

    timesheet.forEach(record => {
      if (!record.Date || !record['Employee Name']) return;
      if (shouldIgnoreEmployee(record['Employee Name'])) return;

      // Parse date (MM/DD/YYYY format)
      const [month, day, year] = record.Date.split('/').map(Number);
      if (!month || !year) return;

      const recordDate = new Date(year, month - 1, day);
      
      // Filter for current month and up to today
      if (recordDate.getMonth() === currentMonth && 
          recordDate.getFullYear() === currentYear &&
          recordDate <= today) {
        const key = `${record['Employee Name']}-${record.Date}`;
        attendanceSet.add(key);
      }
    });

    // Count valid employees (excluding ignored ones)
    const validEmployees = employees.filter(emp => 
      !shouldIgnoreEmployee(emp['Full Name'])
    ).length;

    // Calculate percentage
    const totalPossibleAttendance = validEmployees * workingDays;
    const actualAttendance = attendanceSet.size;
    const attendancePercentage = totalPossibleAttendance > 0 
      ? (actualAttendance / totalPossibleAttendance) * 100 
      : 0;

    // Calculate dash offset for the gauge (785.4 is the full arc length)
    const offset = 785.4 - (attendancePercentage / 100) * 785.4;

    return {
      percentage: Math.min(Math.round(attendancePercentage * 100) / 100, 100),
      dashOffset: offset,
    };
  }, [timesheet, employees]);

  return (
    <div className="p-4 h-full">
      <div className="flex justify-between items-center">
        <div className="text-white font-bold">Attendance Rate</div>
        <button className="w-2 h-2 hover:opacity-70">
          <svg viewBox="0 0 16 4" fill="currentColor" className="text-foreground">
            <circle cx="2" cy="2" r="2" />
            <circle cx="8" cy="2" r="2" />
            <circle cx="14" cy="2" r="2" />
          </svg>
        </button>
      </div>
      <div className="mt-3 text-foreground">Current month</div>

      <div className="flex justify-center">
        <svg
          viewBox="0 0 700 380"
          fill="none"
          width="300"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M100 350C100 283.696 126.339 220.107 173.223 173.223C220.107 126.339 283.696 100 350 100C416.304 100 479.893 126.339 526.777 173.223C573.661 220.107 600 283.696 600 350"
            stroke="#2d2d2d"
            strokeWidth="40"
            strokeLinecap="round"
          />
          <motion.path
            d="M100 350C100 283.696 126.339 220.107 173.223 173.223C220.107 126.339 283.696 100 350 100C416.304 100 479.893 126.339 526.777 173.223C573.661 220.107 600 283.696 600 350"
            stroke={percentage >= 80 ? '#10b981' : percentage >= 60 ? '#3b82f6' : '#f59e0b'}
            strokeWidth="40"
            strokeLinecap="round"
            strokeDasharray="785.4"
            strokeDashoffset={dashOffset}
            initial={{ strokeDashoffset: 785.4 }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 2, ease: "easeOut" }}
          />

          <motion.circle
            cx={350 + 250 * Math.cos(map(dashOffset, 785.4, 0, pi, tau))}
            cy={350 + 250 * Math.sin(map(dashOffset, 785.4, 0, pi, tau))}
            r="12"
            fill="#fff"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          />

          {/* Small dots along the arc */}
          {Array.from({ length: 16 }).map((_, i) => {
            const angle = pi + (i / 15) * pi;
            const x = 350 + 250 * Math.cos(angle);
            const y = 350 + 250 * Math.sin(angle);
            const dotColor = percentage >= 80 ? '#10b981' : percentage >= 60 ? '#3b82f6' : '#f59e0b';
            return <circle key={i} cx={x} cy={y} r="5" fill={dotColor} />;
          })}

          {/* Clock Icon */}
          <g transform="translate(300, 240)">
            <circle cx="49.292" cy="50.708" r="84.292" fill="white" />
            <circle cx="49.292" cy="50.708" r="67.584" fill="#D2D6E7" />
            <circle cx="47.167" cy="50" r="53.833" fill={percentage >= 80 ? '#10b981' : percentage >= 60 ? '#3b82f6' : '#f59e0b'} />
            {/* Clock hands */}
            <line x1="47" y1="50" x2="47" y2="30" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <line x1="47" y1="50" x2="60" y2="50" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <circle cx="47" cy="50" r="3" fill="white" />
          </g>
        </svg>
      </div>

      <div className="flex justify-center">
        <div className="flex justify-between mt-2" style={{ width: '300px' }}>
          <div className="text-foreground" style={{ width: '50px', paddingLeft: '16px' }}>
            0%
          </div>
          <div style={{ width: '150px', textAlign: 'center' }}>
            <div className={`font-bold text-lg ${percentage >= 80 ? 'text-green-500' : percentage >= 60 ? 'text-blue-500' : 'text-orange-500'}`}>
              {percentage.toFixed(2)}%
            </div>
            <div className="text-foreground">Overall Attendance</div>
          </div>
          <div className="text-foreground" style={{ width: '50px' }}>
            100%
          </div>
        </div>
      </div>
    </div>
  );
}
