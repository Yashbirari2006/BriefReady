
import { useState } from "react";
import { ArrowLeft, ArrowRight, FileText, Info } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { createProject, updateProject } from "../services/projectService";

function NewRequest() {
  const navigate = useNavigate();
  const location = useLocation();

  const previousData = location.state || {};

  const [projectName, setProjectName] = useState(previousData.projectName || "");
  const [clientName, setClientName] = useState(previousData.clientName || "");
  const [request, setRequest] = useState(previousData.request || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!request.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setError("");

    try {
      const projectData = {
        projectName: projectName.trim(),
        clientName: clientName.trim(),
        originalRequest: request.trim(),
      };

      const response = previousData.projectId
        ? await updateProject(previousData.projectId, projectData)
        : await createProject(projectData);

      const projectId = response.data.id;

      navigate("/analysis", {
        state: {
          projectId,
          projectName,
          clientName,
          request,
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save the project. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 md:px-10 md:py-9">
      <button
        onClick={() => navigate("/")}
        className="mb-8 md:mb-10 flex items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft size={16} />
        Back to workspace
      </button>

      <div className="mx-auto max-w-4xl">
        <div className="mb-8 md:mb-10">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            New document / Step 01
          </p>

          <h1 className="mt-4 font-display text-4xl sm:text-5xl text-ink">
            Start with the request.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">
            Paste the original message you received from your client.
            BriefReady will help organise the requirements and identify
            what needs clarification.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <section className="border border-border bg-white p-4 sm:p-6 md:p-8">
            <div className="flex items-center gap-3 border-b border-border pb-5">
              <FileText size={19} />
              <h2 className="font-display text-2xl">Project details</h2>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Project name <span className="ml-1 font-normal text-muted">(Optional)</span>
                </label>
                <input
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Clothing business website"
                  className="w-full min-w-0 border border-border bg-paper px-4 py-3 text-sm outline-none focus:border-ink"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Client name <span className="ml-1 font-normal text-muted">(Optional)</span>
                </label>
                <input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Client or business name"
                  className="w-full min-w-0 border border-border bg-paper px-4 py-3 text-sm outline-none focus:border-ink"
                />
              </div>
            </div>
          </section>

          <section className="mt-5 sm:mt-6 border border-border bg-white p-4 sm:p-6 md:p-8">
            <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Source material
                </p>
                <h2 className="mt-2 font-display text-2xl">
                  Original client request
                </h2>
              </div>

              <span className="w-fit border border-border px-3 py-1 font-mono text-[10px] uppercase text-muted">
                Required
              </span>
            </div>

            <div className="mt-7">
              <label className="mb-3 block text-xs font-semibold">
                Client message or project description
              </label>

              <textarea
                value={request}
                onChange={(e) => setRequest(e.target.value)}
                placeholder="Paste the complete client request here. Keep the original wording so BriefReady can identify confirmed, unclear and missing information..."
                rows={10}
                required
                className="w-full min-w-0 resize-y border border-border bg-paper p-4 sm:p-5 text-sm leading-7 text-ink outline-none placeholder:text-muted/70 focus:border-ink"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-muted">
                  Preserve the client's original wording.
                </p>
                <p className="font-mono text-xs text-muted">
                  {request.length} characters
                </p>
              </div>
            </div>

            <div className="mt-7 flex gap-3 border border-border bg-paper p-3 sm:p-4">
              <Info size={17} className="mt-0.5 shrink-0 text-muted" />
              <p className="text-xs leading-6 text-muted">
                BriefReady will not assume missing requirements.
                Unclear details will be flagged for review, and missing
                information will be identified separately.
              </p>
            </div>
          </section>

          {error && (
            <p className="mt-4 border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="px-5 py-3 text-sm text-muted hover:text-ink"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!request.trim() || isSubmitting}
              className="flex items-center justify-center gap-3 bg-lime px-6 py-3 text-sm font-semibold text-ink transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSubmitting ? "Saving project..." : "Continue to analysis"}
              <ArrowRight size={17} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default NewRequest;
