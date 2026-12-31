
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  CircleAlert,
  FileText,
  Info,
} from "lucide-react";

function Analysis() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    projectName = "",
    clientName = "",
    request = "",
  } = location.state || {};

  if (!request) {
    return (
      <div className="min-h-screen p-5 sm:p-10">
        <h1 className="font-display text-3xl">No request found</h1>
        <p className="mt-3 text-sm text-muted">
          Start by submitting an original client request.
        </p>
        <button
          onClick={() => navigate("/new-request")}
          className="mt-6 bg-lime px-5 py-3 text-sm font-semibold"
        >
          Create new request
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 md:px-10 md:py-9">
      <button
        onClick={() => navigate("/new-request", { state: location.state })}
        className="mb-8 md:mb-9 flex items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft size={16} />
        Back to request
      </button>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Brief creation / Step 02
          </p>

          <h1 className="mt-3 font-display text-3xl text-ink sm:text-4xl md:text-5xl">
            Understand the request.
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            Review what is clear, what needs clarification and what
            has not been mentioned.
          </p>
        </div>

        <span className="w-fit border border-border bg-white px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-muted">
          Analysis pending
        </span>
      </header>

      <section className="mt-8 md:mt-9 border border-border bg-white p-4 sm:p-6">
        <div className="flex items-center gap-2">
          <FileText size={17} className="text-muted" />
          <p className="font-mono text-xs uppercase tracking-wider text-muted">
            Source request
          </p>
        </div>

        <h2 className="mt-4 font-display text-2xl break-words">
          {projectName || "Untitled project"}
        </h2>

        {clientName && (
          <p className="mt-1 text-sm text-muted">
            Client: {clientName}
          </p>
        )}

        <div className="mt-5 border-l-2 border-border bg-paper p-4 sm:p-5">
          <p className="whitespace-pre-wrap break-words text-sm leading-7 text-ink">
            {request}
          </p>
        </div>

        <p className="mt-3 text-xs text-muted">
          Original wording preserved.
        </p>
      </section>

      <section className="mt-9 md:mt-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Requirement breakdown
            </p>
            <h2 className="mt-2 font-display text-3xl">
              Three levels of clarity.
            </h2>
          </div>

          <span className="font-mono text-xs text-muted">
            Awaiting AI analysis
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="border border-border bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={19} />
              <h3 className="font-semibold">Confirmed</h3>
            </div>

            <p className="mt-5 text-sm leading-6 text-muted">
              Requirements explicitly stated in the original client request
              will appear here.
            </p>

            <div className="mt-6 border-t border-border pt-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Evidence
              </p>
              <p className="mt-2 text-xs leading-5 text-muted">
                Exact supporting client phrases will be shown.
              </p>
            </div>
          </div>

          <div className="border border-border bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <CircleHelp size={19} />
              <h3 className="font-semibold">Unclear</h3>
            </div>

            <p className="mt-5 text-sm leading-6 text-muted">
              Vague statements or requirements that need the freelancer's
              or client's clarification will appear here.
            </p>

            <div className="mt-6 border-t border-border pt-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Evidence
              </p>
              <p className="mt-2 text-xs leading-5 text-muted">
                Original phrases that need clarification will be shown.
              </p>
            </div>
          </div>

          <div className="border border-border bg-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <CircleAlert size={19} />
              <h3 className="font-semibold">Missing</h3>
            </div>

            <p className="mt-5 text-sm leading-6 text-muted">
              Important project information not included in the request
              will appear here.
            </p>

            <div className="mt-6 border-t border-border pt-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Evidence
              </p>
              <p className="mt-2 text-xs leading-5 text-muted">
                Not mentioned in the request.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-7 flex items-start gap-3 border border-border bg-white p-4 sm:p-5">
        <Info size={18} className="mt-0.5 shrink-0 text-muted" />
        <div>
          <p className="text-sm font-semibold">
            AI analysis is not connected yet.
          </p>
          <p className="mt-1 text-xs leading-6 text-muted">
            This screen currently preserves and displays your request.
            The three categories are waiting for the actual Gemini API
            integration. No sample or assumed requirements are being
            presented as real analysis.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
        <button
          onClick={() =>
            navigate("/new-request", {
              state: { projectName, clientName, request },
            })
          }
          className="px-5 py-3 text-sm text-muted hover:text-ink"
        >
          Edit request
        </button>

        <button
          onClick={() =>
            navigate("/clarifications", {
              state: { projectName, clientName, request },
            })
          }
          className="flex items-center justify-center gap-2 bg-lime px-5 sm:px-6 py-3 text-sm font-semibold text-ink hover:opacity-80"
        >
          Continue to clarification questions
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default Analysis;
