// pages/ResetPassword.jsx
import { useState } from 'react';
import { supabase } from '../lib/Supabase';
import { useNavigate } from 'react-router-dom';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const navigate = useNavigate();

  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage(null);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setMessage('Password updated successfully. Redirecting...');

      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">
      <form
        onSubmit={handleUpdatePassword}
        className="bg-slate-900 p-6 rounded-lg w-full max-w-md space-y-4"
      >
        <h2 className="text-white text-xl font-bold">
          Reset Password
        </h2>

        {message && (
          <p className="text-sm text-slate-300">{message}</p>
        )}

        <input
          type="password"
          placeholder="New password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          className="w-full p-3 rounded bg-slate-800 text-white"
          required
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-indigo-600 text-white rounded"
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}

