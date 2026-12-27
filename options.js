const DEFAULTS = {
  snippets: [
    { id: "s1", label: "SALAM", text: "Assalamualaikum", color: "#2563eb" },
    { id: "s2", label: "TERIMA KASIH", text: "Terima kasih atas makluman.", color: "#0f766e" },
    { id: "s3", label: "SEMAK", text: "Mohon semak semula.", color: "#7c3aed" }
  ],
  panelPosition: { right: 24, top: 160 }, collapsed: false, opacity: 1, buttonSize: "medium", panelWidth: 230
};
let data = structuredClone(DEFAULTS);
const $ = id => document.getElementById(id);
const addButton = $("add");
addButton.title = "Tambah Butang";
addButton.setAttribute("aria-label", "Tambah Butang");
addButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
const editor = $("editor");
function notify(message) { $("notice").textContent = message; }
function render() {
  const root = $("snippets"); root.replaceChildren();
  data.snippets.forEach(item => {
    const row = document.createElement("div"); row.className = "snippet-row";
    const swatch = document.createElement("span"); swatch.className = "swatch"; swatch.style.background = item.color;
    const name = document.createElement("span"); name.className = "snippet-name"; name.textContent = item.label;
    const preview = document.createElement("span"); preview.className = "snippet-preview"; preview.textContent = item.text;
    const actions = document.createElement("div"); actions.className = "row-actions";
    const edit = document.createElement("button"); edit.className = "icon-button secondary"; edit.type = "button"; edit.title = "Edit"; edit.setAttribute("aria-label", "Edit");
    edit.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>';
    edit.addEventListener("click", () => openEditor(item));
    const duplicate = document.createElement("button"); duplicate.className = "icon-button secondary"; duplicate.type = "button"; duplicate.title = "Salin"; duplicate.setAttribute("aria-label", "Salin");
    duplicate.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>';
    duplicate.addEventListener("click", () => { data.snippets.push({ ...item, id: crypto.randomUUID(), label: `${item.label} (SALINAN)` }); save(); });
    const del = document.createElement("button"); del.className = "icon-button danger"; del.type = "button"; del.title = "Padam"; del.setAttribute("aria-label", "Padam");
    del.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/></svg>';
    del.addEventListener("click", () => { if (!confirm(`Padam butang "${item.label}"?`)) return; data.snippets = data.snippets.filter(x => x.id !== item.id); save(); });
    actions.append(edit, duplicate, del); row.append(swatch, name, preview, actions); root.append(row);
  });
  $("panelWidth").value = data.panelWidth; $("opacity").value = String(data.opacity); $("buttonSize").value = data.buttonSize;
}
async function save() { await chrome.storage.local.set(data); render(); notify("Tetapan berjaya disimpan."); }
function openEditor(item = null) {
  $("editorTitle").textContent = item ? "Edit Butang" : "Tambah Butang";
  $("itemId").value = item?.id || ""; $("label").value = item?.label || "";
  $("text").value = item?.text || ""; $("color").value = item?.color || "#2563eb"; editor.showModal();
}
$("add").addEventListener("click", () => openEditor());
$("cancel").addEventListener("click", () => editor.close());
$("editorForm").addEventListener("submit", async e => {
  e.preventDefault();
  const id = $("itemId").value || crypto.randomUUID();
  const item = { id, label: $("label").value.trim(), text: $("text").value, color: $("color").value };
  if (!item.label || !item.text) return;
  const index = data.snippets.findIndex(x => x.id === id);
  if (index >= 0) data.snippets[index] = item; else data.snippets.push(item);
  editor.close(); await save();
});
$("saveSettings").addEventListener("click", async () => {
  data.panelWidth = Math.max(160, Math.min(420, Number($("panelWidth").value) || 230));
  data.opacity = Number($("opacity").value); data.buttonSize = $("buttonSize").value; await save();
});
$("export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type:"application/json" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a");
  a.href = url; a.download = "quicktext-float-backup.json"; a.click(); URL.revokeObjectURL(url); notify("Fail backup telah dieksport.");
});
$("import").addEventListener("change", async e => {
  const file = e.target.files?.[0]; if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed || !Array.isArray(parsed.snippets) || !parsed.snippets.every(x => x && typeof x.label === "string" && typeof x.text === "string")) throw new Error("Format fail tidak sah.");
    data = { ...DEFAULTS, ...parsed, snippets: parsed.snippets.map(x => ({
      id: String(x.id || crypto.randomUUID()), label: x.label, text: x.text,
      color: /^#[0-9a-f]{6}$/i.test(x.color || "") ? x.color : "#2563eb"
    })) };
    await save(); notify("Backup berjaya diimport.");
  } catch (err) { notify(`Import gagal: ${err.message}`); }
  e.target.value = "";
});
chrome.storage.local.get(DEFAULTS).then(stored => { data = { ...DEFAULTS, ...stored }; if (!Array.isArray(data.snippets)) data.snippets = structuredClone(DEFAULTS.snippets); render(); });
