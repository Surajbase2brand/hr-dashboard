import { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { CheckCircle, XCircle, Calendar as CalendarIcon, Menu, ChevronLeft, ChevronRight, User, FileText } from 'lucide-react';
import { Sidebar } from '@/app/components/sidebar';
import { 
  fetchAllBasecampData, 
  BasecampAnswer,
  BasecampPerson,
  groupAnswersByDate,
  getEmployeeSubmissionForDate
} from '@/app/services/basecamp-service';

export default function DailyTaskTracker() {
  const [showSidebar, setShowSidebar] = useState(false);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState<BasecampAnswer[]>([]);
  const [people, setPeople] = useState<BasecampPerson[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [questionTitle, setQuestionTitle] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = await fetchAllBasecampData();
        setAnswers(data.answers);
        setPeople(data.people);
        setQuestionTitle(data.question.title);
        console.log('📊 Basecamp data loaded:', {
          answers: data.answers.length,
          people: data.people.length,
          question: data.question.title,
        });
      } catch (error) {
        console.error('Error loading Basecamp data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Group answers by date
  const answersByDate = useMemo(() => groupAnswersByDate(answers), [answers]);

  // Get available dates (sorted descending - latest first)
  const availableDates = useMemo(() => {
    return Object.keys(answersByDate).sort((a, b) => b.localeCompare(a));
  }, [answersByDate]);

  // Get current selected date string
  const selectedDateStr = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, [selectedDate]);

  // Get answers for selected date
  const todayAnswers = useMemo(() => {
    return answersByDate[selectedDateStr] || [];
  }, [answersByDate, selectedDateStr]);

  // Calculate stats for selected date
  const dateStats = useMemo(() => {
    const totalEmployees = people.length;
    const submitted = todayAnswers.length;
    const notSubmitted = totalEmployees - submitted;
    const submissionRate = totalEmployees > 0 ? Math.round((submitted / totalEmployees) * 100) : 0;

    return {
      totalEmployees,
      submitted,
      notSubmitted,
      submissionRate,
    };
  }, [people, todayAnswers]);

  // Navigation handlers
  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatTime = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-foreground">Loading task submissions...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar onSidebarHide={() => setShowSidebar(false)} showSidebar={showSidebar} />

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
                  <div className="text-3xl font-bold text-white">Daily Task Tracker</div>
                </div>
                <div className="flex items-center mt-1">
                  <CalendarIcon className="w-3 h-3 text-foreground" />
                  <div className="ml-2 text-foreground">
                    {questionTitle}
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
          </div>

          {/* Mock Data Warning Banner */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-blue-500/10 border border-blue-500/30 p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-500/20">
                  <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-blue-400 font-semibold text-sm mb-1">📊 Demo Mode - Using Sample Data</h3>
                  <p className="text-foreground text-xs leading-relaxed">
                    This module demonstrates daily task tracking functionality with realistic sample data. 
                    To connect to real Basecamp API, you'll need to set up a backend proxy server (CORS security prevents direct browser calls).
                  </p>
                  <div className="mt-2 text-xs text-blue-300">
                    💡 <span className="font-semibold">Current View:</span> 8 sample employees with 30 days of submission history
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Date Selector */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border p-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={goToPreviousDay}
                  className="px-4 py-2 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Previous
                </button>

                <div className="flex items-center gap-4">
                  <div className="text-2xl font-bold text-white">
                    {formatDate(selectedDate)}
                  </div>
                  <button
                    onClick={goToToday}
                    className="px-4 py-2 bg-secondary hover:bg-muted text-white rounded-lg transition-colors"
                  >
                    Today
                  </button>
                </div>

                <button
                  onClick={goToNextDay}
                  className="px-4 py-2 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  Next
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="w-full p-2">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card border border-border rounded-lg p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-blue-500/20">
                    <User className="w-6 h-6 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-foreground text-sm">Total Employees</div>
                    <div className="text-2xl font-bold text-white">{dateStats.totalEmployees}</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-card border border-border rounded-lg p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-green-500/20">
                    <CheckCircle className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <div className="text-foreground text-sm">Submitted</div>
                    <div className="text-2xl font-bold text-white">{dateStats.submitted}</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-card border border-border rounded-lg p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-red-500/20">
                    <XCircle className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                    <div className="text-foreground text-sm">Not Submitted</div>
                    <div className="text-2xl font-bold text-white">{dateStats.notSubmitted}</div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-card border border-border rounded-lg p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-purple-500/20">
                    <FileText className="w-6 h-6 text-purple-400" />
                  </div>
                  <div>
                    <div className="text-foreground text-sm">Submission Rate</div>
                    <div className="text-2xl font-bold text-white">{dateStats.submissionRate}%</div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Employee Submissions Table */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border overflow-hidden">
              <div className="p-4 bg-secondary border-b border-border">
                <h2 className="text-xl font-bold text-white">Employee Submissions</h2>
                <p className="text-sm text-foreground mt-1">
                  {todayAnswers.length} of {people.length} employees submitted their tasks
                </p>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-secondary">
                      <th className="border border-border px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider min-w-[250px]">
                        Employee
                      </th>
                      <th className="border border-border px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider min-w-[120px]">
                        Status
                      </th>
                      <th className="border border-border px-4 py-3 text-center text-xs font-bold text-white uppercase tracking-wider min-w-[120px]">
                        Time
                      </th>
                      <th className="border border-border px-4 py-3 text-left text-xs font-bold text-white uppercase tracking-wider">
                        Tasks / Details
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {people.map((employee, idx) => {
                      const submission = getEmployeeSubmissionForDate(answers, employee.id, selectedDateStr);
                      
                      return (
                        <motion.tr
                          key={employee.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.02 }}
                          className={idx % 2 === 0 ? 'bg-card' : 'bg-secondary/20'}
                        >
                          <td className="border border-border px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={employee.avatar_url}
                                alt={employee.name}
                                className="w-10 h-10 rounded-full border-2 border-border"
                              />
                              <div>
                                <div className="text-white font-medium">{employee.name}</div>
                                <div className="text-xs text-foreground">{employee.email_address}</div>
                              </div>
                            </div>
                          </td>
                          <td className="border border-border px-4 py-3 text-center">
                            {submission ? (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-400">
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Submitted
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-400">
                                <XCircle className="w-4 h-4 mr-1" />
                                Not Submitted
                              </span>
                            )}
                          </td>
                          <td className="border border-border px-4 py-3 text-center">
                            {submission ? (
                              <div className="text-sm text-foreground">
                                {formatTime(submission.created_at)}
                              </div>
                            ) : (
                              <div className="text-sm text-muted-foreground">-</div>
                            )}
                          </td>
                          <td className="border border-border px-4 py-3">
                            {submission ? (
                              <div className="text-sm text-foreground">
                                {submission.content ? (
                                  <div 
                                    className="line-clamp-3 text-white"
                                    dangerouslySetInnerHTML={{ __html: submission.content }}
                                  />
                                ) : (
                                  <div className="text-foreground italic">No details provided</div>
                                )}
                              </div>
                            ) : (
                              <div className="text-sm text-muted-foreground">-</div>
                            )}
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Recent Dates */}
          <div className="w-full p-2">
            <div className="rounded-lg bg-card border border-border p-4">
              <h3 className="text-lg font-bold text-white mb-3">Recent Activity</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                {availableDates.slice(0, 10).map((date) => {
                  const dateObj = new Date(date);
                  const answersCount = answersByDate[date]?.length || 0;
                  const submissionRate = Math.round((answersCount / people.length) * 100);
                  
                  return (
                    <button
                      key={date}
                      onClick={() => setSelectedDate(dateObj)}
                      className={`p-3 rounded-lg border transition-all ${
                        date === selectedDateStr
                          ? 'bg-primary border-primary text-white'
                          : 'bg-secondary border-border text-foreground hover:bg-muted'
                      }`}
                    >
                      <div className="text-sm font-semibold">
                        {dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                      <div className="text-xs mt-1">
                        {answersCount}/{people.length}
                      </div>
                      <div className="text-xs mt-1">
                        {submissionRate}%
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}