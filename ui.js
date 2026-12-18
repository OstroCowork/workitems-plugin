var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// plugins/workitems-plugin/ui.tsx
var ui_exports = {};
__export(ui_exports, {
  WorkItemsPopupHost: () => WorkItemsPopupHost,
  default: () => WorkItemsTrayPill,
  extraSlots: () => extraSlots,
  order: () => order,
  slot: () => slot,
  title: () => title
});
module.exports = __toCommonJS(ui_exports);
var import_react3 = __toESM(require("react"));

// plugins/workitems-plugin/src/BoardAndListViews.tsx
var import_react = __toESM(require("react"));

// plugins/workitems-plugin/src/workItemTypes.ts
function getBridge() {
  return window.electron;
}
function readUrlState() {
  const hash = location.hash || "";
  const qIdx = hash.indexOf("?");
  const params = new URLSearchParams(qIdx >= 0 ? hash.slice(qIdx + 1) : "");
  const proj = params.get("project") || "";
  return {
    open: params.get("workitems") === "open",
    view: params.get("wiView") === "list" ? "list" : "board",
    key: params.get("wiKey") || "",
    projectName: proj && proj !== "No Project" ? proj : "default",
    taskId: params.get("taskId") || "",
    statusFilter: params.get("wiStatus") || "",
    typeFilter: params.get("wiType") || ""
  };
}
function patchUrlParams(patch) {
  const hash = location.hash || "#/";
  const qIdx = hash.indexOf("?");
  const base = qIdx >= 0 ? hash.slice(0, qIdx) : "#/";
  const params = new URLSearchParams(qIdx >= 0 ? hash.slice(qIdx + 1) : "");
  for (const [k, v] of Object.entries(patch)) {
    if (!v) params.delete(k);
    else params.set(k, v);
  }
  const qs = params.toString();
  location.hash = qs ? `${base}?${qs}` : base;
}
function typeBadgeColor(type) {
  const t = type.toLowerCase();
  if (t === "bug") return { bg: "rgba(244,63,94,0.18)", fg: "#fda4af" };
  if (t === "story") return { bg: "rgba(16,185,129,0.18)", fg: "#6ee7b7" };
  if (t === "epic") return { bg: "rgba(168,85,247,0.18)", fg: "#d8b4fe" };
  return { bg: "rgba(56,189,248,0.18)", fg: "#7dd3fc" };
}
function priorityBadgeColor(priority) {
  const p = priority.toLowerCase();
  if (p === "critical" || p === "high") return "#fbbf24";
  if (p === "low") return "#94a3b8";
  return "#60a5fa";
}

// plugins/workitems-plugin/src/BoardAndListViews.tsx
var BoardAndListViews = ({
  view,
  items,
  meta,
  onSelectItem,
  onMoveStatus
}) => {
  if (view === "list") {
    return /* @__PURE__ */ import_react.default.createElement("div", { style: { overflowX: "auto", padding: 14 } }, /* @__PURE__ */ import_react.default.createElement("table", { style: { width: "100%", borderCollapse: "collapse", fontSize: 12 } }, /* @__PURE__ */ import_react.default.createElement("thead", null, /* @__PURE__ */ import_react.default.createElement("tr", { style: { borderBottom: "1px solid #2b2e3b", color: "#94a3b8", textAlign: "left", fontSize: 11 } }, /* @__PURE__ */ import_react.default.createElement("th", { style: { padding: "7px 10px" } }, "Key"), /* @__PURE__ */ import_react.default.createElement("th", { style: { padding: "7px 10px" } }, "Type"), /* @__PURE__ */ import_react.default.createElement("th", { style: { padding: "7px 10px" } }, "Title"), /* @__PURE__ */ import_react.default.createElement("th", { style: { padding: "7px 10px" } }, "Status"), /* @__PURE__ */ import_react.default.createElement("th", { style: { padding: "7px 10px" } }, "Priority"), /* @__PURE__ */ import_react.default.createElement("th", { style: { padding: "7px 10px" } }, "Assignee"))), /* @__PURE__ */ import_react.default.createElement("tbody", null, items.length === 0 ? /* @__PURE__ */ import_react.default.createElement("tr", null, /* @__PURE__ */ import_react.default.createElement("td", { colSpan: 6, style: { padding: 28, textAlign: "center", color: "#64748b" } }, "No work items yet. Create a Bug, Story, or Task above.")) : items.map((it) => {
      const tb = typeBadgeColor(it.type);
      return /* @__PURE__ */ import_react.default.createElement(
        "tr",
        {
          key: it.id,
          onClick: () => onSelectItem(it.key),
          style: { borderBottom: "1px solid #222530", cursor: "pointer" }
        },
        /* @__PURE__ */ import_react.default.createElement("td", { style: { padding: "8px 10px", fontFamily: "monospace", fontWeight: 600, color: "#7dd3fc" } }, it.key),
        /* @__PURE__ */ import_react.default.createElement("td", { style: { padding: "8px 10px" } }, /* @__PURE__ */ import_react.default.createElement("span", { style: { backgroundColor: tb.bg, color: tb.fg, padding: "2px 7px", borderRadius: 6, fontSize: 10.5, fontWeight: 600 } }, it.type)),
        /* @__PURE__ */ import_react.default.createElement("td", { style: { padding: "8px 10px", color: "#f1f5f9", fontWeight: 500 } }, it.title),
        /* @__PURE__ */ import_react.default.createElement("td", { style: { padding: "8px 10px" }, onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ import_react.default.createElement(
          "select",
          {
            value: it.status,
            onChange: (e) => onMoveStatus(it.key, e.target.value),
            style: { backgroundColor: "#161820", border: "1px solid #303443", borderRadius: 6, color: "#e2e8f0", padding: "3px 6px", fontSize: 11 }
          },
          meta.statuses.map((st) => /* @__PURE__ */ import_react.default.createElement("option", { key: st, value: st }, st))
        )),
        /* @__PURE__ */ import_react.default.createElement("td", { style: { padding: "8px 10px", color: priorityBadgeColor(it.priority), fontWeight: 600 } }, it.priority),
        /* @__PURE__ */ import_react.default.createElement("td", { style: { padding: "8px 10px", color: "#cbd5e1" } }, it.assigneeName || /* @__PURE__ */ import_react.default.createElement("span", { style: { color: "#64748b" } }, "Unassigned"))
      );
    }))));
  }
  return /* @__PURE__ */ import_react.default.createElement(
    "div",
    {
      style: {
        display: "grid",
        gridTemplateColumns: `repeat(${Math.max(1, meta.statuses.length)}, minmax(210px, 1fr))`,
        gap: 12,
        padding: 14,
        overflowX: "auto"
      }
    },
    meta.statuses.map((col) => {
      const colItems = items.filter((i) => i.status === col);
      return /* @__PURE__ */ import_react.default.createElement(
        "div",
        {
          key: col,
          onDragOver: (e) => e.preventDefault(),
          onDrop: (e) => {
            const key = e.dataTransfer.getData("text/plain");
            if (key) onMoveStatus(key, col);
          },
          style: {
            backgroundColor: "#161820",
            border: "1px solid #292c38",
            borderRadius: 12,
            padding: 10,
            minHeight: 320,
            display: "flex",
            flexDirection: "column",
            gap: 8
          }
        },
        /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "2px 4px 6px 4px", borderBottom: "1px solid #242733" } }, /* @__PURE__ */ import_react.default.createElement("span", { style: { fontSize: 11.5, fontWeight: 700, color: "#e2e8f0" } }, col), /* @__PURE__ */ import_react.default.createElement("span", { style: { fontSize: 10.5, fontWeight: 600, color: "#94a3b8", backgroundColor: "#232632", padding: "1px 7px", borderRadius: 999 } }, colItems.length)),
        colItems.map((it) => {
          const tb = typeBadgeColor(it.type);
          return /* @__PURE__ */ import_react.default.createElement(
            "div",
            {
              key: it.id,
              draggable: true,
              onDragStart: (e) => e.dataTransfer.setData("text/plain", it.key),
              onClick: () => onSelectItem(it.key),
              style: {
                backgroundColor: "#21242f",
                border: "1px solid #303445",
                borderRadius: 10,
                padding: "9px 10px",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 6
              }
            },
            /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 } }, /* @__PURE__ */ import_react.default.createElement("span", { style: { fontFamily: "monospace", fontSize: 10.5, fontWeight: 700, color: "#7dd3fc" } }, it.key), /* @__PURE__ */ import_react.default.createElement("span", { style: { backgroundColor: tb.bg, color: tb.fg, padding: "1px 6px", borderRadius: 5, fontSize: 10, fontWeight: 600 } }, it.type)),
            /* @__PURE__ */ import_react.default.createElement("div", { style: { fontSize: 12, fontWeight: 600, color: "#f8fafc", lineHeight: 1.35 } }, it.title),
            /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 10.5, color: "#94a3b8" } }, /* @__PURE__ */ import_react.default.createElement("span", { style: { color: priorityBadgeColor(it.priority), fontWeight: 600 } }, it.priority), /* @__PURE__ */ import_react.default.createElement("span", null, it.assigneeName || "Unassigned"))
          );
        })
      );
    })
  );
};

// plugins/workitems-plugin/src/ItemDetailAndCreateModal.tsx
var import_react2 = __toESM(require("react"));
var ItemDetailView = ({
  item,
  meta,
  roster,
  onBack,
  onSavePatch,
  onAssign,
  onTransition,
  onAddComment
}) => {
  const [title2, setTitle] = (0, import_react2.useState)(item.title);
  const [description, setDescription] = (0, import_react2.useState)(item.description);
  const [type, setType] = (0, import_react2.useState)(item.type);
  const [priority, setPriority] = (0, import_react2.useState)(item.priority);
  const [commentDraft, setCommentDraft] = (0, import_react2.useState)("");
  const [saving, setSaving] = (0, import_react2.useState)(false);
  (0, import_react2.useEffect)(() => {
    setTitle(item.title);
    setDescription(item.description);
    setType(item.type);
    setPriority(item.priority);
  }, [item.key, item.version, item.title, item.description, item.type, item.priority]);
  const handleSave = async () => {
    setSaving(true);
    try {
      await onSavePatch({ itemKey: item.key, title: title2, description, type, priority, expectedVersion: item.version });
    } finally {
      setSaving(false);
    }
  };
  return /* @__PURE__ */ import_react2.default.createElement("div", { style: { padding: 16, display: "flex", flexDirection: "column", gap: 14 } }, /* @__PURE__ */ import_react2.default.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 } }, /* @__PURE__ */ import_react2.default.createElement(
    "button",
    {
      type: "button",
      onClick: onBack,
      style: { padding: "4px 10px", borderRadius: 7, border: "1px solid #333748", backgroundColor: "#232632", color: "#cbd5e1", fontSize: 11.5, cursor: "pointer" }
    },
    "\u2190 Back to Board"
  ), /* @__PURE__ */ import_react2.default.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8 } }, /* @__PURE__ */ import_react2.default.createElement("span", { style: { fontFamily: "monospace", fontWeight: 700, color: "#7dd3fc", fontSize: 13 } }, item.key), /* @__PURE__ */ import_react2.default.createElement("span", { style: { fontSize: 10.5, color: "#64748b" } }, "v", item.version))), /* @__PURE__ */ import_react2.default.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 250px", gap: 16 } }, /* @__PURE__ */ import_react2.default.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10 } }, /* @__PURE__ */ import_react2.default.createElement(
    "input",
    {
      type: "text",
      value: title2,
      onChange: (e) => setTitle(e.target.value),
      style: { width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #333748", backgroundColor: "#161820", color: "#f8fafc", fontSize: 13, fontWeight: 600 }
    }
  ), /* @__PURE__ */ import_react2.default.createElement(
    "textarea",
    {
      rows: 6,
      value: description,
      onChange: (e) => setDescription(e.target.value),
      placeholder: "Detailed Markdown description & acceptance criteria...",
      style: { width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid #333748", backgroundColor: "#161820", color: "#e2e8f0", fontSize: 12 }
    }
  ), /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement(
    "button",
    {
      type: "button",
      disabled: saving,
      onClick: () => void handleSave(),
      style: { padding: "6px 14px", borderRadius: 8, border: "none", backgroundColor: "#38bdf8", color: "#0f172a", fontWeight: 700, fontSize: 11.5, cursor: "pointer" }
    },
    saving ? "Saving..." : "Save Content Changes"
  )), /* @__PURE__ */ import_react2.default.createElement("div", { style: { borderTop: "1px solid #2a2d3a", paddingTop: 10, marginTop: 4 } }, /* @__PURE__ */ import_react2.default.createElement("div", { style: { fontSize: 11.5, fontWeight: 700, color: "#e2e8f0", marginBottom: 8 } }, "Comments (", item.comments?.length ?? 0, ")"), /* @__PURE__ */ import_react2.default.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 6, maxHeight: 160, overflowY: "auto", marginBottom: 8 } }, (item.comments ?? []).map((c) => /* @__PURE__ */ import_react2.default.createElement("div", { key: c.id, style: { padding: "7px 10px", borderRadius: 8, backgroundColor: "#1b1d26", border: "1px solid #2b2e3b" } }, /* @__PURE__ */ import_react2.default.createElement("div", { style: { fontSize: 10.5, fontWeight: 600, color: "#94a3b8", marginBottom: 3 } }, c.author_name), /* @__PURE__ */ import_react2.default.createElement("div", { style: { fontSize: 12, color: "#e2e8f0", whiteSpace: "pre-wrap" } }, c.body_md)))), /* @__PURE__ */ import_react2.default.createElement(
    "form",
    {
      onSubmit: (e) => {
        e.preventDefault();
        if (!commentDraft.trim()) return;
        const txt = commentDraft.trim();
        setCommentDraft("");
        void onAddComment(txt);
      },
      style: { display: "flex", gap: 8 }
    },
    /* @__PURE__ */ import_react2.default.createElement(
      "input",
      {
        type: "text",
        value: commentDraft,
        onChange: (e) => setCommentDraft(e.target.value),
        placeholder: "Write a comment...",
        style: { flex: 1, padding: "6px 10px", borderRadius: 8, border: "1px solid #333748", backgroundColor: "#161820", color: "#f8fafc", fontSize: 12 }
      }
    ),
    /* @__PURE__ */ import_react2.default.createElement(
      "button",
      {
        type: "submit",
        style: { padding: "6px 12px", borderRadius: 8, border: "none", backgroundColor: "#6366f1", color: "#ffffff", fontWeight: 600, fontSize: 11.5, cursor: "pointer" }
      },
      "Comment"
    )
  ))), /* @__PURE__ */ import_react2.default.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10, padding: 12, borderRadius: 10, backgroundColor: "#161820", border: "1px solid #2a2d3a", height: "fit-content" } }, /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement("label", { style: { display: "block", fontSize: 10.5, color: "#94a3b8", marginBottom: 4 } }, "Status"), /* @__PURE__ */ import_react2.default.createElement(
    "select",
    {
      value: item.status,
      onChange: (e) => void onTransition(e.target.value),
      style: { width: "100%", padding: "6px 8px", borderRadius: 7, border: "1px solid #303443", backgroundColor: "#1e212b", color: "#f8fafc", fontSize: 12 }
    },
    meta.statuses.map((s) => /* @__PURE__ */ import_react2.default.createElement("option", { key: s, value: s }, s))
  )), /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement("label", { style: { display: "block", fontSize: 10.5, color: "#94a3b8", marginBottom: 4 } }, "Type"), /* @__PURE__ */ import_react2.default.createElement(
    "select",
    {
      value: type,
      onChange: (e) => setType(e.target.value),
      style: { width: "100%", padding: "6px 8px", borderRadius: 7, border: "1px solid #303443", backgroundColor: "#1e212b", color: "#f8fafc", fontSize: 12 }
    },
    meta.issueTypes.map((t) => /* @__PURE__ */ import_react2.default.createElement("option", { key: t, value: t }, t))
  )), /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement("label", { style: { display: "block", fontSize: 10.5, color: "#94a3b8", marginBottom: 4 } }, "Priority"), /* @__PURE__ */ import_react2.default.createElement(
    "select",
    {
      value: priority,
      onChange: (e) => setPriority(e.target.value),
      style: { width: "100%", padding: "6px 8px", borderRadius: 7, border: "1px solid #303443", backgroundColor: "#1e212b", color: "#f8fafc", fontSize: 12 }
    },
    meta.priorities.map((p) => /* @__PURE__ */ import_react2.default.createElement("option", { key: p, value: p }, p))
  )), /* @__PURE__ */ import_react2.default.createElement("div", null, /* @__PURE__ */ import_react2.default.createElement("label", { style: { display: "block", fontSize: 10.5, color: "#94a3b8", marginBottom: 4 } }, "Assignee"), /* @__PURE__ */ import_react2.default.createElement(
    "select",
    {
      value: item.assigneeName,
      onChange: (e) => void onAssign(e.target.value),
      style: { width: "100%", padding: "6px 8px", borderRadius: 7, border: "1px solid #303443", backgroundColor: "#1e212b", color: "#f8fafc", fontSize: 12 }
    },
    /* @__PURE__ */ import_react2.default.createElement("option", { value: "" }, "Unassigned"),
    /* @__PURE__ */ import_react2.default.createElement("option", { value: "You" }, "You"),
    item.assigneeName && item.assigneeName !== "You" && !roster.some((r) => r.humanName === item.assigneeName) && /* @__PURE__ */ import_react2.default.createElement("option", { value: item.assigneeName }, item.assigneeName),
    roster.map((r) => /* @__PURE__ */ import_react2.default.createElement("option", { key: r.agentId, value: r.humanName }, r.displayName))
  )))));
};

// plugins/workitems-plugin/ui.tsx
var slot = "chat.topbar.pill";
var title = "Work Items";
var order = 22;
var DEFAULT_META = {
  keyPrefix: "WI",
  issueTypes: ["Bug", "Story", "Task", "Epic", "Sub-task"],
  statuses: ["Backlog", "In Progress", "In Review", "Done"],
  priorities: ["Low", "Medium", "High", "Critical"]
};
function KanbanIcon({ className = "h-4 w-4" }) {
  return /* @__PURE__ */ import_react3.default.createElement("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.9", strokeLinecap: "round", strokeLinejoin: "round", className }, /* @__PURE__ */ import_react3.default.createElement("rect", { x: "3", y: "3", width: "18", height: "18", rx: "2.5" }), /* @__PURE__ */ import_react3.default.createElement("path", { d: "M8 7v7" }), /* @__PURE__ */ import_react3.default.createElement("path", { d: "M12 7v4" }), /* @__PURE__ */ import_react3.default.createElement("path", { d: "M16 7v9" }));
}
function WorkItemsTrayPill() {
  const [urlState, setUrlState] = (0, import_react3.useState)(() => readUrlState());
  (0, import_react3.useEffect)(() => {
    const sync = () => setUrlState(readUrlState());
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  return /* @__PURE__ */ import_react3.default.createElement(
    "button",
    {
      type: "button",
      onClick: () => patchUrlParams({ workitems: urlState.open ? "" : "open" }),
      "aria-label": "Work Items Board",
      title: "Work Items Board",
      className: `flex h-7 w-7 items-center justify-center rounded-lg border transition ${urlState.open ? "border-sky-500/60 bg-sky-500/15 text-sky-300" : "border-[#2c2d37] bg-[#21222a] text-slate-300 hover:border-sky-500/40 hover:text-white"}`
    },
    /* @__PURE__ */ import_react3.default.createElement(KanbanIcon, { className: "h-4 w-4 text-sky-400" })
  );
}
var WorkItemsPopupHost = () => {
  const [urlState, setUrlState] = (0, import_react3.useState)(() => readUrlState());
  const [meta, setMeta] = (0, import_react3.useState)(DEFAULT_META);
  const [items, setItems] = (0, import_react3.useState)([]);
  const [selectedItem, setSelectedItem] = (0, import_react3.useState)(null);
  const [roster, setRoster] = (0, import_react3.useState)([]);
  const [creating, setCreating] = (0, import_react3.useState)(false);
  const [newTitle, setNewTitle] = (0, import_react3.useState)("");
  const [newType, setNewType] = (0, import_react3.useState)("Story");
  const [newPriority, setNewPriority] = (0, import_react3.useState)("Medium");
  const [newDesc, setNewDesc] = (0, import_react3.useState)("");
  const refresh = (0, import_react3.useCallback)(async () => {
    const api = getBridge();
    const st = readUrlState();
    setUrlState(st);
    if (!st.open || !api?.executePluginCommand) return;
    const listFilter = st.projectName && st.projectName !== "default" && st.projectName !== "all" ? { projectName: st.projectName } : {};
    const [m, list, detail] = await Promise.all([
      api.executePluginCommand("workitems.getMeta").catch(() => DEFAULT_META),
      api.executePluginCommand("workitems.list", listFilter).catch(() => []),
      st.key ? api.executePluginCommand("workitems.get", st.key).catch(() => null) : Promise.resolve(null)
    ]);
    if (m?.statuses) setMeta(m);
    if (Array.isArray(list)) setItems(list);
    setSelectedItem(detail);
    if (st.taskId) {
      const grp = await api.executePluginCommand("team-chat.getSessionGroup", { conversationId: st.taskId }).catch(() => null);
      if (Array.isArray(grp?.members)) {
        setRoster(grp.members.filter((r) => r.humanName !== "You"));
      }
    }
  }, []);
  (0, import_react3.useEffect)(() => {
    const onHash = () => void refresh();
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    void refresh();
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, [refresh]);
  (0, import_react3.useEffect)(() => {
    const api = getBridge();
    if (!api?.onEvent) return void 0;
    return api.onEvent((ev) => {
      if (ev.topic === "plugin.slot.updated" && ev.payload && typeof ev.payload === "object") {
        const p = ev.payload;
        if (p.slot === "app.modal" && p.key) {
          patchUrlParams({ workitems: "open", wiKey: p.key });
        }
      } else if (ev.topic === "ai.loop.tool.finished") {
        void refresh();
      }
    });
  }, [refresh]);
  if (!urlState.open) return null;
  const exec = async (cmd, arg) => {
    await getBridge()?.executePluginCommand?.(cmd, arg);
    await refresh();
  };
  return /* @__PURE__ */ import_react3.default.createElement(
    "div",
    {
      onClick: () => patchUrlParams({ workitems: "" }),
      style: { position: "fixed", inset: 0, zIndex: 70, backgroundColor: "rgba(6,8,13,0.72)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 }
    },
    /* @__PURE__ */ import_react3.default.createElement(
      "div",
      {
        onClick: (e) => e.stopPropagation(),
        style: { width: "94%", maxWidth: 1180, maxHeight: "90vh", backgroundColor: "#1b1d24", border: "1px solid #323646", borderRadius: 16, display: "flex", flexDirection: "column", overflow: "hidden", color: "#e2e8f0" }
      },
      /* @__PURE__ */ import_react3.default.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: "1px solid #2b2e3c", backgroundColor: "#15171e" } }, /* @__PURE__ */ import_react3.default.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, /* @__PURE__ */ import_react3.default.createElement(KanbanIcon, { className: "h-5 w-5 text-sky-400" }), /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: "#f8fafc" } }, "Work Items \xB7 ", selectedItem?.projectName || (urlState.projectName === "default" ? "All Projects" : urlState.projectName)), /* @__PURE__ */ import_react3.default.createElement("div", { style: { fontSize: 11, color: "#94a3b8" } }, items.length, " item(s)"))), /* @__PURE__ */ import_react3.default.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8 } }, /* @__PURE__ */ import_react3.default.createElement(
        "button",
        {
          type: "button",
          onClick: () => patchUrlParams({ wiView: "board", wiKey: "" }),
          style: { padding: "5px 10px", borderRadius: 7, border: "1px solid #323646", backgroundColor: urlState.view === "board" ? "rgba(56,189,248,0.18)" : "#222530", color: urlState.view === "board" ? "#7dd3fc" : "#cbd5e1", fontSize: 11, fontWeight: 600, cursor: "pointer" }
        },
        "Board"
      ), /* @__PURE__ */ import_react3.default.createElement(
        "button",
        {
          type: "button",
          onClick: () => patchUrlParams({ wiView: "list", wiKey: "" }),
          style: { padding: "5px 10px", borderRadius: 7, border: "1px solid #323646", backgroundColor: urlState.view === "list" ? "rgba(56,189,248,0.18)" : "#222530", color: urlState.view === "list" ? "#7dd3fc" : "#cbd5e1", fontSize: 11, fontWeight: 600, cursor: "pointer" }
        },
        "List"
      ), /* @__PURE__ */ import_react3.default.createElement(
        "button",
        {
          type: "button",
          onClick: () => setCreating((v) => !v),
          style: { padding: "5px 12px", borderRadius: 7, border: "none", backgroundColor: "#38bdf8", color: "#0f172a", fontSize: 11, fontWeight: 700, cursor: "pointer" }
        },
        "+ New Item"
      ), /* @__PURE__ */ import_react3.default.createElement(
        "button",
        {
          type: "button",
          onClick: () => patchUrlParams({ workitems: "", wiKey: "" }),
          style: { padding: "4px 9px", borderRadius: 7, border: "1px solid #323646", backgroundColor: "transparent", color: "#94a3b8", fontSize: 13, cursor: "pointer" }
        },
        "\u2715"
      ))),
      creating && /* @__PURE__ */ import_react3.default.createElement(
        "form",
        {
          onSubmit: (e) => {
            e.preventDefault();
            if (!newTitle.trim()) return;
            void exec("workitems.create", {
              projectName: urlState.projectName,
              type: newType,
              priority: newPriority,
              title: newTitle.trim(),
              description: newDesc.trim(),
              conversationId: urlState.taskId
            }).then(() => {
              setNewTitle("");
              setNewDesc("");
              setCreating(false);
            });
          },
          style: { padding: 14, borderBottom: "1px solid #2b2e3c", backgroundColor: "#171921", display: "flex", flexDirection: "column", gap: 8 }
        },
        /* @__PURE__ */ import_react3.default.createElement("div", { style: { display: "flex", gap: 8 } }, /* @__PURE__ */ import_react3.default.createElement("select", { value: newType, onChange: (e) => setNewType(e.target.value), style: { padding: "6px 8px", borderRadius: 7, border: "1px solid #303443", backgroundColor: "#101218", color: "#fff", fontSize: 12 } }, meta.issueTypes.map((t) => /* @__PURE__ */ import_react3.default.createElement("option", { key: t, value: t }, t))), /* @__PURE__ */ import_react3.default.createElement("select", { value: newPriority, onChange: (e) => setNewPriority(e.target.value), style: { padding: "6px 8px", borderRadius: 7, border: "1px solid #303443", backgroundColor: "#101218", color: "#fff", fontSize: 12 } }, meta.priorities.map((p) => /* @__PURE__ */ import_react3.default.createElement("option", { key: p, value: p }, p))), /* @__PURE__ */ import_react3.default.createElement("input", { type: "text", value: newTitle, onChange: (e) => setNewTitle(e.target.value), placeholder: "Summary / Title...", style: { flex: 1, padding: "6px 10px", borderRadius: 7, border: "1px solid #303443", backgroundColor: "#101218", color: "#fff", fontSize: 12 } }), /* @__PURE__ */ import_react3.default.createElement("button", { type: "submit", style: { padding: "6px 14px", borderRadius: 7, border: "none", backgroundColor: "#10b981", color: "#052e16", fontWeight: 700, fontSize: 11.5, cursor: "pointer" } }, "Create")),
        /* @__PURE__ */ import_react3.default.createElement("input", { type: "text", value: newDesc, onChange: (e) => setNewDesc(e.target.value), placeholder: "Optional description...", style: { padding: "6px 10px", borderRadius: 7, border: "1px solid #303443", backgroundColor: "#101218", color: "#cbd5e1", fontSize: 12 } })
      ),
      /* @__PURE__ */ import_react3.default.createElement("div", { style: { flex: 1, overflowY: "auto" } }, selectedItem ? /* @__PURE__ */ import_react3.default.createElement(
        ItemDetailView,
        {
          item: selectedItem,
          meta,
          roster,
          onBack: () => patchUrlParams({ wiKey: "" }),
          onSavePatch: (patch) => exec("workitems.update", patch),
          onAssign: (assigneeName) => exec("workitems.assign", { itemKey: selectedItem.key, assigneeName }),
          onTransition: (toStatus) => exec("workitems.transition", { itemKey: selectedItem.key, toStatus }),
          onAddComment: (body) => exec("workitems.comment", { itemKey: selectedItem.key, body })
        }
      ) : /* @__PURE__ */ import_react3.default.createElement(
        BoardAndListViews,
        {
          view: urlState.view,
          items,
          meta,
          onSelectItem: (key) => patchUrlParams({ wiKey: key }),
          onMoveStatus: (key, toStatus) => void exec("workitems.transition", { itemKey: key, toStatus })
        }
      ))
    )
  );
};
var extraSlots = [
  {
    slot: "app.modal",
    viewId: "workitems.page",
    title: "Work Items Board",
    Component: WorkItemsPopupHost
  }
];
