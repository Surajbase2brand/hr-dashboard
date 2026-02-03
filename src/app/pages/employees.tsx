import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Sidebar } from '@/app/components/sidebar';
import { useHRData } from '@/app/context/hr-data-context';
import { Employee, Attendance, Leave } from '@/app/services/hr-data-service';
import { Calendar, Search, Menu, Award, Users, Eye, ChevronLeft, ChevronRight, Clock, FileText, AlertTriangle, RefreshCw } from 'lucide-react';

export default function Employees() {
  const navigate = useNavigate();
  const [showSidebar, setShowSidebar] = useState(false);
  const { employees, attendance, leaves, loading, syncing, syncData, lastSyncTime } = useHRData();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [attendancePage, setAttendancePage] = useState(1);
  const [leavePage, setLeavePage] = useState(1);
  
  const ITEMS_PER_PAGE = 10;
  const ATTENDANCE_PER_PAGE = 10;
  const LEAVE_PER_PAGE = 10;

  const handleSync = async () => {
    console.log('🔘 Sync button clicked on Employees page');
    await syncData();
    console.log('✅ Sync completed on Employees page');
  };

  // Calculate hours worked from In Time and Out Time
  const calculateHours = (inTime: string, outTime: string): number => {
    if (!inTime || !outTime) return 0;
    
    try {
      // Parse time in format "HH:MM" or "H:MM"
      const [inHour, inMin] = inTime.split(':').map(Number);
      const [outHour, outMin] = outTime.split(':').map(Number);
      
      const inMinutes = inHour * 60 + inMin;
      const outMinutes = outHour * 60 + outMin;
      
      const diffMinutes = outMinutes - inMinutes;
      return diffMinutes / 60;
    } catch {
      return 0;
    }
  };

  const filteredEmployees = employees.filter(emp => 
    emp['Full Name']?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.Department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.Designation?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const displayedEmployees = filteredEmployees.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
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
                  <div className="text-3xl font-bold text-white">Employees</div>
                  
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
                className="block sm:hidden p-2"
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
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-2 pr-2 block w-full rounded-lg bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="search employees..."
              />
            </div>
          </div>

          {/* Stats Card */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-foreground mb-1">Total Employees</div>
                  <div className="text-4xl font-bold text-white">{employees.length}</div>
                  <div className="text-xs text-muted-foreground mt-1">Active employees</div>
                </div>
                <div className="w-16 h-16 rounded-lg flex items-center justify-center bg-[#6B8DE3]">
                  <Users className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Employee Table */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Employee List</h2>
                <div className="text-sm text-foreground">
                  Showing {displayedEmployees.length} of {filteredEmployees.length} employees
                </div>
              </div>

              {loading ? (
                <div className="p-8 text-center text-foreground">Loading employees...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-secondary">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Employee ID
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Designation
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Department
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Phone
                        </th>
                        <th className="px-4 py-3 text-center text-xs font-bold text-foreground uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {displayedEmployees.map((employee, index) => (
                        <tr
                          key={index}
                          className="hover:bg-secondary transition-colors"
                        >
                          <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">
                            {employee['Unique ID'] || 'N/A'}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                            {employee['Full Name'] || 'N/A'}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                            {employee.Designation || 'N/A'}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                            <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-[#6B8DE3] text-white">
                              {employee.Department || 'N/A'}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                            {employee['Phone number'] || 'N/A'}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-center text-sm">
                            <button
                              onClick={() => navigate(`/employees/${employee['Unique ID']}`)}
                              className="inline-flex items-center px-3 py-1.5 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {!loading && filteredEmployees.length > ITEMS_PER_PAGE && (
                <div className="p-4 border-t border-border flex items-center justify-between">
                  <div className="text-sm text-foreground">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="inline-flex items-center px-3 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground"
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Previous
                    </button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        // Show first, last, current, and pages around current
                        const showPage = 
                          page === 1 || 
                          page === totalPages || 
                          (page >= currentPage - 1 && page <= currentPage + 1);
                        
                        const showEllipsis = 
                          (page === currentPage - 2 && currentPage > 3) ||
                          (page === currentPage + 2 && currentPage < totalPages - 2);

                        if (showEllipsis) {
                          return (
                            <span key={page} className="px-2 text-foreground">
                              ...
                            </span>
                          );
                        }

                        if (!showPage) return null;

                        return (
                          <button
                            key={page}
                            onClick={() => goToPage(page)}
                            className={`px-3 py-2 rounded-lg transition-colors ${
                              currentPage === page
                                ? 'bg-primary text-white font-bold'
                                : 'bg-secondary hover:bg-muted text-foreground'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="inline-flex items-center px-3 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground"
                    >
                      Next
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Attendance Table */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <Clock className="w-5 h-5 mr-2" />
                  Attendance Records
                </h2>
                <div className="text-sm text-foreground">
                  Total: {attendance.length} records
                </div>
              </div>

              {loading ? (
                <div className="p-8 text-center text-foreground">Loading attendance...</div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-secondary">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            Employee Name
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            Department
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            In Time
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            Out Time
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            Hours
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {attendance.slice((attendancePage - 1) * ATTENDANCE_PER_PAGE, attendancePage * ATTENDANCE_PER_PAGE).map((record, index) => {
                          const hours = calculateHours(record['In Time'], record['Out Time']);
                          const isLessThan9Hours = hours > 0 && hours < 9;

                          return (
                            <tr
                              key={index}
                              className="hover:bg-secondary transition-colors"
                            >
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                                {record.Date || 'N/A'}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">
                                {record['Employee Name'] || 'N/A'}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                                {record['Depart.'] || 'N/A'}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                                {record['In Time'] || 'N/A'}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                                {record['Out Time'] || 'N/A'}
                              </td>
                              <td className="px-4 py-4 whitespace-nowrap text-sm">
                                {hours > 0 ? (
                                  <div className="flex items-center gap-2">
                                    <span className={isLessThan9Hours ? 'text-red-500 font-semibold' : 'text-foreground'}>
                                      {hours.toFixed(2)}h
                                    </span>
                                    {isLessThan9Hours && (
                                      <span className="inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full bg-red-500/20 text-red-500">
                                        <AlertTriangle className="w-3 h-3 mr-1" />
                                        Low
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-muted-foreground">N/A</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {attendance.length > ATTENDANCE_PER_PAGE && (
                    <div className="p-4 border-t border-border flex items-center justify-center gap-2">
                      <button
                        onClick={() => setAttendancePage(Math.max(1, attendancePage - 1))}
                        disabled={attendancePage === 1}
                        className="inline-flex items-center px-3 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground"
                      >
                        <ChevronLeft className="w-4 h-4 mr-1" />
                        Previous
                      </button>
                      <span className="text-sm text-foreground">
                        Page {attendancePage} of {Math.ceil(attendance.length / ATTENDANCE_PER_PAGE)}
                      </span>
                      <button
                        onClick={() => setAttendancePage(Math.min(Math.ceil(attendance.length / ATTENDANCE_PER_PAGE), attendancePage + 1))}
                        disabled={attendancePage === Math.ceil(attendance.length / ATTENDANCE_PER_PAGE)}
                        className="inline-flex items-center px-3 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground"
                      >
                        Next
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Leaves Table */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-xl font-bold text-white flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Leave Records
                </h2>
                <div className="text-sm text-foreground">
                  Total: {leaves.length} leaves
                </div>
              </div>

              {loading ? (
                <div className="p-8 text-center text-foreground">Loading leaves...</div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-secondary">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            Employee
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            Department
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            From Date
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            To Date
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            Leave Type
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                            Total Days
                          </th>
                          <th className="px-4 py-3 text-center text-xs font-bold text-foreground uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {leaves.slice((leavePage - 1) * LEAVE_PER_PAGE, leavePage * LEAVE_PER_PAGE).map((leave, index) => (
                          <tr
                            key={index}
                            className="hover:bg-secondary transition-colors"
                          >
                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">
                              {leave['Name & ID '] || 'N/A'}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                              {leave.Department || 'N/A'}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                              {leave['From (Start Date)  '] || 'N/A'}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                              {leave['To (End Date)  '] || 'N/A'}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm">
                              <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-[#f7b91c] text-white">
                                {leave['Type of Leave  '] || 'N/A'}
                              </span>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                              {leave['Total leave'] || 'N/A'} days
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-center text-sm">
                              <button
                                onClick={() => {
                                  // Show leave details modal or navigate to details page
                                  alert(`Leave Details:\n\nEmployee: ${leave['Name & ID ']}\nType: ${leave['Type of Leave  ']}\nFrom: ${leave['From (Start Date)  ']}\nTo: ${leave['To (End Date)  ']}\nTotal Days: ${leave['Total leave']}\nReason: ${leave['Reason for Leave'] || 'N/A'}`);
                                }}
                                className="inline-flex items-center px-3 py-1.5 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors"
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {leaves.length > LEAVE_PER_PAGE && (
                    <div className="p-4 border-t border-border flex items-center justify-center gap-2">
                      <button
                        onClick={() => setLeavePage(Math.max(1, leavePage - 1))}
                        disabled={leavePage === 1}
                        className="inline-flex items-center px-3 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground"
                      >
                        <ChevronLeft className="w-4 h-4 mr-1" />
                        Previous
                      </button>
                      <span className="text-sm text-foreground">
                        Page {leavePage} of {Math.ceil(leaves.length / LEAVE_PER_PAGE)}
                      </span>
                      <button
                        onClick={() => setLeavePage(Math.min(Math.ceil(leaves.length / LEAVE_PER_PAGE), leavePage + 1))}
                        disabled={leavePage === Math.ceil(leaves.length / LEAVE_PER_PAGE)}
                        className="inline-flex items-center px-3 py-2 bg-primary/20 hover:bg-primary/30 text-primary rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground"
                      >
                        Next
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}