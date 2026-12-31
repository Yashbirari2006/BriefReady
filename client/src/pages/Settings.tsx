
import { useState } from "react";
import {
  Settings2,
  UserRound,
  Database,
  Bell,
  Info,
  CheckCircle2,
} from "lucide-react";

function Settings() {
  const [workspaceName, setWorkspaceName] = useState(() => {
  const saved = JSON.parse(localStorage.getItem("briefready_settings") || "{}");
  return saved.workspaceName || "BriefReady Workspace";
});

const [displayName, setDisplayName] = useState(() => {
  const saved = JSON.parse(localStorage.getItem("briefready_settings") || "{}");
  return saved.displayName || "";
});

const [notifications, setNotifications] = useState(() => {
  const saved = JSON.parse(localStorage.getItem("briefready_settings") || "{}");
  return saved.notifications ?? true;
});
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem(
      "briefready_settings",
      JSON.stringify({
        workspaceName,
        displayName,
        notifications,
      })
    );
    setSaved(true);
  };

  return (
    <div className="min-h-screen px-5 py-8 md:px-10 md:py-9">
      <div className="mx-auto max-w-4xl">

        <p className="mb-4 font-mono text-xs uppercase tracking-widest text-muted">
          WORKSPACE PREFERENCES
        </p>

        <h1 className="font-display text-4xl text-ink md:text-5xl">
          Settings.
        </h1>

        <p className="mt-3 text-sm text-muted">
          Manage your workspace information and preferences.
        </p>

        <section className="mt-9 border border-border bg-white p-6">
          <div className="mb-6 flex items-center gap-3">
            <Settings2 size={19} />
            <h2 className="font-display text-2xl">General</h2>
          </div>

          <label className="mb-2 block text-sm font-medium">
            Workspace name
          </label>
          <input
            value={workspaceName}
            onChange={(e) => {
              setWorkspaceName(e.target.value);
              setSaved(false);
            }}
            className="w-full border border-border bg-paper px-4 py-3 text-sm outline-none focus:border-ink"
          />

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium">
              Your display name
            </label>
            <input
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                setSaved(false);
              }}
              placeholder="Enter your name"
              className="w-full border border-border bg-paper px-4 py-3 text-sm outline-none focus:border-ink"
            />
          </div>
        </section>

        <section className="mt-5 border border-border bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <Bell size={19} />
            <h2 className="font-display text-2xl">Notifications</h2>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Enable notifications</p>
              <p className="mt-1 text-xs text-muted">
                Notification preference for this workspace.
              </p>
            </div>

            <input
              type="checkbox"
              checked={notifications}
              onChange={(e) => {
                setNotifications(e.target.checked);
                setSaved(false);
              }}
              className="h-4 w-4 accent-lime"
            />
          </label>
        </section>

        <section className="mt-5 border border-border bg-white p-6">
          <div className="mb-4 flex items-center gap-3">
            <Database size={19} />
            <h2 className="font-display text-2xl">Data storage</h2>
          </div>

          <p className="text-sm leading-6 text-muted">
            Your current prototype stores project briefs and workspace
            preferences in your browser's local storage.
            Backend database integration is planned separately.
          </p>
        </section>

        <section className="mt-5 border border-border bg-white p-6">
          <div className="mb-3 flex items-center gap-3">
            <Info size={19} />
            <h2 className="font-display text-2xl">About BriefReady</h2>
          </div>

          <p className="text-sm leading-6 text-muted">
            BriefReady helps freelancers turn incomplete client requests
            into structured project briefs before development begins.
          </p>

          <p className="mt-3 font-mono text-xs text-muted">
            FRONTEND PROTOTYPE · VERSION 1.0
          </p>
        </section>

        <div className="mt-7 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center">
          <button
            onClick={handleSave}
            className="bg-lime px-6 py-3 text-sm font-semibold text-ink hover:opacity-80"
          >
            Save preferences
          </button>

          {saved && (
            <span className="flex items-center gap-2 text-sm text-green-700">
              <CheckCircle2 size={16} />
              Preferences saved successfully.
            </span>
          )}
        </div>

      </div>
    </div>
  );
}

export default Settings;
