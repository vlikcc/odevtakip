import axios, { AxiosInstance, AxiosResponse } from 'axios';

export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  statusCode: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    phone?: string;
  };
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'teacher' | 'student' | 'parent';
  phone?: string;
}

class ApiClient {
  private axiosInstance: AxiosInstance;
  private baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: this.baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor for adding auth token
    this.axiosInstance.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      },
    );

    // Response interceptor for handling token refresh
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      async (error) => {
        if (error.response?.status === 401) {
          // Token expired, try to refresh
          const refreshToken = localStorage.getItem('refresh_token');
          if (refreshToken) {
            try {
              const response = await axios.post(`${this.baseURL}/auth/refresh`, {}, {
                headers: { Authorization: `Bearer ${refreshToken}` },
              });

              const { access_token } = response.data;
              localStorage.setItem('access_token', access_token);

              // Retry the original request
              error.config.headers.Authorization = `Bearer ${access_token}`;
              return this.axiosInstance.request(error.config);
            } catch (refreshError) {
              // Refresh failed, logout user
              localStorage.removeItem('access_token');
              localStorage.removeItem('refresh_token');
              localStorage.removeItem('user');
              window.location.href = '/login';
            }
          }
        }
        return Promise.reject(error);
      },
    );
  }

  // Auth endpoints
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.axiosInstance.post('/auth/login', credentials);
    return response.data;
  }

  async register(userData: RegisterRequest): Promise<LoginResponse> {
    const response = await this.axiosInstance.post('/auth/register', userData);
    return response.data;
  }

  async logout(): Promise<void> {
    await this.axiosInstance.post('/auth/logout');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }

  // User endpoints
  async getUsers() {
    const response = await this.axiosInstance.get('/users');
    return response.data;
  }

  async createUser(userData: any) {
    const response = await this.axiosInstance.post('/users', userData);
    return response.data;
  }

  async updateUser(id: number, userData: any) {
    const response = await this.axiosInstance.patch(`/users/${id}`, userData);
    return response.data;
  }

  async deleteUser(id: number) {
    const response = await this.axiosInstance.delete(`/users/${id}`);
    return response.data;
  }

  // Class endpoints
  async getClasses() {
    const response = await this.axiosInstance.get('/classes');
    return response.data;
  }

  async createClass(classData: any) {
    const response = await this.axiosInstance.post('/classes', classData);
    return response.data;
  }

  async updateClass(id: number, classData: any) {
    const response = await this.axiosInstance.patch(`/classes/${id}`, classData);
    return response.data;
  }

  async deleteClass(id: number) {
    const response = await this.axiosInstance.delete(`/classes/${id}`);
    return response.data;
  }

  async addStudentsToClass(classId: number, studentIds: number[]) {
    const response = await this.axiosInstance.post(`/classes/${classId}/students`, {
      studentIds,
    });
    return response.data;
  }

  async removeStudentFromClass(classId: number, studentId: number) {
    const response = await this.axiosInstance.delete(`/classes/${classId}/students/${studentId}`);
    return response.data;
  }

  // Assignment endpoints
  async getAssignments() {
    const response = await this.axiosInstance.get('/assignments');
    return response.data;
  }

  async createAssignment(assignmentData: any) {
    const response = await this.axiosInstance.post('/assignments', assignmentData);
    return response.data;
  }

  async updateAssignment(id: number, assignmentData: any) {
    const response = await this.axiosInstance.patch(`/assignments/${id}`, assignmentData);
    return response.data;
  }

  async deleteAssignment(id: number) {
    const response = await this.axiosInstance.delete(`/assignments/${id}`);
    return response.data;
  }

  // Submission endpoints
  async createSubmission(assignmentId: number, submissionData: any) {
    const response = await this.axiosInstance.post(`/submissions/assignments/${assignmentId}`, submissionData);
    return response.data;
  }

  async updateSubmission(id: number, submissionData: any) {
    const response = await this.axiosInstance.patch(`/submissions/${id}`, submissionData);
    return response.data;
  }

  async getSubmissions() {
    const response = await this.axiosInstance.get('/submissions');
    return response.data;
  }

  async acknowledgeAssignment(assignmentId: number) {
    const response = await this.axiosInstance.post('/submissions/acknowledge', {
      assignmentId,
    });
    return response.data;
  }

  async getParentAcks() {
    const response = await this.axiosInstance.get('/submissions/parent/acknowledgments');
    return response.data;
  }

  // Report endpoints
  async getAssignmentStats(filters?: any) {
    const response = await this.axiosInstance.get('/reports/assignments/stats', {
      params: filters,
    });
    return response.data;
  }

  async getClassReports(filters?: any) {
    const response = await this.axiosInstance.get('/reports/classes', {
      params: filters,
    });
    return response.data;
  }

  async getStudentReports(classId?: number) {
    const response = await this.axiosInstance.get('/reports/students', {
      params: { classId },
    });
    return response.data;
  }

  async getOverdueAssignments() {
    const response = await this.axiosInstance.get('/reports/assignments/overdue');
    return response.data;
  }

  async getUpcomingAssignments(days: number = 7) {
    const response = await this.axiosInstance.get('/reports/assignments/upcoming', {
      params: { days },
    });
    return response.data;
  }

  async getDashboardStats() {
    const response = await this.axiosInstance.get('/reports/dashboard');
    return response.data;
  }

  // Email endpoints
  async testEmailConnection() {
    const response = await this.axiosInstance.get('/email/test');
    return response.data;
  }

  async sendTestEmail(email: string, subject?: string, message?: string) {
    const response = await this.axiosInstance.post('/email/test-send', {
      email,
      subject,
      message,
    });
    return response.data;
  }
}

export const apiClient = new ApiClient();
export default apiClient;
