
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  saveBrief,
  getBriefByProject,
} from "../services/briefService";
import { getClarificationsByProject } from "../services/clarificationService";
import { getRequirementsByProject } from "../services/requirementService";

interface ClarificationDetail {
  question: string;
  category: string;
  answer: string;
  status: string;
}

function BriefEditor() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    projectId,
    projectName = "Untitled Project",
    clientName = "",
    request = "",
  } = location.state || {};

  const savedBrief = location.state?.savedBrief;

  const initialOverview =
    `Project: ${projectName}\n\n` +
    `Client: ${clientName || "Not specified"}\n\n` +
    "Purpose: To be clarified from the original client request and confirmed requirements.";

  const [overview, setOverview] = useState(
    savedBrief?.overview || initialOverview
  );
  const [scope, setScope] = useState(
    savedBrief?.scope || request
  );
  const [design, setDesign] = useState(
    savedBrief?.design || "Design direction has not been confirmed."
  );
  const [functionality, setFunctionality] = useState(
    savedBrief?.functionality ||
      "Review the original request and confirmed clarification responses."
  );
  const [timeline, setTimeline] = useState(
    savedBrief?.timeline || "Not confirmed."
  );
  const [budget, setBudget] = useState(
    savedBrief?.budget || "Not specified."
  );

  const [clarificationDetails, setClarificationDetails] =
    useState<ClarificationDetail[]>([]);

  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isUnresolvedAnswer = (answer: string) =>
    /not decided|not sure|don't know|do not know|undecided|not confirmed|haven't decided|not finalized|not finalised|yet/i.test(
      answer
    );

  const confirmedResponses = clarificationDetails.filter(
    (item) =>
      item.answer &&
      item.status !== "UNRESOLVED" &&
      item.status !== "PENDING" &&
      !isUnresolvedAnswer(item.answer)
  );

  const unresolvedResponses = clarificationDetails.filter(
    (item) =>
      !item.answer ||
      item.status === "UNRESOLVED" ||
      item.status === "PENDING" ||
      isUnresolvedAnswer(item.answer)
  );

  useEffect(() => {
    let isActive = true;

    const loadProjectData = async () => {
      if (!projectId) {
        setError("Project ID is missing. Please return to the previous step.");
        setLoading(false);
        return;
      }

      try {
        const [clarificationResponse, requirementResponse] =
          await Promise.all([
            getClarificationsByProject(projectId),
            getRequirementsByProject(projectId),
          ]);

        const clarifications = clarificationResponse.data || [];
        const requirements = requirementResponse.data || [];

        const mappedDetails: ClarificationDetail[] =
          clarifications.map((item) => {
            const matchingRequirement = requirements.find(
              (requirement) =>
                requirement.sourceQuote === item.question ||
                requirement.title === item.question
            );

            const requirementAnswer =
              matchingRequirement?.description || "";

            const answer =
              item.answer?.trim() ||
              (/^(no answer provided yet|decision pending)/i.test(
                requirementAnswer.trim()
              )
                ? ""
                : requirementAnswer);

            return {
              question: item.question,
              category:
                matchingRequirement?.category ||
                "Project clarification",
              answer,
              status:
                matchingRequirement?.status ||
                item.status ||
                "PENDING",
            };
          });

        // Remove duplicate questions and prefer answers that are available.
        const uniqueDetails = new Map<string, ClarificationDetail>();

        mappedDetails.forEach((item) => {
          const key = item.question.trim().toLowerCase();
          const existing = uniqueDetails.get(key);

          if (!existing || (!existing.answer && item.answer)) {
            uniqueDetails.set(key, item);
          }
        });

        let databaseDetails = Array.from(uniqueDetails.values());

        // Fallback in case there are requirements but no clarification records.
        if (databaseDetails.length === 0 && requirements.length > 0) {
          const fallbackDetails = requirements.map((item) => ({
            question: item.sourceQuote || item.title,
            category: item.category,
            answer: /^(no answer provided yet|decision pending)/i.test(
              item.description.trim()
            )
              ? ""
              : item.description,
            status: item.status,
          }));

          databaseDetails = Array.from(
            new Map(
              fallbackDetails.map((item) => [
                item.question.trim().toLowerCase(),
                item,
              ])
            ).values()
          );
        }

        if (!isActive) return;

        setClarificationDetails(databaseDetails);

        // Find answers using their clarification question.
        const findAnswer = (keyword: string) =>
          databaseDetails.find((item) =>
            item.question.toLowerCase().includes(keyword)
          )?.answer?.trim() || "";

        const designAnswer = findAnswer("design");
        const featuresAnswer = findAnswer("features");
        const launchAnswer = findAnswer("launch date");

const originalTimelineMatch = request.match(
  /\b(?:within|in)\s+(two|2|one|1|three|3|four|4|six|6|twelve|12)\s+(days?|weeks?|months?|years?)\b/i
);

const originalTimeline = originalTimelineMatch
  ? `Within ${originalTimelineMatch[1]} ${originalTimelineMatch[2]}`
  : "";
        const budgetAnswer = findAnswer("budget");

        // Use the saved draft when available. Otherwise, load it from PostgreSQL.
        let existingBrief = savedBrief || null;

        if (!existingBrief) {
          try {
            const briefResponse = await getBriefByProject(projectId);
            existingBrief = JSON.parse(briefResponse.data.content);
          } catch (err) {
            if (
              !(err instanceof Error) ||
              !/404|not found/i.test(err.message)
            ) {
              throw err;
            }
          }
        }

        if (!isActive) return;

        const getValueOrFallback = (
          value: unknown,
          fallback: string
        ) =>
          typeof value === "string" && value.trim()
            ? value
            : fallback;

        const isDefaultValue = (
          value: unknown,
          defaults: string[]
        ) =>
          typeof value !== "string" ||
          !value.trim() ||
          defaults.includes(value.trim().toLowerCase());

        setOverview(
          getValueOrFallback(
            existingBrief?.overview,
            initialOverview
          )
        );

        setScope(
          getValueOrFallback(existingBrief?.scope, request)
        );

        setDesign(
          isDefaultValue(existingBrief?.design, [
            "design direction has not been confirmed.",
          ])
            ? designAnswer || "Design direction has not been confirmed."
            : existingBrief.design
        );

        setFunctionality(
          isDefaultValue(existingBrief?.functionality, [
            "review the original request and confirmed clarification responses.",
          ])
            ? featuresAnswer ||
                "Review the original request and confirmed clarification responses."
            : existingBrief.functionality
        );

        // Always recover missing/default timeline and budget values from clarifications.
        setTimeline(
  isDefaultValue(existingBrief?.timeline, [
    "not confirmed.",
    "not specified.",
  ])
    ? launchAnswer || originalTimeline || "Not confirmed."
    : existingBrief.timeline
);

        setBudget(
          isDefaultValue(existingBrief?.budget, [
            "not specified.",
            "not confirmed.",
          ])
            ? budgetAnswer || "Not specified."
            : existingBrief.budget
        );
      } catch (err) {
        if (isActive) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load project information."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadProjectData();

    return () => {
      isActive = false;
    };
  }, [projectId]);

  const handleSave = async () => {
    if (!projectId) {
      setError(
        "Project ID is missing. Please return to the previous step."
      );
      return;
    }

    try {
      setSaving(true);
      setError("");

      const briefContent = JSON.stringify({
        projectName,
        clientName,
        request,
        overview,
        scope,
        design,
        functionality,
        timeline,
        budget,
        clarificationDetails,
        confirmedResponses,
        unresolvedResponses,
        status: "Draft",
      });

      await saveBrief(projectId, briefContent);

      setSaved(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to save the brief."
      );
    } finally {
      setSaving(false);
    }
  };

  const textareaClass =
    "block w-full min-w-0 resize-y border border-border bg-paper p-3 sm:p-4 text-sm leading-6 outline-none focus:border-ink";

  const sectionClass =
    "min-w-0 border border-border bg-white p-4 sm:p-6";

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 md:px-10 md:py-9">
      <div className="mx-auto max-w-5xl">

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
          <p className="font-mono text-[10px] sm:text-xs uppercase tracking-widest text-muted">
            STEP 05 / STRUCTURED BRIEF
          </p>

          <span className="border border-border bg-white px-3 py-2 text-xs text-muted">
            Draft
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-ink">
          Make the brief yours.
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
          Review and edit the structured project information.
          You control what goes into the final brief.
        </p>

        <div className="mt-8 border border-border bg-white p-4 sm:p-6">
          <div className="flex items-center gap-2 text-muted">
            <FileText size={17} />
            <span className="font-mono text-xs uppercase tracking-wider">
              Project information
            </span>
          </div>

          <h2 className="mt-3 font-display text-2xl break-words">
            {projectName}
          </h2>

          {clientName && (
            <p className="mt-1 text-sm text-muted">
              Client: {clientName}
            </p>
          )}

          <div className="mt-5 border-t border-border pt-5">
            <p className="mb-2 font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
              Original client request
            </p>

            <p className="whitespace-pre-wrap break-words text-sm leading-6 text-muted">
              {request || "No original request provided."}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="mt-8 text-sm text-muted">
            Loading project information...
          </p>
        ) : (
          <div className="mt-8 space-y-5 sm:space-y-6">

            <section className={sectionClass}>
              <label className="mb-3 block font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                01 / Project overview
              </label>

              <textarea
                value={overview}
                onChange={(e) => {
                  setOverview(e.target.value);
                  setSaved(false);
                }}
                rows={4}
                className={textareaClass}
              />
            </section>

            <section className={sectionClass}>
              <label className="mb-3 block font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                02 / Scope and features
              </label>

              <textarea
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value);
                  setSaved(false);
                }}
                rows={7}
                className={textareaClass}
              />
            </section>

            <section className={sectionClass}>
              <label className="mb-3 block font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                03 / Design direction
              </label>

              <textarea
                value={design}
                onChange={(e) => {
                  setDesign(e.target.value);
                  setSaved(false);
                }}
                rows={3}
                className={textareaClass}
              />
            </section>

            <section className={sectionClass}>
              <label className="mb-3 block font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                04 / Functional requirements
              </label>

              <textarea
                value={functionality}
                onChange={(e) => {
                  setFunctionality(e.target.value);
                  setSaved(false);
                }}
                rows={4}
                className={textareaClass}
              />
            </section>

            <section className={sectionClass}>
              <h2 className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                05 / Confirmed clarification responses
              </h2>

              <div className="mt-4 space-y-4">
                {confirmedResponses.map((item, index) => (
                  <div
                    key={`${item.question}-${index}`}
                    className="border-t border-border pt-3"
                  >
                    <p className="break-words text-sm font-semibold leading-6">
                      {item.question}
                    </p>

                    <p className="mt-1 break-words text-sm leading-6 text-muted">
                      {item.answer}
                    </p>
                  </div>
                ))}

                {confirmedResponses.length === 0 && (
                  <p className="text-sm text-muted">
                    No confirmed clarification responses yet.
                  </p>
                )}
              </div>
            </section>

            <section className={sectionClass}>
              <h2 className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                06 / Open decisions and unresolved questions
              </h2>

              <div className="mt-4 space-y-4">
                {unresolvedResponses.map((item, index) => (
                  <div
                    key={`${item.question}-${index}`}
                    className="border-t border-border pt-3"
                  >
                    <p className="break-words text-sm font-semibold leading-6">
                      {item.question}
                    </p>

                    <p className="mt-1 break-words text-sm leading-6 text-muted">
                      {item.answer || "No answer provided yet."}
                    </p>
                  </div>
                ))}

                {unresolvedResponses.length === 0 && (
                  <p className="text-sm text-muted">
                    No unresolved clarification questions.
                  </p>
                )}
              </div>
            </section>

            <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className={sectionClass}>
                <label className="mb-3 block font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                  07 / Project timeline
                </label>

                <textarea
                  value={timeline}
                  onChange={(e) => {
                    setTimeline(e.target.value);
                    setSaved(false);
                  }}
                  rows={3}
                  className={textareaClass}
                />
              </div>

              <div className={sectionClass}>
                <label className="mb-3 block font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
                  08 / Budget
                </label>

                <textarea
                  value={budget}
                  onChange={(e) => {
                    setBudget(e.target.value);
                    setSaved(false);
                  }}
                  rows={3}
                  className={textareaClass}
                />
              </div>
            </section>
          </div>
        )}

        {error && (
          <p className="mt-5 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            onClick={() =>
              navigate("/updated-requirements", {
                state: location.state,
              })
            }
            className="flex items-center justify-center gap-2 px-5 py-3 text-sm text-muted hover:text-ink"
          >
            <ArrowLeft size={16} />
            Back to requirements
          </button>

          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="flex items-center justify-center gap-2 bg-lime px-6 py-3 text-sm font-semibold text-ink hover:opacity-80 disabled:opacity-50"
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save draft"}
          </button>
        </div>

        {saved && (
          <div className="mt-5 flex items-center gap-2 border border-border bg-white p-4 text-sm text-green-700">
            <CheckCircle2 size={17} />
            Your project brief has been saved successfully.
          </div>
        )}

        <p className="mt-5 text-xs leading-5 text-muted">
          Your drafts are saved automatically when you choose Save Draft.
          Review and customize your structured project brief before sharing it.
        </p>

      </div>
    </div>
  );
}

export default BriefEditor;
