"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, useUnsavedWarning } from "./ui";

/*
 * Loads one content section (jobs / gallery / contact / packages) for editing.
 * Returns { data, setData, dirty, save, discard, resetToDefault, loading, error, saving, status, info, reload }
 */
export function useSection(key) {
  const [data, setData] = useState(null);
  const [original, setOriginal] = useState(null);
  const [info, setInfo] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  const apply = (r) => {
    setData(r.data);
    setOriginal(JSON.stringify(r.data));
    setInfo({ source: r.source, updatedAt: r.updatedAt, updatedBy: r.updatedBy });
  };

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      apply(await api(`/api/admin/content/${key}`));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [key]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial load from the API
    reload();
  }, [reload]);

  const dirty = useMemo(() => data !== null && JSON.stringify(data) !== original, [data, original]);
  useUnsavedWarning(dirty);

  // clear the "Saved" message after a few seconds / as soon as something changes
  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(null), status.type === "ok" ? 4000 : 9000);
    return () => clearTimeout(t);
  }, [status]);

  const update = useCallback((next) => {
    setStatus(null);
    setData(next);
  }, []);

  const save = async () => {
    setSaving(true);
    setStatus(null);
    try {
      apply(await api(`/api/admin/content/${key}`, { method: "PUT", body: { data } }));
      setStatus({ type: "ok", text: "Saved — the website is updated" });
    } catch (e) {
      setStatus({ type: "error", text: e.message });
    } finally {
      setSaving(false);
    }
  };

  const discard = () => {
    setStatus(null);
    setData(JSON.parse(original));
  };

  const resetToDefault = async () => {
    if (!window.confirm("Remove all admin changes in this section and go back to the original website content?")) return;
    setSaving(true);
    try {
      apply(await api(`/api/admin/content/${key}`, { method: "DELETE" }));
      setStatus({ type: "ok", text: "Restored the original content" });
    } catch (e) {
      setStatus({ type: "error", text: e.message });
    } finally {
      setSaving(false);
    }
  };

  return { data, setData: update, dirty, save, discard, resetToDefault, loading, error, saving, status, info, reload };
}
