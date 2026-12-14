"use client";
import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "./language-provider";
import { itinerary } from "@/content/trek";
import { locations } from "@/content/locations";
import {
  currentLogistics,
  LOGISTICS_COLORS,
  logisticsVersion,
  type LogisticsInput,
  type LogisticsUpdate,
} from "@/lib/logistics";
import {
  saveLogisticsAction,
  editLogisticsAction,
  deleteLogisticsAction,
} from "@/app/organizers/logistics-actions";

export function LogisticsDashboard({
  updates,
}: {
  updates: LogisticsUpdate[];
}) {
  const t = useT(),
    router = useRouter();
  const [scope, setScope] = useState(""),
    [day, setDay] = useState(""),
    [status, setStatus] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<LogisticsUpdate | null>(null);
  const [logEditor, setLogEditor] = useState<{
    log: LogisticsUpdate;
    mode: "edit" | "delete";
  } | null>(null);
  const [notice, setNotice] = useState("");
  const items = currentLogistics(updates);
  const visible = items
    .filter(
      (p) =>
        (!scope || p.scope === scope) &&
        (!day || p.date === day) &&
        (!status || p.status === status),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  const visibleIds = new Set(visible.map((item) => item.id));
  const visibleLogs = updates
    .filter((update) => visibleIds.has(update.id))
    .slice()
    .reverse();
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [router]);
  function saved(notificationNotice?: string) {
    setNotice(notificationNotice || "");
    setLogEditor(null);
    setAdding(false);
    setEditing(null);
    setScope("");
    setDay("");
    setStatus("");
    router.refresh();
  }
  return (
    <section className="logistics-dashboard">
      <div className="logistics-toolbar">
        <div>
          <h3>{t("Logistics checklist & log")}</h3>
          <p>
            {t(
              "Track preparations, assign owners, and keep event, location, and daily notes together.",
            )}
          </p>
        </div>
        <div className="ledger-actions">
          <button className="button" onClick={() => setAdding(!adding)}>
            {t(adding ? "Cancel" : "Add logistics item")}
          </button>
          <button className="button secondary" onClick={() => router.refresh()}>
            {t("Refresh")}
          </button>
        </div>
      </div>
      {notice && (
        <p className="dashboard-notice" role="status">
          {t(notice)}
        </p>
      )}
      <p className="subtle">
        {t("Open items")}: {items.filter((p) => p.status !== "Done").length} ·{" "}
        {t("Done")}: {items.filter((p) => p.status === "Done").length}
      </p>
      {adding && <LogisticsForm onSaved={saved} />}
      <div className="logistics-filters">
        <label>
          {t("Group")}
          <select value={scope} onChange={(e) => setScope(e.target.value)}>
            <option value="">{t("All groups")}</option>
            {["Day", "Event", "Location"].map((v) => (
              <option key={v} value={v}>
                {t(v)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Day")}
          <select value={day} onChange={(e) => setDay(e.target.value)}>
            <option value="">{t("All days")}</option>
            {[
              ...new Set([
                ...itinerary.map((d) => d.date),
                ...items.map((p) => p.date),
              ]),
            ]
              .sort()
              .map((date) => (
                <option key={date} value={date}>
                  {date}
                </option>
              ))}
          </select>
        </label>
        <label>
          {t("Status")}
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">{t("All statuses")}</option>
            {["To do", "In progress", "Done"].map((v) => (
              <option key={v} value={v}>
                {t(v)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <section
        className="logistics-log-feed"
        aria-labelledby="logistics-logs-title"
      >
        <h3 id="logistics-logs-title">
          {t("Logistics logs")}{" "}
          <span className="subtle">({visibleLogs.length})</span>
        </h3>
        <p className="subtle">
          {t("Saved notes and status updates, newest first.")}
        </p>
        {!visibleLogs.length ? (
          <p>{t("No saved logs to show for these filters.")}</p>
        ) : (
          <ol className="logistics-log-list">
            {visibleLogs.map((log) => (
              <li
                key={log.updateId}
                className={`logistics-log-card log-color-${log.color.toLowerCase()}`}
              >
                <div className="logistics-toolbar">
                  <div>
                    <span className="eyebrow">
                      {t(log.scope)} · {log.date}
                    </span>
                    <h4>{log.title}</h4>
                    <span className="log-color-label">{t(log.color)}</span>
                    {log.target && <p>{log.target}</p>}
                  </div>
                  <span
                    className={`status ${log.status === "Done" ? "verified" : "requested"}`}
                  >
                    {t(log.status)}
                  </span>
                </div>
                <p className="logistics-note">
                  {log.note || t("Status updated.")}
                </p>
                <p className="subtle">
                  {log.by} ·{" "}
                  <time dateTime={log.at}>
                    {log.at.slice(0, 16).replace("T", " ")} UTC
                  </time>
                </p>
                <div className="ledger-actions">
                  <button
                    className="button secondary"
                    onClick={() => setLogEditor({ log, mode: "edit" })}
                  >
                    {t("Edit")}
                  </button>
                  <button
                    className="button secondary danger"
                    onClick={() => setLogEditor({ log, mode: "delete" })}
                  >
                    {t("Delete")}
                  </button>
                </div>
                {logEditor?.log.updateId === log.updateId && (
                  <div>
                    {logEditor.mode === "edit" ? (
                      <>
                        <button
                          className="button secondary"
                          onClick={() => setLogEditor(null)}
                        >
                          {t("Cancel")}
                        </button>
                        <LogisticsForm
                          key={logisticsVersion(logEditor.log)}
                          item={logEditor.log}
                          editExisting
                          onSaved={saved}
                        />
                      </>
                    ) : (
                      <DeleteLogForm
                        log={logEditor.log}
                        onCancel={() => setLogEditor(null)}
                        onSaved={saved}
                      />
                    )}
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
      <h3>{t("Logistics checklist")}</h3>
      {!visible.length && (
        <p className="dashboard-empty">
          {t(
            items.length
              ? "No logistics items match these filters."
              : "No logistics items yet. Add a task or note to start the team log.",
          )}
        </p>
      )}
      <div className="logistics-items">
        {visible.map((p) => (
          <article
            key={p.id}
            className={`logistics-item log-color-${p.color.toLowerCase()}`}
          >
            <div className="logistics-toolbar">
              <div>
                <span className="eyebrow">
                  {t(p.scope)} · {p.date}
                </span>
                <h3>{p.title}</h3>
                <span className="log-color-label">{t(p.color)}</span>
                {p.target && <p>{p.target}</p>}
              </div>
              <span
                className={`status ${p.status === "Done" ? "verified" : "requested"}`}
              >
                {t(p.status)}
              </span>
            </div>
            <p>
              {t("Owner")}: {p.owner || t("Unassigned")}
            </p>
            <div className="ledger-actions">
              <QuickStatus payment={p} />
              <button
                className="button secondary"
                onClick={() => setEditing(editing?.id === p.id ? null : p)}
              >
                {t(editing?.id === p.id ? "Cancel" : "Add log / update")}
              </button>
            </div>
            {editing?.id === p.id && (
              <LogisticsForm
                key={editing.updateId}
                item={editing}
                onSaved={saved}
              />
            )}
            <details className="logistics-history">
              <summary>{t("Activity log")}</summary>
              {updates
                .filter((u) => u.id === p.id)
                .slice()
                .reverse()
                .map((u) => (
                  <div key={u.updateId} className="logistics-entry">
                    <p className="subtle">
                      <time dateTime={u.at}>
                        {u.at.slice(0, 16).replace("T", " ")} UTC
                      </time>{" "}
                      · {u.by} · {t(u.status)}
                    </p>
                    {u.note && <p className="logistics-note">{u.note}</p>}
                  </div>
                ))}
            </details>
          </article>
        ))}
      </div>
    </section>
  );
}
function QuickStatus({ payment: p }: { payment: LogisticsUpdate }) {
  const t = useT();
  const [state, action, pending] = useActionState(saveLogisticsAction, {});
  const [updateId, setUpdateId] = useState("");
  useEffect(() => setUpdateId(crypto.randomUUID()), [p.updateId]);
  return (
    <form action={action}>
      {Object.entries({
        ...p,
        version: logisticsVersion(p),
        updateId,
        status: p.status === "Done" ? "To do" : "Done",
        note: "",
      }).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button className="button secondary" disabled={pending || !updateId}>
        {t(pending ? "Saving…" : p.status === "Done" ? "Reopen" : "Mark done")}
      </button>
      {state.error && (
        <p role="alert" className="error">
          {t(state.error)}
        </p>
      )}
    </form>
  );
}
function LogisticsForm({
  item,
  onSaved,
  editExisting = false,
}: {
  item?: LogisticsUpdate;
  onSaved: (notice?: string) => void;
  editExisting?: boolean;
}) {
  const t = useT();
  const [state, action, pending] = useActionState(
    editExisting ? editLogisticsAction : saveLogisticsAction,
    {},
  );
  const [ids, setIds] = useState({ id: item?.id || "", updateId: "" });
  const [draft, setDraft] = useState<LogisticsInput>({
    scope: item?.scope || "Day",
    date: item?.date || itinerary[0].date,
    target: item?.target || "",
    title: item?.title || "",
    owner: item?.owner || "",
    status: item?.status || "To do",
    note: editExisting ? item?.note || "" : "",
    color: item?.color || "Neutral",
  });
  useEffect(
    () =>
      setIds({
        id: item?.id || crypto.randomUUID(),
        updateId: editExisting ? item!.updateId : crypto.randomUUID(),
      }),
    [item, editExisting],
  );
  useEffect(() => {
    if (state.success) onSaved(state.notice);
  }, [state, onSaved]);
  function field(name: keyof LogisticsInput) {
    return {
      name,
      value: draft[name],
      onChange: (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >,
      ) => setDraft((d) => ({ ...d, [name]: e.target.value })),
    };
  }
  return (
    <form action={action} className="payment-form logistics-form">
      <h3>
        {t(
          editExisting
            ? "Edit logistics log"
            : item
              ? "Update logistics item"
              : "New logistics item",
        )}
      </h3>
      <input type="hidden" name="id" value={ids.id} />
      <input type="hidden" name="updateId" value={ids.updateId} />
      <input
        type="hidden"
        name="version"
        value={item ? logisticsVersion(item) : ""}
      />
      <fieldset className="log-color-picker">
        <legend>{t("Color label")}</legend>
        {LOGISTICS_COLORS.map((color) => (
          <label
            key={color}
            className={`log-color-choice log-color-${color.toLowerCase()}`}
          >
            <input
              type="radio"
              name="color"
              value={color}
              checked={draft.color === color}
              onChange={() => setDraft((d) => ({ ...d, color }))}
            />
            <span className="log-color-swatch" aria-hidden="true" />
            {t(color)}
          </label>
        ))}
      </fieldset>
      <div className="logistics-filters">
        <label>
          {t("Group")}
          <select {...field("scope")}>
            {["Day", "Event", "Location"].map((v) => (
              <option key={v} value={v}>
                {t(v)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("Day")}
          <input {...field("date")} type="date" required />
        </label>
        <label>
          {t("Status")}
          <select {...field("status")}>
            {["To do", "In progress", "Done"].map((v) => (
              <option key={v} value={v}>
                {t(v)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {draft.scope !== "Day" ? (
        <label>
          {t(draft.scope === "Event" ? "Event" : "Location")}
          <input
            {...field("target")}
            required
            maxLength={200}
            list={`logistics-targets-${ids.id}`}
          />
          <datalist id={`logistics-targets-${ids.id}`}>
            {(draft.scope === "Location"
              ? locations.map((l) => l.name)
              : itinerary
                  .filter((d) => d.date === draft.date)
                  .map((d) => d.title)
            ).map((name) => (
              <option value={name} key={name} />
            ))}
          </datalist>
        </label>
      ) : (
        <input type="hidden" name="target" value="" />
      )}
      <label>
        {t("Task / subject")}
        <input {...field("title")} required maxLength={300} />
      </label>
      <label>
        {t("Owner")}
        <input {...field("owner")} maxLength={100} />
      </label>
      <label>
        {t("Log note")}
        <textarea
          {...field("note")}
          rows={4}
          maxLength={4000}
          placeholder={t(
            "Record confirmations, meeting instructions, outstanding issues, or updates for the team.",
          )}
        />
      </label>
      <button className="button" disabled={pending || !ids.updateId}>
        {t(pending ? "Saving…" : "Save logistics")}
      </button>
      <p role="status" className={state.error ? "error" : "success"}>
        {t(state.error || state.success)}
      </p>
    </form>
  );
}

function DeleteLogForm({
  log,
  onCancel,
  onSaved,
}: {
  log: LogisticsUpdate;
  onCancel: () => void;
  onSaved: (notice?: string) => void;
}) {
  const t = useT();
  const [state, action, pending] = useActionState(deleteLogisticsAction, {});
  useEffect(() => {
    if (state.success) onSaved(state.notice);
  }, [state, onSaved]);
  return (
    <form action={action} className="payment-form logistics-form">
      <h3>{t("Delete this logistics log?")}</h3>
      <p>
        {t(
          "This removes this entry from the site and Google Sheet. The checklist will use the previous remaining log, or disappear if no logs remain. This cannot be undone in the portal.",
        )}
      </p>
      <input type="hidden" name="updateId" value={log.updateId} />
      <input type="hidden" name="version" value={logisticsVersion(log)} />
      <input type="hidden" name="confirmed" value="yes" />
      <div className="ledger-actions">
        <button className="button danger" disabled={pending}>
          {t(pending ? "Deleting…" : "Delete log")}
        </button>
        <button
          type="button"
          className="button secondary"
          disabled={pending}
          onClick={onCancel}
        >
          {t("Cancel")}
        </button>
      </div>
      <p role="status" className={state.error ? "error" : "success"}>
        {t(state.error || state.success)}
      </p>
    </form>
  );
}
