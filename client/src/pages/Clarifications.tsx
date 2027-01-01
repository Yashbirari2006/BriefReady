
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  MessageSquareText,
  CircleHelp,
  CheckCircle2,
  LoaderCircle,
  Plus,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  generateClarifications,
  getClarificationsByProject,
  saveClarificationAnswer,
  type Clarification,
} from "../services/clarificationService";

import {
  getProjects,
  type Project,
} from "../services/projectService";

type Question = {
  id: number;
  requirementId: number | null;
  category: "Unclear" | "Missing";
  question: string;
  relatedTo: string;
};

// Hide test/demo projects and remove exact duplicate records.
function getUniqueRealProjects(projectList: Project[]): Project[] {
  const seen = new Set<string>();

  return projectList.filter((project) => {
    const name = project.projectName.trim();

    if (/\b(test|demo|sample)\b/i.test(name)) {
      return false;
    }

    const uniqueKey = name.toLowerCase();

    if (seen.has(uniqueKey)) {
      return false;
    }

    seen.add(uniqueKey);
    return true;
  });
}

function Clarifications() {
  const navigate = useNavigate();
  const location = useLocation();

  const navigationState = location.state as
    | {
        projectId?: number;
        projectName?: string;
        clientName?: string;
        request?: string;
      }
    | null;

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] =
    useState<Project | null>(null);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Load saved projects and select the requested or latest project.
  useEffect(() => {
    let cancelled = false;

    const loadProjects = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getProjects();

        if (cancelled) return;

        const savedProjects = getUniqueRealProjects(response.data);

        setProjects(savedProjects);

        if (savedProjects.length === 0) {
          setSelectedProject(null);
          setQuestions([]);
          setAnswers({});
          return;
        }

        const requestedId = Number(navigationState?.projectId);

        const requestedProject = savedProjects.find(
          (project) => project.id === requestedId
        );

        const latestProject = [...savedProjects].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        )[0];

        setSelectedProject(requestedProject || latestProject);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load saved projects."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadProjects();

    return () => {
      cancelled = true;
    };
  }, [navigationState?.projectId, retryCount]);

  // Load existing questions first. Generate only when none exist.
  useEffect(() => {
    if (!selectedProject) return;

    let cancelled = false;

    const loadQuestions = async () => {
      try {
        setLoading(true);
        setError("");
        setQuestions([]);
        setAnswers({});

        let clarificationData: Clarification[];

        const existingResponse = await getClarificationsByProject(
          selectedProject.id
        );

        if (existingResponse.data.length > 0) {
          clarificationData = existingResponse.data;
        } else {
          const generatedResponse = await generateClarifications(
            selectedProject.id
          );

          clarificationData = generatedResponse.data;
        }

        if (cancelled) return;

        const mappedQuestions: Question[] = clarificationData.map(
          (item) => ({
            id: item.id,
            requirementId: item.requirementId,
            question: item.question,
            category: item.category || "Missing",
            relatedTo: item.relatedTo || "Project clarification",
          })
        );

        const savedAnswers: Record<number, string> = {};

        clarificationData.forEach((item) => {
          if (item.answer) {
            savedAnswers[item.id] = item.answer;
          }
        });

        setQuestions(mappedQuestions);
        setAnswers(savedAnswers);
      } catch (err) {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load clarification questions."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadQuestions();

    return () => {
      cancelled = true;
    };
  }, [selectedProject, retryCount]);

  const answeredCount = Object.values(answers).filter(
    (answer) => answer.trim().length > 0
  ).length;

  const handleProjectChange = (projectId: string) => {
    const project = projects.find(
      (item) => item.id === Number(projectId)
    );

    if (project) {
      setSelectedProject(project);
    }
  };

  const handleContinue = async () => {
    if (saving || !selectedProject || questions.length === 0) return;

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
          projectId: selectedProject.id,
          projectName: selectedProject.projectName,
          clientName: selectedProject.clientName,
          request: selectedProject.originalRequest,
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

  // No saved projects
  if (!loading && !error && projects.length === 0) {
    return (
      <div className="min-h-screen px-4 py-8 sm:px-6 md:px-10 md:py-12">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 font-mono text-xs uppercase tracking-widest text-muted">
            STEP 03 / CLARIFICATIONS
          </div>

          <div className="flex min-h-[55vh] flex-col items-center justify-center border border-border bg-white px-5 py-12 text-center sm:px-10">
            <div className="mb-6 flex h-16 w-16 items-center justify-center bg-lime/20 text-ink">
              <MessageSquareText size={30} strokeWidth={1.6} />
            </div>

            <h1 className="font-display text-3xl text-ink sm:text-4xl">
              No projects available yet.
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-muted">
              Create a project and analyze the client's request.
              Your clarification questions will appear here.
            </p>

            <button
              onClick={() => navigate("/new-request")}
              className="mt-8 flex items-center justify-center gap-2 bg-lime px-6 py-3 text-sm font-semibold text-ink transition-opacity hover:opacity-80"
            >
              <Plus size={18} />
              Structure a new request
              <ArrowRight size={16} />
            </button>

            <button
              onClick={() => navigate("/")}
              className="mt-4 flex items-center gap-2 px-4 py-2 text-sm text-muted transition-colors hover:text-ink"
            >
              <ArrowLeft size={16} />
              Back to workspace
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen p-6 sm:p-10">
        <div className="flex items-center gap-3 text-sm text-muted">
          <LoaderCircle size={18} className="animate-spin" />
          Loading your project and clarification questions...
        </div>
      </div>
    );
  }

  if (!selectedProject) {
    return (
      <div className="min-h-screen p-6 sm:p-10">
        <p className="text-sm text-red-600">
          {error || "Unable to select a project."}
        </p>

        <button
          onClick={() => setRetryCount((count) => count + 1)}
          className="mt-4 font-semibold underline"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 md:px-10 md:py-9">
      <div className="mx-auto max-w-5xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted sm:text-xs">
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
          <h1 className="font-display text-3xl text-ink sm:text-4xl md:text-5xl">
            Ask before you assume.
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            Review these questions to clarify the project requirements
            before creating the structured brief.
          </p>
        </div>

        {/* Project selector */}
        <div className="mb-7 border border-border bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <MessageSquareText size={17} />
            <span className="font-mono text-xs uppercase tracking-wider text-muted">
              Select project
            </span>
          </div>

          <select
            value={selectedProject.id}
            onChange={(e) => handleProjectChange(e.target.value)}
            className="w-full border border-border bg-paper p-3 text-sm outline-none focus:border-ink"
          >
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.projectName}
              </option>
            ))}
          </select>

          <h2 className="mt-5 break-words font-display text-2xl">
            {selectedProject.projectName}
          </h2>

          {selectedProject.clientName && (
            <p className="mt-1 text-sm text-muted">
              Client: {selectedProject.clientName}
            </p>
          )}

          <div className="mt-4 border-t border-border pt-4">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted">
              Original client request
            </p>

            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-muted">
              {selectedProject.originalRequest || "No original request available."}
            </p>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl">
            Clarification questions
          </h2>

          <span className="font-mono text-[10px] text-muted sm:text-xs">
            {questions.length} QUESTIONS
          </span>
        </div>

        {questions.length === 0 ? (
          <div className="border border-border bg-white p-5 text-sm text-muted">
            No clarification questions were generated for this project.
            Please return to analysis and try again if you expected questions.
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((item, index) => (
              <div
                key={item.id}
                className="min-w-0 border border-border bg-white p-4 sm:p-5"
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-muted sm:text-xs">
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
          <div className="mt-5 border border-red-300 bg-red-50 p-3 text-sm text-red-700">
            {error}

            <button
              onClick={() => setRetryCount((count) => count + 1)}
              className="ml-2 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={() =>
              navigate("/analysis", {
                state: {
                  projectId: selectedProject.id,
                  projectName: selectedProject.projectName,
                  clientName: selectedProject.clientName,
                  request: selectedProject.originalRequest,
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
            className="flex items-center justify-center gap-2 bg-lime px-5 py-3 text-sm font-semibold text-ink transition-opacity hover:opacity-80 disabled:opacity-50 sm:px-6"
          >
            {saving ? "Saving answers..." : "Continue to requirements"}
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted">
          <CircleHelp size={15} className="mt-0.5 shrink-0" />
          <span>
            Clarification questions are created using AI based on unclear and
            missing requirements. Your submitted answers are saved with your
            project.
          </span>
        </div>
      </div>
    </div>
  );
}

export default Clarifications;
