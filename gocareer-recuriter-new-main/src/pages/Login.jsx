import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronDown, Shield } from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { sendOtp, normalizePhoneInput } from "@/features/auth/api/auth.api";
import { cn } from "@/lib/utils";

export default function Login() {
  const navigate = useNavigate();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const cleaned = normalizePhoneInput(phone);
    if (!/^\d{10}$/.test(cleaned)) {
      const msg = "Please enter a valid 10-digit mobile number.";
      setError(msg);
      toast.error(msg);
      return;
    }
    setLoading(true);
    try {
      const res = await sendOtp(cleaned, "recruiter");
      const payload = res?.data?.data ?? res?.data;
      const isExplicitFailure =
        res?.data?.success === false ||
        payload?.success === false ||
        payload?.allowed === false ||
        payload?.isValid === false;

      if (isExplicitFailure) {
        const msg =
          payload?.message ||
          res?.data?.message ||
          "This number is not allowed to login.";
        setError(msg);
        toast.error(msg);
        return;
      }

      sessionStorage.setItem(
        "recruiterOtpContext",
        JSON.stringify({ phone: cleaned, mode: "login" }),
      );
      navigate("/otp", { state: { phone: cleaned, mode: "login" } });
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to send OTP. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell subtitle="AI-powered recruiting for modern teams">
      <div className="space-y-2">
        <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[var(--text-primary)] dark:text-white">
          Welcome back!
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-muted)] dark:text-slate-400">
          Sign in to continue to your recruiter dashboard
        </p>
      </div>

      {error ? <p className="mt-4 text-xs text-red-500 dark:text-red-400">{error}</p> : null}

      <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
        <div className="space-y-2.5">
          <label className="text-sm font-medium text-[var(--text-secondary)] dark:text-slate-300">
            Phone number
          </label>
          <div className="login-phone-input">
            <button
              type="button"
              tabIndex={-1}
              className={cn(
                "flex items-center gap-1 border-r px-4 text-sm font-medium",
                "border-violet-200/80 text-[var(--text-secondary)] dark:border-white/10 dark:text-slate-300",
              )}
            >
              +91
              <ChevronDown className="size-3.5 opacity-60" />
            </button>
            <input
              inputMode="numeric"
              placeholder="9876543210"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              className={cn(
                "h-[52px] flex-1 bg-transparent px-4 text-sm outline-none",
                "text-[var(--text-primary)] placeholder:text-[var(--text-muted)]",
                "dark:text-white dark:placeholder:text-slate-500",
              )}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand to-brand-deep text-base font-semibold text-white shadow-[0_12px_32px_rgba(139,92,246,0.35)] transition-all hover:from-brand-hover hover:to-brand-active disabled:opacity-60"
        >
          {loading ? "Sending..." : "Send OTP"}
          <ArrowRight className="size-4" />
        </button>
      </form>

      <div className="relative py-4">
        <div className="absolute inset-x-0 top-1/2 h-px bg-violet-200/80 dark:bg-white/10" />
        <p className="relative mx-auto w-fit bg-transparent px-3 text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
          or
        </p>
      </div>

      <p className="flex items-center justify-center gap-2 text-sm text-[var(--text-muted)] dark:text-slate-400">
        <Shield className="size-4 text-brand dark:text-brand-soft" />
        Secure recruiter access
      </p>

      <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
        Don&apos;t have an account?{" "}
        <Link to="/signup" className="font-medium text-brand hover:underline dark:text-brand-soft">
          Create one
        </Link>
      </p>
    </AuthShell>
  );
}
