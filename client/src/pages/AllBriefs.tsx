
import { useEffect, useState } from "react";
import {
  Plus,
  FileText,
  Trash2,
  ArrowRight,
  FolderOpen,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type Brief = {
  id: number;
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

function AllBriefs() {
  const navigate = useNavigate();
  const [briefs, setBriefs] = useState<Brief[]>([]);

  const loadBriefs = () => {
    const stored = JSON.parse(
      localStorage.getItem("briefready_briefs") || "[]"
    );
    setBriefs(stored);
  };

  useEffect(() => {
    loadBriefs();
  }, []);

  const deleteBrief = (id: number) => {
    const updated = briefs.filter((brief) => brief.id !== id);
    localStorage.setItem("briefready_briefs", JSON.stringify(updated));
    setBriefs(updated);
  };

  const openBrief = (brief: Brief) => {
    navigate("/brief-editor", {
      state: {
        projectName: brief.projectName,
        clientName: brief.clientName,
        request: brief.request,
        savedBrief: brief,
      },
    });
  };

  return (
    <div className="min-h-screen px-5 py-8 md:px-10 md:py-9">
      <div className="mx-auto max-w-6xl">

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-4 font-mono text-xs uppercase tracking-widest text-muted">
              YOUR WORKSPACE
            </p>

            <h1 className="font-display text-4xl text-ink md:text-5xl">
              All briefs.
            </h1>

            <p className="mt-3 text-sm text-muted">
              Your saved project briefs, all in one place.
            </p>
          </div>

          <button
            onClick={() => navigate("/new-request")}
            className="flex items-center justify-center gap-2 bg-lime px-5 py-3 text-sm font-semibold text-ink hover:opacity-80"
          >
            <Plus size={17} />
            New brief
          </button>
        </div>

        <div className="mt-10 flex items-center justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <FolderOpen size={17} className="text-muted" />
            <h2 className="text-sm font-semibold">Saved projects</h2>
          </div>

          <span className="font-mono text-xs text-muted">
            {briefs.length.toString().padStart(2, "0")} BRIEFS
          </span>
        </div>

        {briefs.length === 0 ? (
          <div className="mt-6 border border-border bg-white px-6 py-16 text-center">
            <FileText size={30} className="mx-auto text-muted" />

            <h3 className="mt-4 font-display text-2xl">
              No briefs saved yet.
            </h3>

            <p className="mt-2 text-sm text-muted">
              Start with a client request and create your first structured brief.
            </p>

            <button
              onClick={() => navigate("/new-request")}
              className="mt-6 bg-lime px-5 py-3 text-sm font-semibold text-ink hover:opacity-80"
            >
              Structure a new request
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {briefs.map((brief) => (
              <div
                key={brief.id}
                className="flex flex-col gap-4 border border-border bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-paper">
                    <FileText size={20} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-display text-xl">
                      {brief.projectName}
                    </h3>

                    <p className="mt-1 text-xs text-muted">
                      {brief.clientName || "No client name"}
                    </p>

                    <p className="mt-2 text-xs text-muted">
                      Updated:{" "}
                      {new Date(brief.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="border border-border px-3 py-1.5 text-xs text-muted">
                    {brief.status}
                  </span>

                  <button
                    onClick={() => openBrief(brief)}
                    className="flex items-center gap-2 bg-paper px-4 py-2.5 text-sm font-medium hover:bg-lime"
                  >
                    Open
                    <ArrowRight size={15} />
                  </button>

                  <button
                    onClick={() => deleteBrief(brief.id)}
                    aria-label="Delete brief"
                    className="p-2 text-muted hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="mt-6 text-xs text-muted">
          Saved briefs are stored locally in this browser for the current prototype.
        </p>

      </div>
    </div>
  );
}

export default AllBriefs;
