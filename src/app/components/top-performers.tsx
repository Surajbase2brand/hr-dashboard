import { Award, TrendingUp, Eye } from 'lucide-react';
import { useHRData } from '@/app/context/hr-data-context';
import { useMemo } from 'react';
import { useNavigate } from 'react-router';

interface PerformerData {
  name: string;
  totalHours: number;
  rank: number;
}

export function TopPerformers() {
  const { timesheet } = useHRData();
  const navigate = useNavigate();

  const topPerformers = useMemo<PerformerData[]>(() => {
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

    // Get current month data
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    // Calculate total hours per employee for current month
    const employeeHours: { [key: string]: number } = {};

    timesheet.forEach(record => {
      if (!record.Date || !record['Employee Name']) return;
      if (shouldIgnoreEmployee(record['Employee Name'])) return;

      // Parse date (MM/DD/YYYY format)
      const [month, day, year] = record.Date.split('/').map(Number);
      if (!month || !year) return;

      const recordDate = new Date(year, month - 1, day);
      
      // Filter for current month
      if (recordDate.getMonth() === currentMonth && recordDate.getFullYear() === currentYear) {
        const hours = calculateHours(record['In Time'], record['Out Time']);
        if (hours > 0) {
          employeeHours[record['Employee Name']] = (employeeHours[record['Employee Name']] || 0) + hours;
        }
      }
    });

    // Sort and get top 4
    return Object.entries(employeeHours)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, hours], index) => ({
        name,
        totalHours: hours,
        rank: index + 1,
      }));
  }, [timesheet]);

  const formatHours = (hours: number): string => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  };

  const handleViewEmployee = (name: string) => {
    navigate(`/employees/${encodeURIComponent(name)}`);
  };

  return (
    <div className="flex p-4 flex-col h-full">
      <div className="flex justify-between items-center">
        <div className="text-white font-bold">Top Performers</div>
        <Award className="w-5 h-5 text-yellow-500" />
      </div>
      <div className="text-foreground">Current month leaders</div>

      {topPerformers.length === 0 ? (
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center text-foreground">
            <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <div>No data available</div>
          </div>
        </div>
      ) : (
        <>
          {topPerformers.map(({ name, totalHours, rank }) => (
            <div 
              className="flex items-center mt-3 hover:bg-secondary/50 p-2 rounded-lg transition-colors cursor-pointer group" 
              key={name}
              onClick={() => handleViewEmployee(name)}
            >
              <div className={`text-lg font-bold ${rank === 1 ? 'text-yellow-500' : 'text-foreground'}`}>
                {rank}
              </div>
              <div className="ml-2 text-2xl">{rank === 1 ? '🏆' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '⭐'}</div>
              <div className="ml-2 text-white font-medium">{name}</div>
              <div className="flex-grow" />
              <div className={`font-bold ${rank === 1 ? 'text-yellow-500' : 'text-foreground'}`}>
                {formatHours(totalHours)}
              </div>
              <TrendingUp className="w-4 h-4 mx-3 text-green-500" />
              <Eye className="w-4 h-4 text-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))}

          <div className="flex-grow" />
          <div className="flex justify-center mt-4">
            <button 
              className="text-foreground hover:text-white transition-colors"
              onClick={() => navigate('/attendance')}
            >
              View All Stats
            </button>
          </div>
        </>
      )}
    </div>
  );
}
