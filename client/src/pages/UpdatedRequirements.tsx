
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleHelp,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  createRequirement,
  getRequirementsByProject,
  updateRequirement,
} from "../services/requirementService";

function UpdatedRequirements() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    projectId,
    projectName = "Untitled Project",
    clientName = "",
    request = "",
    questions = [],
    answers = {},
  } = location.state || {};

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isUnresolvedAnswer = (value: string) => {
    return /not decided|not sure|don't know|do not know|undecided|not confirmed|haven't decided|not finalized|not finalised|yet/i.test(
      value.trim()
    );
  };

  const answeredQuestions = questions.filter((question: any) => {
    const answer = answers[question.id]?.trim() || "";
    return answer && !isUnresolvedAnswer(answer);
  });

  const unresolvedQuestions = questions.filter((question: any) => {
    const answer = answers[question.id]?.trim() || "";
    return !answer || isUnresolvedAnswer(answer);
  });

  const handleCreateBrief = async () => {
    if (!projectId) {
      setError("Project ID is missing. Please return to the previous step.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const existingResponse = await getRequirementsByProject(projectId);
      const existingRequirements = existingResponse.data;

      // Remove duplicate clarification questions.
      const uniqueQuestions = Array.from(
        new Map(
          questions.map((question: any) => [
            question.question.trim().toLowerCase(),
            question,
          ])
        ).values()
      ) as any[];

      for (const question of uniqueQuestions) {
        const answer = answers[question.id]?.trim() || "";
        const unresolved = !answer || isUnresolvedAnswer(answer);

        const requirementData = {
          title: question.question,
          description: unresolved
            ? answer
              ? `Decision pending: ${answer}`
              : "No answer provided yet."
            : answer,
          category: question.category || "Project clarification",
          status: unresolved ? "UNRESOLVED" : "CONFIRMED",
          sourceQuote: null,
        };

        const existing = existingRequirements.find(
          (item) =>
            item.title.trim().toLowerCase() ===
            question.question.trim().toLowerCase()
        );

        if (existing) {
          await updateRequirement(existing.id, requirementData);
        } else {
          await createRequirement({
            projectId,
            ...requirementData,
          });
        }
      }

      navigate("/brief-editor", {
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
          : "Failed to save requirements."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 md:px-10 md:py-9">
      <div className="mx-auto max-w-5xl">

        <p className="mb-7 sm:mb-8 font-mono text-[10px] sm:text-xs uppercase tracking-widest text-muted">
          STEP 04 / UPDATED REQUIREMENTS
        </p>

        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-ink">
          Clarity, taking shape.
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
          Review the information received from clarification answers.
          Unanswered or undecided questions remain unresolved.
        </p>

        <div className="mt-8 border border-border bg-white p-4 sm:p-6">
          <p className="font-mono text-xs uppercase tracking-wider text-muted">
            Current project
          </p>

          <h2 className="mt-2 font-display text-2xl break-words">
            {projectName}
          </h2>

          {clientName && (
            <p className="mt-1 text-sm text-muted">
              Client: {clientName}
            </p>
          )}

          <div className="mt-5 border-t border-border pt-5">
            <p className="mb-2 font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
              Original request
            </p>
            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-muted">
              {request || "No original request provided."}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">

          <section className="min-w-0 border border-border bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="shrink-0 text-green-700" />
              <h2 className="font-display text-xl">
                Answers received
              </h2>
            </div>

            <p className="mt-2 text-sm text-muted">
              {answeredQuestions.length} confirmed responses
            </p>

            <div className="mt-5 space-y-5">
              {answeredQuestions.map((item: any) => (
                <div key={item.id} className="border-t border-border pt-4">
                  <p className="break-words text-sm font-semibold leading-6">
                    {item.question}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-muted">
                    {answers[item.id]}
                  </p>
                </div>
              ))}

              {answeredQuestions.length === 0 && (
                <p className="text-sm text-muted">
                  No confirmed responses received yet.
                </p>
              )}
            </div>
          </section>

          <section className="min-w-0 border border-border bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <CircleHelp size={18} className="shrink-0 text-amber-700" />
              <h2 className="font-display text-xl">
                Still unresolved
              </h2>
            </div>

            <p className="mt-2 text-sm text-muted">
              {unresolvedQuestions.length} questions need clarification
            </p>

            <div className="mt-5 space-y-4">
              {unresolvedQuestions.map((item: any) => {
                const answer = answers[item.id]?.trim() || "";

                return (
                  <div key={item.id} className="border-t border-border pt-4">
                    <p className="break-words text-sm font-semibold leading-6">
                      {item.question}
                    </p>

                    {answer ? (
                      <p className="mt-2 text-xs leading-5 text-amber-700">
                        Response received, but decision is still unresolved:
                        <span className="mt-1 block break-words text-muted">
                          {answer}
                        </span>
                      </p>
                    ) : (
                      <p className="mt-2 text-xs text-muted">
                        {item.category} · No answer provided
                      </p>
                    )}
                  </div>
                );
              })}

              {unresolvedQuestions.length === 0 && (
                <p className="text-sm text-muted">
                  All clarification questions have confirmed responses.
                </p>
              )}
            </div>
          </section>
        </div>

        {error && (
          <p className="mt-5 text-sm text-red-600">{error}</p>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={() =>
              navigate("/clarifications", {
                state: {
                  projectId,
                  projectName,
                  clientName,
                  request,
                  questions,
                  answers,
                },
              })
            }
            className="flex items-center justify-center gap-2 px-5 py-3 text-sm text-muted hover:text-ink"
          >
            <ArrowLeft size={16} />
            Back to clarifications
          </button>

          <button
            onClick={handleCreateBrief}
            disabled={saving}
            className="flex items-center justify-center gap-2 bg-lime px-5 sm:px-6 py-3 text-sm font-semibold text-ink hover:opacity-80 disabled:opacity-50"
          >
            {saving ? "Saving requirements..." : "Create structured brief"}
            {!saving && <ArrowRight size={16} />}
          </button>
        </div>

        <p className="mt-5 text-xs leading-5 text-muted">
          Requirements are saved in PostgreSQL. AI-based requirement
          interpretation is not connected yet.
        </p>

      </div>
    </div>
  );
}

export default UpdatedRequirements;
