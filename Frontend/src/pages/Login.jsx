import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { Input } from "../components/common/Input.jsx";
import { Button } from "../components/common/Button.jsx";
import { AuthLayout } from "../components/layout/AuthLayout.jsx";
import { Mail, Lock, LogIn } from "lucide-react";

export const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await login({ email, password });
      if (res?.success) {
        navigate(from, { replace: true });
      }
    } catch (error) {
      if (error.message?.includes("not verified")) {
        toast.info("Please verify your account with the OTP sent to your email.");
        navigate("/verify-otp", { state: { email } });
      } else {
        toast.error(error.message || "Failed to log in.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back."
      subtitle="Sign in to manage your bookings and tickets."
      sideTitle="The best seats go fast."
      sideText="Sign in and pick up right where you left off."
      footer={
        <>
          New to Eventure?{" "}
          <Link to="/register" className="font-bold text-slate-900 underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          icon={Mail}
          required
        />
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          icon={Lock}
          required
        />
        <Button type="submit" loading={loading} size="lg" icon={LogIn} className="w-full">
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
};

