import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  fetchAllHRData,
  calculateHRStats,
  getDepartmentStats,
  getMonthlyAttendanceStats,
  HRStats,
  Employee,
  Leave,
  Attendance,
} from '@/app/services/hr-data-service';

interface HRDataContextType {
  // Raw Data
  employees: Employee[];
  leaves: Leave[];
  birthdays: any[];
  attendance: Attendance[];
  timesheet: any[];
  manualAttendance: Attendance[];
  
  // Computed Stats
  hrStats: HRStats | null;
  departmentStats: { name: string; count: number }[];
  monthlyAttendance: { [key: string]: number };
  
  // State
  loading: boolean;
  syncing: boolean;
  lastSyncTime: Date | null;
  hasData: boolean;
  
  // Actions
  syncData: () => Promise<void>;
}

const HRDataContext = createContext<HRDataContextType | undefined>(undefined);

export function HRDataProvider({ children }: { children: ReactNode }) {
  // Raw Data State
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [birthdays, setBirthdays] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [timesheet, setTimesheet] = useState<any[]>([]);
  const [manualAttendance, setManualAttendance] = useState<Attendance[]>([]);
  
  // Computed Stats
  const [hrStats, setHrStats] = useState<HRStats | null>(null);
  const [departmentStats, setDepartmentStats] = useState<{ name: string; count: number }[]>([]);
  const [monthlyAttendance, setMonthlyAttendance] = useState<{ [key: string]: number }>({});
  
  // Loading States
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [hasData, setHasData] = useState(false);

  const loadData = async () => {
    try {
      console.log('🔄 Loading HR data...');
      const data = await fetchAllHRData();
      
      console.log('📊 Data received:', {
        employees: data.employees.length,
        leaves: data.leaves.length,
        birthdays: data.birthdays.length,
        attendance: data.attendance.length,
        timesheet: data.timesheet.length,
        manualAttendance: data.manualAttendance.length,
      });
      
      // Store raw data
      setEmployees(data.employees);
      setLeaves(data.leaves);
      setBirthdays(data.birthdays);
      setAttendance(data.attendance);
      setTimesheet(data.timesheet);
      setManualAttendance(data.manualAttendance);
      
      // Calculate and store computed stats
      const stats = calculateHRStats({
        employees: data.employees,
        leaves: data.leaves,
        birthdays: data.birthdays,
        attendance: data.attendance,
      });
      
      const deptStats = getDepartmentStats(data.employees);
      const monthlyStats = getMonthlyAttendanceStats(data.attendance);
      
      setHrStats(stats);
      setDepartmentStats(deptStats);
      setMonthlyAttendance(monthlyStats);
      setLastSyncTime(new Date());
      setHasData(true);
      
      console.log('✅ HR data loaded successfully');
    } catch (error) {
      console.error('❌ Error loading HR data:', error);
    }
  };

  // Initial load on mount
  useEffect(() => {
    async function initialLoad() {
      setLoading(true);
      await loadData();
      setLoading(false);
    }
    initialLoad();
  }, []);

  // Manual sync function
  const syncData = async () => {
    setSyncing(true);
    await loadData();
    setSyncing(false);
  };

  const value: HRDataContextType = {
    // Raw Data
    employees,
    leaves,
    birthdays,
    attendance,
    timesheet,
    manualAttendance,
    
    // Computed Stats
    hrStats,
    departmentStats,
    monthlyAttendance,
    
    // State
    loading,
    syncing,
    lastSyncTime,
    hasData,
    
    // Actions
    syncData,
  };

  return (
    <HRDataContext.Provider value={value}>
      {children}
    </HRDataContext.Provider>
  );
}

export function useHRData() {
  const context = useContext(HRDataContext);
  if (context === undefined) {
    throw new Error('useHRData must be used within an HRDataProvider');
  }
  return context;
}