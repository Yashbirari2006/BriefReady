
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  MessageSquareText,
  CircleHelp,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  generateClarifications,
  saveClarificationAnswer,
  type Clarification,
} from "../services/clarificationService";

type Question = {
  id: number;
  requirementId: number | null;
  category: "Unclear" | "Missing";
  question: string;
  relatedTo: string;
};

function Clarifications() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    projectId,
    projectName = "Untitled Project",
    clientName = "",
    request = "",
  } = location.state || {};

  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Prevent duplicate API requests in React StrictMode.
  const requestedProjectId = useRef<number | null>(null);

  useEffect(() => {
    const loadQuestions = async () => {
      if (!projectId) {
        setError("Project ID not found. Please start with a new request.");
        setLoading(false);
        return;
      }

      const numericProjectId = Number(projectId);

      if (requestedProjectId.current === numericProjectId) {
        return;
      }

      requestedProjectId.current = numericProjectId;

      setLoading(true);
      setError("");

      try {
        const response = await generateClarifications(numericProjectId);

        const mappedQuestions: Question[] = response.data.map(
  (item: Clarification) => ({
    id: item.id,
    requirementId: item.requirementId,
    question: item.question,
    category: item.category || "Missing",
    relatedTo: item.relatedTo || "Project clarification",
  })
);

        const savedAnswers: Record<number, string> = {};

        response.data.forEach((item) => {
          if (item.answer) {
            savedAnswers[item.id] = item.answer;
          }
        });

        setQuestions(mappedQuestions);
        setAnswers(savedAnswers);
      } catch (err) {
        // Allow another attempt if the API request fails.
        requestedProjectId.current = null;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to generate clarification questions."
        );
      } finally {
        setLoading(false);
      }
    };

    loadQuestions();
  }, [projectId]);

  const answeredCount = Object.values(answers).filter(
    (answer) => answer.trim().length > 0
  ).length;

  const handleContinue = async () => {
    if (saving) return;

    setSaving(true);
    setError("");

    try {
      for (const item of questions) {
        const answer = answers[item.id]?.trim();

        if (answer) {
          await saveClarificationAnswer(item.id, answer);
        }
      }

      navigate("/updated-requirements", {
        state: {
          projectId,
          projectName,
          clientName,
          request,
          questions,
          answers,
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save clarification answers."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen p-6 sm:p-10">
        <div className="flex items-center gap-3 text-sm text-muted">
          <LoaderCircle size={18} className="animate-spin" />
          AI is preparing clarification questions based on your project requirements...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 md:px-10 md:py-9">
      <div className="mx-auto max-w-5xl">

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
          <div className="font-mono text-[10px] sm:text-xs uppercase tracking-widest text-muted">
            STEP 03 / CLARIFICATIONS
          </div>

          <div className="text-xs text-muted">
            {answeredCount} of {questions.length} answered
          </div>
        </div>

        <div className="mb-8 h-1 bg-border">
          <div
            className="h-full bg-lime transition-all"
            style={{
              width: questions.length
                ? `${(answeredCount / questions.length) * 100}%`
                : "0%",
            }}
          />
        </div>

        <div className="mb-8">
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-ink">
            Ask before you assume.
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            Review these questions to clarify the project requirements
            before creating the structured brief.
          </p>
        </div>

        <div className="mb-7 border border-border bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <MessageSquareText size={17} />
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              Current project
            </span>
          </div>

          <h2 className="font-display text-2xl break-words">
            {projectName}
          </h2>

          {clientName && (
            <p className="mt-1 text-sm text-muted">
              Client: {clientName}
            </p>
          )}

          <div className="mt-4 border-t border-border pt-4">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted">
              Original client request
            </p>

            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-muted">
              {request || "No original request available."}
            </p>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl">
            Clarification questions
          </h2>

          <span className="font-mono text-[10px] sm:text-xs text-muted">
            {questions.length} QUESTIONS
          </span>
        </div>

        {questions.length === 0 ? (
          <div className="border border-border bg-white p-5 text-sm text-muted">
            No clarification questions were generated for this project.
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((item, index) => (
              <div
                key={item.id}
                className="min-w-0 border border-border bg-white p-4 sm:p-5"
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] sm:text-xs text-muted">
                    QUESTION 0{index + 1}
                  </span>

                  <span
                    className={`shrink-0 px-2 py-1 font-mono text-[10px] ${
                      item.category === "Unclear"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {item.category}
                  </span>
                </div>

                <h3 className="mb-2 text-base font-semibold leading-6 text-ink">
                  {item.question}
                </h3>

                <p className="mb-4 text-xs leading-5 text-muted">
                  Related to: {item.relatedTo}
                </p>

                <textarea
                  value={answers[item.id] || ""}
                  onChange={(e) =>
                    setAnswers((previous) => ({
                      ...previous,
                      [item.id]: e.target.value,
                    }))
                  }
                  placeholder="Enter client's answer or leave unanswered..."
                  rows={3}
                  className="block w-full min-w-0 resize-y border border-border bg-paper p-3 text-sm leading-6 outline-none transition-colors placeholder:text-muted/70 focus:border-ink"
                />

                {answers[item.id]?.trim() && (
                  <div className="mt-2 flex items-center gap-2 text-xs text-green-700">
                    <CheckCircle2 size={14} />
                    Answer entered
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {error && (
          <p className="mt-5 border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={() =>
              navigate("/analysis", {
                state: {
                  projectId,
                  projectName,
                  clientName,
                  request,
                },
              })
            }
            className="flex items-center justify-center gap-2 px-5 py-3 text-sm text-muted hover:text-ink"
          >
            <ArrowLeft size={16} />
            Back to analysis
          </button>

          <button
            onClick={handleContinue}
            disabled={saving || questions.length === 0 || !!error}
            className="flex items-center justify-center gap-2 bg-lime px-5 sm:px-6 py-3 text-sm font-semibold text-ink hover:opacity-80 disabled:opacity-50"
          >
            {saving ? "Saving answers..." : "Continue to requirements"}
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted">
          <CircleHelp size={15} className="mt-0.5 shrink-0" />
          <span>
            Clarification questions are created using AI based on unclear and missing
            requirements. Your submitted answers are saved with your project.
          </span>
        </div>

      </div>
    </div>
  );
}

export default Clarifications;
