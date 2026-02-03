// HR Data Service - Fetch data from Google Sheets APIs

const API_URLS = {
  timesheet: 'https://opensheet.elk.sh/1zoAOXX9XW8YTTOtRRdZrv84DuAVJt6fEmBD3lEe_UfM/Time sheet',
  attendance: 'https://opensheet.elk.sh/1zoAOXX9XW8YTTOtRRdZrv84DuAVJt6fEmBD3lEe_UfM/Attendance 2026',
  birthdays: 'https://opensheet.elk.sh/1zoAOXX9XW8YTTOtRRdZrv84DuAVJt6fEmBD3lEe_UfM/Birthday',
  leaves: 'https://opensheet.elk.sh/1zoAOXX9XW8YTTOtRRdZrv84DuAVJt6fEmBD3lEe_UfM/leaves',
  employees: 'https://opensheet.elk.sh/1zoAOXX9XW8YTTOtRRdZrv84DuAVJt6fEmBD3lEe_UfM/Employee Information',
  manualAttendance: 'https://opensheet.elk.sh/1I9X3IEtwrwn-oXU3tlWUdiuqUtkVrKLXHa5KmydSbEQ/All Attandance 2026',
};

export interface Employee {
  'Full Name': string;
  'Designation': string;
  'Department': string;
  'Date of Joining': string;
  'Phone number': string;
  'Personal Email Address ': string;
  'Unique ID': string;
}

export interface Leave {
  'Name & ID ': string;
  'Department': string;
  'From (Start Date)  ': string;
  'To (End Date)  ': string;
  'Type of Leave  ': string;
  'Reason for Leave': string;
  'Total leave': string;
  'Year': string;
  'Specify the time duration (e.g., 10:00 AM - 12:00 PM)  ': string;
  'Select your half-day timing  ': string;
  'How many hours are you requesting?  ': string;
}

export interface Birthday {
  'Name': string;
  'Date of Birth': string;
  'Email': string;
}

export interface Attendance {
  'Date': string;
  'ID': string;
  'Employee Name': string;
  'Depart.': string;
  'In Time': string;
  'Out Time': string;
  'Total Time': string;
  'Months': string;
  'Year': string;
}

export interface Timesheet extends Attendance {}

export interface HRStats {
  totalEmployees: number;
  totalLeaves: number;
  totalAttendance: number;
  totalBirthdays: number;
  upcomingLeaves: Leave[];
  upcomingBirthdays: Birthday[];
}

async function fetchData<T>(url: string): Promise<T[]> {
  const maxRetries = 2;
  let lastError: any = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🔄 Attempt ${attempt}/${maxRetries}: Fetching from ${url.split('/').pop()}`);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log(`✅ Success: Fetched ${data.length} records from ${url.split('/').pop()}`);
      return data;
    } catch (error) {
      lastError = error;
      console.warn(`⚠️ Attempt ${attempt}/${maxRetries} failed for ${url.split('/').pop()}:`, error);
      
      // If it's the last attempt, we'll throw
      if (attempt === maxRetries) {
        break;
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
  }
  
  // All retries failed
  console.error(`❌ All ${maxRetries} attempts failed for ${url.split('/').pop()}:`, lastError);
  console.error(`   Full URL: ${url}`);
  console.error(`   Error:`, lastError?.message || 'Unknown error');
  console.error(`   💡 Please check if the Google Sheet is publicly accessible`);
  
  // Return empty array to prevent app from crashing
  return [];
}

export async function fetchAllHRData() {
  const [employees, leaves, birthdays, attendance, timesheet, manualAttendance] = await Promise.all([
    fetchData<Employee>(API_URLS.employees),
    fetchData<Leave>(API_URLS.leaves),
    fetchData<Birthday>(API_URLS.birthdays),
    fetchData<Attendance>(API_URLS.attendance),
    fetchData<Timesheet>(API_URLS.timesheet),
    fetchData<Attendance>(API_URLS.manualAttendance),
  ]);

  return {
    employees,
    leaves,
    birthdays,
    attendance,
    timesheet,
    manualAttendance,
  };
}

export function getUpcomingBirthdays(birthdays: Birthday[]): Birthday[] {
  const today = new Date();
  const currentMonth = today.getMonth(); // 0-11
  const currentDate = today.getDate();
  
  const upcoming = birthdays
    .filter(b => b['Date of Birth'] && b['Date of Birth'] !== '—')
    .map(b => {
      const dateStr = b['Date of Birth'];
      // Parse "5 February" format
      const parts = dateStr.split(' ');
      if (parts.length < 2) return null;
      
      const day = parseInt(parts[0]);
      const monthName = parts[1];
      
      const monthMap: { [key: string]: number } = {
        'January': 0, 'February': 1, 'March': 2, 'April': 3,
        'May': 4, 'June': 5, 'July': 6, 'August': 7,
        'September': 8, 'October': 9, 'November': 10, 'December': 11
      };
      
      const month = monthMap[monthName];
      if (month === undefined) return null;
      
      // Calculate days until birthday
      let daysUntil = 0;
      if (month > currentMonth || (month === currentMonth && day > currentDate)) {
        const birthdayThisYear = new Date(today.getFullYear(), month, day);
        daysUntil = Math.ceil((birthdayThisYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      } else {
        const birthdayNextYear = new Date(today.getFullYear() + 1, month, day);
        daysUntil = Math.ceil((birthdayNextYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      }
      
      return { ...b, daysUntil, month, day };
    })
    .filter(b => b !== null && b.daysUntil <= 30) // Next 30 days
    .sort((a, b) => a!.daysUntil - b!.daysUntil)
    .slice(0, 5);
  
  return upcoming.map(b => ({
    Name: b!.Name,
    'Date of Birth': b!['Date of Birth'],
    Email: b!.Email,
  }));
}

export function getUpcomingLeaves(leaves: Leave[]): Leave[] {
  const today = new Date();
  
  const upcoming = leaves
    .filter(l => {
      if (!l['From (Start Date)  ']) return false;
      const startDate = new Date(l['From (Start Date)  ']);
      return startDate >= today;
    })
    .sort((a, b) => {
      const dateA = new Date(a['From (Start Date)  ']).getTime();
      const dateB = new Date(b['From (Start Date)  ']).getTime();
      return dateA - dateB;
    })
    .slice(0, 5);
  
  return upcoming;
}

export function calculateHRStats(data: {
  employees: Employee[];
  leaves: Leave[];
  birthdays: Birthday[];
  attendance: Attendance[];
}): HRStats {
  const upcomingLeaves = getUpcomingLeaves(data.leaves);
  const upcomingBirthdays = getUpcomingBirthdays(data.birthdays);
  
  // Get valid birthdays count
  const validBirthdays = data.birthdays.filter(
    b => b['Date of Birth'] && b['Date of Birth'] !== '—'
  );
  
  return {
    totalEmployees: data.employees.length,
    totalLeaves: data.leaves.length,
    totalAttendance: data.attendance.length,
    totalBirthdays: validBirthdays.length,
    upcomingLeaves,
    upcomingBirthdays,
  };
}

export function getDepartmentStats(employees: Employee[]) {
  const deptCount: { [key: string]: number } = {};
  
  employees.forEach(emp => {
    const dept = emp.Department || 'Unknown';
    deptCount[dept] = (deptCount[dept] || 0) + 1;
  });
  
  return Object.entries(deptCount)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function getMonthlyAttendanceStats(attendance: Attendance[]) {
  const monthCount: { [key: string]: number } = {};
  
  attendance.forEach(att => {
    const month = att.Months || 'Unknown';
    monthCount[month] = (monthCount[month] || 0) + 1;
  });
  
  return monthCount;
}