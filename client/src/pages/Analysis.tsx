
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleHelp,
  CircleAlert,
  FileText,
  Info,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";
import {
  getRequirementsByProject,
  type Requirement,
} from "../services/requirementService";
import { apiRequest } from "../services/api";

type VagueTerm = {
  term: string;
  context: string;
  reason: string;
};

type AnalysisResponse = {
  success: boolean;
  message: string;
  data: {
    requirements: Requirement[];
    vagueTerms: VagueTerm[];
  };
};

function Analysis() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    projectId,
    projectName = "",
    clientName = "",
    request = "",
  } = location.state || {};

  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [vagueTerms, setVagueTerms] = useState<VagueTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalysis = async (forceGenerate = false) => {
    if (!projectId) {
      setError("Project ID is missing. Please create your project again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (!forceGenerate) {
        const existing = await getRequirementsByProject(Number(projectId));

        if (existing.data.length > 0) {
          setRequirements(existing.data);
          setLoading(false);
          return;
        }
      }

      const result = await apiRequest<AnalysisResponse>(
        `/ai/analyze/${projectId}`,
        { method: "POST" }
      );

      setRequirements(result.data.requirements);
      setVagueTerms(result.data.vagueTerms);
    } catch (err) {
      // A previous analysis may already exist.
      // Recover it instead of showing a duplicate-analysis error.
      try {
        const existing = await getRequirementsByProject(Number(projectId));

        if (existing.data.length > 0) {
          setRequirements(existing.data);
          setError("");
        } else {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to analyze the client request."
          );
        }
      } catch {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load analysis."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!request) {
      setLoading(false);
      return;
    }

    loadAnalysis();
  }, [projectId, request]);

  const confirmed = requirements.filter(
    (item) => item.status === "CONFIRMED"
  );

  const unclear = requirements.filter(
    (item) => item.status === "UNCLEAR"
  );

  const missing = requirements.filter(
    (item) => item.status === "MISSING"
  );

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

  const renderRequirements = (
    items: Requirement[],
    emptyMessage: string
  ) => (
    <div className="mt-5 space-y-4">
      {items.length === 0 ? (
        <p className="text-sm text-muted">{emptyMessage}</p>
      ) : (
        items.map((item) => (
          <div
            key={item.id}
            className="border-t border-border pt-4"
          >
            <h4 className="text-sm font-semibold break-words">
              {item.title}
            </h4>

            <p className="mt-2 text-sm leading-6 text-muted">
              {item.description}
            </p>

            <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted">
              {item.category}
            </p>

            {item.sourceQuote ? (
              <div className="mt-3 border-l-2 border-border bg-paper p-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Client's original words
                </p>
                <p className="mt-1 text-xs leading-5 text-ink">
                  "{item.sourceQuote}"
                </p>
              </div>
            ) : (
              <p className="mt-3 text-xs text-muted">
                Not explicitly mentioned in the request.
              </p>
            )}
          </div>
        ))
      )}
    </div>
  );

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
          {loading ? "Analyzing..." : error ? "Analysis issue" : "Analysis complete"}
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
            {requirements.length} requirements identified
          </span>
        </div>

        {loading ? (
          <div className="mt-6 flex items-center gap-3 border border-border bg-white p-6">
            <LoaderCircle size={20} className="animate-spin" />
            <p className="text-sm text-muted">
              AI is analyzing your project requirements...
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="border border-border bg-white p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <CheckCircle2 size={19} />
                <h3 className="font-semibold">Confirmed ({confirmed.length})</h3>
              </div>
              {renderRequirements(confirmed, "No confirmed requirements identified.")}
            </div>

            <div className="border border-border bg-white p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <CircleHelp size={19} />
                <h3 className="font-semibold">Unclear ({unclear.length})</h3>
              </div>
              {renderRequirements(unclear, "No unclear requirements identified.")}
            </div>

            <div className="border border-border bg-white p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <CircleAlert size={19} />
                <h3 className="font-semibold">Missing ({missing.length})</h3>
              </div>
              {renderRequirements(missing, "No missing requirements identified.")}
            </div>
          </div>
        )}
      </section>

      {!loading && vagueTerms.length > 0 && (
        <section className="mt-8 border border-border bg-white p-5 sm:p-6">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
            AI-detected vague language
          </p>
          <h2 className="mt-2 font-display text-2xl">
            Words that need clarification.
          </h2>

          <div className="mt-5 space-y-4">
            {vagueTerms.map((item, index) => (
              <div key={`${item.term}-${index}`} className="border-t border-border pt-4">
                <h3 className="text-sm font-semibold">{item.term}</h3>
                <p className="mt-2 text-xs text-muted">
                  Context: {item.context}
                </p>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {item.reason}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {!loading && error && (
        <div className="mt-7 flex flex-col gap-3 border border-border bg-white p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Info size={18} className="mt-0.5 shrink-0 text-muted" />
            <div>
              <p className="text-sm font-semibold">
                Analysis could not be loaded.
              </p>
              <p className="mt-1 text-xs leading-6 text-muted">
                {error}
              </p>
            </div>
          </div>

          <button
            onClick={() => loadAnalysis()}
            className="flex shrink-0 items-center justify-center gap-2 border border-border px-4 py-3 text-sm font-semibold hover:bg-paper"
          >
            <RefreshCw size={15} />
            Retry analysis
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="mt-7 flex items-start gap-3 border border-border bg-white p-4 sm:p-5">
          <Info size={18} className="mt-0.5 shrink-0 text-muted" />
          <div>
            <p className="text-sm font-semibold">
              AI analysis completed.
            </p>
            <p className="mt-1 text-xs leading-6 text-muted">
              Requirements and evidence are based on the original client
              request. Missing requirements are identified for clarification,
              not treated as confirmed client decisions.
            </p>
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-between">
        <button
          onClick={() =>
            navigate("/new-request", {
              state: { projectId, projectName, clientName, request },
            })
          }
          className="px-5 py-3 text-sm text-muted hover:text-ink"
        >
          Edit request
        </button>

        <button
          disabled={loading || !!error || requirements.length === 0}
          onClick={() =>
            navigate("/clarifications", {
              state: { projectId, projectName, clientName, request },
            })
          }
          className="flex items-center justify-center gap-2 bg-lime px-5 sm:px-6 py-3 text-sm font-semibold text-ink hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Continue to clarification questions
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default Analysis;
