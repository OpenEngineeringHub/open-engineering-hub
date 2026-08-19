import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useUserStore } from "@/store/user-store";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth/callback")({
  head: () => ({ meta: [{ title: "Signing in… — Open Engineering Hub" }] }),
  component: AuthCallbackPage,
});

function AuthCallbackPage() {
  const navigate = useNavigate();
  const setProfile = useUserStore((s) => s.setProfile);

  useEffect(() => {
    // Supabase writes the session from the URL hash automatically.
    // We just need to read the session and set the profile.
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user) {
        const meta = user.user_metadata ?? {};
        setProfile({
          name:
            (meta["full_name"] as string) ||
            (meta["name"] as string) ||
            user.email?.split("@")[0] ||
            "Engineer",
          username:
            (meta["user_name"] as string) ||
            (meta["username"] as string) ||
            user.email?.split("@")[0] ||
            "engineer",
          email: user.email ?? "",
          avatarUrl: (meta["avatar_url"] as string) || undefined,
        });
        void navigate({ to: "/", replace: true });
      } else {
        void navigate({ to: "/auth/login", replace: true });
      }
    });
  }, [navigate, setProfile]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3 text-center">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Signing you in…</p>
      </div>
    </div>
  );
}
