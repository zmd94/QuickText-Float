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
const editor = $("editor");
function notify(message) { $("notice").textContent = message; }
function render() {
  const root = $("snippets"); root.replaceChildren();
  $("count").textContent = `${data.snippets.length} butang`;
  data.snippets.forEach(item => {
    const row = document.createElement("div"); row.className = "snippet-row";
    const swatch = document.createElement("span"); swatch.className = "swatch"; swatch.style.background = item.color;
    const name = document.createElement("span"); name.className = "snippet-name"; name.textContent = item.label;
    const preview = document.createElement("span"); preview.className = "snippet-preview"; preview.textContent = item.text;
    const actions = document.createElement("div"); actions.className = "row-actions";
    const edit = document.createElement("button"); edit.className = "secondary"; edit.textContent = "Edit"; edit.addEventListener("click", () => openEditor(item));
    const duplicate = document.createElement("button"); duplicate.className = "secondary"; duplicate.textContent = "Salin";
    duplicate.addEventListener("click", () => { data.snippets.push({ ...item, id: crypto.randomUUID(), label: `${item.label} (SALINAN)` }); save(); });
    const del = document.createElement("button"); del.className = "danger"; del.textContent = "Padam";
    del.addEventListener("click", () => { if (!confirm(`Padam butang "${item.label}"?`)) return; data.snippets = data.snippets.filter(x => x.id !== item.id); save(); });
    actions.append(edit, duplicate, del); row.append(swatch, name, preview, actions); root.append(row);
  });
  $("panelWidth").value = data.panelWidth; $("opacity").value = String(data.opacity); $("buttonSize").value = data.buttonSize;
}
async function save() { await chrome.storage.local.set(data); render(); notify("Tetapan berjaya disimpan."); }
function openEditor(item = null) {
  $("editorTitle").textContent = item ? "Edit butang" : "Tambah butang";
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
$("reset").addEventListener("click", async () => { if (!confirm("Pulihkan semua tetapan dan butang asal?")) return; data = structuredClone(DEFAULTS); await save(); notify("Tetapan asal dipulihkan."); });
chrome.storage.local.get(DEFAULTS).then(stored => { data = { ...DEFAULTS, ...stored }; if (!Array.isArray(data.snippets)) data.snippets = structuredClone(DEFAULTS.snippets); render(); });
