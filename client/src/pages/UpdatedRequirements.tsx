
import { ArrowLeft, ArrowRight, CheckCircle2, CircleHelp } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

function UpdatedRequirements() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    projectName = "Untitled Project",
    clientName = "",
    request = "",
    questions = [],
    answers = {},
  } = location.state || {};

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

        {/* Project information */}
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

        {/* Response sections */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">

          {/* Confirmed answers */}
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

          {/* Unresolved answers */}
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

        {/* Navigation */}
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={() =>
              navigate("/clarifications", {
                state: { projectName, clientName, request, answers },
              })
            }
            className="flex items-center justify-center gap-2 px-5 py-3 text-sm text-muted hover:text-ink"
          >
            <ArrowLeft size={16} />
            Back to clarifications
          </button>

          <button
            onClick={() =>
              navigate("/brief-editor", {
                state: {
                  projectName,
                  clientName,
                  request,
                  questions,
                  answers,
                },
              })
            }
            className="flex items-center justify-center gap-2 bg-lime px-5 sm:px-6 py-3 text-sm font-semibold text-ink hover:opacity-80"
          >
            Create structured brief
            <ArrowRight size={16} />
          </button>
        </div>

        <p className="mt-5 text-xs leading-5 text-muted">
          Frontend demonstration: answers are passed between pages locally.
          AI requirement updating is not connected yet.
        </p>

      </div>
    </div>
  );
}

export default UpdatedRequirements;
