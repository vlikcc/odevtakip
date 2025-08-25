'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { apiClient } from '@/lib/api-client';
import { useRouter } from 'next/navigation';

interface DashboardStats {
  assignmentStats: {
    totalAssignments: number;
    submittedAssignments: number;
    pendingAssignments: number;
    overdueAssignments: number;
    submissionRate: number;
    overdueRate: number;
  };
  overdueAssignmentsCount: number;
  upcomingAssignmentsCount: number;
  recentOverdue: any[];
  recentUpcoming: any[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }

    fetchDashboardStats();
  }, [user, router]);

  const fetchDashboardStats = async () => {
    try {
      setIsLoading(true);
      const data = await apiClient.getDashboardStats();
      setStats(data);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Dashboard verileri yüklenirken hata oluştu');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
            {error}
          </div>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              Hoş Geldiniz, {user?.name}!
            </h1>
            <p className="mt-2 text-gray-600">
              {user?.role === 'teacher' && 'Ödevlerinizi ve öğrencilerinizi buradan yönetebilirsiniz.'}
              {user?.role === 'student' && 'Ödevlerinizi ve teslim durumunuzu buradan takip edebilirsiniz.'}
              {user?.role === 'parent' && 'Çocuğunuzun ödevlerini ve ilerlemesini buradan takip edebilirsiniz.'}
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Toplam Ödev
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.assignmentStats.totalAssignments}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-6 w-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Teslim Edilen
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.assignmentStats.submittedAssignments}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-6 w-6 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Bekleyen
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.assignmentStats.pendingAssignments}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <svg className="h-6 w-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Geciken
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {stats.assignmentStats.overdueAssignments}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Overdue Assignments */}
            <div className="bg-white shadow rounded-lg">
              <div className="p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Geciken Ödevler ({stats.overdueAssignmentsCount})
                </h3>
                {stats.recentOverdue.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recentOverdue.slice(0, 5).map((assignment: any) => (
                      <div key={assignment.id} className="flex items-center justify-between p-3 bg-red-50 rounded-md">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{assignment.title}</p>
                          <p className="text-sm text-gray-500">
                            Teslim: {new Date(assignment.dueAt).toLocaleDateString('tr-TR')}
                          </p>
                        </div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          Gecikmiş
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">Geciken ödev yok.</p>
                )}
              </div>
            </div>

            {/* Upcoming Assignments */}
            <div className="bg-white shadow rounded-lg">
              <div className="p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Yaklaşan Ödevler ({stats.upcomingAssignmentsCount})
                </h3>
                {stats.recentUpcoming.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recentUpcoming.slice(0, 5).map((assignment: any) => (
                      <div key={assignment.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-md">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{assignment.title}</p>
                          <p className="text-sm text-gray-500">
                            Teslim: {new Date(assignment.dueAt).toLocaleDateString('tr-TR')}
                          </p>
                        </div>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Yaklaşan
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">Yaklaşan ödev yok.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
