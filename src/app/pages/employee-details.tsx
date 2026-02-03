import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Sidebar } from '@/app/components/sidebar';
import { fetchAllHRData, Employee } from '@/app/services/hr-data-service';
import { Calendar, Menu, Award, ArrowLeft, User, Mail, Phone, MapPin, Briefcase, Calendar as CalendarIcon } from 'lucide-react';

export default function EmployeeDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showSidebar, setShowSidebar] = useState(false);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = await fetchAllHRData();
        const found = data.employees.find(emp => emp['Unique ID'] === id);
        setEmployee(found || null);
      } catch (error) {
        console.error('Error loading employee:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id]);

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
                  <div className="text-3xl font-bold text-white">Employee Details</div>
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
          </div>

          {loading ? (
            <div className="w-full flex items-center justify-center h-64">
              <div className="text-white text-xl">Loading employee details...</div>
            </div>
          ) : !employee ? (
            <div className="w-full flex items-center justify-center h-64">
              <div className="text-center">
                <div className="text-white text-xl mb-2">Employee not found</div>
                <button
                  onClick={() => navigate('/employees')}
                  className="text-primary hover:underline"
                >
                  Back to Employees
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Employee Profile Card */}
              <div className="w-full p-2">
                <div className="rounded-lg bg-card border border-border p-6">
                  <div className="flex items-start gap-6">
                    {/* Avatar */}
                    <div className="w-24 h-24 rounded-full bg-primary flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
                      {employee['Full Name']?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '??'}
                    </div>

                    {/* Basic Info */}
                    <div className="flex-grow">
                      <h1 className="text-3xl font-bold text-white mb-1">
                        {employee['Full Name'] || 'Unknown'}
                      </h1>
                      <div className="text-lg text-primary mb-3">
                        {employee.Designation || 'N/A'}
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-foreground">
                        <div className="flex items-center">
                          <Briefcase className="w-4 h-4 mr-2" />
                          <span>{employee.Department || 'N/A'}</span>
                        </div>
                        <div className="flex items-center">
                          <CalendarIcon className="w-4 h-4 mr-2" />
                          <span>Employee ID: {employee['Unique ID'] || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="w-full p-2 lg:w-1/2">
                <div className="rounded-lg bg-card border border-border p-6 h-full">
                  <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                    <Phone className="w-5 h-5 mr-2" />
                    Contact Information
                  </h2>
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Email Address</div>
                      <div className="text-foreground flex items-center">
                        <Mail className="w-4 h-4 mr-2 text-primary" />
                        {employee['Personal Email Address '] || 'N/A'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Phone Number</div>
                      <div className="text-foreground flex items-center">
                        <Phone className="w-4 h-4 mr-2 text-primary" />
                        {employee['Phone number'] || 'N/A'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Employment Information */}
              <div className="w-full p-2 lg:w-1/2">
                <div className="rounded-lg bg-card border border-border p-6 h-full">
                  <h2 className="text-xl font-bold text-white mb-4 flex items-center">
                    <Briefcase className="w-5 h-5 mr-2" />
                    Employment Information
                  </h2>
                  <div className="space-y-3">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Department</div>
                      <div className="text-foreground">
                        <span className="px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full bg-[#6B8DE3] text-white">
                          {employee.Department || 'N/A'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Designation</div>
                      <div className="text-foreground">{employee.Designation || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Date of Joining</div>
                      <div className="text-foreground">{employee['Date of Joining'] || 'N/A'}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Details */}
              <div className="w-full p-2">
                <div className="rounded-lg bg-card border border-border p-6">
                  <h2 className="text-xl font-bold text-white mb-4">Additional Details</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Personal Information */}
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-3">Personal Information</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Father's Name:</span>
                          <span className="text-foreground">{(employee as any)["Father's Name"] || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Mother's Name:</span>
                          <span className="text-foreground">{(employee as any)["Mother's Name:"] || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Date of Birth:</span>
                          <span className="text-foreground">{(employee as any)['Date of Birth'] || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Gender:</span>
                          <span className="text-foreground">{(employee as any).Gender || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Marital Status:</span>
                          <span className="text-foreground">{(employee as any)['Marital Status'] || 'N/A'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Documents */}
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-3">Documents</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Aadhaar Number:</span>
                          <span className="text-foreground">{(employee as any)['Aadhaar Card Number'] || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">PAN Number:</span>
                          <span className="text-foreground">{(employee as any)['PAN Card Number'] || 'N/A'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Address */}
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-3">Address</h3>
                      <div className="space-y-2 text-sm">
                        <div>
                          <div className="text-muted-foreground mb-1">Permanent Address:</div>
                          <div className="text-foreground">{(employee as any)['Permanent Address'] || 'N/A'}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground mb-1">Current Address:</div>
                          <div className="text-foreground">{(employee as any)['Current Address'] || 'N/A'}</div>
                        </div>
                      </div>
                    </div>

                    {/* Bank Details */}
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-3">Bank Details</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Bank Name:</span>
                          <span className="text-foreground">{(employee as any)['Bank Name'] || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Account Number:</span>
                          <span className="text-foreground">{(employee as any)['Account Number'] || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">IFSC Code:</span>
                          <span className="text-foreground">{(employee as any)['IFSC Code'] || 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}