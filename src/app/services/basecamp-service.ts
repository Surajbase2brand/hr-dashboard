// Basecamp API Service

const BASECAMP_API_BASE = 'https://3.basecampapi.com/5764932';
const BUCKET_ID = '39314458';
const QUESTION_ID = '7864677653';
const PROJECT_ID = '39314458'; // Same as BUCKET_ID

// Token management
let accessToken = 'BAhbB0kiAbB7ImNsaWVudF9pZCI6ImZkMWIyMTUyODIwZGI5ZThjMmRlMjkyZDViNDI4ZDFiNTVjYmQ1OTIiLCJleHBpcmVzX2F0IjoiMjAyNi0wMi0xN1QwOTo0ODoxMFoiLCJ1c2VyX2lkcyI6WzQ5MjcwNzI4XSwidmVyc2lvbiI6MSwiYXBpX2RlYWRib2x0IjoiMDI3MzFiZDhhMWM0NzRkOTFmNTZjZDY1ZGVkZjcxYjUifQY6BkVUSXU6CVRpbWUNKYYfwAdjosAJOg1uYW5vX251bWkCWAI6DW5hbm9fZGVuaQY6DXN1Ym1pY3JvIgZgOgl6b25lSSIIVVRDBjsARg==--c081a9c498c55d78ebefb2b92da35348a5a7f5f8';
const refreshToken = 'BAhbB0kiAbB7ImNsaWVudF9pZCI6ImZkMWIyMTUyODIwZGI5ZThjMmRlMjkyZDViNDI4ZDFiNTVjYmQ1OTIiLCJleHBpcmVzX2F0IjoiMjAzNi0wMi0wM1QwOTo0ODoxMFoiLCJ1c2VyX2lkcyI6WzQ5MjcwNzI4XSwidmVyc2lvbiI6MSwiYXBpX2RlYWRib2x0IjoiMDI3MzFiZDhhMWM0NzRkOTFmNTZjZDY1ZGVkZjcxYjUifQY6BkVUSXU6CVRpbWUNaQQiwF5wosAJOg1uYW5vX251bWkCwQM6DW5hbm5vX2RlbmkGOg1zdWJtaWNybweWEDoJem9uZUkiCFVUQwY7AEY=--666cf6a7253b90e4be2ee604fb9a18cdee122f70';

// ⚠️ CORS ISSUE: Browser cannot directly call Basecamp API
// Set to true to use mock data (works without backend proxy)
const USE_MOCK_DATA = true;

// Mock data for testing
const MOCK_QUESTION: BasecampQuestion = {
  id: 7864677653,
  status: "active",
  title: "What are you going to do today? (Morning)",
  answers_count: 4644,
  answers_url: "https://3.basecampapi.com/5764932/buckets/39314458/questions/7864677653/answers.json",
  schedule: {
    frequency: "every_day",
    days: [1, 2, 3, 4, 5, 6],
    hour: 11,
    minute: 0,
    start_date: "2024-09-29"
  }
};

// Generate mock answers for the last 30 days
const generateMockAnswers = (): BasecampAnswer[] => {
  const mockEmployees = [
    { id: 1, name: "Manpreet Singh", email: "manpreet@base2brand.com", avatar: "https://i.pravatar.cc/150?img=1" },
    { id: 2, name: "Suraj Kumar", email: "suraj@base2brand.com", avatar: "https://i.pravatar.cc/150?img=2" },
    { id: 3, name: "Rahul Sharma", email: "rahul@base2brand.com", avatar: "https://i.pravatar.cc/150?img=3" },
    { id: 4, name: "Priya Patel", email: "priya@base2brand.com", avatar: "https://i.pravatar.cc/150?img=4" },
    { id: 5, name: "Amit Verma", email: "amit@base2brand.com", avatar: "https://i.pravatar.cc/150?img=5" },
    { id: 6, name: "Neha Gupta", email: "neha@base2brand.com", avatar: "https://i.pravatar.cc/150?img=6" },
    { id: 7, name: "Vikram Malhotra", email: "vikram@base2brand.com", avatar: "https://i.pravatar.cc/150?img=7" },
    { id: 8, name: "Anjali Reddy", email: "anjali@base2brand.com", avatar: "https://i.pravatar.cc/150?img=8" },
  ];

  const mockTasks = [
    "<p>• Complete authentication module<br>• Review PR #234<br>• Team standup at 10 AM</p>",
    "<p>• Work on dashboard UI improvements<br>• Fix bugs in user profile<br>• Deploy staging build</p>",
    "<p>• Database optimization tasks<br>• Write unit tests<br>• Code review session</p>",
    "<p>• API integration for payment gateway<br>• Update documentation<br>• Client meeting at 3 PM</p>",
    "<p>• Design new landing page<br>• Mobile responsiveness fixes<br>• Performance optimization</p>",
    "<p>• Backend refactoring<br>• Security audit<br>• Update dependencies</p>",
    "<p>• Feature development for v2.0<br>• Bug fixes from production<br>• Team collaboration session</p>",
    "<p>• Frontend component library<br>• Accessibility improvements<br>• Cross-browser testing</p>",
  ];

  const answers: BasecampAnswer[] = [];
  const today = new Date();

  // Generate answers for last 30 days
  for (let daysAgo = 0; daysAgo < 30; daysAgo++) {
    const date = new Date(today);
    date.setDate(date.getDate() - daysAgo);
    
    // Skip weekends randomly (80% chance on weekends)
    const dayOfWeek = date.getDay();
    if ((dayOfWeek === 0 || dayOfWeek === 6) && Math.random() > 0.2) {
      continue;
    }

    // Each day, randomly 60-90% employees submit
    const submissionRate = 0.6 + Math.random() * 0.3;
    
    mockEmployees.forEach((emp, idx) => {
      // Randomly decide if this employee submitted (based on submission rate)
      if (Math.random() < submissionRate) {
        const hour = 9 + Math.floor(Math.random() * 4); // 9 AM to 12 PM
        const minute = Math.floor(Math.random() * 60);
        const submissionDate = new Date(date);
        submissionDate.setHours(hour, minute, 0, 0);

        answers.push({
          id: answers.length + 1000,
          status: "active",
          visible_to_clients: false,
          created_at: submissionDate.toISOString(),
          updated_at: submissionDate.toISOString(),
          title: `Answer from ${emp.name}`,
          inherits_status: true,
          type: "Question::Answer",
          url: `https://3.basecampapi.com/5764932/buckets/39314458/question_answers/${answers.length + 1000}.json`,
          app_url: `https://3.basecamp.com/5764932/buckets/39314458/question_answers/${answers.length + 1000}`,
          bookmark_url: "",
          subscription_url: "",
          parent: {
            id: 7864677653,
            title: "What are you going to do today? (Morning)",
            type: "Question",
            url: "https://3.basecampapi.com/5764932/buckets/39314458/questions/7864677653.json",
            app_url: "https://3.basecamp.com/5764932/buckets/39314458/questions/7864677653"
          },
          bucket: {
            id: 39314458,
            name: "What Works - Development Team",
            type: "Project"
          },
          creator: {
            id: emp.id,
            attachable_sgid: "",
            name: emp.name,
            email_address: emp.email,
            personable_type: "User",
            title: "Developer",
            bio: "",
            location: "India",
            created_at: "2024-03-11T07:01:57.194Z",
            updated_at: "2025-12-31T13:51:07.409Z",
            admin: false,
            owner: false,
            client: false,
            employee: true,
            time_zone: "Asia/Kolkata",
            avatar_url: emp.avatar,
            company: {
              id: 3601114,
              name: "Base2Brand"
            }
          },
          content: mockTasks[idx % mockTasks.length],
          group_on: date.toISOString().split('T')[0]
        });
      }
    });
  }

  return answers.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
};

const MOCK_ANSWERS = generateMockAnswers();

export interface BasecampAnswer {
  id: number;
  status: string;
  visible_to_clients: boolean;
  created_at: string;
  updated_at: string;
  title: string;
  inherits_status: boolean;
  type: string;
  url: string;
  app_url: string;
  bookmark_url: string;
  subscription_url: string;
  parent: {
    id: number;
    title: string;
    type: string;
    url: string;
    app_url: string;
  };
  bucket: {
    id: number;
    name: string;
    type: string;
  };
  creator: BasecampPerson;
  content?: string;
  group_on?: string;
}

export interface BasecampQuestion {
  id: number;
  status: string;
  title: string;
  answers_count: number;
  answers_url: string;
  schedule: {
    frequency: string;
    days: number[];
    hour: number;
    minute: number;
    start_date: string;
  };
}

export interface BasecampPerson {
  id: number;
  attachable_sgid: string;
  name: string;
  email_address: string;
  personable_type: string;
  title: string;
  bio: string;
  location: string;
  created_at: string;
  updated_at: string;
  admin: boolean;
  owner: boolean;
  client: boolean;
  employee: boolean;
  time_zone: string;
  avatar_url: string;
  company: {
    id: number;
    name: string;
  };
  can_ping?: boolean;
  can_manage_projects?: boolean;
  can_manage_people?: boolean;
}

async function fetchWithAuth(url: string, retries = 3): Promise<any> {
  const headers = {
    'Authorization': `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
  };

  try {
    const response = await fetch(url, { headers });
    
    if (response.status === 401 && retries > 0) {
      console.warn('⚠️ Access token expired, retrying...');
      // Token expired, try again
      await new Promise(resolve => setTimeout(resolve, 1000));
      return fetchWithAuth(url, retries - 1);
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('❌ Basecamp API Error:', error);
    throw error;
  }
}

export async function fetchDailyTaskQuestion(): Promise<BasecampQuestion> {
  if (USE_MOCK_DATA) {
    return MOCK_QUESTION;
  }

  const url = `${BASECAMP_API_BASE}/buckets/${BUCKET_ID}/questions/${QUESTION_ID}.json`;
  console.log('📡 Fetching Basecamp question:', url);
  
  const data = await fetchWithAuth(url);
  console.log('✅ Question data received:', data);
  
  return data;
}

export async function fetchDailyTaskAnswers(): Promise<BasecampAnswer[]> {
  if (USE_MOCK_DATA) {
    return MOCK_ANSWERS;
  }

  const url = `${BASECAMP_API_BASE}/buckets/${BUCKET_ID}/questions/${QUESTION_ID}/answers.json`;
  console.log('📡 Fetching Basecamp answers:', url);
  
  const data = await fetchWithAuth(url);
  console.log('✅ Answers received:', data?.length || 0, 'answers');
  
  return data || [];
}

// NEW: Fetch project people/members
export async function fetchProjectPeople(): Promise<BasecampPerson[]> {
  if (USE_MOCK_DATA) {
    // Return mock people from answers
    return MOCK_ANSWERS
      .map(a => a.creator)
      .filter((person, index, self) => 
        index === self.findIndex(p => p.id === person.id)
      );
  }

  const url = `${BASECAMP_API_BASE}/projects/${PROJECT_ID}/people.json`;
  console.log('📡 Fetching project people:', url);
  
  const data = await fetchWithAuth(url);
  console.log('✅ People received:', data?.length || 0, 'people');
  
  // Filter only employees (not clients or admins who might not submit)
  const employees = data?.filter((person: BasecampPerson) => person.employee && !person.client) || [];
  console.log('✅ Employees filtered:', employees.length, 'employees');
  
  return employees;
}

export async function fetchAllBasecampData() {
  try {
    const [question, answers, people] = await Promise.all([
      fetchDailyTaskQuestion(),
      fetchDailyTaskAnswers(),
      fetchProjectPeople(),
    ]);

    return {
      question,
      answers,
      people,
    };
  } catch (error) {
    console.error('❌ Error fetching Basecamp data:', error);
    throw error;
  }
}

// Helper function to group answers by date
export function groupAnswersByDate(answers: BasecampAnswer[]): { [date: string]: BasecampAnswer[] } {
  const grouped: { [date: string]: BasecampAnswer[] } = {};
  
  answers.forEach(answer => {
    // Extract date from created_at (format: 2024-09-28T06:50:34.183Z)
    const date = answer.created_at.split('T')[0];
    
    if (!grouped[date]) {
      grouped[date] = [];
    }
    
    grouped[date].push(answer);
  });
  
  return grouped;
}

// Helper function to get unique employees
export function getUniqueEmployees(answers: BasecampAnswer[]): Array<{ id: number; name: string; email: string; avatar: string }> {
  const employeeMap = new Map();
  
  answers.forEach(answer => {
    if (answer.creator && !employeeMap.has(answer.creator.id)) {
      employeeMap.set(answer.creator.id, {
        id: answer.creator.id,
        name: answer.creator.name,
        email: answer.creator.email_address,
        avatar: answer.creator.avatar_url,
      });
    }
  });
  
  return Array.from(employeeMap.values()).sort((a, b) => a.name.localeCompare(b.name));
}

// Helper function to check if employee submitted on a date
export function getEmployeeSubmissionForDate(
  answers: BasecampAnswer[],
  employeeId: number,
  date: string
): BasecampAnswer | undefined {
  return answers.find(answer => {
    const answerDate = answer.created_at.split('T')[0];
    return answer.creator.id === employeeId && answerDate === date;
  });
}