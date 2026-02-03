import { useState, useEffect } from 'react';
import { Sidebar } from '@/app/components/sidebar';
import { StatsCard } from '@/app/components/stats-card';
import { UpcomingLeaves } from '@/app/components/upcoming-leaves';
import { UpcomingBirthdays } from '@/app/components/upcoming-birthdays';
import { DepartmentStats } from '@/app/components/department-stats';
import { AttendanceChart } from '@/app/components/attendance-chart';
import { MonthlyHoursTrend } from '@/app/components/monthly-hours-trend';
import { TopPerformers } from '@/app/components/top-performers';
import { LeaveDistribution } from '@/app/components/leave-distribution';
import { AttendanceRate } from '@/app/components/attendance-rate';
import { AddComponent } from '@/app/components/add-component';
import { LoadingDots } from '@/app/components/loading-dots';
import { TodayTaskStatus } from '@/app/components/today-task-status';
import { useHRData } from '@/app/context/hr-data-context';
import { Calendar, Search, Menu, Users, Calendar as CalendarIcon, FileText, Clock, RefreshCw } from 'lucide-react';

export default function Dashboard() {
  const [showSidebar, setShowSidebar] = useState(false);
  const { hrStats, departmentStats, monthlyAttendance, loading, syncing, syncData, lastSyncTime } = useHRData();

  const handleSync = async () => {
    console.log('🔘 Sync button clicked');
    await syncData();
    console.log('✅ Sync completed');
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar
        onSidebarHide={() => setShowSidebar(false)}
        showSidebar={showSidebar}
      />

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
                  <div className="text-3xl font-bold text-white">HR Dashboard</div>
                  
                  {/* Sync Button */}
                  <button
                    onClick={handleSync}
                    disabled={syncing}
                    className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-blue-600 disabled:bg-gray-600 text-white rounded-lg transition-colors text-sm font-semibold"
                    title={lastSyncTime ? `Last synced: ${lastSyncTime.toLocaleTimeString()}` : 'Sync data'}
                  >
                    <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">
                      {syncing ? 'Syncing...' : lastSyncTime ? 'Sync Again' : 'Sync'}
                    </span>
                  </button>
                </div>
                <div className="flex items-center mt-1">
                  <Calendar className="w-3 h-3 text-foreground" />
                  <div className="ml-2 text-foreground">
                    {new Date().toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </div>
              <button
                className="block sm:hidden"
                onClick={() => setShowSidebar(true)}
              >
                <Menu className="w-6 h-6 text-foreground" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="w-full sm:w-56 mt-4 sm:mt-0 relative">
              <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-foreground" />
              <input
                type="text"
                className="pl-12 py-2 pr-2 block w-full rounded-lg bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="search employees..."
              />
            </div>
          </div>

          {loading ? (
            <div className="w-full flex items-center justify-center h-64">
              <LoadingDots />
            </div>
          ) : (
            <>
              {/* Stats Cards */}
              {hrStats && (
                <>
                  <StatsCard
                    title="Total Employees"
                    count={hrStats.totalEmployees}
                    icon={Users}
                    color="#6B8DE3"
                    subtitle="Active employees"
                  />
                  <StatsCard
                    title="Total Attendance"
                    count={hrStats.totalAttendance}
                    icon={Clock}
                    color="#2f49d0"
                    subtitle="Records in 2026"
                  />
                  <StatsCard
                    title="Total Leaves"
                    count={hrStats.totalLeaves}
                    icon={CalendarIcon}
                    color="#f7b91c"
                    subtitle="All time leaves"
                  />
                  <StatsCard
                    title="Birthdays"
                    count={hrStats.totalBirthdays}
                    icon={FileText}
                    color="#10b981"
                    subtitle="Employee birthdays"
                  />
                </>
              )}

              {/* Upcoming Leaves and Birthdays */}
              {hrStats && (
                <>
                  <UpcomingLeaves leaves={hrStats.upcomingLeaves} />
                  <UpcomingBirthdays birthdays={hrStats.upcomingBirthdays} />
                </>
              )}

              {/* Department Stats and Attendance Chart */}
              <DepartmentStats departments={departmentStats} />
              <AttendanceChart />

              {/* Today's Task Status - Extended Height */}
              <div className="w-full p-2 lg:w-1/3">
                <div className="rounded-lg bg-card border border-border lg:h-[640px] h-80">
                  <TodayTaskStatus />
                </div>
              </div>

              {/* Right Section with Monthly Hours and 3 widgets */}
              <div className="w-full p-2 lg:w-2/3">
                <div className="flex flex-col gap-2">
                  {/* Monthly Hours Trend */}
                  <div className="rounded-lg bg-card border border-border h-80">
                    <MonthlyHoursTrend />
                  </div>

                  {/* Top Performers, Leave Distribution, Attendance Rate in a row */}
                  <div className="flex flex-wrap lg:flex-nowrap gap-2">
                    <div className="w-full lg:w-1/3">
                      <div className="rounded-lg bg-card border border-border h-80">
                        <TopPerformers />
                      </div>
                    </div>

                    <div className="w-full lg:w-1/3">
                      <div className="rounded-lg bg-card border border-border h-80">
                        <LeaveDistribution />
                      </div>
                    </div>

                    <div className="w-full lg:w-1/3">
                      <div className="rounded-lg bg-card border border-border h-80">
                        <AttendanceRate />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Add Component */}
              <div className="w-full p-2 lg:w-1/3">
                <div className="rounded-lg bg-card border border-border overflow-hidden h-80">
                  <AddComponent />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}