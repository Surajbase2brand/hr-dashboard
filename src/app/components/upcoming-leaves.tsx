import { Calendar, Clock } from 'lucide-react';
import { Leave } from '@/app/services/hr-data-service';

interface UpcomingLeavesProps {
  leaves: Leave[];
}

export function UpcomingLeaves({ leaves }: UpcomingLeavesProps) {
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const getLeaveColor = (leaveType: string) => {
    const type = leaveType.toLowerCase();
    if (type.includes('certain')) return 'bg-green-500';
    if (type.includes('uncertain')) return 'bg-red-500';
    if (type.includes('half')) return 'bg-yellow-500';
    if (type.includes('short')) return 'bg-blue-500';
    return 'bg-purple-500';
  };

  return (
    <div className="w-full p-2 lg:w-1/2">
      <div className="rounded-lg bg-card border border-border p-4 h-80 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold flex items-center">
            <Calendar className="w-5 h-5 mr-2" />
            Upcoming Leaves
          </h3>
          <span className="text-sm text-foreground">{leaves.length} pending</span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3">
          {leaves.length === 0 ? (
            <div className="flex items-center justify-center h-full text-foreground">
              No upcoming leaves
            </div>
          ) : (
            leaves.map((leave, index) => (
              <div
                key={index}
                className="flex items-start p-3 rounded-lg bg-secondary hover:bg-muted transition-colors"
              >
                <div className={`w-2 h-2 rounded-full mt-2 ${getLeaveColor(leave['Type of Leave  '])}`} />
                <div className="ml-3 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-white">
                      {leave['Name & ID '] || 'Unknown'}
                    </div>
                    <div className="text-xs text-foreground">
                      {formatDate(leave['From (Start Date)  '])}
                    </div>
                  </div>
                  <div className="text-sm text-foreground mt-1">
                    {leave['Department']}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {leave['Type of Leave  ']} • {leave['Total leave']} day(s)
                  </div>
                  <div className="text-xs text-foreground mt-1 italic">
                    "{leave['Reason for Leave']}"
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
