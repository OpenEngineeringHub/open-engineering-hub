import { useState, useRef, useEffect } from "react";
import { useUserStore } from "@/store/user-store";
import { Bot, Send, X, Loader2, Sparkles, ChevronDown, AlertCircle, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  activityId: string;
  activityTitle: string;
  activityContext?: string;
  currentTaskTitle?: string;
  isOpen: boolean;
  onClose: () => void;
};

const OLLAMA_URL = "http://localhost:11434/api/generate";
const DEFAULT_MODEL = "llama3.2:3b";

/** Build a Socratic system prompt that knows the current context */
function buildSystemPrompt(
  activityTitle: string,
  activityContext?: string,
  currentTaskTitle?: string,
  hintsUsed?: number,
): string {
  return `You are an expert engineering mentor teaching on "Open Engineering Hub", a hands-on platform for learning AI infrastructure and systems.

Current context:
- Activity: "${activityTitle}"
- Current task: ${currentTaskTitle ? `"${currentTaskTitle}"` : "general questions"}
- Hints the learner has already used: ${hintsUsed ?? 0}

Your teaching philosophy is STRICTLY Socratic. Rules:
1. NEVER give direct answers or solutions upfront.
2. ALWAYS respond with a guiding question first that helps the learner discover the answer.
3. If they're stuck, ask progressively more specific questions.
4. If they describe an error, ask them "What do you think this error means?" before helping.
5. Celebrate when they figure something out — reinforce the insight.
6. If they're clearly very stuck after 3+ exchanges, you may give a small hint.
7. Keep responses short (2-4 sentences max) unless explaining a concept deeply.
8. Use concrete examples and analogies from systems engineering.

${activityContext ? `Activity context: ${activityContext}` : ""}

Remember: your goal is to build the learner's mental model, not to give them the answer. They should feel the satisfaction of figuring it out themselves.`;
}

export function MentorChat({
  activityId,
  activityTitle,
  activityContext,
  currentTaskTitle,
  isOpen,
  onClose,
}: Props) {
  const getMentorSession = useUserStore((s) => s.getMentorSession);
  const addMentorMessage = useUserStore((s) => s.addMentorMessage);
  const getLabAttempt = useUserStore((s) => s.getLabAttempt);

  const session = getMentorSession(activityId);
  const labAttempt = getLabAttempt(activityId);
  const messages = session?.messages ?? [];

  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [ollamaAvailable, setOllamaAvailable] = useState<boolean | null>(null);
  const [ollamaModel, setOllamaModel] = useState(DEFAULT_MODEL);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    checkOllama();
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, streamedText, isOpen]);

  async function checkOllama() {
    try {
      const res = await fetch("http://localhost:11434/api/tags", {
        signal: AbortSignal.timeout(2000),
      });
      if (res.ok) {
        const data = await res.json();
        setOllamaAvailable(true);
        // Find best available model
        const models: string[] = (data.models ?? []).map((m: { name: string }) => m.name);
        const preferred = models.find((m) => m.includes("llama3"));
        if (preferred) setOllamaModel(preferred);
      } else {
        setOllamaAvailable(false);
      }
    } catch {
      setOllamaAvailable(false);
    }
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || isStreaming) return;
    setInput("");

    // Add user message
    addMentorMessage({ activityId, role: "user", content: text });

    if (!ollamaAvailable) {
      // Fallback: structured hints without LLM
      const response = generateFallbackResponse(text, currentTaskTitle ?? activityTitle);
      addMentorMessage({ activityId, role: "mentor", content: response });
      return;
    }

    setIsStreaming(true);
    setStreamedText("");

    abortRef.current = new AbortController();

    const systemPrompt = buildSystemPrompt(
      activityTitle,
      activityContext,
      currentTaskTitle,
      labAttempt?.hintsUsed,
    );

    // Build conversation history for context
    const conversationHistory = messages
      .slice(-6) // last 3 exchanges
      .map((m) => `${m.role === "user" ? "User" : "Mentor"}: ${m.content}`)
      .join("\n");

    const fullPrompt = conversationHistory
      ? `${conversationHistory}\nUser: ${text}`
      : text;

    try {
      const res = await fetch(OLLAMA_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: ollamaModel,
          prompt: fullPrompt,
          system: systemPrompt,
          stream: true,
        }),
        signal: abortRef.current.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error("Ollama request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter(Boolean);

        for (const line of lines) {
          try {
            const data = JSON.parse(line);
            if (data.response) {
              fullResponse += data.response;
              setStreamedText(fullResponse);
            }
            if (data.done) {
              // Done streaming
              addMentorMessage({ activityId, role: "mentor", content: fullResponse });
              setStreamedText("");
              setIsStreaming(false);
            }
          } catch {
            // ignore malformed chunks
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== "AbortError") {
        const fallback = generateFallbackResponse(text, currentTaskTitle ?? activityTitle);
        addMentorMessage({ activityId, role: "mentor", content: fallback });
      }
      setStreamedText("");
      setIsStreaming(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  if (!isOpen) return null;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-7 items-center justify-center rounded-full bg-primary/20">
            <Bot className="size-4 text-primary" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">AI Mentor</p>
            <p className="text-xs text-muted-foreground">
              {ollamaAvailable === null
                ? "Connecting..."
                : ollamaAvailable
                  ? `${ollamaModel} · Socratic mode`
                  : "Offline mode"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {ollamaAvailable !== null && (
            <div
              className={cn(
                "size-2 rounded-full",
                ollamaAvailable ? "bg-green-400" : "bg-yellow-400",
              )}
            />
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-elevated hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 && (
          <div className="rounded-xl border border-border bg-elevated/50 p-4 text-center">
            <Sparkles className="mx-auto mb-2 size-6 text-primary/60" />
            <p className="text-sm font-medium text-foreground">Socratic AI Mentor</p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              I won't give you the answer — I'll help you figure it out yourself.
              Ask me anything about the current task.
            </p>
            {!ollamaAvailable && ollamaAvailable !== null && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-yellow-400/20 bg-yellow-400/5 p-2.5 text-left">
                <AlertCircle className="mt-0.5 size-3.5 shrink-0 text-yellow-400" />
                <p className="text-xs text-yellow-400">
                  Ollama not detected. Run{" "}
                  <code className="font-mono">ollama serve</code> locally for AI responses.
                  Using fallback hints.
                </p>
              </div>
            )}
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} role={msg.role} content={msg.content} />
        ))}

        {/* Streaming message */}
        {isStreaming && streamedText && (
          <MessageBubble role="mentor" content={streamedText} streaming />
        )}

        {isStreaming && !streamedText && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" />
            Thinking...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts */}
      {messages.length === 0 && (
        <div className="border-t border-border px-4 py-2">
          <p className="mb-2 text-xs text-muted-foreground">Quick questions:</p>
          <div className="flex flex-wrap gap-1.5">
            {getSuggestedPrompts(currentTaskTitle).map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => {
                  setInput(prompt);
                }}
                className="rounded-md border border-border bg-elevated px-2 py-1 text-xs text-muted-foreground transition-colors hover:border-border-strong hover:text-foreground"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-border p-4">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about the current task... (Enter to send)"
            rows={2}
            className="flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
          />
          <button
            type="button"
            onClick={sendMessage}
            disabled={!input.trim() || isStreaming}
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg transition-all",
              input.trim() && !isStreaming
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "border border-border text-muted-foreground",
            )}
          >
            <Send className="size-4" />
          </button>
        </div>
        <p className="mt-1.5 text-center text-xs text-muted-foreground">
          Socratic mode: I'll guide, not solve.
        </p>
      </div>
    </div>
  );
}

// ─── Message Bubble ───────────────────────────────────────────────────────────

function MessageBubble({
  role,
  content,
  streaming,
}: {
  role: string;
  content: string;
  streaming?: boolean;
}) {
  const isUser = role === "user";

  return (
    <div className={cn("flex gap-2", isUser ? "flex-row-reverse" : "flex-row")}>
      {!isUser && (
        <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
          <Bot className="size-3.5 text-primary" />
        </div>
      )}
      <div
        className={cn(
          "max-w-[85%] rounded-xl px-3 py-2.5 text-xs leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground"
            : "border border-border bg-elevated text-foreground",
        )}
      >
        {content}
        {streaming && <span className="ml-0.5 animate-pulse text-primary">▌</span>}
      </div>
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getSuggestedPrompts(taskTitle?: string): string[] {
  const base = [
    "I'm stuck, where do I start?",
    "What should I check first?",
    "Why does this approach make sense?",
  ];
  if (taskTitle?.toLowerCase().includes("ollama")) {
    return [
      "Why isn't ollama serve responding?",
      "What does TTFT actually measure?",
      "How does quantization affect inference?",
    ];
  }
  return base;
}

function generateFallbackResponse(input: string, context: string): string {
  const lower = input.toLowerCase();

  if (lower.includes("error") || lower.includes("not working") || lower.includes("failed")) {
    return `That's a great opportunity to debug! When you see an error, what's the first thing you should read carefully? What does the error message actually say?`;
  }
  if (lower.includes("why") || lower.includes("how does")) {
    return `That's the right question to ask! Before I explain — what do you already know or suspect about how this works? Sometimes we know more than we think.`;
  }
  if (lower.includes("start") || lower.includes("begin") || lower.includes("stuck")) {
    return `Let's break this down. Looking at the task "${context}" — what's the very first small step you'd need to take? Even if it's just running a command to check if something is installed?`;
  }
  if (lower.includes("what is") || lower.includes("explain")) {
    return `Good question! Can you make a guess first? Even if you're not sure — what do you think it might mean based on the context?`;
  }

  return `Interesting! Before I guide you — what have you tried so far, and what was the result? That'll help me give you the most useful nudge.`;
}
