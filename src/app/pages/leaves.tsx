import { useState, useEffect } from 'react';
import { Sidebar } from '@/app/components/sidebar';
import { fetchAllHRData, Leave } from '@/app/services/hr-data-service';
import { Calendar, Search, Menu, Award, FileText, ChevronLeft, ChevronRight, Eye, X, Filter, Download } from 'lucide-react';

export default function Leaves() {
  const [showSidebar, setShowSidebar] = useState(false);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLeave, setSelectedLeave] = useState<Leave | null>(null);
  const [selectedLeaveType, setSelectedLeaveType] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [customStartDate, setCustomStartDate] = useState<string>('');
  const [customEndDate, setCustomEndDate] = useState<string>('');
  
  const ITEMS_PER_PAGE = 15;

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = await fetchAllHRData();
        setLeaves(data.leaves);
      } catch (error) {
        console.error('Error loading leaves:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Get unique leave types
  const leaveTypes = ['All', ...Array.from(new Set(leaves.map(leave => leave['Type of Leave  ']).filter(Boolean)))];

  // Helper function to check if a date falls within a range
  const isDateInRange = (dateStr: string, rangeType: string, customStart?: string, customEnd?: string): boolean => {
    if (!dateStr) return true;
    
    try {
      const leaveDate = new Date(dateStr);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      switch (rangeType) {
        case 'all':
          return true;
        
        case 'today': {
          const todayEnd = new Date(today);
          todayEnd.setHours(23, 59, 59, 999);
          return leaveDate >= today && leaveDate <= todayEnd;
        }
        
        case 'yesterday': {
          const yesterday = new Date(today);
          yesterday.setDate(yesterday.getDate() - 1);
          const yesterdayEnd = new Date(yesterday);
          yesterdayEnd.setHours(23, 59, 59, 999);
          return leaveDate >= yesterday && leaveDate <= yesterdayEnd;
        }
        
        case 'last7days': {
          const sevenDaysAgo = new Date(today);
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          return leaveDate >= sevenDaysAgo && leaveDate <= today;
        }
        
        case 'last30days': {
          const thirtyDaysAgo = new Date(today);
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          return leaveDate >= thirtyDaysAgo && leaveDate <= today;
        }
        
        case 'custom': {
          if (!customStart || !customEnd) return true;
          const startDate = new Date(customStart);
          const endDate = new Date(customEnd);
          endDate.setHours(23, 59, 59, 999);
          return leaveDate >= startDate && leaveDate <= endDate;
        }
        
        default:
          return true;
      }
    } catch {
      return true;
    }
  };

  const filteredLeaves = leaves.filter(leave => {
    const matchesSearch = 
      leave['Name & ID ']?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      leave.Department?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      leave['Type of Leave  ']?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = selectedLeaveType === 'All' || leave['Type of Leave  '] === selectedLeaveType;
    
    const matchesDate = isDateInRange(
      leave['From (Start Date)  '], 
      dateFilter, 
      customStartDate, 
      customEndDate
    );
    
    return matchesSearch && matchesType && matchesDate;
  });

  const totalPages = Math.ceil(filteredLeaves.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const displayedLeaves = filteredLeaves.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  // Calculate total leave days
  const totalLeaveDays = leaves.reduce((sum, leave) => {
    const days = parseInt(leave['Total leave']) || 0;
    return sum + days;
  }, 0);

  // Calculate filtered leave count (date-based)
  const filteredLeaveCount = filteredLeaves.reduce((sum, leave) => {
    const days = parseInt(leave['Total leave']) || 0;
    return sum + days;
  }, 0);

  // Calculate this month's leaves
  const thisMonthLeaves = leaves.filter(leave => {
    const leaveDate = leave['From (Start Date)  '];
    if (!leaveDate) return false;
    try {
      const date = new Date(leaveDate);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    } catch {
      return false;
    }
  }).reduce((sum, leave) => {
    const days = parseInt(leave['Total leave']) || 0;
    return sum + days;
  }, 0);

  // Calculate today's leaves
  const todayLeaves = leaves.filter(leave => {
    const leaveDate = leave['From (Start Date)  '];
    if (!leaveDate) return false;
    try {
      const date = new Date(leaveDate);
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      date.setHours(0, 0, 0, 0);
      return date.getTime() === now.getTime();
    } catch {
      return false;
    }
  }).reduce((sum, leave) => {
    const days = parseInt(leave['Total leave']) || 0;
    return sum + days;
  }, 0);

  // Export function
  const exportToCSV = () => {
    const headers = ['Employee', 'Applied Date', 'Department', 'From Date', 'To Date', 'Leave Type', 'Total Days', 'Reason'];
    const rows = filteredLeaves.map(leave => {
      const fromDate = leave['From (Start Date)  '];
      let appliedDate = 'N/A';
      if (fromDate) {
        try {
          const date = new Date(fromDate);
          date.setDate(date.getDate() - 7);
          appliedDate = date.toLocaleDateString('en-GB');
        } catch {
          appliedDate = fromDate;
        }
      }

      return [
        leave['Name & ID '] || 'N/A',
        appliedDate,
        leave.Department || 'N/A',
        leave['From (Start Date)  '] || 'N/A',
        leave['To (End Date)  '] || 'N/A',
        leave['Type of Leave  '] || 'N/A',
        leave['Total leave'] || '0',
        leave['Reason for Leave'] || 'N/A'
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `leaves_${dateFilter}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
                <div className="flex items-center">
                  <div className="text-3xl font-bold text-white">Leaves</div>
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
                placeholder="search leaves..."
              />
            </div>
          </div>

          {/* Stats Cards */}
          <div className="w-full p-2 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-lg bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-foreground mb-1">Total Leave Count</div>
                  <div className="text-4xl font-bold text-white">{filteredLeaveCount}</div>
                  <div className="text-xs text-muted-foreground mt-1">Days (filtered)</div>
                </div>
                <div className="w-16 h-16 rounded-lg flex items-center justify-center bg-[#f7b91c]">
                  <FileText className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-foreground mb-1">This Month's Leaves</div>
                  <div className="text-4xl font-bold text-white">{thisMonthLeaves}</div>
                  <div className="text-xs text-muted-foreground mt-1">Days in {new Date().toLocaleString('en-US', { month: 'long' })}</div>
                </div>
                <div className="w-16 h-16 rounded-lg flex items-center justify-center bg-[#6B8DE3]">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-card border border-border p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-foreground mb-1">Today's Leaves</div>
                  <div className="text-4xl font-bold text-white">{todayLeaves}</div>
                  <div className="text-xs text-muted-foreground mt-1">Days today</div>
                </div>
                <div className="w-16 h-16 rounded-lg flex items-center justify-center bg-green-500">
                  <Calendar className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Compact Filter Section with Dropdowns */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border p-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Filter Icon and Title */}
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-primary" />
                  <span className="font-bold text-white">Filters:</span>
                </div>

                {/* Leave Type Dropdown */}
                <select
                  value={selectedLeaveType}
                  onChange={(e) => setSelectedLeaveType(e.target.value)}
                  className="px-4 py-2 rounded-lg bg-secondary border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer hover:bg-muted transition-colors"
                >
                  {leaveTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

                {/* Date Filter Dropdown */}
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="px-4 py-2 rounded-lg bg-secondary border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer hover:bg-muted transition-colors"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="yesterday">Yesterday</option>
                  <option value="last7days">Last 7 Days</option>
                  <option value="last30days">Last 30 Days</option>
                  <option value="custom">Custom Range</option>
                </select>

                {/* Custom Date Inputs (Inline) */}
                {dateFilter === 'custom' && (
                  <>
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => setCustomStartDate(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-secondary border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="From"
                    />
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => setCustomEndDate(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-secondary border border-border text-white focus:outline-none focus:ring-2 focus:ring-primary"
                      placeholder="To"
                    />
                    {customStartDate && customEndDate && (
                      <button
                        onClick={() => {
                          setCustomStartDate('');
                          setCustomEndDate('');
                          setDateFilter('all');
                        }}
                        className="px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors text-sm font-semibold"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </>
                )}

                {/* Export Button */}
                <button
                  onClick={exportToCSV}
                  className="ml-auto inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-semibold"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
                </button>
              </div>
            </div>
          </div>

          {/* Leaves Table */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Leave Records</h2>
                <div className="text-sm text-foreground">
                  Showing {displayedLeaves.length} of {filteredLeaves.length} leaves
                </div>
              </div>

              {loading ? (
                <div className="p-8 text-center text-foreground">Loading leaves...</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-secondary">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Employee
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-foreground uppercase tracking-wider">
                          Applied Date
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
                      {displayedLeaves.map((leave, index) => {
                        // Calculate applied date (assuming 7 days before start date)
                        const fromDate = leave['From (Start Date)  '];
                        let appliedDate = 'N/A';
                        if (fromDate) {
                          try {
                            const date = new Date(fromDate);
                            date.setDate(date.getDate() - 7); // 7 days before leave starts
                            appliedDate = date.toLocaleDateString('en-GB');
                          } catch {
                            appliedDate = fromDate;
                          }
                        }

                        return (
                          <tr
                            key={index}
                            className="hover:bg-secondary transition-colors"
                          >
                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-white">
                              {leave['Name & ID '] || 'N/A'}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                              {appliedDate}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground">
                              <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-[#6B8DE3] text-white">
                                {leave.Department || 'N/A'}
                              </span>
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
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-foreground font-semibold">
                              {leave['Total leave'] || '0'} days
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-center text-sm">
                              <button
                                onClick={() => setSelectedLeave(leave)}
                                className="inline-flex items-center px-3 py-1.5 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors"
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {!loading && filteredLeaves.length > ITEMS_PER_PAGE && (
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
        </div>
      </div>

      {/* Leave Details Modal */}
      {selectedLeave && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border flex items-center justify-between sticky top-0 bg-card">
              <h3 className="text-2xl font-bold text-white">Leave Details</h3>
              <button
                onClick={() => setSelectedLeave(null)}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Employee Info */}
              <div>
                <h4 className="text-sm font-bold text-muted-foreground mb-3">EMPLOYEE INFORMATION</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-foreground">Name & ID:</span>
                    <span className="text-white font-semibold">{selectedLeave['Name & ID '] || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foreground">Email:</span>
                    <span className="text-white font-semibold">{selectedLeave['Email Address'] || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foreground">Department:</span>
                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-[#6B8DE3] text-white">
                      {selectedLeave.Department || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Leave Details */}
              <div>
                <h4 className="text-sm font-bold text-muted-foreground mb-3">LEAVE DETAILS</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-foreground">Leave Type:</span>
                    <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-[#f7b91c] text-white">
                      {selectedLeave['Type of Leave  '] || 'N/A'}
                    </span>
                  </div>
                  {selectedLeave['Date & Time'] && (
                    <div className="flex justify-between">
                      <span className="text-foreground">Applied On:</span>
                      <span className="text-white font-semibold">{selectedLeave['Date & Time']}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-foreground">From Date:</span>
                    <span className="text-white font-semibold">{selectedLeave['From (Start Date)  '] || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foreground">To Date:</span>
                    <span className="text-white font-semibold">{selectedLeave['To (End Date)  '] || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foreground">Total Days:</span>
                    <span className="text-white font-bold text-lg">{selectedLeave['Total leave'] || '0'} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-foreground">Year:</span>
                    <span className="text-white font-semibold">{selectedLeave.Year || 'N/A'}</span>
                  </div>
                  {selectedLeave['Tag for Approval  '] && (
                    <div className="flex justify-between">
                      <span className="text-foreground">Approval Tag:</span>
                      <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-500 text-white">
                        {selectedLeave['Tag for Approval  ']}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Conditional Fields Based on Leave Type */}
              {selectedLeave['Type of Leave  '] === 'Half Day Leave' && (
                <div>
                  <h4 className="text-sm font-bold text-muted-foreground mb-3">HALF DAY DETAILS</h4>
                  <div className="space-y-2 bg-secondary rounded-lg p-4">
                    {selectedLeave['Select your half-day timing  '] && (
                      <div className="flex justify-between">
                        <span className="text-foreground">Half-Day Timing:</span>
                        <span className="text-white font-semibold">{selectedLeave['Select your half-day timing  ']}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {selectedLeave['Type of Leave  '] === 'Short Leave' && (
                <div>
                  <h4 className="text-sm font-bold text-muted-foreground mb-3">SHORT LEAVE DETAILS</h4>
                  <div className="space-y-2 bg-secondary rounded-lg p-4">
                    {selectedLeave['How many hours are you requesting?  '] && (
                      <div className="flex justify-between">
                        <span className="text-foreground">Hours Requested:</span>
                        <span className="text-white font-semibold">{selectedLeave['How many hours are you requesting?  ']} hours</span>
                      </div>
                    )}
                    {selectedLeave['Specify the time duration (e.g., 10:00 AM - 12:00 PM)  '] && (
                      <div className="flex justify-between">
                        <span className="text-foreground">Time Duration:</span>
                        <span className="text-white font-semibold">{selectedLeave['Specify the time duration (e.g., 10:00 AM - 12:00 PM)  ']}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {selectedLeave['Type of Leave  '] === 'Late Arrival' && (
                <div>
                  <h4 className="text-sm font-bold text-muted-foreground mb-3">LATE ARRIVAL DETAILS</h4>
                  <div className="space-y-2 bg-secondary rounded-lg p-4">
                    {selectedLeave['Expected Arrival Time  '] && (
                      <div className="flex justify-between">
                        <span className="text-foreground">Expected Arrival Time:</span>
                        <span className="text-white font-semibold">{selectedLeave['Expected Arrival Time  ']}</span>
                      </div>
                    )}
                    {selectedLeave['Reason for Late Arrival'] && (
                      <div>
                        <div className="text-foreground mb-2">Reason for Late Arrival:</div>
                        <div className="bg-card rounded-lg p-3 text-white">
                          {selectedLeave['Reason for Late Arrival']}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Reason */}
              <div>
                <h4 className="text-sm font-bold text-muted-foreground mb-3">REASON FOR LEAVE</h4>
                <div className="bg-secondary rounded-lg p-4">
                  <p className="text-foreground">
                    {selectedLeave['Reason for Leave'] || 'No reason provided'}
                  </p>
                </div>
              </div>

              {/* Attachment */}
              {selectedLeave['Attachment  '] && (
                <div>
                  <h4 className="text-sm font-bold text-muted-foreground mb-3">ATTACHMENT</h4>
                  <a 
                    href={selectedLeave['Attachment  ']} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-[#6B8DE3] hover:bg-[#5a7bc4] text-white rounded-lg transition-colors"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    View Attachment
                  </a>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-border">
              <button
                onClick={() => setSelectedLeave(null)}
                className="w-full px-4 py-2 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}