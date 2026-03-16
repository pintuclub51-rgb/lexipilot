import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Scale, Mail, Lock, User, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

interface AuthPageProps {
  initialMode?: "login" | "signup" | "forgot";
}

export default function AuthPage({ initialMode = "login" }: AuthPageProps) {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [firmName, setFirmName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { role } = useAuth();

  // Redirect if already logged in and role is available
  useEffect(() => {
    if (role) {
      if (role === "super_admin") navigate("/super-admin/dashboard");
      else if (role === "client") navigate("/client-portal");
      else navigate("/dashboard");
    }
  }, [role, navigate]);

  // Detect plan from URL
  const queryParams = new URLSearchParams(location.search);
  const selectedPlan = queryParams.get("plan") || "starter";

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) {
      toast.error(error.message);
      setLoading(false);
    } else {
      toast.success("Login successful!");
      // The useEffect above will handle redirection once the role is fetched by AuthProvider
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // 1. Sign up user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName },
          emailRedirectTo: window.location.origin,
        },
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error("No user data returned");

      // 2. Create tenant with trial logic
      const slug = firmName.toLowerCase().replace(/ /g, "-").replace(/[^\w-]+/g, "");
      const { data: tenantData, error: tenantError } = await supabase
        .from("tenants")
        .insert({
          name: firmName,
          slug: `${slug}-${Math.random().toString(36).substring(2, 7)}`,
          contact_email: email,
          plan: selectedPlan,
          owner_id: authData.user.id,
          trial_start_date: new Date().toISOString(),
          trial_end_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        })
        .select()
        .single();

      if (tenantError) throw tenantError;

      // 3. Create user role (admin)
      const { error: roleError } = await supabase
        .from("user_roles")
        .insert({
          user_id: authData.user.id,
          tenant_id: tenantData.id,
          role: "admin",
        });

      if (roleError) throw roleError;

      // 4. Update profile with tenant_id
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ tenant_id: tenantData.id })
        .eq("user_id", authData.user.id);

      if (profileError) throw profileError;

      toast.success("Account created! Welcome to LexPilot.");
      // Redirect after role is updated - actually AuthProvider will pick it up
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Password reset link sent to your email!");
      setMode("login");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-primary-foreground mb-4">
            <Scale className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-foreground">SoluGrow</h1>
          <p className="text-sm text-muted-foreground mt-1">Legal Practice Suite</p>
        </div>

        <div className="bg-card rounded-xl border border-border p-6" style={{ boxShadow: "var(--shadow-elevated)" }}>
          <h2 className="font-display text-xl font-semibold text-foreground mb-1">
            {mode === "login" ? "Welcome Back" : mode === "signup" ? "Create Account" : "Reset Password"}
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            {mode === "login" ? "Sign in to your account" : mode === "signup" ? "Start your legal practice journey" : "Enter your email to reset password"}
          </p>

          <form onSubmit={mode === "login" ? handleLogin : mode === "signup" ? handleSignup : handleForgotPassword} className="space-y-4">
            {mode === "signup" && (
              <>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your full name" className="pl-10" required />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Firm Name</label>
                    <div className="relative">
                      <Scale className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input value={firmName} onChange={(e) => setFirmName(e.target.value)} placeholder="Your Law Firm Name" className="pl-10" required />
                    </div>
                  </div>
                </div>
              </>
            )}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-10" required />
              </div>
            </div>
            {mode !== "forgot" && (
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="pl-10" required minLength={6} />
                </div>
              </div>
            )}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : mode === "signup" ? "Create Account" : "Send Reset Link"}
              {!loading && <ArrowRight className="h-4 w-4 ml-2" />}
            </Button>
          </form>

          <div className="mt-4 space-y-2 text-center text-sm">
            {mode === "login" && (
              <>
                <button onClick={() => setMode("forgot")} className="text-primary hover:underline block mx-auto">Forgot password?</button>
                <p className="text-muted-foreground">Don't have an account? <button onClick={() => setMode("signup")} className="text-primary hover:underline">Sign up</button></p>
              </>
            )}
            {mode === "signup" && (
              <p className="text-muted-foreground">Already have an account? <button onClick={() => setMode("login")} className="text-primary hover:underline">Sign in</button></p>
            )}
            {mode === "forgot" && (
              <button onClick={() => setMode("login")} className="text-primary hover:underline">Back to sign in</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
