// pages/Login.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, AlertCircle, User } from 'lucide-react';
import { supabase } from '../lib/Supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // ✅ FIXED: redirect should NOT depend on admin mode
  const redirect = searchParams.get('redirect') || '/book';

  // 🔐 Listen for auth changes
  useEffect(() => {
    const { data: listener } =
      supabase.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT' || event === 'USER_DELETED') {
          localStorage.removeItem('lastActivity');
          if (window.location.pathname !== '/login')
            navigate('/login');
        }
      });

    return () =>
      listener.subscription.unsubscribe();
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1️⃣ Authenticate
      const { data: authData, error: authError } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (authError) throw authError;

      const userId = authData.user?.id;

      // 2️⃣ Get passenger profile
      const { data: passenger } = await supabase
        .from('passengers')
        .select('passenger_id, is_admin')
        .eq('user_id', userId)
        .maybeSingle();

      // 🚨 If no profile → complete profile
      if (!passenger) {
        navigate('/complete-profile');
        return;
      }

      // 3️⃣ Admin validation
      if (isAdminMode) {
        if (!passenger.is_admin) {
          throw new Error('You are not an admin. Access denied.');
        }

        const { data: adminRecord } =
          await supabase
            .from('administrators')
            .select('admin_id')
            .eq('email', email.trim().toLowerCase())
            .single();

        if (!adminRecord) {
          throw new Error('Admin account not properly configured.');
        }

        await supabase
          .from('administrators')
          .update({
            last_login: new Date().toISOString(),
          })
          .eq('email', email.trim().toLowerCase());
      }

      // 4️⃣ Log success
      await supabase.from('auth_logs').insert({
        passenger_id: passenger.passenger_id,
        email_used: email.trim().toLowerCase(),
        action_type: 'login_success',
        success: true,
        user_agent: navigator.userAgent,
      });

      // ✅ 5️⃣ FINAL REDIRECT LOGIC (FIXED)

    let finalRedirect = '/book';
    if (isAdminMode) {
      finalRedirect = '/admin/dashboard';
    } else{ 
      finalRedirect = redirect || '/book'; }
    navigate(finalRedirect);

    } catch (err) {
      console.error('Login error:', err);

      await supabase.from('auth_logs').insert({
        email_used: email.trim().toLowerCase(),
        action_type: 'login_failed',
        success: false,
        error_message: err.message,
        user_agent: navigator.userAgent,
      });

      setError(
        err.message.includes('Invalid login credentials')
          ? 'Invalid email or password'
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-indigo-600/20 border border-indigo-500/30 mb-4">
            {isAdminMode ? (
              <ShieldCheck className="w-8 h-8 text-indigo-400" />
            ) : (
              <User className="w-8 h-8 text-emerald-400" />
            )}
          </div>

          <h1 className="text-3xl font-bold text-white tracking-tight">
            {isAdminMode ? 'Admin Portal' : 'Sign In'}
          </h1>

          <p className="text-slate-400 mt-2">
            {isAdminMode
              ? 'Sign in to manage Ronald Cruisers'
              : 'Welcome back to Ronald Cruisers'}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex bg-slate-900 rounded-lg p-1 mb-8">
          <button
            onClick={() => setIsAdminMode(false)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
              !isAdminMode
                ? 'bg-slate-800 text-white shadow'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            Passenger
          </button>

          <button
            onClick={() => setIsAdminMode(true)}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
              isAdminMode
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            Admin
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-950/60 border border-red-800/60 rounded-lg flex items-start gap-3 text-red-300 text-sm">
            <AlertCircle className="w-5 h-5 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="Email"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-11 pr-4 py-3 text-white"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              placeholder="Password"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-11 pr-4 py-3 text-white"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 bg-indigo-600 rounded-lg text-white ${
              loading ? 'opacity-70' : ''
            }`}
           >
            {loading
              ? 'Signing in...'
              : `Sign In as ${isAdminMode ? 'Admin' : 'Passenger'}`}
           </button>
         </form>
           <div className="text-right mt-2">
          <button
         type="button"
         onClick={async () => {
         if (!email) {
          setError('Enter your email first to reset password');
         return;
         }

         setLoading(true);
         setError(null);

          try {
          const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim().toLowerCase(),
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        );

        if (error) throw error;

        setError('Password reset email sent. Check your inbox.');
         } catch (err) {
        setError(err.message);
        } finally {
        setLoading(false);
       }
      }}
     className="text-sm text-indigo-400 hover:underline"
     >
      Forgot Password?
       </button>
       </div>

        {/* Sign Up link */}
        {!isAdminMode && (
          <p className="mt-6 text-center text-sm text-slate-400">
            Don't have an account?{' '}
            <Link
              to={`/signup?redirect=${encodeURIComponent('/book')}`}
              className="text-indigo-400 hover:underline"
            >
              Sign up
            </Link>
          </p>
        )}

      </div>
    </div>
  );
}
