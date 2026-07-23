import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { supabase } from '../lib/Supabase';

export default function SignUp() {
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');

// ✅ NEW required passenger fields
const [firstName, setFirstName] = useState('');
const [lastName, setLastName] = useState('');
const [dateOfBirth, setDateOfBirth] = useState('');
const [nationality, setNationality] = useState('');
const [passportNumber, setPassportNumber] = useState('');

const [error, setError] = useState(null);
const [successMessage, setSuccessMessage] = useState(null);
const [loading, setLoading] = useState(false);

const navigate = useNavigate();
const [searchParams] = useSearchParams();
const redirect = searchParams.get('redirect') || '/book';

const handleSignUp = async (e) => {
e.preventDefault();
setLoading(true);
setError(null);
setSuccessMessage(null);


try {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) throw error;

  // ✅ Insert into passengers table
  if (data.user) {
    const { error: passengerError } = await supabase
      .from('passengers')
      .insert({
        user_id: data.user.id,
        first_name: firstName,
        last_name: lastName,
        date_of_birth: dateOfBirth,
        nationality,
        passport_number: passportNumber,
        email: email,
      });

    if (passengerError) throw passengerError;
  }

  if (data.user && !data.session) {
    setSuccessMessage(
      'Sign up successful! Please check your email to confirm your account.'
    );

    // ✅ FIXED action_type
    await supabase.from('auth_logs').insert({
      passenger_id: data.user?.id,
      email_used: email,
      action_type: 'signup_success',
      success: true,
      ip_address: 'client-side - consider server/edge function',
    });

    setTimeout(() => {
      navigate('/login');
    }, 6000);

    return;
  }

  if (data.session) {
    await supabase.from('auth_logs').insert({
      passenger_id: data.user?.id,
      email_used: email,
      action_type: 'signup_success',
      success: true,
      ip_address: 'client-side - consider server/edge function',
    });

    navigate(decodeURIComponent(redirect));
  }
} catch (err) {
  setError(err.message || 'An error occurred during sign up.');

  await supabase.from('auth_logs').insert({
    email_used: email,
    action_type: 'signup_failed',
    success: false,
    error_message: err.message,
  });
} finally {
  setLoading(false);
}


};

return ( <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6"> <div className="w-full max-w-md"> <h1 className="text-3xl font-bold text-white mb-8 text-center">
Create Account </h1>

```
    {error && (
      <div className="bg-red-950/50 border border-red-800 text-red-300 p-4 rounded-lg mb-6">
        {error}
      </div>
    )}

    {successMessage && (
      <div className="bg-green-950/50 border border-green-800 text-green-300 p-4 rounded-lg mb-6">
        {successMessage}
      </div>
    )}

    <form onSubmit={handleSignUp} className="space-y-5">

      {/* ✅ NEW FIELDS */}
      <div>
        <label className="block text-slate-300 mb-2">First Name</label>
        <input
          type="text"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
          required
        />
      </div>

      <div>
        <label className="block text-slate-300 mb-2">Last Name</label>
        <input
          type="text"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
          required
        />
      </div>

      <div>
        <label className="block text-slate-300 mb-2">Date of Birth</label>
        <input
          type="date"
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
          required
        />
      </div>

      <div>
        <label className="block text-slate-300 mb-2">Nationality</label>
        <input
          type="text"
          value={nationality}
          onChange={(e) => setNationality(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
          required
        />
      </div>

      <div>
        <label className="block text-slate-300 mb-2">Passport Number</label>
        <input
          type="text"
          value={passportNumber}
          onChange={(e) => setPassportNumber(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
          required
        />
      </div>

      {/* EXISTING FIELDS */}
      <div>
        <label className="block text-slate-300 mb-2">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
          required
          autoComplete="email"
        />
      </div>

      <div>
        <label className="block text-slate-300 mb-2">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3"
          required
          autoComplete="new-password"
          minLength={6}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold disabled:opacity-60 transition-colors"
      >
        {loading ? 'Creating account...' : 'Sign Up'}
      </button>
    </form>

    <p className="mt-6 text-center text-slate-400">
      Already have an account?{' '}
      <Link to="/login" className="text-indigo-400 hover:underline">
        Sign in
      </Link>
    </p>
  </div>
</div>
);
}