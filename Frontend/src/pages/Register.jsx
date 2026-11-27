import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { Input } from "../components/common/Input.jsx";
import { Button } from "../components/common/Button.jsx";
import { AuthLayout } from "../components/layout/AuthLayout.jsx";
import { Mail, Lock, User, Phone, UserPlus } from "lucide-react";

export const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    role: "user",
  });
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      const res = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        role: formData.role,
      });

      if (res?.success) {
        navigate("/verify-otp", { state: { email: formData.email } });
      }
    } catch (error) {
      toast.error(error.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { value: "user", title: "Attendee", text: "Discover & book events" },
    { value: "admin", title: "Organizer", text: "Create & manage events" },
  ];

  return (
    <AuthLayout
      title="Create your account."
      subtitle="Join Eventure to discover and book extraordinary events."
      sideTitle="Every great story starts with a ticket."
      sideText="Concerts, conferences and workshops — all in one place."
      image="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=2000&auto=format&fit=crop"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-bold text-slate-900 underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Role picker */}
        <div className="grid grid-cols-2 gap-4">
          {roles.map((r) => (
            <label
              key={r.value}
              className={`cursor-pointer rounded-2xl border-2 p-5 transition-all ${
                formData.role === r.value
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 text-slate-900 hover:border-slate-400"
              }`}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={formData.role === r.value}
                onChange={handleChange}
                className="sr-only"
              />
              <span className="block text-lg font-black">{r.title}</span>
              <span className={`text-base ${formData.role === r.value ? "text-slate-300" : "text-slate-500"}`}>
                {r.text}
              </span>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Input label="Full name" name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" icon={User} required />
          <Input label="Phone (optional)" name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="+880 1XXX" icon={Phone} />
        </div>
        <Input label="Email address" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" icon={Mail} required />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Input label="Password" name="password" type="password" value={formData.password} onChange={handleChange} placeholder="••••••••" icon={Lock} required />
          <Input label="Confirm password" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} placeholder="••••••••" icon={Lock} required />
        </div>

        <Button type="submit" loading={loading} size="lg" icon={UserPlus} className="w-full">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
};

