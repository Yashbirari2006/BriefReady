
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Plus,
  FileText,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getProjects } from "../services/projectService";
import { getBriefByProject } from "../services/briefService";

type Brief = {
  id: number;
  projectId: number;
  projectName: string;
  clientName: string;
  request: string;
  overview: string;
  scope: string;
  design: string;
  functionality: string;
  timeline: string;
  budget: string;
  status: string;
  updatedAt: string;
};

function Dashboard() {
  const navigate = useNavigate();
  const [briefs, setBriefs] = useState<Brief[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBriefs = async () => {
      try {
        setLoading(true);
        setError("");

        const projectsResponse = await getProjects();

        const savedBriefs = await Promise.all(
          projectsResponse.data.map(async (project) => {
            try {
              const response = await getBriefByProject(project.id);
              const content = JSON.parse(response.data.content);

              return {
                id: response.data.id,
                projectId: project.id,
                projectName: content.projectName || project.projectName,
                clientName: content.clientName || project.clientName,
                request: content.request || project.originalRequest,
                overview: content.overview || "",
                scope: content.scope || "",
                design: content.design || "",
                functionality: content.functionality || "",
                timeline: content.timeline || "",
                budget: content.budget || "",
                status: content.status || "Draft",
                updatedAt: response.data.updatedAt,
              } as Brief;
            } catch {
              return null;
            }
          })
        );

        setBriefs(
          savedBriefs.filter((brief): brief is Brief => brief !== null)
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    loadBriefs();
  }, []);

  const isUnresolved = (value?: string) => {
    if (!value?.trim()) return true;

    return /not confirmed|not specified|not decided|not mentioned|not finalized|not finalised|not been confirmed|not been decided|not been specified|unresolved|pending/i.test(
      value
    );
  };

  const needsClarification = (brief: Brief) => {
    return [
      brief.design,
      brief.functionality,
      brief.timeline,
      brief.budget,
    ].some(isUnresolved);
  };

  const totalBriefs = briefs.length;

  const clarificationCount = briefs.filter(
    needsClarification
  ).length;

  const readyCount = briefs.filter(
    (brief) => !needsClarification(brief)
  ).length;

  const recentBriefs = [...briefs]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime()
    )
    .slice(0, 3);

  const openBrief = (brief: Brief) => {
    navigate("/brief-editor", {
      state: {
        projectId: brief.projectId,
        projectName: brief.projectName,
        clientName: brief.clientName,
        request: brief.request,
        savedBrief: brief,
      },
    });
  };

  return (
    <div className="min-h-screen min-w-0 px-4 py-6 sm:px-6 md:px-10 md:py-9">

      {/* Header */}
      <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
            Your workspace
          </p>

          <h1 className="mt-3 max-w-2xl font-display text-4xl text-ink sm:text-5xl">
            Clarity starts before the work.
          </h1>

          <p className="mt-3 text-sm text-muted">
            Turn unclear client requests into structured project briefs.
          </p>
        </div>

        <button
          onClick={() => navigate("/new-request")}
          className="flex w-full shrink-0 items-center justify-center gap-2 bg-lime px-5 py-3 text-sm font-semibold text-ink hover:opacity-80 sm:w-auto"
        >
          <Plus size={17} />
          Structure a new request
        </button>
      </header>

      {/* Overview */}
      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

        <div className="border border-border bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Total briefs</span>
            <FileText size={18} className="text-muted" />
          </div>
          <p className="mt-4 font-display text-4xl">
            {loading ? "--" : totalBriefs.toString().padStart(2, "0")}
          </p>
          <p className="mt-2 text-xs text-muted">Saved project briefs</p>
        </div>

        <div className="border border-border bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Needs clarification</span>
            <AlertCircle size={18} className="text-muted" />
          </div>
          <p className="mt-4 font-display text-4xl">
            {loading ? "--" : clarificationCount.toString().padStart(2, "0")}
          </p>
          <p className="mt-2 text-xs text-muted">Briefs with unresolved details</p>
        </div>

        <div className="border border-border bg-white p-5 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted">Ready for review</span>
            <CheckCircle2 size={18} className="text-muted" />
          </div>
          <p className="mt-4 font-display text-4xl">
            {loading ? "--" : readyCount.toString().padStart(2, "0")}
          </p>
          <p className="mt-2 text-xs text-muted">No unresolved brief fields</p>
        </div>

      </section>

      {/* Transformation Preview */}
      <section className="mt-10 md:mt-12">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              How BriefReady works
            </p>
            <h2 className="mt-2 font-display text-3xl">
              From request to clarity.
            </h2>
          </div>

          <span className="w-fit border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-muted">
            Demo preview
          </span>
        </div>

        <div className="grid grid-cols-1 border border-border bg-white md:grid-cols-2">

          <div className="min-w-0 border-b border-border p-5 sm:p-7 md:border-b-0 md:border-r">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-muted" />
              <span className="font-mono text-xs uppercase tracking-wider text-muted">
                01 / Original client request
              </span>
            </div>

            <h3 className="mt-7 font-display text-2xl">
              Clothing business website
            </h3>

            <blockquote className="mt-5 border-l-2 border-border pl-4 text-base leading-8 text-muted">
              "Build a modern website for my clothing business.
              Customers should be able to view products and contact us.
              Make it simple and launch it quickly."
            </blockquote>

            <div className="mt-8 flex items-center gap-2 text-xs text-muted">
              <Clock3 size={14} />
              Original request preserved
            </div>
          </div>

          <div className="min-w-0 p-5 sm:p-7">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-lime" />
              <span className="font-mono text-xs uppercase tracking-wider text-muted">
                02 / Requirement analysis
              </span>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-semibold">Confirmed</h4>
                  <span className="font-mono text-xs text-muted">03</span>
                </div>
                <ul className="space-y-2 text-sm text-muted">
                  <li>✓ Clothing business website</li>
                  <li>✓ Customers can view products</li>
                  <li>✓ Customers can contact the business</li>
                </ul>
              </div>

              <div className="border-t border-border pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-semibold">Unclear</h4>
                  <span className="font-mono text-xs text-muted">03</span>
                </div>
                <ul className="space-y-2 text-sm text-muted">
                  <li>• "Modern" — design expectations</li>
                  <li>• "Simple" — meaning not defined</li>
                  <li>• "Quickly" — timeline not specified</li>
                </ul>
              </div>

              <div className="border-t border-border pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-semibold">Missing</h4>
                  <span className="font-mono text-xs text-muted">03</span>
                </div>
                <ul className="space-y-2 text-sm text-muted">
                  <li>• Required pages — Not mentioned in the request</li>
                  <li>• Purchase functionality — Not mentioned in the request</li>
                  <li>• Contact method — Not mentioned in the request</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border border-t-0 border-border bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              03 / Next stage
            </p>
            <p className="mt-1 text-sm font-medium">
              Generate clarification questions and structured brief.
            </p>
          </div>

          <ArrowUpRight size={20} />
        </div>
      </section>

      {/* Recent Briefs */}
      <section className="mt-10 md:mt-12">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Your documents
            </p>
            <h2 className="mt-2 font-display text-3xl">
              Recent briefs
            </h2>
          </div>

          <button
            onClick={() => navigate("/briefs")}
            className="shrink-0 text-sm text-muted hover:text-ink"
          >
            View all <ArrowUpRight className="ml-1 inline" size={14} />
          </button>
        </div>

        <div className="mt-5 border border-border bg-white">

          {loading ? (
            <div className="px-5 py-12 text-center text-sm text-muted">
              Loading saved briefs...
            </div>
          ) : error ? (
            <div className="px-5 py-12 text-center text-sm text-red-600">
              {error}
            </div>
          ) : recentBriefs.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <FileText size={28} className="mx-auto text-muted" />
              <p className="mt-3 text-sm text-muted">
                No saved briefs yet. Create your first structured brief.
              </p>
              <button
                onClick={() => navigate("/new-request")}
                className="mt-5 bg-lime px-5 py-3 text-sm font-semibold text-ink"
              >
                Create a brief
              </button>
            </div>
          ) : (
            recentBriefs.map((brief) => (
              <button
                key={brief.id}
                onClick={() => openBrief(brief)}
                className="flex w-full flex-col gap-2 border-b border-border px-4 py-5 text-left last:border-b-0 hover:bg-paper sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FileText size={18} className="shrink-0 text-muted" />
                  <div className="min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {brief.projectName || "Untitled project"}
                    </span>
                    <span className="mt-1 block text-xs text-muted">
                      {brief.clientName || "No client name"}
                    </span>
                  </div>
                </div>

                <span className="pl-8 font-mono text-[10px] text-muted sm:pl-0">
                  {needsClarification(brief)
                    ? "Needs Clarification"
                    : brief.status || "Draft"}
                </span>
              </button>
            ))
          )}

        </div>

        <p className="mt-3 text-xs text-muted">
          Showing your recently saved briefs from PostgreSQL.
        </p>
      </section>
    </div>
  );
}

export default Dashboard;
