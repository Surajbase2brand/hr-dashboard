import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Award, Eye } from 'lucide-react';
import { fetchAllHRData, Birthday, Employee } from '@/app/services/hr-data-service';

interface EmployeeOfMonth {
  name: string;
  profilePic: string;
  department: string;
  designation: string;
  totalHours: number;
  month: string;
  employeeId: string;
}

export function AddComponent() {
  const navigate = useNavigate();
  const [employeeOfMonth, setEmployeeOfMonth] = useState<EmployeeOfMonth | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEmployeeOfMonth();
  }, []);

  const loadEmployeeOfMonth = async () => {
    try {
      const data = await fetchAllHRData();
      const { hardwork, birthdays, employees, timesheet } = data;

      // Calculate current month's employee with most worked hours from timesheet
      const today = new Date();
      const currentMonth = today.getMonth();
      const currentYear = today.getFullYear();

      // Filter timesheet for current month
      const currentMonthRecords = timesheet.filter(record => {
        if (!record.Date) return false;
        try {
          // API returns dates in MM/DD/YYYY format
          const [month, day, year] = record.Date.split('/').map(Number);
          const recordDate = new Date(year, month - 1, day);
          return recordDate.getMonth() === currentMonth && recordDate.getFullYear() === currentYear;
        } catch {
          return false;
        }
      });

      // Calculate total hours per employee
      const employeeHours: { [key: string]: number } = {};

      currentMonthRecords.forEach(record => {
        const empName = record['Employee Name'];
        if (!empName) return;

        // Ignore specific employees
        const empNameLower = empName.toLowerCase().trim();
        const ignoredNames = ['rakesh', 'pawan', 'arti'];
        
        // Skip if name is in ignored list or contains '1'
        if (ignoredNames.includes(empNameLower) || empName.includes('1')) {
          return;
        }

        const hours = calculateHours(record['In Time'], record['Out Time']);
        if (hours > 0) {
          employeeHours[empName] = (employeeHours[empName] || 0) + hours;
        }
      });

      // Find employee with max hours
      let topEmployee: { name: string; hours: number } | null = null;
      
      Object.entries(employeeHours).forEach(([name, hours]) => {
        if (!topEmployee || hours > topEmployee.hours) {
          topEmployee = { name, hours };
        }
      });

      if (topEmployee) {
        // Find profile pic from birthdays data
        const birthdayRecord = birthdays.find(b => 
          b.Name?.toLowerCase().trim() === topEmployee!.name.toLowerCase().trim()
        );

        // Find employee details from employees data
        const employeeRecord = employees.find(e => 
          e['Full Name']?.toLowerCase().trim() === topEmployee!.name.toLowerCase().trim()
        );

        // Get profile pic URL (from birthday email or use default)
        const profilePic = birthdayRecord?.Email 
          ? `https://i.pravatar.cc/150?u=${encodeURIComponent(birthdayRecord.Email)}`
          : `https://i.pravatar.cc/150?u=${encodeURIComponent(topEmployee.name)}`;

        const monthName = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

        setEmployeeOfMonth({
          name: topEmployee.name,
          profilePic,
          department: employeeRecord?.Department || 'N/A',
          designation: employeeRecord?.Designation || 'Employee',
          totalHours: topEmployee.hours,
          month: monthName,
          employeeId: employeeRecord?.['Unique ID'] || '',
        });
      }

      setLoading(false);
    } catch (error) {
      console.error('Error loading employee of month:', error);
      setLoading(false);
    }
  };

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

  const formatHours = (hours: number): string => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  };

  const handleViewDetails = () => {
    if (employeeOfMonth?.name) {
      navigate(`/employees/${encodeURIComponent(employeeOfMonth.name)}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-foreground">Loading...</div>
      </div>
    );
  }

  if (!employeeOfMonth) {
    return (
      <div>
        <div
          className="w-full h-20 bg-[#181818]"
          style={{
            backgroundImage: "url('https://www.transparenttextures.com/patterns/carbon-fibre.png')",
          }}
        />
        <div
          className="flex flex-col items-center"
          style={{ transform: 'translate(0, -40px)' }}
        >
          <div className="w-20 h-20 rounded-full bg-[#414455] flex items-center justify-center">
            <Award className="w-10 h-10 text-yellow-500" />
          </div>
          <div className="text-white font-bold mt-3">
            No Data Available
          </div>
          <div className="mt-2 text-foreground">No hardwork data available</div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div
        className="w-full h-20 bg-gradient-to-r from-yellow-600 to-yellow-500"
        style={{
          backgroundImage: "url('https://www.transparenttextures.com/patterns/carbon-fibre.png')",
        }}
      />
      <div
        className="flex flex-col items-center pb-4"
        style={{ transform: 'translate(0, -40px)' }}
      >
        {/* Profile Picture with Award Badge */}
        <div className="relative">
          <div className="w-20 h-20 rounded-full border-4 border-yellow-500 bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center">
            <Award className="w-10 h-10 text-white" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center border-2 border-card">
            <Award className="w-5 h-5 text-white" />
          </div>
        </div>

        {/* Employee Info */}
        <div className="text-center mt-3 px-4">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Award className="w-4 h-4 text-yellow-500" />
            <div className="text-xs text-yellow-500 font-semibold uppercase tracking-wide">
              Employee of the Month
            </div>
          </div>
          <div className="text-white font-bold text-lg">
            {employeeOfMonth.name}
          </div>
          <div className="text-sm text-foreground mt-1">
            {employeeOfMonth.designation}
          </div>
          <div className="text-xs text-muted-foreground">
            {employeeOfMonth.department}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-4 px-6 w-full">
          <div className="bg-secondary rounded-lg p-3 border border-border">
            <div className="flex items-center justify-between">
              <div className="text-xs text-foreground">Total Hours</div>
              <div className="text-sm font-bold text-yellow-500">
                {formatHours(employeeOfMonth.totalHours)}
              </div>
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="text-xs text-foreground">Month</div>
              <div className="text-sm font-semibold text-white">
                {employeeOfMonth.month}
              </div>
            </div>
          </div>
        </div>

        {/* View Button */}
        <button
          onClick={handleViewDetails}
          className="flex items-center gap-2 px-6 py-2 mt-4 bg-primary hover:bg-blue-600 transition-colors rounded-lg text-white font-semibold"
        >
          <Eye className="w-4 h-4" />
          View Details
        </button>
      </div>
    </div>
  );
}