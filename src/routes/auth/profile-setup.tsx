import { createFileRoute } from "@tanstack/react-router";
import { ProfileSetupForm } from "@/components/auth/profile-setup-form";
import { Cpu } from "lucide-react";

export const Route = createFileRoute("/auth/profile-setup")({
  head: () => ({
    meta: [
      { title: "Profile Setup — Open Engineering Hub" },
      {
        name: "description",
        content: "Set up your engineering profile to start building real systems.",
      },
    ],
  }),
  component: ProfileSetupPage,
});

function ProfileSetupPage() {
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

      <ProfileSetupForm />

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Your profile is stored locally. No account creation required.
      </p>
    </div>
  );
}
