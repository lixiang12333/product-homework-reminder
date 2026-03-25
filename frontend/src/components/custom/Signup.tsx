import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { API_BASE_URL } from '@/config/constants';

const Signup = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated === true) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password || !confirmPassword) {
      setError('请填写所有必填项');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }
    if (password.length < 6) {
      setError('密码至少需要6位字符');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, confirmPassword }),
      });
      const data = await res.json();
      if (data.success && data.data?.token) {
        login(data.data.token);
        toast.success('注册成功', { description: `欢迎加入，${name}！` });
        navigate('/', { replace: true });
      } else {
        setError(data.message || '注册失败，请稍后重试');
      }
    } catch {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: 'oklch(0.178 0.022 264)',
    border: '1px solid oklch(0.28 0.025 264)',
    color: 'oklch(0.951 0.008 248)',
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8" style={{ background: 'oklch(0.178 0.022 264)' }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, oklch(0.585 0.22 264), oklch(0.62 0.18 264))' }}>
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-lg font-bold" style={{ color: 'oklch(0.951 0.008 248)' }}>DDL提醒</p>
            <p className="text-xs" style={{ color: 'oklch(0.62 0.02 248)' }}>作业管理系统</p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8 shadow-2xl" style={{ background: 'oklch(0.208 0.024 264)', border: '1px solid oklch(0.28 0.025 264)' }}>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'oklch(0.951 0.008 248)' }}>创建账号</h1>
          <p className="text-sm mb-6" style={{ color: 'oklch(0.62 0.02 248)' }}>注册后即可管理你的课程和作业</p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background: 'oklch(0.577 0.245 27.325 / 0.15)', border: '1px solid oklch(0.577 0.245 27.325 / 0.3)', color: 'oklch(0.7 0.2 27)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.62 0.02 248)' }}>姓名 <span style={{ color: 'oklch(0.577 0.245 27.325)' }}>*</span></label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="你的姓名"
                autoComplete="name"
                className="w-full text-sm rounded-xl px-4 py-3 outline-none transition-all duration-200"
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = 'oklch(0.585 0.22 264)')}
                onBlur={(e) => (e.target.style.borderColor = 'oklch(0.28 0.025 264)')}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.62 0.02 248)' }}>邮箱地址 <span style={{ color: 'oklch(0.577 0.245 27.325)' }}>*</span></label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                autoComplete="email"
                className="w-full text-sm rounded-xl px-4 py-3 outline-none transition-all duration-200"
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = 'oklch(0.585 0.22 264)')}
                onBlur={(e) => (e.target.style.borderColor = 'oklch(0.28 0.025 264)')}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.62 0.02 248)' }}>密码 <span style={{ color: 'oklch(0.577 0.245 27.325)' }}>*</span></label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="至少6位字符"
                autoComplete="new-password"
                className="w-full text-sm rounded-xl px-4 py-3 outline-none transition-all duration-200"
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = 'oklch(0.585 0.22 264)')}
                onBlur={(e) => (e.target.style.borderColor = 'oklch(0.28 0.025 264)')}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: 'oklch(0.62 0.02 248)' }}>确认密码 <span style={{ color: 'oklch(0.577 0.245 27.325)' }}>*</span></label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="再次输入密码"
                autoComplete="new-password"
                className="w-full text-sm rounded-xl px-4 py-3 outline-none transition-all duration-200"
                style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = 'oklch(0.585 0.22 264)')}
                onBlur={(e) => (e.target.style.borderColor = 'oklch(0.28 0.025 264)')}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full font-semibold py-3 rounded-xl transition-all duration-200 text-white mt-2"
              style={{ background: loading ? 'oklch(0.45 0.15 264)' : 'oklch(0.585 0.22 264)' }}
            >
              {loading ? '注册中...' : '创建账号'}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: 'oklch(0.62 0.02 248)' }}>
            已有账号？{' '}
            <Link to="/login" className="font-semibold transition-colors duration-200" style={{ color: 'oklch(0.585 0.22 264)' }}>
              立即登录
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
