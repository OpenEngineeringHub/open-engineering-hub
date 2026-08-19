import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useUserStore } from "@/store/user-store";
import { Cpu, Github, Mail, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auth/login")({
  head: () => ({
    meta: [
      { title: "Login — Open Engineering Hub" },
      { name: "description", content: "Log in to your Open Engineering Hub account." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const setProfile = useUserStore((s) => s.setProfile);

  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "register") {
        // Sign up
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name, username },
          },
        });

        if (signUpError) throw signUpError;

        if (data.user && !data.session) {
          // Email confirmation needed
          setMessage("Check your email to confirm your account, then log in.");
          setMode("login");
          setLoading(false);
          return;
        }

        if (data.user) {
          setProfile({
            name: name || email.split("@")[0]!,
            username: username || email.split("@")[0]!,
            email,
            avatarUrl: data.user.user_metadata?.["avatar_url"] as string | undefined,
          });
          void navigate({ to: "/" });
        }
      } else {
        // Sign in
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;

        if (data.user) {
          const meta = data.user.user_metadata ?? {};
          setProfile({
            name: (meta["name"] as string) || email.split("@")[0]!,
            username: (meta["username"] as string) || email.split("@")[0]!,
            email,
            avatarUrl: meta["avatar_url"] as string | undefined,
          });
          void navigate({ to: "/" });
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGitHub() {
    setError(null);
    setLoading(true);
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (oauthError) {
      setError(oauthError.message);
      setLoading(false);
    }
    // Browser redirects — no further action needed here
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      {/* Brand */}
      <div className="mb-10 flex flex-col items-center gap-3">
        <div className="flex size-12 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
          <Cpu className="size-6 text-primary" strokeWidth={1.5} />
        </div>
        <div className="text-center">
          <h1 className="text-lg font-semibold text-foreground">Open Engineering Hub</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Build real engineering skills</p>
        </div>
      </div>

      <div className="w-full max-w-sm">
        {/* Card */}
        <div className="rounded-2xl border border-border bg-elevated p-8 shadow-2xl">
          {/* Tabs */}
          <div className="mb-6 flex rounded-lg border border-border bg-background p-1">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                id={`auth-tab-${m}`}
                onClick={() => {
                  setMode(m);
                  setError(null);
                  setMessage(null);
                }}
                className={cn(
                  "flex-1 rounded-md py-1.5 text-sm font-medium transition-colors",
                  mode === m
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {m === "login" ? "Login" : "Register"}
              </button>
            ))}
          </div>

          {/* Messages */}
          {message && (
            <div className="mb-4 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2.5 text-xs text-primary">
              {message}
            </div>
          )}
          {error && (
            <div className="mb-4 rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-xs text-destructive">
              {error}
            </div>
          )}

          {/* GitHub OAuth */}
          <button
            id="auth-github-btn"
            onClick={handleGitHub}
            disabled={loading}
            className="mb-4 flex w-full items-center justify-center gap-2.5 rounded-lg border border-border bg-background py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-elevated disabled:opacity-50"
          >
            <Github className="size-4" />
            Continue with GitHub
          </button>

          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-elevated px-2 text-xs text-muted-foreground">or email</span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleEmailAuth} className="space-y-3">
            {mode === "register" && (
              <>
                <div>
                  <label htmlFor="auth-name" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ada Lovelace"
                    required={mode === "register"}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label htmlFor="auth-username" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                    Username
                  </label>
                  <input
                    id="auth-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, "-"))}
                    placeholder="ada-lovelace"
                    required={mode === "register"}
                    pattern="[a-z0-9\-]+"
                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={8}
                  className="w-full rounded-lg border border-border bg-background py-2.5 pl-3 pr-9 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                </button>
              </div>
            </div>

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={loading}
              className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  {mode === "login" ? "Login" : "Create account"}
                  <ArrowRight className="size-3.5" />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Open source · Free forever ·{" "}
          <a
            href="https://github.com/open-engineering-hub"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground"
          >
            GitHub
          </a>
        </p>
      </div>
    </div>
  );
}
