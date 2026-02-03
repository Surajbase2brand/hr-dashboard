import { ChevronRight, Briefcase } from 'lucide-react';
import { useHRData } from '@/app/context/hr-data-context';
import { useMemo } from 'react';
import { useNavigate } from 'react-router';

interface LeaveTypeData {
  type: string;
  count: number;
  color: string;
  bgColor: string;
  percentage: number;
}

const leaveColors: { [key: string]: { color: string; bgColor: string } } = {
  'Sick Leave': { color: '#ef4444', bgColor: '#991b1b' },
  'Casual Leave': { color: '#3b82f6', bgColor: '#1e3a8a' },
  'Paid Leave': { color: '#10b981', bgColor: '#065f46' },
  'Unpaid Leave': { color: '#f59e0b', bgColor: '#92400e' },
  'Half Day': { color: '#8b5cf6', bgColor: '#5b21b6' },
  'Short Leave': { color: '#06b6d4', bgColor: '#164e63' },
  'Work From Home': { color: '#ec4899', bgColor: '#831843' },
  'Other': { color: '#6b7280', bgColor: '#374151' },
};

export function LeaveDistribution() {
  const { leaves } = useHRData();
  const navigate = useNavigate();

  const leaveStats = useMemo<LeaveTypeData[]>(() => {
    if (!leaves || leaves.length === 0) return [];

    // Count leaves by type
    const typeCounts: { [key: string]: number } = {};
    let totalLeaves = 0;

    leaves.forEach(leave => {
      const leaveType = leave['Type of Leave  ']?.trim() || 'Other';
      typeCounts[leaveType] = (typeCounts[leaveType] || 0) + 1;
      totalLeaves++;
    });

    // Convert to array and calculate percentages
    return Object.entries(typeCounts)
      .map(([type, count]) => {
        const colorScheme = leaveColors[type] || leaveColors['Other'];
        return {
          type,
          count,
          color: colorScheme.color,
          bgColor: colorScheme.bgColor,
          percentage: (count / totalLeaves) * 100,
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 4); // Top 4 leave types
  }, [leaves]);

  const totalLeaves = leaveStats.reduce((sum, stat) => sum + stat.count, 0);

  return (
    <div className="p-4 h-full">
      <div className="flex justify-between items-center">
        <div className="text-white font-bold">Leave Distribution</div>
        <button className="w-2 h-2 hover:opacity-70">
          <svg viewBox="0 0 16 4" fill="currentColor" className="text-foreground">
            <circle cx="2" cy="2" r="2" />
            <circle cx="8" cy="2" r="2" />
            <circle cx="14" cy="2" r="2" />
          </svg>
        </button>
      </div>
      <div className="mt-3 text-foreground">
        {totalLeaves > 0 ? `Total: ${totalLeaves} leaves` : 'No leaves recorded'}
      </div>

      {leaveStats.length === 0 ? (
        <div className="flex-grow flex items-center justify-center h-48">
          <div className="text-center text-foreground">
            <Briefcase className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <div>No leave data available</div>
          </div>
        </div>
      ) : (
        <>
          {leaveStats.map(({ type, count, color, bgColor, percentage }) => (
            <div className="flex items-center mt-3" key={type}>
              <div
                className="w-2 h-2 rounded-full"
                style={{ background: color }}
              />
              <div className="ml-2 text-sm" style={{ color }}>
                {type}
              </div>
              <div className="flex-grow" />
              <div className="text-sm font-semibold" style={{ color }}>
                {count}
              </div>
              <div
                className="ml-2 w-12 border-b-2"
                style={{ borderColor: '#696969' }}
              />
              <div className="ml-2 h-8">
                <div
                  className="w-20 h-28 rounded-lg overflow-hidden relative"
                  style={{ background: bgColor }}
                >
                  <div 
                    className="absolute bottom-0 left-0 right-0 transition-all duration-500"
                    style={{ 
                      height: `${Math.min(percentage, 100)}%`,
                      background: color,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}

          <button 
            className="flex mt-3 px-3 items-center bg-[#1e1e1e] hover:bg-[#252525] transition-colors rounded-xl w-36 h-12"
            onClick={() => navigate('/leaves')}
          >
            <div className="text-foreground">Details</div>
            <ChevronRight className="ml-auto w-4 h-4 text-foreground" />
          </button>
        </>
      )}
    </div>
  );
}
