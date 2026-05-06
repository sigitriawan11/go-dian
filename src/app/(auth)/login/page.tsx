"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, ChefHat, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.error || "Invalid credentials. Please try again.");
        return;
      }

      toast.success("Welcome back! Redirecting...");
      // Hard redirect ensures new session cookie is picked up before page load
      if (result.data?.role === "EMPLOYEE") {
        window.location.href = "/employee";
      } else {
        window.location.href = "/";
      }
    } catch {
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0A0A0F]">
      {/* Left Panel - Branding */}
      <div
        className="hidden lg:flex lg:w-1/2 xl:w-[55%] flex-col justify-between p-12 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #0A0A0F 0%, #111118 50%, #16161F 100%)",
        }}
      >
        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />

        {/* Glow effects */}
        <div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
          style={{ background: "radial-gradient(circle, #7C6FFF, transparent)" }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full opacity-8 blur-3xl pointer-events-none"
          style={{ background: "radial-gradient(circle, #A855F7, transparent)" }}
        />

        <div className="relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)" }}
            >
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <span
              className="text-xl font-bold"
              style={{ fontFamily: "var(--font-sora)", color: "#F0EFF8" }}
            >
              Go Dian
            </span>
          </div>
        </div>

        {/* Center Content */}
        <div className="relative z-10 flex flex-col gap-8">
          <div>
            <h1
              className="text-4xl xl:text-5xl font-bold leading-tight mb-4"
              style={{ fontFamily: "var(--font-sora)", color: "#F0EFF8" }}
            >
              Smart Team
              <br />
              <span
                style={{
                  background: "linear-gradient(135deg, #7C6FFF, #A855F7)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                Order Management
              </span>
            </h1>
            <p className="text-lg" style={{ color: "#9896B0" }}>
              Streamline your team&apos;s meal orders, track payments, and manage employee
              balances — all in one place.
            </p>
          </div>

          {/* Feature bullets */}
          <div className="flex flex-col gap-4">
            {[
              { icon: "🍜", text: "Track daily meal orders for your whole team" },
              { icon: "💳", text: "Auto-deduct balances when orders are completed" },
              { icon: "📊", text: "Real-time dashboards and payment analytics" },
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-center gap-3 p-3 rounded-xl"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-sm" style={{ color: "#9896B0" }}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" style={{ color: "#22D3A0" }} />
            <span className="text-sm" style={{ color: "#5E5C72" }}>
              Secure, internal use only
            </span>
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div
        className="flex-1 flex items-center justify-center p-8 lg:p-12"
        style={{ background: "#111118" }}
      >
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #7C6FFF, #A855F7)" }}
            >
              <ChefHat className="w-4 h-4 text-white" />
            </div>
            <span
              className="text-lg font-bold"
              style={{ fontFamily: "var(--font-sora)", color: "#F0EFF8" }}
            >
              Go Dian
            </span>
          </div>

          <div className="mb-8">
            <h2
              className="text-2xl font-bold mb-2"
              style={{ fontFamily: "var(--font-sora)", color: "#F0EFF8" }}
            >
              Welcome back
            </h2>
            <p className="text-sm" style={{ color: "#9896B0" }}>
              Sign in to your Go Dian admin account
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <Label
                htmlFor="email"
                className="text-sm font-medium"
                style={{ color: "#9896B0" }}
              >
                Email address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@godian.com"
                autoComplete="email"
                {...register("email")}
                className="h-11"
                style={{
                  background: "#16161F",
                  border: errors.email
                    ? "1px solid #F43F5E"
                    : "1px solid rgba(255,255,255,0.09)",
                  color: "#F0EFF8",
                  borderRadius: "8px",
                }}
              />
              {errors.email && (
                <p className="text-xs" style={{ color: "#F43F5E" }}>
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label
                htmlFor="password"
                className="text-sm font-medium"
                style={{ color: "#9896B0" }}
              >
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                {...register("password")}
                className="h-11"
                style={{
                  background: "#16161F",
                  border: errors.password
                    ? "1px solid #F43F5E"
                    : "1px solid rgba(255,255,255,0.09)",
                  color: "#F0EFF8",
                  borderRadius: "8px",
                }}
              />
              {errors.password && (
                <p className="text-xs" style={{ color: "#F43F5E" }}>
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="h-11 font-semibold mt-2 transition-all duration-150 active:scale-[0.98]"
              style={{
                background: isLoading
                  ? "rgba(124,111,255,0.5)"
                  : "linear-gradient(135deg, #7C6FFF, #A855F7)",
                color: "white",
                border: "none",
                borderRadius: "8px",
              }}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <div
            className="mt-8 p-4 rounded-xl flex gap-3"
            style={{
              background: "rgba(124,111,255,0.06)",
              border: "1px solid rgba(124,111,255,0.15)",
            }}
          >
            <div className="text-accent-primary mt-0.5">💡</div>
            <div>
              <p className="text-xs font-medium mb-1" style={{ color: "#7C6FFF" }}>
                Default credentials
              </p>
              <p className="text-xs" style={{ color: "#9896B0", fontFamily: "var(--font-jetbrains-mono)" }}>
                admin@godian.com / admin123
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
