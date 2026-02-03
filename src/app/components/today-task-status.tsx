import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

interface TaskStatus {
  Name: string;
  Status: string;
  "Submitted At"?: string; // Format: "2026-02-03 10:57:18"
}

export function TodayTaskStatus() {
  const [taskData, setTaskData] = useState<TaskStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTaskStatus() {
      try {
        setLoading(true);
        const response = await fetch(
          'https://opensheet.elk.sh/1-gwpRecnhDRUOwYFlOnq-MR0zjbn1QMNoJGrUVfXWoc/todaystatus'
        );
        const data = await response.json();
        console.log('✅ Task Status Data:', data);
        
        // Filter for today's date (2/3/2026)
        const today = new Date();
        const todayStr = `${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}`;
        
        // For now, show all data since it's today's data
        setTaskData(data || []);
      } catch (error) {
        console.error('❌ Error fetching task status:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchTaskStatus();
  }, []);

  const submittedCount = taskData.filter(item => item.Status === 'Submit').length;
  const pendingCount = taskData.filter(item => item.Status === 'Pending').length;
  const totalCount = taskData.length;
  const submissionRate = totalCount > 0 ? Math.round((submittedCount / totalCount) * 100) : 0;

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <div className="text-foreground text-sm">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-white">Today's Task Status</h3>
          <p className="text-xs text-foreground mt-1">Daily task submission tracking</p>
        </div>
        <div className="p-2 rounded-lg bg-primary/20">
          <Clock className="w-5 h-5 text-primary" />
        </div>
      </div>

      {/* Stats Summary */}
      <div className="px-4 py-3 border-b border-border bg-secondary/20">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-white">{totalCount}</div>
            <div className="text-xs text-foreground mt-1">Total</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">{submittedCount}</div>
            <div className="text-xs text-foreground mt-1">Submitted</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-400">{pendingCount}</div>
            <div className="text-xs text-foreground mt-1">Pending</div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-center gap-2">
          <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
            <div 
              className="bg-primary h-full transition-all duration-500"
              style={{ width: `${submissionRate}%` }}
            />
          </div>
          <span className="text-sm font-semibold text-primary">{submissionRate}%</span>
        </div>
      </div>

      {/* Scrollable List */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-1.5">
          {taskData.map((item, index) => {
            // Parse "Submitted At" timestamp: "2026-02-03 10:57:18"
            let isLateSubmission = false;
            let displayTime = '';
            let displayDate = '';
            
            if (item.Status === 'Submit' && item["Submitted At"]) {
              const timestamp = item["Submitted At"];
              
              // Parse timestamp: "2026-02-03 10:57:18"
              const parts = timestamp.split(' ');
              if (parts.length === 2) {
                const datePart = parts[0]; // "2026-02-03"
                const timePart = parts[1]; // "10:57:18"
                
                // Parse date
                const dateComponents = datePart.split('-');
                if (dateComponents.length === 3) {
                  const month = parseInt(dateComponents[1]);
                  const day = parseInt(dateComponents[2]);
                  displayDate = `${month}/${day}/${dateComponents[0]}`;
                }
                
                // Parse time
                const timeComponents = timePart.split(':');
                if (timeComponents.length === 3) {
                  let hours = parseInt(timeComponents[0]);
                  const minutes = timeComponents[1];
                  
                  // Check if after 12 PM (hours >= 12 in 24-hour format)
                  isLateSubmission = hours >= 12;
                  
                  // Convert to 12-hour format for display
                  const period = hours >= 12 ? 'PM' : 'AM';
                  const displayHours = hours > 12 ? hours - 12 : (hours === 0 ? 12 : hours);
                  displayTime = `${displayHours}:${minutes} ${period}`;
                }
              }
            } else if (item.Status === 'Pending') {
              // For pending, just show today's date
              const today = new Date();
              displayDate = `${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}`;
            }
            
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.03 }}
                className="mb-1 p-2 rounded-lg bg-secondary/30 border border-border hover:bg-secondary/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 flex-1">
                    <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-white">
                      {item.Name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-white truncate">
                        {item.Name}
                      </div>
                      <div className="text-[10px] text-foreground">
                        {displayDate}
                        {displayTime && (
                          <span className="ml-1 text-primary">• {displayTime}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div>
                    {item.Status === 'Submit' ? (
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        isLateSubmission 
                          ? 'bg-red-500/20 text-red-400' 
                          : 'bg-green-500/20 text-green-400'
                      }`}>
                        <CheckCircle className="w-2.5 h-2.5 mr-1" />
                        {displayTime || 'Submit'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-500/20 text-red-400">
                        <XCircle className="w-2.5 h-2.5 mr-1" />
                        Pending
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}