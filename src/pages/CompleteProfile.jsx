import React, { useEffect, useState } from "react";
import { supabase } from "../lib/Supabase";
import { useNavigate } from "react-router-dom";
import { Loader2, CheckCircle } from "lucide-react";

export default function CompleteProfile() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    nationality: "",
    passport_number: "",
    phone_number: "",
    address: "",
  });

  useEffect(() => {
    initUser();
  }, []);

  const initUser = async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) {
      navigate("/login");
      return;
    }

    setUser(data.user);

    // Fetch existing passenger
    const { data: existing } = await supabase
      .from("passengers")
      .select("*")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (existing) {
      // Redirect based on admin flag
      if (existing.is_admin) {
        navigate("/admin/dashboard");
      } else {
        navigate("/book");
      }
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setMessage("");

    try {
      // Upsert to avoid 409 conflict on email/passport_number
      const { error } = await supabase
        .from("passengers")
        .upsert(
          [
            {
              ...form,
              user_id: user.id,
              email: user.email,
            },
          ],
          { onConflict: ["user_id"] } // ensure single row per user
        );

      if (error) throw error;

      setMessage("✅ Profile saved successfully!");

      // Redirect after success
      setTimeout(async () => {
        // Fetch updated passenger to check admin flag
        const { data: updated } = await supabase
          .from("passengers")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (updated?.is_admin) {
          navigate("/admin/dashboard");
        } else {
          navigate("/book");
        }
      }, 1500);

    } catch (err) {
      console.error(err);
      setMessage(
        "❌ Failed to save profile. Make sure email or passport number is unique."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center px-6">
      <div className="max-w-2xl w-full bg-slate-900 p-8 rounded-2xl border border-slate-700">
        <h1 className="text-3xl font-bold mb-6">Complete Your Profile</h1>

        {message && (
          <div className="mb-4 p-3 bg-indigo-600 rounded flex gap-2 items-center">
            <CheckCircle />
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <input
              name="first_name"
              placeholder="First Name"
              onChange={handleChange}
              required
              className="p-3 bg-slate-800 rounded"
            />
            <input
              name="last_name"
              placeholder="Last Name"
              onChange={handleChange}
              required
              className="p-3 bg-slate-800 rounded"
            />
          </div>

          <select
            name="gender"
            onChange={handleChange}
            className="w-full p-3 bg-slate-800 rounded"
          >
            <option value="">Select Gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>

          <input
            type="date"
            name="date_of_birth"
            onChange={handleChange}
            required
            className="w-full p-3 bg-slate-800 rounded"
          />

          <input
            name="nationality"
            placeholder="Nationality"
            onChange={handleChange}
            required
            className="w-full p-3 bg-slate-800 rounded"
          />

          <input
            name="passport_number"
            placeholder="Passport Number"
            onChange={handleChange}
            required
            className="w-full p-3 bg-slate-800 rounded"
          />

          <input
            name="phone_number"
            placeholder="Phone Number"
            onChange={handleChange}
            className="w-full p-3 bg-slate-800 rounded"
          />

          <textarea
            name="address"
            placeholder="Address"
            onChange={handleChange}
            className="w-full p-3 bg-slate-800 rounded"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 p-3 rounded flex justify-center items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" />
                Saving...
              </>
            ) : (
              "Save Profile"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}