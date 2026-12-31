
import { useState } from "react";
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  FileText,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

function BriefEditor() {
  const navigate = useNavigate();
  const location = useLocation();

  const savedBrief = location.state?.savedBrief;

  const {
    projectName = "Untitled Project",
    clientName = "",
    request = "",
    questions = [],
    answers = {},
  } = location.state || {};

  const clarificationDetails = questions.map((question: any) => ({
    question: question.question,
    category: question.category,
    answer: answers[question.id]?.trim() || "",
  }));

  const isUnresolvedAnswer = (answer: string) =>
    /not decided|not sure|don't know|do not know|undecided|not confirmed|haven't decided|not finalized|not finalised|yet/i.test(
      answer
    );

  const confirmedResponses = clarificationDetails.filter(
    (item: any) => item.answer && !isUnresolvedAnswer(item.answer)
  );

  const unresolvedResponses = clarificationDetails.filter(
    (item: any) => !item.answer || isUnresolvedAnswer(item.answer)
  );

  const initialOverview =
    `Project: ${projectName}\n\n` +
    `Client: ${clientName || "Not specified"}\n\n` +
    `Purpose: To be clarified from the original client request and confirmed requirements.`;

  const [overview, setOverview] = useState(
    savedBrief?.overview || initialOverview
  );

  const [scope, setScope] = useState(savedBrief?.scope || request);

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

  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    const brief = {
      id: savedBrief?.id || Date.now(),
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
      status: "Draft",
      updatedAt: new Date().toISOString(),
    };

    const existingBriefs = JSON.parse(
      localStorage.getItem("briefready_briefs") || "[]"
    );

    localStorage.setItem(
      "briefready_briefs",
      JSON.stringify([
        ...existingBriefs.filter(
          (item: any) => item.id !== brief.id
        ),
        brief,
      ])
    );

    setSaved(true);
  };

  const textareaClass =
    "block w-full min-w-0 resize-y border border-border bg-paper p-3 sm:p-4 text-sm leading-6 outline-none focus:border-ink";

  const sectionClass =
    "min-w-0 border border-border bg-white p-4 sm:p-6";

  return (
    <div className="min-h-screen px-4 py-6 sm:px-6 md:px-10 md:py-9">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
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

        {/* Project information */}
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

        <div className="mt-8 space-y-5 sm:space-y-6">

          {/* 01 Overview */}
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

          {/* 02 Scope */}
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

          {/* 03 Design */}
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

          {/* 04 Functionality */}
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

          {/* 05 Confirmed responses */}
          <section className={sectionClass}>
            <h2 className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
              05 / Confirmed clarification responses
            </h2>

            <div className="mt-4 space-y-4">
              {confirmedResponses.map((item: any, index: number) => (
                <div key={index} className="border-t border-border pt-3">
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

          {/* 06 Unresolved */}
          <section className={sectionClass}>
            <h2 className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted">
              06 / Open decisions and unresolved questions
            </h2>

            <div className="mt-4 space-y-4">
              {unresolvedResponses.map((item: any, index: number) => (
                <div key={index} className="border-t border-border pt-3">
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

          {/* 07 Timeline and 08 Budget */}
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

        {/* Navigation */}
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
            className="flex items-center justify-center gap-2 bg-lime px-6 py-3 text-sm font-semibold text-ink hover:opacity-80"
          >
            <Save size={16} />
            Save draft
          </button>
        </div>

        {saved && (
          <div className="mt-5 flex items-center gap-2 border border-border bg-white p-4 text-sm text-green-700">
            <CheckCircle2 size={17} />
            Draft saved successfully in this browser.
          </div>
        )}

        <p className="mt-5 text-xs leading-5 text-muted">
          Frontend demonstration: drafts are stored in browser local storage.
          AI-generated brief content and database integration are not connected yet.
        </p>

      </div>
    </div>
  );
}

export default BriefEditor;
