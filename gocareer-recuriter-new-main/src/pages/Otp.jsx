import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Check, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import {
  sendOtp,
  verifyOtp,
  recruiterSignup,
  getMe,
} from "@/features/auth/api/auth.api";
import { useAuthStore } from "@/app/store/auth.store";

function readOtpContext(location) {
  if (location.state?.phone) return location.state;
  try {
    const raw = sessionStorage.getItem("recruiterOtpContext");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function Otp() {
  const location = useLocation();
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const ctx = readOtpContext(location);
  const phone = ctx?.phone || "";
  const mode = ctx?.mode || "login";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(30);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!phone) navigate("/login", { replace: true });
  }, [phone, navigate]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setInterval(() => setResendSeconds((s) => s - 1), 1000);
    return () => window.clearInterval(timer);
  }, [resendSeconds]);

  const formattedPhone = phone ? `+91 ${phone.slice(0, 5)} ${phone.slice(5)}` : "";

  const finishAuth = async (token, user) => {
    setAuth(user, token);
    const me = await getMe();
    setAuth(me.data?.data || user, token);
    sessionStorage.removeItem("recruiterOtpContext");
    sessionStorage.removeItem("recruiterSignupRef");
    navigate("/", { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const code = otp.replace(/\D/g, "");
    if (code.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "signup" && ctx?.signupData) {
        const fd = new FormData();
        const d = ctx.signupData;
        fd.append("phone", phone);
        fd.append("name", d.name || "");
        fd.append("email", d.email || "");
        fd.append("companyName", d.companyName || "");
        fd.append("companySize", d.companySize || "");
        if (d.department) fd.append("department", d.department);
        if (d.logoFile) fd.append("companyLogo", d.logoFile);
        if (d.referralCode) fd.append("referralToken", d.referralCode);
        const res = await recruiterSignup(fd);
        const data = res.data?.data || res.data;
        await finishAuth(data.accessToken || data.token, data.user || data);
      } else {
        const res = await verifyOtp(phone, code);
        const data = res.data?.data || res.data;
        await finishAuth(data.accessToken || data.token, data.user || data);
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Invalid or expired code.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await sendOtp(phone, mode === "login" ? "recruiter" : undefined);
      setResendSeconds(30);
      toast.success("OTP sent again");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not resend OTP");
    } finally {
      setResending(false);
    }
  };

  if (!phone) return null;

  return (
    <AuthShell showBrand={false}>
      <button
        type="button"
        onClick={() => navigate(mode === "signup" ? "/signup" : "/login")}
        className="mb-6 flex items-center gap-1 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-brand dark:text-slate-400 dark:hover:text-brand-soft"
      >
        <ChevronLeft className="size-4" />
        Back
      </button>

      <div className="space-y-2">
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[var(--text-primary)] dark:text-white">
          Enter OTP
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-muted)] dark:text-slate-400">
          We&apos;ve sent a 6-digit code to {formattedPhone}
        </p>
      </div>

      {error ? <p className="mt-4 text-center text-xs text-red-500">{error}</p> : null}

      <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
        <div className="flex justify-center">
          <InputOTP maxLength={6} value={otp} onChange={setOtp}>
            <InputOTPGroup className="gap-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <InputOTPSlot
                  key={i}
                  index={i}
                  className="h-14 w-12 rounded-xl border-violet-200/80 text-lg dark:border-white/10"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        <p className="text-center text-sm text-brand dark:text-brand-soft">
          {resendSeconds > 0
            ? `Resend OTP in 00:${String(resendSeconds).padStart(2, "0")}`
            : "You can resend OTP now"}
        </p>

        <button
          type="submit"
          disabled={loading}
          className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand to-brand-deep text-base font-semibold text-white shadow-[0_12px_32px_rgba(139,92,246,0.35)] transition-all hover:from-brand-hover hover:to-brand-active disabled:opacity-60"
        >
          {loading ? "Verifying..." : "Verify & Sign In"}
          <Check className="size-4" />
        </button>

        <button
          type="button"
          disabled={resending || resendSeconds > 0}
          onClick={handleResend}
          className="w-full text-center text-sm font-medium text-brand hover:underline disabled:opacity-50 dark:text-brand-soft"
        >
          {resending ? "Sending…" : "Resend code"}
        </button>

        <Link
          to={mode === "signup" ? "/signup" : "/login"}
          className="block w-full text-center text-sm font-medium text-brand hover:underline dark:text-brand-soft"
        >
          Change phone number
        </Link>
      </form>
    </AuthShell>
  );
}
