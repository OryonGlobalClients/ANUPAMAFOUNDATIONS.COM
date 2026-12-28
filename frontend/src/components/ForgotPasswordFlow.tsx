import React, { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  MailCheck,
  ShieldCheck,
} from "lucide-react";

interface ForgotPasswordFlowProps {
  initialIdentifier?: string;
  onBackToLogin: () => void;
  title?: string;
}

export function ForgotPasswordFlow({
  initialIdentifier = "",
  onBackToLogin,
  title = "Reset Your Password",
}: ForgotPasswordFlowProps) {
  const [step, setStep] = useState<"request" | "verify" | "reset" | "done">("request");
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleSendOtp(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setError("");
    if (!identifier.trim()) {
      setError("Please enter your User ID or registered email.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send password reset code.");
        return;
      }
      setMaskedEmail(data.maskedEmail || identifier.trim());
      setCooldown(60);
      setStep("verify");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const cleanedOtp = otp.replace(/\D/g, "");
    if (cleanedOtp.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/auth/verify-reset-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: identifier.trim(), otp: cleanedOtp }),
      });
      const data = await res.json();
      if (!res.ok || !data.resetToken) {
        setError(data.error || "Invalid or expired verification code.");
        return;
      }
      setResetToken(data.resetToken);
      setStep("reset");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToken, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update password.");
        return;
      }
      setStep("done");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="text-center space-y-1">
        <div className="w-10 h-10 rounded-full bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center mx-auto mb-2">
          {step === "done" ? (
            <CheckCircle2 className="w-5 h-5 text-green-700" />
          ) : step === "verify" ? (
            <MailCheck className="w-5 h-5" />
          ) : step === "reset" ? (
            <ShieldCheck className="w-5 h-5" />
          ) : (
            <KeyRound className="w-5 h-5" />
          )}
        </div>
        <h2 className="text-lg font-extrabold text-[#171717]">{title}</h2>
        <p className="text-xs text-[#666666]">
          {step === "request" &&
            "Enter your User ID or registered email to receive a 6-digit OTP."}
          {step === "verify" &&
            `Enter the 6-digit verification code sent to ${maskedEmail}.`}
          {step === "reset" &&
            "Create a strong new password (minimum 8 characters)."}
          {step === "done" &&
            "Your password has been updated. You can now sign in."}
        </p>
      </div>

      {/* Step Progress Indicator */}
      {step !== "done" && (
        <div className="flex items-center justify-center gap-2 text-[11px] font-semibold">
          {[
            { id: "request", label: "1. Email/ID" },
            { id: "verify", label: "2. Verify OTP" },
            { id: "reset", label: "3. New Password" },
          ].map((s) => {
            const active = step === s.id;
            return (
              <span
                key={s.id}
                className={`px-2.5 py-1 rounded-full ${
                  active
                    ? "bg-[#FCE4E4] text-[#650F13]"
                    : "bg-[#F7F6F5] text-[#888888]"
                }`}
              >
                {s.label}
              </span>
            );
          })}
        </div>
      )}

      {step === "request" && (
        <form onSubmit={handleSendOtp} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#171717] mb-1">
              User ID or Registered Email *
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="rahul.sharma@example.com or anupama"
              className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
            />
          </div>
          {error && <p className="text-xs text-[#B52C2C] font-medium">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#B52C2C] hover:bg-[#992222] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
          >
            {submitting ? "Sending OTP..." : "Send Verification Code"}
          </button>
        </form>
      )}

      {step === "verify" && (
        <form onSubmit={handleVerifyOtp} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#171717] mb-1">
              6-Digit Verification Code *
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              placeholder="Enter 6-digit OTP"
              className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-center text-lg font-bold tracking-[0.35em] focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
            />
          </div>
          {error && <p className="text-xs text-[#B52C2C] font-medium">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#B52C2C] hover:bg-[#992222] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
          >
            {submitting ? "Verifying..." : "Verify Code"}
          </button>
          <div className="flex items-center justify-between text-xs pt-1">
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep("request");
              }}
              className="text-[#666666] hover:text-[#171717] cursor-pointer"
            >
              Change Email/ID
            </button>
            <button
              type="button"
              disabled={cooldown > 0 || submitting}
              onClick={() => handleSendOtp()}
              className="text-[#B52C2C] font-semibold disabled:opacity-50 hover:underline cursor-pointer"
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
            </button>
          </div>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={handleResetPassword} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#171717] mb-1">
              New Password *
            </label>
            <div className="relative">
              <input
                type={showNewPwd ? "text" : "password"}
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
              />
              <button
                type="button"
                onClick={() => setShowNewPwd((v) => !v)}
                aria-label={showNewPwd ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] cursor-pointer"
              >
                {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#171717] mb-1">
              Confirm New Password *
            </label>
            <div className="relative">
              <input
                type={showConfirmPwd ? "text" : "password"}
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPwd((v) => !v)}
                aria-label={showConfirmPwd ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] cursor-pointer"
              >
                {showConfirmPwd ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
          {error && <p className="text-xs text-[#B52C2C] font-medium">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#B52C2C] hover:bg-[#992222] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
          >
            {submitting ? "Updating Password..." : "Update Password"}
          </button>
        </form>
      )}

      {step === "done" && (
        <button
          type="button"
          onClick={onBackToLogin}
          className="w-full bg-[#B52C2C] hover:bg-[#992222] text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
        >
          Back to Sign In
        </button>
      )}

      {step !== "done" && (
        <div className="text-center pt-1">
          <button
            type="button"
            onClick={onBackToLogin}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#B52C2C] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Sign In
          </button>
        </div>
      )}
    </div>
  );
}
