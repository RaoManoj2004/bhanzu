const SESSION_KEY = "msa.session.v1";
const REPORTS_KEY = "msa.reports.v1";

export function saveSession(sessionData) {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
  } catch (err) {
    console.warn("Could not save session to sessionStorage", err);
  }
}

export function loadSession() {
  try {
    const data = window.sessionStorage.getItem(SESSION_KEY);
    if (!data) return null;
    const parsed = JSON.parse(data);
    if (
      parsed &&
      Array.isArray(parsed.questions) &&
      parsed.questions.length > 0 &&
      parsed.grade &&
      parsed.difficulty &&
      parsed.studentName &&
      typeof parsed.startedAt === "number"
    ) {
      return {
        subject: "math",
        batchType: "regular",
        ...parsed
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch (err) {
    console.warn("Could not clear session", err);
  }
}

export function saveReportToLocal(report) {
  try {
    const existingStr = window.localStorage.getItem(REPORTS_KEY);
    const existing = existingStr ? JSON.parse(existingStr) : [];
    const updated = [report, ...existing.filter((r) => r.id !== report.id)];
    window.localStorage.setItem(REPORTS_KEY, JSON.stringify(updated));
    return { ok: true, mode: "local" };
  } catch (err) {
    console.error("Error saving report to localStorage", err);
    return { ok: false, mode: "local", error: err.message };
  }
}

export function loadReportsFromLocal() {
  try {
    const existingStr = window.localStorage.getItem(REPORTS_KEY);
    const items = existingStr ? JSON.parse(existingStr) : [];
    return { items, mode: "local", error: null };
  } catch (err) {
    return { items: [], mode: "local", error: "Could not load reports." };
  }
}

export function deleteReportFromLocal(id) {
  try {
    const existingStr = window.localStorage.getItem(REPORTS_KEY);
    if (!existingStr) return { ok: true };
    const existing = JSON.parse(existingStr);
    const filtered = existing.filter((r) => r.id !== id);
    window.localStorage.setItem(REPORTS_KEY, JSON.stringify(filtered));
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}
