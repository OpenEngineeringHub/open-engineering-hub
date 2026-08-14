import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useUserStore } from "@/store/user-store";
import type { Interest, ExperienceLevel } from "@/lib/types/user";
import { cn } from "@/lib/utils";
import { CheckCircle2, ChevronRight, Zap } from "lucide-react";

const INTERESTS: { id: Interest; label: string; emoji: string }[] = [
  { id: "ai", label: "Artificial Intelligence", emoji: "🤖" },
  { id: "systems", label: "Systems Engineering", emoji: "⚙️" },
  { id: "infrastructure", label: "Infrastructure", emoji: "🏗️" },
  { id: "security", label: "Security", emoji: "🔒" },
  { id: "compilers", label: "Compilers", emoji: "⚡" },
  { id: "robotics", label: "Robotics", emoji: "🦾" },
];

const LEVELS: { id: ExperienceLevel; label: string; description: string }[] = [
  { id: "beginner", label: "Beginner", description: "Just starting out with engineering" },
  {
    id: "intermediate",
    label: "Intermediate",
    description: "Comfortable with the basics, want to go deeper",
  },
  { id: "advanced", label: "Advanced", description: "Experienced engineer levelling up" },
];

export function ProfileSetupForm() {
  const navigate = useNavigate();
  const setProfile = useUserStore((s) => s.setProfile);

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [interests, setInterests] = useState<Interest[]>([]);
  const [experience, setExperience] = useState<ExperienceLevel | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function toggleInterest(id: Interest) {
    setInterests((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  }

  function validateStep1() {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs["name"] = "Name is required";
    if (!username.trim()) errs["username"] = "Username is required";
    else if (!/^[a-z0-9_-]{3,20}$/.test(username))
      errs["username"] = "3–20 chars, lowercase letters, numbers, - or _ only";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleStep1() {
    if (validateStep1()) setStep(2);
  }

  function handleFinish() {
    if (!experience) {
      setErrors({ experience: "Please select your experience level" });
      return;
    }
    if (interests.length === 0) {
      setErrors({ interests: "Select at least one interest" });
      return;
    }
    setProfile({
      name: name.trim(),
      username: username.trim().toLowerCase(),
      interests,
      experienceLevel: experience,
    });
    void navigate({ to: "/" });
  }

  return (
    <div className="w-full max-w-md">
      {/* Step indicator */}
      <div className="mb-8 flex items-center gap-3">
        {[1, 2].map((s) => (
          <div key={s} className="flex items-center gap-3">
            <div
              className={cn(
                "flex size-7 items-center justify-center rounded-full border text-xs font-semibold transition-colors",
                step === s
                  ? "border-primary bg-primary text-primary-foreground"
                  : step > s
                    ? "border-primary bg-primary/20 text-primary"
                    : "border-border text-muted-foreground",
              )}
            >
              {step > s ? <CheckCircle2 className="size-3.5" /> : s}
            </div>
            {s < 2 && (
              <div
                className={cn("h-px w-8 transition-colors", step > s ? "bg-primary" : "bg-border")}
              />
            )}
          </div>
        ))}
        <span className="ml-2 text-xs text-muted-foreground">Step {step} of 2</span>
      </div>

      {step === 1 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Create your profile</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              This is how you'll appear on the platform.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-foreground" htmlFor="name">
                Full name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tarang Lilhare"
                className={cn(
                  "h-10 w-full rounded-lg border bg-elevated px-3 text-sm text-foreground placeholder:text-muted-foreground",
                  "focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors",
                  errors["name"] ? "border-red-500" : "border-border",
                )}
                onKeyDown={(e) => e.key === "Enter" && handleStep1()}
              />
              {errors["name"] && <p className="mt-1 text-xs text-red-400">{errors["name"]}</p>}
            </div>

            <div>
              <label
                className="mb-1.5 block text-sm font-medium text-foreground"
                htmlFor="username"
              >
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  @
                </span>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="taranglilhare"
                  className={cn(
                    "h-10 w-full rounded-lg border bg-elevated pl-7 pr-3 text-sm text-foreground placeholder:text-muted-foreground",
                    "focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors",
                    errors["username"] ? "border-red-500" : "border-border",
                  )}
                  onKeyDown={(e) => e.key === "Enter" && handleStep1()}
                />
              </div>
              {errors["username"] && (
                <p className="mt-1 text-xs text-red-400">{errors["username"]}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleStep1}
            id="profile-setup-continue"
            className="flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 active:scale-[0.99]"
          >
            Continue
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
          <div>
            <h2 className="text-xl font-semibold text-foreground">What are you interested in?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              We'll personalize your course recommendations.
            </p>
          </div>

          <div>
            <div className="grid grid-cols-2 gap-2">
              {INTERESTS.map((interest) => {
                const selected = interests.includes(interest.id);
                return (
                  <button
                    key={interest.id}
                    type="button"
                    onClick={() => toggleInterest(interest.id)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg border p-3 text-left text-sm transition-all",
                      selected
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border bg-elevated text-muted-foreground hover:border-border-strong hover:text-foreground",
                    )}
                  >
                    <span className="text-base">{interest.emoji}</span>
                    <span className="font-medium">{interest.label}</span>
                    {selected && (
                      <CheckCircle2 className="ml-auto size-3.5 shrink-0 text-primary" />
                    )}
                  </button>
                );
              })}
            </div>
            {errors["interests"] && (
              <p className="mt-2 text-xs text-red-400">{errors["interests"]}</p>
            )}
          </div>

          <div>
            <p className="mb-3 text-sm font-medium text-foreground">Experience level</p>
            <div className="space-y-2">
              {LEVELS.map((level) => {
                const selected = experience === level.id;
                return (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => setExperience(level.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-all",
                      selected
                        ? "border-primary bg-primary/10"
                        : "border-border bg-elevated hover:border-border-strong",
                    )}
                  >
                    <div
                      className={cn(
                        "mt-0.5 size-4 shrink-0 rounded-full border-2 transition-colors",
                        selected ? "border-primary bg-primary" : "border-muted-foreground",
                      )}
                    />
                    <div>
                      <p
                        className={cn(
                          "text-sm font-medium",
                          selected ? "text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {level.label}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{level.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            {errors["experience"] && (
              <p className="mt-2 text-xs text-red-400">{errors["experience"]}</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="h-10 flex-1 rounded-lg border border-border text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleFinish}
              id="profile-setup-finish"
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 active:scale-[0.99]"
            >
              <Zap className="size-4" />
              Start Building
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
