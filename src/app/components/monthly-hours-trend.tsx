import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HelpCircle, Calendar, Clock } from 'lucide-react';
import { useHRData } from '@/app/context/hr-data-context';
import { useMemo } from 'react';

interface TrendData {
  month: string;
  totalHours: number;
  avgHoursPerDay: number;
  daysWorked: number;
}

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload || !payload.length) return null;

  const data = payload[0].payload;

  return (
    <div className="rounded-xl overflow-hidden bg-[#1d1d1d] shadow-lg">
      <div className="flex items-center justify-between p-2 text-foreground">
        <div>Working Hours</div>
        <Clock className="w-3 h-3" />
      </div>
      <div className="bg-[#252525] text-center p-3">
        <div className="text-white font-bold">
          {Math.floor(data.totalHours)}h {Math.round((data.totalHours % 1) * 60)}m
        </div>
        <div className="text-foreground text-xs mt-1">
          {data.daysWorked} days worked
        </div>
        <div className="text-foreground text-xs">
          Avg: {Math.floor(data.avgHoursPerDay)}h {Math.round((data.avgHoursPerDay % 1) * 60)}m/day
        </div>
      </div>
    </div>
  );
}

export function MonthlyHoursTrend() {
  const { timesheet } = useHRData();

  const trendData = useMemo<TrendData[]>(() => {
    if (!timesheet || timesheet.length === 0) return [];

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

    // Group by month and calculate stats
    const monthlyStats: { [key: string]: { totalHours: number; days: Set<string> } } = {};

    timesheet.forEach(record => {
      if (!record.Date || !record['Employee Name']) return;

      // Parse date (MM/DD/YYYY format)
      const [month, day, year] = record.Date.split('/').map(Number);
      if (!month || !year) return;

      const monthKey = `${year}-${String(month).padStart(2, '0')}`;
      const hours = calculateHours(record['In Time'], record['Out Time']);

      if (hours > 0) {
        if (!monthlyStats[monthKey]) {
          monthlyStats[monthKey] = { totalHours: 0, days: new Set() };
        }
        monthlyStats[monthKey].totalHours += hours;
        monthlyStats[monthKey].days.add(record.Date);
      }
    });

    // Convert to array and format
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    return Object.entries(monthlyStats)
      .map(([key, stats]) => {
        const [year, month] = key.split('-');
        const monthIndex = parseInt(month) - 1;
        const daysWorked = stats.days.size;
        
        return {
          month: monthNames[monthIndex],
          totalHours: stats.totalHours,
          avgHoursPerDay: daysWorked > 0 ? stats.totalHours / daysWorked : 0,
          daysWorked,
        };
      })
      .sort((a, b) => {
        const aIndex = monthNames.indexOf(a.month);
        const bIndex = monthNames.indexOf(b.month);
        return aIndex - bIndex;
      })
      .slice(-9); // Last 9 months
  }, [timesheet]);

  const dateRange = trendData.length > 0 
    ? `${trendData[0].month} - ${trendData[trendData.length - 1].month}`
    : 'No Data';

  return (
    <div className="flex p-4 h-full flex-col">
      <div>
        <div className="flex items-center">
          <div className="font-bold text-white">Monthly Hours Trend</div>
          <div className="flex-grow" />
          <Calendar className="w-4 h-4 text-foreground" />
          <div className="ml-2 text-foreground">Last {trendData.length} Months</div>
          <div className="ml-6 w-5 h-5 flex justify-center items-center rounded-full bg-muted text-foreground cursor-pointer hover:bg-secondary transition-colors">
            <HelpCircle className="w-3 h-3" />
          </div>
        </div>
        <div className="font-bold ml-5 text-foreground">{dateRange}</div>
      </div>

      <div className="flex-grow mt-4">
        {trendData.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center text-foreground">
              <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <div>No attendance data available</div>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart width={500} height={300} data={trendData}>
              <defs>
                <linearGradient id="paint0_linear_hours" x1="0" y1="0" x2="1" y2="0">
                  <stop stopColor="#6B8DE3" />
                  <stop offset="1" stopColor="#7D1C8D" />
                </linearGradient>
              </defs>
              <CartesianGrid
                horizontal={false}
                strokeWidth="6"
                stroke="#252525"
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                stroke="#676767"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                stroke="#676767"
              />
              <Tooltip content={<CustomTooltip />} cursor={false} />
              <Line
                type="monotone"
                dataKey="totalHours"
                stroke="url(#paint0_linear_hours)"
                strokeWidth="4"
                dot={{ fill: '#6B8DE3', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
