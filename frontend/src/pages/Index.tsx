import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import OmniflowBadge from '@/components/custom/OmniflowBadge';
import AssignmentCard from '@/components/custom/AssignmentCard';
import CourseCard from '@/components/custom/CourseCard';
import StatsCard from '@/components/custom/StatsCard';
import DateTimePicker from '@/components/custom/DateTimePicker';
import { coursesApi, assignmentsApi } from '@/lib/api';
import type { Course, Assignment, FilterType, Priority } from '@/types';

const COURSE_COLORS = ['primary', 'accent', 'success', 'secondary', 'warning'];
const COURSE_EMOJIS = ['💻', '📝', '📐', '🖥️', '📚', '🔬', '🎨', '📊', '🌍', '💬'];

// Helper functions
const getUrgency = (deadline: string, completed: boolean) => {
  if (completed) return 'completed';
  const now = new Date();
  const dl = new Date(deadline);
  const diffHours = (dl.getTime() - now.getTime()) / (1000 * 60 * 60);
  if (diffHours < 0) return 'urgent';
  if (diffHours <= 24) return 'urgent';
  if (diffHours <= 72) return 'warning';
  return 'ok';
};

const formatDeadline = (deadline: string) => {
  const dl = new Date(deadline);
  const now = new Date();
  const diffMs = dl.getTime() - now.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  if (diffMs < 0) return { label: '已逾期', remaining: '已超过截止日期' };

  const month = dl.getMonth() + 1;
  const day = dl.getDate();
  const hour = dl.getHours().toString().padStart(2, '0');
  const min = dl.getMinutes().toString().padStart(2, '0');

  const isToday = dl.toDateString() === now.toDateString();
  const label = isToday ? `今日 ${hour}:${min}` : `${month}月${day}日 ${hour}:${min}`;

  let remaining = '';
  if (diffHours < 1) {
    remaining = `剩余 ${Math.round(diffMs / 60000)}分钟`;
  } else if (diffHours < 24) {
    remaining = `剩余 ${Math.floor(diffHours)}h ${Math.floor(diffHours % 1 * 60)}m`;
  } else {
    remaining = `剩余 ${Math.floor(diffDays)}天`;
  }

  return { label, remaining };
};

const PRIORITY_LABELS: Record<Priority, string> = {
  high: '高优先级',
  medium: '中优先级',
  low: '低优先级',
};

const COURSE_ICON_BG: Record<string, string> = {
  primary: 'bg-indigo-500/20',
  accent: 'bg-yellow-500/20',
  success: 'bg-green-500/20',
  secondary: 'bg-violet-500/20',
  warning: 'bg-orange-500/20',
};

// ============================================
// Main Component
// ============================================
type View = 'dashboard' | 'courses' | 'stats';

const Index = () => {
  const { logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Data
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Filters
  const [filter, setFilter] = useState<FilterType>('all');
  const [courseFilter, setCourseFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [showDDLModal, setShowDDLModal] = useState(false);
  const [showAddAssignment, setShowAddAssignment] = useState(false);
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // Forms
  const [assignmentForm, setAssignmentForm] = useState({
    title: '',
    courseId: '',
    deadline: '',
    priority: 'medium' as Priority,
    description: '',
    newCourseName: '',
    isNewCourse: false,
  });
  const [courseForm, setCourseForm] = useState({ name: '', emoji: '📚', color: 'primary' });
  const [formLoading, setFormLoading] = useState(false);

  // ============================================
  // Data Loading
  // ============================================
  const loadData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [cRes, aRes] = await Promise.all([
        coursesApi.getAll(),
        assignmentsApi.getAll(),
      ]);
      if (cRes.success) setCourses(cRes.data);
      if (aRes.success) setAssignments(aRes.data);

      // Show DDL modal for today's deadlines
      if (aRes.success) {
        const today = new Date();
        const todayDeadlines = aRes.data.filter((a) => {
          if (a.completed) return false;
          const dl = new Date(a.deadline);
          return dl.toDateString() === today.toDateString();
        });
        if (todayDeadlines.length > 0) setShowDDLModal(true);
      }
    } catch (error) {
      console.error('加载数据失败:', error);
      toast.error('加载数据失败，请稍后重试');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated === true) loadData();
  }, [isAuthenticated, loadData]);

  // ============================================
  // Computed
  // ============================================
  const todayDeadlines = useMemo(() => {
    const today = new Date();
    return assignments.filter((a) => {
      if (a.completed) return false;
      const dl = new Date(a.deadline);
      return dl.toDateString() === today.toDateString();
    });
  }, [assignments]);

  const stats = useMemo(() => {
    const now = new Date();
    const urgent = assignments.filter((a) => {
      if (a.completed) return false;
      const dl = new Date(a.deadline);
      return (dl.getTime() - now.getTime()) / (1000 * 60 * 60) <= 24;
    }).length;
    const warning = assignments.filter((a) => {
      if (a.completed) return false;
      const dl = new Date(a.deadline);
      const h = (dl.getTime() - now.getTime()) / (1000 * 60 * 60);
      return h > 24 && h <= 72;
    }).length;
    const completed = assignments.filter((a) => a.completed).length;
    return { total: assignments.length, urgent, warning, completed };
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    return assignments.filter((a) => {
      const urgency = getUrgency(a.deadline, a.completed);
      if (filter === 'urgent' && urgency !== 'urgent') return false;
      if (filter === 'warning' && urgency !== 'warning') return false;
      if (filter === 'ok' && urgency !== 'ok') return false;
      if (filter === 'completed' && !a.completed) return false;
      if (courseFilter && a.courseId !== courseFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const course = courses.find((c) => c.id === a.courseId);
        if (
          !a.title.toLowerCase().includes(q) &&
          !(course?.name.toLowerCase().includes(q))
        ) return false;
      }
      return true;
    });
  }, [assignments, filter, courseFilter, searchQuery, courses]);

  const courseAssignmentCount = useMemo(() => {
    const map: Record<string, number> = {};
    assignments.forEach((a) => {
      if (!a.completed) {
        map[a.courseId] = (map[a.courseId] || 0) + 1;
      }
    });
    return map;
  }, [assignments]);

  // ============================================
  // Actions
  // ============================================
  const handleToggleComplete = async (id: string, completed: boolean) => {
    try {
      const res = await assignmentsApi.toggle(id, !completed);
      if (res.success) {
        setAssignments((prev) => prev.map((a) => (a.id === id ? res.data : a)));
        toast.success(!completed ? '已标记为完成' : '已取消完成状态');
      }
    } catch {
      toast.error('操作失败');
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    if (!confirm('确定要删除这个作业吗？')) return;
    try {
      const res = await assignmentsApi.delete(id);
      if (res.success) {
        setAssignments((prev) => prev.filter((a) => a.id !== id));
        toast.success('作业已删除');
      }
    } catch {
      toast.error('删除失败');
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (!confirm('删除课程将同时删除其下所有作业，确定继续？')) return;
    try {
      const res = await coursesApi.delete(id);
      if (res.success) {
        setCourses((prev) => prev.filter((c) => c.id !== id));
        setAssignments((prev) => prev.filter((a) => a.courseId !== id));
        toast.success('课程已删除');
      }
    } catch {
      toast.error('删除失败');
    }
  };

  const handleSaveAssignment = async () => {
    if (!assignmentForm.title.trim()) { toast.error('请输入作业标题'); return; }
    if (!assignmentForm.deadline) { toast.error('请选择截止日期'); return; }

    setFormLoading(true);
    try {
      let courseId = assignmentForm.courseId;

      // Create new course inline if needed
      if (assignmentForm.isNewCourse) {
        if (!assignmentForm.newCourseName.trim()) { toast.error('请输入课程名称'); setFormLoading(false); return; }
        const cRes = await coursesApi.create({
          name: assignmentForm.newCourseName.trim(),
          emoji: '📚',
          color: COURSE_COLORS[courses.length % COURSE_COLORS.length],
        });
        if (!cRes.success) { toast.error('创建课程失败'); setFormLoading(false); return; }
        setCourses((prev) => [...prev, cRes.data]);
        courseId = cRes.data.id;
      }

      if (!courseId) { toast.error('请选择课程'); setFormLoading(false); return; }

      const payload = {
        title: assignmentForm.title.trim(),
        courseId,
        deadline: new Date(assignmentForm.deadline).toISOString(),
        priority: assignmentForm.priority,
        description: assignmentForm.description.trim() || undefined,
      };

      if (editingAssignment) {
        const res = await assignmentsApi.update(editingAssignment.id, payload);
        if (res.success) {
          setAssignments((prev) => prev.map((a) => (a.id === editingAssignment.id ? res.data : a)));
          toast.success('作业已更新');
        }
      } else {
        const res = await assignmentsApi.create(payload);
        if (res.success) {
          setAssignments((prev) => [...prev, res.data]);
          toast.success('作业已添加');
        }
      }
      closeAssignmentModal();
    } catch {
      toast.error('操作失败');
    } finally {
      setFormLoading(false);
    }
  };

  const handleSaveCourse = async () => {
    if (!courseForm.name.trim()) { toast.error('请输入课程名称'); return; }
    setFormLoading(true);
    try {
      if (editingCourse) {
        const res = await coursesApi.update(editingCourse.id, courseForm);
        if (res.success) {
          setCourses((prev) => prev.map((c) => (c.id === editingCourse.id ? res.data : c)));
          toast.success('课程已更新');
        }
      } else {
        const res = await coursesApi.create(courseForm);
        if (res.success) {
          setCourses((prev) => [...prev, res.data]);
          toast.success('课程已添加');
        }
      }
      closeCourseModal();
    } catch {
      toast.error('操作失败');
    } finally {
      setFormLoading(false);
    }
  };

  const openEditAssignment = (a: Assignment) => {
    const dl = new Date(a.deadline);
    const pad = (n: number) => n.toString().padStart(2, '0');
    const localDt = `${dl.getFullYear()}-${pad(dl.getMonth() + 1)}-${pad(dl.getDate())}T${pad(dl.getHours())}:${pad(dl.getMinutes())}`;
    setAssignmentForm({
      title: a.title,
      courseId: a.courseId,
      deadline: localDt,
      priority: a.priority as Priority,
      description: a.description || '',
      newCourseName: '',
      isNewCourse: false,
    });
    setEditingAssignment(a);
    setShowAddAssignment(true);
  };

  const openEditCourse = (c: Course) => {
    setCourseForm({ name: c.name, emoji: c.emoji, color: c.color });
    setEditingCourse(c);
    setShowAddCourse(true);
  };

  const closeAssignmentModal = () => {
    setShowAddAssignment(false);
    setEditingAssignment(null);
    setAssignmentForm({ title: '', courseId: '', deadline: '', priority: 'medium', description: '', newCourseName: '', isNewCourse: false });
  };

  const closeCourseModal = () => {
    setShowAddCourse(false);
    setEditingCourse(null);
    setCourseForm({ name: '', emoji: '📚', color: 'primary' });
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // ============================================
  // User info from token
  // ============================================
  const userInfo = useMemo(() => {
    const token = localStorage.getItem('token');
    if (!token) return { name: '用户', email: '' };
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return { name: payload.name || '用户', email: payload.email || '' };
    } catch {
      return { name: '用户', email: '' };
    }
  }, []);

  // ============================================
  // Render helpers
  // ============================================
  const today = new Date();
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  const todayStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日，星期${weekdays[today.getDay()]}`;

  const navItems: { id: View; label: string; icon: React.ReactNode }[] = [
    {
      id: 'dashboard',
      label: '作业看板',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      id: 'courses',
      label: '课程管理',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
    },
    {
      id: 'stats',
      label: '统计报告',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
  ];

  // ============================================
  // Render
  // ============================================
  return (
    <div className="flex min-h-screen" style={{ background: 'oklch(0.178 0.022 264)', color: 'oklch(0.951 0.008 248)' }}>
      <Toaster />

      {/* ===== DDL Today Modal ===== */}
      {showDDLModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
          <div className="rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl" style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.577 0.245 27.325 / 0.4)' }}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'oklch(0.577 0.245 27.325 / 0.2)' }}>
                <svg className="w-5 h-5" style={{ color: 'oklch(0.7 0.2 27)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold" style={{ color: 'oklch(0.7 0.2 27)' }}>今日截止提醒</h2>
                <p className="text-xs" style={{ color: 'oklch(0.62 0.02 248)' }}>{todayStr}</p>
              </div>
            </div>
            <div className="space-y-3 mb-6">
              {todayDeadlines.map((a) => {
                const course = courses.find((c) => c.id === a.courseId);
                const { label } = formatDeadline(a.deadline);
                const urgency = getUrgency(a.deadline, a.completed);
                const isUrgent = urgency === 'urgent';
                return (
                  <div key={a.id} className="flex items-center justify-between rounded-xl px-4 py-3"
                    style={{
                      background: isUrgent ? 'oklch(0.577 0.245 27.325 / 0.1)' : 'oklch(0.75 0.18 75 / 0.1)',
                      border: `1px solid ${isUrgent ? 'oklch(0.577 0.245 27.325 / 0.2)' : 'oklch(0.75 0.18 75 / 0.2)'}`,
                    }}>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: 'oklch(0.951 0.008 248)' }}>{a.title}</p>
                      <p className="text-xs" style={{ color: 'oklch(0.62 0.02 248)' }}>{course?.name || '未知课程'}</p>
                    </div>
                    <span className="text-xs font-bold px-2 py-1 rounded-full"
                      style={{
                        color: isUrgent ? 'oklch(0.7 0.2 27)' : 'oklch(0.75 0.18 75)',
                        background: isUrgent ? 'oklch(0.577 0.245 27.325 / 0.2)' : 'oklch(0.75 0.18 75 / 0.2)',
                      }}>
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
            <button
              onClick={() => setShowDDLModal(false)}
              className="w-full font-semibold py-3 rounded-xl transition-all duration-200 text-white hover:scale-[1.02]"
              style={{ background: 'oklch(0.585 0.22 264)' }}
            >
              我知道了，去处理
            </button>
          </div>
        </div>
      )}

      {/* ===== Sidebar (Desktop) ===== */}
      <aside className="hidden lg:flex flex-col w-64 fixed h-full z-40 px-5 py-6"
        style={{ background: 'oklch(0.208 0.024 264)', borderRight: '1px solid oklch(0.28 0.025 264)' }}>
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, oklch(0.585 0.22 264), oklch(0.62 0.18 264))' }}>
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-bold">DDL提醒</p>
            <p className="text-xs" style={{ color: 'oklch(0.62 0.02 248)' }}>作业管理系统</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 text-left"
              style={{
                background: currentView === item.id ? 'oklch(0.585 0.22 264 / 0.15)' : 'transparent',
                color: currentView === item.id ? 'oklch(0.585 0.22 264)' : 'oklch(0.62 0.02 248)',
              }}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        {/* User */}
        <div className="pt-4 mt-4" style={{ borderTop: '1px solid oklch(0.28 0.025 264)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, oklch(0.75 0.18 75), oklch(0.585 0.22 264))' }}>
              {userInfo.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{userInfo.name}</p>
              <p className="text-xs truncate" style={{ color: 'oklch(0.62 0.02 248)' }}>{userInfo.email}</p>
            </div>
            <button onClick={handleLogout} title="退出登录" className="transition-colors duration-200"
              style={{ color: 'oklch(0.62 0.02 248)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'oklch(0.7 0.2 27)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'oklch(0.62 0.02 248)')}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* ===== Mobile Sidebar Overlay ===== */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-64 flex flex-col px-5 py-6"
            style={{ background: 'oklch(0.208 0.024 264)', borderRight: '1px solid oklch(0.28 0.025 264)' }}>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, oklch(0.585 0.22 264), oklch(0.62 0.18 264))' }}>
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-sm font-bold">DDL提醒</p>
              </div>
              <button onClick={() => setSidebarOpen(false)} style={{ color: 'oklch(0.62 0.02 248)' }}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setCurrentView(item.id); setSidebarOpen(false); }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 text-left"
                  style={{
                    background: currentView === item.id ? 'oklch(0.585 0.22 264 / 0.15)' : 'transparent',
                    color: currentView === item.id ? 'oklch(0.585 0.22 264)' : 'oklch(0.62 0.02 248)',
                  }}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>
            <div className="pt-4 mt-4" style={{ borderTop: '1px solid oklch(0.28 0.025 264)' }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  style={{ background: 'linear-gradient(135deg, oklch(0.75 0.18 75), oklch(0.585 0.22 264))' }}>
                  {userInfo.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{userInfo.name}</p>
                </div>
                <button onClick={handleLogout} style={{ color: 'oklch(0.62 0.02 248)' }}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ===== Main Content ===== */}
      <main className="flex-1 lg:ml-64 min-h-screen flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 px-4 sm:px-6 py-4" style={{ background: 'oklch(0.178 0.022 264 / 0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid oklch(0.28 0.025 264)' }}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button className="lg:hidden" onClick={() => setSidebarOpen(true)} style={{ color: 'oklch(0.62 0.02 248)' }}>
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <h1 className="text-lg sm:text-xl font-bold">{navItems.find((n) => n.id === currentView)?.label}</h1>
                <p className="text-xs hidden sm:block" style={{ color: 'oklch(0.62 0.02 248)' }}>{todayStr}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {currentView === 'dashboard' && (
                <div className="relative hidden sm:block">
                  <input
                    type="search"
                    placeholder="搜索作业..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="text-sm rounded-xl px-4 py-2 pl-9 w-48 outline-none transition-colors duration-200"
                    style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)', color: 'oklch(0.951 0.008 248)' }}
                  />
                  <svg className="absolute left-3 top-2.5 w-4 h-4" style={{ color: 'oklch(0.62 0.02 248)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              )}
              {currentView === 'dashboard' && (
                <button
                  onClick={() => setShowAddAssignment(true)}
                  className="flex items-center gap-1.5 text-sm font-semibold px-3 sm:px-4 py-2 rounded-xl transition-all duration-200 text-white hover:scale-[1.02]"
                  style={{ background: 'oklch(0.585 0.22 264)' }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="hidden sm:inline">添加作业</span>
                </button>
              )}
              {currentView === 'courses' && (
                <button
                  onClick={() => setShowAddCourse(true)}
                  className="flex items-center gap-1.5 text-sm font-semibold px-3 sm:px-4 py-2 rounded-xl transition-all duration-200 text-white hover:scale-[1.02]"
                  style={{ background: 'oklch(0.585 0.22 264)' }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="hidden sm:inline">添加课程</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 px-4 sm:px-6 py-6 max-w-screen-xl mx-auto w-full">
          {loadingData ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-10 h-10 rounded-full border-2 border-t-transparent animate-spin mx-auto mb-3" style={{ borderColor: 'oklch(0.585 0.22 264)', borderTopColor: 'transparent' }} />
                <p className="text-sm" style={{ color: 'oklch(0.62 0.02 248)' }}>加载中...</p>
              </div>
            </div>
          ) : (
            <>
              {/* ===== DASHBOARD VIEW ===== */}
              {currentView === 'dashboard' && (
                <div>
                  {/* Stats */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
                    {[
                      { label: '全部作业', value: stats.total, sub: '本学期', borderColor: 'oklch(0.28 0.025 264)', hoverBorder: 'oklch(0.585 0.22 264 / 0.4)', valueColor: 'oklch(0.951 0.008 248)' },
                      { label: '紧急', value: stats.urgent, sub: '24小时内截止', borderColor: 'oklch(0.577 0.245 27.325 / 0.3)', hoverBorder: 'oklch(0.577 0.245 27.325 / 0.6)', valueColor: 'oklch(0.7 0.2 27)', labelColor: 'oklch(0.7 0.2 27)' },
                      { label: '即将到期', value: stats.warning, sub: '3天内截止', borderColor: 'oklch(0.75 0.18 75 / 0.3)', hoverBorder: 'oklch(0.75 0.18 75 / 0.6)', valueColor: 'oklch(0.75 0.18 75)', labelColor: 'oklch(0.75 0.18 75)' },
                      { label: '已完成', value: stats.completed, sub: '本周', borderColor: 'oklch(0.55 0.18 145 / 0.3)', hoverBorder: 'oklch(0.55 0.18 145 / 0.6)', valueColor: 'oklch(0.55 0.18 145)', labelColor: 'oklch(0.55 0.18 145)' },
                    ].map((s) => (
                      <StatsCard
                        key={s.label}
                        label={s.label}
                        value={s.value}
                        sub={s.sub}
                        borderColor={s.borderColor}
                        hoverBorder={s.hoverBorder}
                        valueColor={s.valueColor}
                        labelColor={s.labelColor}
                      />
                    ))}
                  </div>

                  {/* Mobile Search */}
                  <div className="sm:hidden mb-4">
                    <div className="relative">
                      <input
                        type="search"
                        placeholder="搜索作业..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full text-sm rounded-xl px-4 py-2.5 pl-9 outline-none"
                        style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)', color: 'oklch(0.951 0.008 248)' }}
                      />
                      <svg className="absolute left-3 top-3 w-4 h-4" style={{ color: 'oklch(0.62 0.02 248)' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                  </div>

                  {/* Filters */}
                  <div className="flex items-center gap-2 mb-5 flex-wrap">
                    {([
                      { id: 'all', label: '全部' },
                      { id: 'urgent', label: '🔴 紧急' },
                      { id: 'warning', label: '🟡 即将到期' },
                      { id: 'ok', label: '🟢 充裕' },
                      { id: 'completed', label: '✅ 已完成' },
                    ] as { id: FilterType; label: string }[]).map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setFilter(f.id)}
                        className="px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200"
                        style={{
                          background: filter === f.id ? 'oklch(0.585 0.22 264)' : 'oklch(0.208 0.024 264)',
                          color: filter === f.id ? 'white' : 'oklch(0.62 0.02 248)',
                          border: `1px solid ${filter === f.id ? 'transparent' : 'oklch(0.28 0.025 264)'}`,
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                    <div className="ml-auto flex items-center gap-2">
                      <label className="text-xs hidden sm:block" style={{ color: 'oklch(0.62 0.02 248)' }}>课程</label>
                      <select
                        value={courseFilter}
                        onChange={(e) => setCourseFilter(e.target.value)}
                        className="text-sm rounded-lg px-3 py-1.5 outline-none transition-colors duration-200"
                        style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)', color: 'oklch(0.951 0.008 248)' }}
                      >
                        <option value="">全部课程</option>
                        {courses.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Assignment List */}
                  <div className="space-y-3">
                    {filteredAssignments.length === 0 ? (
                      <div className="text-center py-16 rounded-2xl" style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)' }}>
                        <div className="text-4xl mb-3">🎉</div>
                        <p className="font-semibold mb-1">没有匹配的作业</p>
                        <p className="text-sm" style={{ color: 'oklch(0.62 0.02 248)' }}>尝试调整筛选条件或添加新作业</p>
                      </div>
                    ) : (
                      filteredAssignments.map((a) => {
                        const course = courses.find((c) => c.id === a.courseId);
                        return (
                          <AssignmentCard
                            key={a.id}
                            assignment={a}
                            course={course}
                            onToggleComplete={handleToggleComplete}
                            onEdit={openEditAssignment}
                            onDelete={handleDeleteAssignment}
                          />
                        );
                      })
                    )}
                  </div>

                  {/* Quick Course Overview */}
                  {courses.length > 0 && (
                    <div className="mt-8 sm:mt-10">
                      <div className="flex items-center justify-between mb-4 sm:mb-5">
                        <h2 className="text-base sm:text-lg font-bold">我的课程</h2>
                        <button
                          onClick={() => setCurrentView('courses')}
                          className="text-sm font-medium transition-colors duration-200"
                          style={{ color: 'oklch(0.585 0.22 264)' }}
                        >
                          管理课程
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                        {courses.map((c) => (
                          <div
                            key={c.id}
                            className="rounded-xl p-3 sm:p-4 transition-all duration-200 cursor-pointer group"
                            style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)' }}
                            onClick={() => { setCourseFilter(c.id); setFilter('all'); }}
                          >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 sm:mb-3 ${COURSE_ICON_BG[c.color] || 'bg-indigo-500/20'}`}>
                              <span className="text-sm">{c.emoji}</span>
                            </div>
                            <p className="text-xs sm:text-sm font-semibold transition-colors duration-200"
                              style={{ color: 'oklch(0.951 0.008 248)' }}
                              onMouseEnter={(e) => (e.currentTarget.style.color = 'oklch(0.585 0.22 264)')}
                              onMouseLeave={(e) => (e.currentTarget.style.color = 'oklch(0.951 0.008 248)')}
                            >
                              {c.name}
                            </p>
                            <p className="text-xs mt-1" style={{ color: 'oklch(0.62 0.02 248)' }}>
                              {courseAssignmentCount[c.id] || 0} 个作业待完成
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ===== COURSES VIEW ===== */}
              {currentView === 'courses' && (
                <div>
                  {courses.length === 0 ? (
                    <div className="text-center py-20 rounded-2xl" style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)' }}>
                      <div className="text-5xl mb-4">📚</div>
                      <p className="text-lg font-semibold mb-2">还没有课程</p>
                      <p className="text-sm mb-6" style={{ color: 'oklch(0.62 0.02 248)' }}>添加你的第一门课程开始管理作业</p>
                      <button
                        onClick={() => setShowAddCourse(true)}
                        className="px-6 py-3 rounded-xl font-semibold text-white transition-all duration-200 hover:scale-[1.02]"
                        style={{ background: 'oklch(0.585 0.22 264)' }}
                      >
                        + 添加课程
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {courses.map((c) => {
                        const pending = courseAssignmentCount[c.id] || 0;
                        const total = assignments.filter((a) => a.courseId === c.id).length;
                        return (
                          <CourseCard
                            key={c.id}
                            course={c}
                            pendingAssignments={pending}
                            totalAssignments={total}
                            onEdit={openEditCourse}
                            onDelete={handleDeleteCourse}
                            onViewAssignments={(courseId) => { setCourseFilter(courseId); setCurrentView('dashboard'); }}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* ===== STATS VIEW ===== */}
              {currentView === 'stats' && (
                <div className="space-y-6">
                  {/* Overview Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {[
                      { label: '总作业数', value: stats.total, color: 'oklch(0.585 0.22 264)' },
                      { label: '已完成', value: stats.completed, color: 'oklch(0.55 0.18 145)' },
                      { label: '待完成', value: stats.total - stats.completed, color: 'oklch(0.75 0.18 75)' },
                      { label: '完成率', value: `${stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%`, color: 'oklch(0.62 0.18 264)' },
                    ].map((s) => (
                      <div key={s.label} className="rounded-2xl p-4 sm:p-5" style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)' }}>
                        <p className="text-xs uppercase tracking-wide font-medium mb-2" style={{ color: 'oklch(0.62 0.02 248)' }}>{s.label}</p>
                        <p className="text-3xl font-bold" style={{ color: s.color }}>{s.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Per-Course Stats */}
                  <div className="rounded-2xl p-5 sm:p-6" style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)' }}>
                    <h2 className="text-base font-bold mb-5">课程作业分布</h2>
                    {courses.length === 0 ? (
                      <p className="text-sm text-center py-8" style={{ color: 'oklch(0.62 0.02 248)' }}>暂无课程数据</p>
                    ) : (
                      <div className="space-y-4">
                        {courses.map((c) => {
                          const total = assignments.filter((a) => a.courseId === c.id).length;
                          const completed = assignments.filter((a) => a.courseId === c.id && a.completed).length;
                          const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
                          return (
                            <div key={c.id}>
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span>{c.emoji}</span>
                                  <span className="text-sm font-medium">{c.name}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                  <span className="text-xs" style={{ color: 'oklch(0.62 0.02 248)' }}>{completed}/{total}</span>
                                  <span className="text-xs font-bold" style={{ color: 'oklch(0.585 0.22 264)' }}>{pct}%</span>
                                </div>
                              </div>
                              <div className="rounded-full h-2" style={{ background: 'oklch(0.28 0.025 264)' }}>
                                <div
                                  className="h-2 rounded-full transition-all duration-700"
                                  style={{ width: `${pct}%`, background: 'oklch(0.585 0.22 264)' }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Priority Distribution */}
                  <div className="rounded-2xl p-5 sm:p-6" style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)' }}>
                    <h2 className="text-base font-bold mb-5">优先级分布</h2>
                    <div className="grid grid-cols-3 gap-4">
                      {(['high', 'medium', 'low'] as Priority[]).map((p) => {
                        const count = assignments.filter((a) => a.priority === p && !a.completed).length;
                        const colors = { high: 'oklch(0.7 0.2 27)', medium: 'oklch(0.75 0.18 75)', low: 'oklch(0.55 0.18 145)' };
                        return (
                          <div key={p} className="text-center p-4 rounded-xl" style={{ background: 'oklch(0.178 0.022 264)' }}>
                            <p className="text-2xl font-bold mb-1" style={{ color: colors[p] }}>{count}</p>
                            <p className="text-xs" style={{ color: 'oklch(0.62 0.02 248)' }}>{PRIORITY_LABELS[p]}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Urgency Distribution */}
                  <div className="rounded-2xl p-5 sm:p-6" style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)' }}>
                    <h2 className="text-base font-bold mb-5">紧急程度分布</h2>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { label: '紧急', count: stats.urgent, color: 'oklch(0.7 0.2 27)', bg: 'oklch(0.577 0.245 27.325 / 0.1)' },
                        { label: '即将到期', count: stats.warning, color: 'oklch(0.75 0.18 75)', bg: 'oklch(0.75 0.18 75 / 0.1)' },
                        { label: '充裕', count: assignments.filter((a) => getUrgency(a.deadline, a.completed) === 'ok').length, color: 'oklch(0.55 0.18 145)', bg: 'oklch(0.55 0.18 145 / 0.1)' },
                      ].map((u) => (
                        <div key={u.label} className="text-center p-4 rounded-xl" style={{ background: u.bg }}>
                          <p className="text-2xl font-bold mb-1" style={{ color: u.color }}>{u.count}</p>
                          <p className="text-xs" style={{ color: 'oklch(0.62 0.02 248)' }}>{u.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* ===== Add/Edit Assignment Modal ===== */}
      {showAddAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
          <div className="rounded-2xl p-6 sm:p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto" style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">{editingAssignment ? '编辑作业' : '添加新作业'}</h2>
              <button onClick={closeAssignmentModal} style={{ color: 'oklch(0.62 0.02 248)' }}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.62 0.02 248)' }}>
                  作业标题 <span style={{ color: 'oklch(0.7 0.2 27)' }}>*</span>
                </label>
                <input
                  type="text"
                  value={assignmentForm.title}
                  onChange={(e) => setAssignmentForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="例：链表实验报告"
                  className="w-full text-sm rounded-xl px-4 py-3 outline-none transition-colors duration-200"
                  style={{ background: 'oklch(0.178 0.022 264)', border: '1px solid oklch(0.28 0.025 264)', color: 'oklch(0.951 0.008 248)' }}
                  onFocus={(e) => (e.target.style.borderColor = 'oklch(0.585 0.22 264)')}
                  onBlur={(e) => (e.target.style.borderColor = 'oklch(0.28 0.025 264)')}
                />
              </div>

              {/* Course */}
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.62 0.02 248)' }}>
                  所属课程 <span style={{ color: 'oklch(0.7 0.2 27)' }}>*</span>
                </label>
                <select
                  value={assignmentForm.isNewCourse ? 'new' : assignmentForm.courseId}
                  onChange={(e) => {
                    if (e.target.value === 'new') {
                      setAssignmentForm((f) => ({ ...f, isNewCourse: true, courseId: '' }));
                    } else {
                      setAssignmentForm((f) => ({ ...f, isNewCourse: false, courseId: e.target.value }));
                    }
                  }}
                  className="w-full text-sm rounded-xl px-4 py-3 outline-none transition-colors duration-200"
                  style={{ background: 'oklch(0.178 0.022 264)', border: '1px solid oklch(0.28 0.025 264)', color: 'oklch(0.951 0.008 248)' }}
                >
                  <option value="">选择课程...</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
                  ))}
                  <option value="new">+ 新建课程</option>
                </select>
                {assignmentForm.isNewCourse && (
                  <input
                    type="text"
                    value={assignmentForm.newCourseName}
                    onChange={(e) => setAssignmentForm((f) => ({ ...f, newCourseName: e.target.value }))}
                    placeholder="输入新课程名称"
                    className="w-full text-sm rounded-xl px-4 py-3 outline-none transition-colors duration-200 mt-2"
                    style={{ background: 'oklch(0.178 0.022 264)', border: '1px solid oklch(0.585 0.22 264)', color: 'oklch(0.951 0.008 248)' }}
                  />
                )}
              </div>

              {/* Deadline + Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.62 0.02 248)' }}>
                    截止日期 <span style={{ color: 'oklch(0.7 0.2 27)' }}>*</span>
                  </label>
                  <DateTimePicker
                    value={assignmentForm.deadline ? new Date(assignmentForm.deadline).toISOString() : undefined}
                    onChange={(value) => {
                      const date = new Date(value);
                      const pad = (n: number) => n.toString().padStart(2, '0');
                      const localDt = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
                      setAssignmentForm((f) => ({ ...f, deadline: localDt }));
                    }}
                    placeholder="选择截止日期"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.62 0.02 248)' }}>优先级</label>
                  <select
                    value={assignmentForm.priority}
                    onChange={(e) => setAssignmentForm((f) => ({ ...f, priority: e.target.value as Priority }))}
                    className="w-full text-sm rounded-xl px-4 py-3 outline-none transition-colors duration-200"
                    style={{ background: 'oklch(0.178 0.022 264)', border: '1px solid oklch(0.28 0.025 264)', color: 'oklch(0.951 0.008 248)' }}
                  >
                    <option value="high">🔴 高优先级</option>
                    <option value="medium">🟡 中优先级</option>
                    <option value="low">🟢 低优先级</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.62 0.02 248)' }}>备注说明</label>
                <textarea
                  rows={3}
                  value={assignmentForm.description}
                  onChange={(e) => setAssignmentForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="作业要求、提交方式等补充说明..."
                  className="w-full text-sm rounded-xl px-4 py-3 outline-none transition-colors duration-200 resize-none"
                  style={{ background: 'oklch(0.178 0.022 264)', border: '1px solid oklch(0.28 0.025 264)', color: 'oklch(0.951 0.008 248)' }}
                  onFocus={(e) => (e.target.style.borderColor = 'oklch(0.585 0.22 264)')}
                  onBlur={(e) => (e.target.style.borderColor = 'oklch(0.28 0.025 264)')}
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  onClick={closeAssignmentModal}
                  className="flex-1 font-semibold py-3 rounded-xl transition-all duration-200"
                  style={{ background: 'oklch(0.28 0.025 264 / 0.5)', color: 'oklch(0.62 0.02 248)' }}
                >
                  取消
                </button>
                <button
                  onClick={handleSaveAssignment}
                  disabled={formLoading}
                  className="flex-1 font-semibold py-3 rounded-xl transition-all duration-200 text-white hover:scale-[1.02]"
                  style={{ background: formLoading ? 'oklch(0.45 0.15 264)' : 'oklch(0.585 0.22 264)' }}
                >
                  {formLoading ? '保存中...' : '保存作业'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===== Add/Edit Course Modal ===== */}
      {showAddCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}>
          <div className="rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl" style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold">{editingCourse ? '编辑课程' : '添加新课程'}</h2>
              <button onClick={closeCourseModal} style={{ color: 'oklch(0.62 0.02 248)' }}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.62 0.02 248)' }}>
                  课程名称 <span style={{ color: 'oklch(0.7 0.2 27)' }}>*</span>
                </label>
                <input
                  type="text"
                  value={courseForm.name}
                  onChange={(e) => setCourseForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="例：数据结构与算法"
                  className="w-full text-sm rounded-xl px-4 py-3 outline-none transition-colors duration-200"
                  style={{ background: 'oklch(0.178 0.022 264)', border: '1px solid oklch(0.28 0.025 264)', color: 'oklch(0.951 0.008 248)' }}
                  onFocus={(e) => (e.target.style.borderColor = 'oklch(0.585 0.22 264)')}
                  onBlur={(e) => (e.target.style.borderColor = 'oklch(0.28 0.025 264)')}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'oklch(0.62 0.02 248)' }}>课程图标</label>
                <div className="flex flex-wrap gap-2">
                  {COURSE_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => setCourseForm((f) => ({ ...f, emoji }))}
                      className="w-9 h-9 rounded-lg text-lg transition-all duration-200"
                      style={{
                        background: courseForm.emoji === emoji ? 'oklch(0.585 0.22 264 / 0.3)' : 'oklch(0.178 0.022 264)',
                        border: `1px solid ${courseForm.emoji === emoji ? 'oklch(0.585 0.22 264)' : 'oklch(0.28 0.025 264)'}`,
                      }}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'oklch(0.62 0.02 248)' }}>课程颜色</label>
                <div className="flex gap-2">
                  {COURSE_COLORS.map((color) => (
                    <button
                      key={color}
                      onClick={() => setCourseForm((f) => ({ ...f, color }))}
                      className="w-8 h-8 rounded-full transition-all duration-200"
                      style={{
                        background: color === 'primary' ? 'oklch(0.585 0.22 264)' : color === 'accent' ? 'oklch(0.75 0.18 75)' : color === 'success' ? 'oklch(0.55 0.18 145)' : color === 'secondary' ? 'oklch(0.62 0.18 264)' : 'oklch(0.7 0.18 55)',
                        outline: courseForm.color === color ? '2px solid white' : 'none',
                        outlineOffset: '2px',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={closeCourseModal}
                  className="flex-1 font-semibold py-3 rounded-xl transition-all duration-200"
                  style={{ background: 'oklch(0.28 0.025 264 / 0.5)', color: 'oklch(0.62 0.02 248)' }}
                >
                  取消
                </button>
                <button
                  onClick={handleSaveCourse}
                  disabled={formLoading}
                  className="flex-1 font-semibold py-3 rounded-xl transition-all duration-200 text-white hover:scale-[1.02]"
                  style={{ background: formLoading ? 'oklch(0.45 0.15 264)' : 'oklch(0.585 0.22 264)' }}
                >
                  {formLoading ? '保存中...' : '保存课程'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <OmniflowBadge />
    </div>
  );
};

export default Index;
