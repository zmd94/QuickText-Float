(() => {
  if (window.__quickTextFloatLoaded) return;
  window.__quickTextFloatLoaded = true;

  const DEFAULTS = {
    snippets: [
      { id: "s1", label: "SALAM", text: "Assalamualaikum", color: "#2563eb" },
      { id: "s2", label: "TERIMA KASIH", text: "Terima kasih atas makluman.", color: "#0f766e" },
      { id: "s3", label: "SEMAK", text: "Mohon semak semula.", color: "#7c3aed" }
    ],
    panelPosition: { right: 24, top: 160 }, collapsed: false,
    opacity: 1, buttonSize: "medium", panelWidth: 230
  };

  let settings = { ...DEFAULTS }, host, shadow, panel, list, status;
  let collapsedButton, activeTarget = null, savedRange = null, drag = null;

  const isOurUi = node => !!(host && (node === host || host.contains(node)));
  function isEditable(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName?.toLowerCase();
    if (tag === "textarea") return !el.disabled && !el.readOnly;
    if (tag !== "input" || el.disabled || el.readOnly) return false;
    return !["button","submit","reset","checkbox","radio","file","image","color","range","hidden"].includes((el.type || "text").toLowerCase());
  }
  function remember(el) {
    if (!isEditable(el) || isOurUi(el)) return;
    activeTarget = el;
    try {
      if (typeof el.selectionStart === "number") {
        savedRange = { start: el.selectionStart, end: el.selectionEnd };
      } else {
        const sel = el.ownerDocument.getSelection?.();
        savedRange = sel?.rangeCount && el.contains(sel.anchorNode) && el.contains(sel.focusNode)
          ? { range: sel.getRangeAt(0).cloneRange() } : null;
      }
    } catch (_) { savedRange = null; }
    updateStatus();
  }
  document.addEventListener("focusin", e => { if (!isOurUi(e.target)) remember(e.target); }, true);
  document.addEventListener("pointerdown", e => {
    if (isOurUi(e.target)) return;
    const path = e.composedPath?.() || [e.target];
    const target = path.find(isEditable);
    if (target) remember(target);
  }, true);
  document.addEventListener("selectionchange", () => {
    if (activeTarget && document.activeElement === activeTarget && !isOurUi(activeTarget)) remember(activeTarget);
  }, true);

  function createUI() {
    host = document.createElement("div");
    host.id = "quicktext-float-host";
    host.style.cssText = "all:initial;position:fixed;z-index:2147483647;top:0;left:0;width:0;height:0;";
    (document.documentElement || document.body).appendChild(host);
    shadow = host.attachShadow({ mode: "closed" });
    const style = document.createElement("style");
    style.textContent = `
      :host{all:initial}*{box-sizing:border-box;font-family:Inter,"Segoe UI",Arial,sans-serif}
      .qtf-panel{position:fixed;top:${settings.panelPosition.top}px;right:${settings.panelPosition.right}px;width:${settings.panelWidth}px;max-width:calc(100vw - 16px);color:#172033;background:rgba(255,255,255,var(--qtf-opacity,1));border:1px solid #94a3b866;border-radius:13px;box-shadow:0 8px 28px #0f172a38;overflow:hidden;font:13px/1.4 Inter,"Segoe UI",Arial,sans-serif;backdrop-filter:blur(10px)}
      .qtf-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;background:#f1f5f9;cursor:grab;user-select:none;border-bottom:1px solid #cbd5e1}
      .qtf-head:active{cursor:grabbing}.qtf-brand{font-weight:700;font-size:12px;letter-spacing:.2px}
      .qtf-actions{display:flex;gap:5px}.qtf-icon{border:0;background:transparent;color:#334155;cursor:pointer;width:26px;height:25px;border-radius:6px;font-size:16px}
      .qtf-icon:hover{background:#e2e8f0}.qtf-list{padding:8px;display:grid;grid-template-columns:1fr;gap:6px;max-height:min(55vh,420px);overflow:auto}
      .qtf-snippet{width:100%;min-height:32px;border:0;border-radius:7px;color:white;font:700 12px/1.3 Inter,"Segoe UI",Arial,sans-serif;text-align:left;padding:8px 10px;cursor:pointer;overflow-wrap:anywhere}
      .qtf-snippet:hover{filter:brightness(1.08)}.qtf-footer{padding:6px 9px 8px;color:#64748b;font-size:10px;display:flex;align-items:center;justify-content:space-between;gap:8px}.qtf-version{margin-left:auto;font-size:9px;color:#94a3b8;font-weight:500}
      .qtf-status{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.qtf-empty{color:#64748b;padding:12px 8px;text-align:center}
      .qtf-collapsed{position:fixed;top:${settings.panelPosition.top}px;right:${settings.panelPosition.right}px;width:46px;height:46px;border:0;border-radius:50%;background:#1d4ed8;color:white;box-shadow:0 6px 20px #0f172a47;font:700 18px Inter,"Segoe UI",Arial,sans-serif;cursor:pointer}
      .qtf-small .qtf-snippet{min-height:27px;padding:6px 8px;font-size:11px}.qtf-large .qtf-snippet{min-height:39px;padding:10px 12px;font-size:13px}
    `;
    panel = document.createElement("section");
    panel.className = "qtf-panel";
    const versionParts = (chrome.runtime.getManifest().version || "1.0").split(".");
    const displayVersion = versionParts.slice(0, 2).join(".");
    panel.innerHTML = `<div class="qtf-head"><span class="qtf-brand">QuickText Float</span><span class="qtf-actions"><button class="qtf-icon qtf-settings" title="Tetapan">⚙</button><button class="qtf-icon qtf-collapse" title="Kecilkan panel">−</button></span></div><div class="qtf-list"></div><div class="qtf-footer"><span class="qtf-status">Pilih ruang input</span><span class="qtf-version">v${displayVersion}</span></div>`;
    collapsedButton = document.createElement("button");
    collapsedButton.className = "qtf-collapsed"; collapsedButton.textContent = "Q";
    collapsedButton.title = "Buka QuickText Float";
    shadow.append(style, panel, collapsedButton);
    list = panel.querySelector(".qtf-list"); status = panel.querySelector(".qtf-status");
    panel.querySelector(".qtf-collapse").addEventListener("click", () => setCollapsed(true));
    collapsedButton.addEventListener("click", () => setCollapsed(false));
    panel.querySelector(".qtf-settings").addEventListener("click", () => chrome.runtime.sendMessage({ type: "QTF_OPEN_OPTIONS" }));
    setupDrag(panel.querySelector(".qtf-head"));
    setupDrag(collapsedButton);
    render();
  }

  function setupDrag(handle) {
    handle.addEventListener("pointerdown", e => {
      if (e.button !== 0 || e.target.closest?.("button.qtf-icon")) return;
      const node = settings.collapsed ? collapsedButton : panel;
      const r = node.getBoundingClientRect();
      drag = { id:e.pointerId, x:e.clientX, y:e.clientY, left:r.left, top:r.top };
      handle.setPointerCapture?.(e.pointerId); e.preventDefault();
    });
    handle.addEventListener("pointermove", e => {
      if (!drag || e.pointerId !== drag.id) return;
      const node = settings.collapsed ? collapsedButton : panel;
      const left = Math.max(8, Math.min(innerWidth-node.offsetWidth-8, drag.left+e.clientX-drag.x));
      const top = Math.max(8, Math.min(innerHeight-node.offsetHeight-8, drag.top+e.clientY-drag.y));
      node.style.left = left+"px"; node.style.right = "auto"; node.style.top = top+"px";
      settings.panelPosition = { left, top };
    });
    const stop = () => { if (!drag) return; drag=null; chrome.storage.local.set({panelPosition:settings.panelPosition}); };
    handle.addEventListener("pointerup", stop); handle.addEventListener("pointercancel", stop);
  }

  function render() {
    if (!panel) return;
    panel.classList.toggle("qtf-small", settings.buttonSize === "small");
    panel.classList.toggle("qtf-large", settings.buttonSize === "large");
    panel.style.width = Math.max(160,Math.min(420,Number(settings.panelWidth)||230))+"px";
    panel.style.setProperty("--qtf-opacity",String(Math.max(.35,Math.min(1,Number(settings.opacity)||1))));
    list.replaceChildren();
    const snippets = Array.isArray(settings.snippets) ? settings.snippets : [];
    if (!snippets.length) {
      const empty=document.createElement("div"); empty.className="qtf-empty"; empty.textContent="Belum ada butang. Tambah melalui Tetapan."; list.append(empty);
    } else snippets.forEach(item => {
      const b=document.createElement("button"); b.className="qtf-snippet"; b.type="button";
      b.textContent=item.label||"Teks"; b.title=item.text||"";
      b.style.background=/^#[0-9a-f]{6}$/i.test(item.color||"")?item.color:"#2563eb";
      b.addEventListener("click",()=>insertText(item.text||"")); list.append(b);
    });
    setCollapsed(!!settings.collapsed,false); updatePosition(); updateStatus();
  }
  function setCollapsed(value,save=true) {
    settings.collapsed=value; panel.style.display=value?"none":"block"; collapsedButton.style.display=value?"block":"none";
    updatePosition(); if(save) chrome.storage.local.set({collapsed:value});
  }
  function updatePosition() {
    const pos=settings.panelPosition||DEFAULTS.panelPosition, node=settings.collapsed?collapsedButton:panel;
    if(Number.isFinite(pos.left)){node.style.left=Math.max(8,Math.min(innerWidth-node.offsetWidth-8,pos.left))+"px";node.style.right="auto";}
    else {node.style.right=Math.max(8,Number(pos.right)||24)+"px";node.style.left="auto";}
    node.style.top=Math.max(8,Math.min(innerHeight-node.offsetHeight-8,Number(pos.top)||160))+"px";
  }
  function updateStatus() {
    if(!status)return;
    if(!activeTarget||!activeTarget.isConnected){status.textContent="Pilih ruang input";return;}
    status.textContent="";
  }
  function insertText(text) {
    if(!activeTarget||!activeTarget.isConnected||!isEditable(activeTarget)){status.textContent="Klik ruang input dahulu";return;}
    const el=activeTarget;
    try {
      el.focus({preventScroll:true});
      if(typeof el.selectionStart==="number"&&typeof el.setRangeText==="function"){
        const start=savedRange?.start??el.selectionStart, end=savedRange?.end??el.selectionEnd;
        el.setRangeText(text,start,end,"end");
        el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:text}));
        el.dispatchEvent(new Event("change",{bubbles:true}));
      } else if(el.isContentEditable) {
        const sel=el.ownerDocument.getSelection?.(); let range=savedRange?.range;
        if(range&&el.contains(range.commonAncestorContainer)){sel.removeAllRanges();sel.addRange(range);}
        else if(!(sel?.rangeCount&&el.contains(sel.anchorNode))){
          range=el.ownerDocument.createRange();range.selectNodeContents(el);range.collapse(false);sel.removeAllRanges();sel.addRange(range);
        }
        const ok=el.ownerDocument.execCommand?.("insertText",false,text);
        if(!ok){const r=sel?.rangeCount?sel.getRangeAt(0):null;if(r){r.deleteContents();r.insertNode(el.ownerDocument.createTextNode(text));r.collapse(false);sel.removeAllRanges();sel.addRange(r);}else el.append(el.ownerDocument.createTextNode(text));el.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:text}));}
      } else {status.textContent="Jenis ruang input belum disokong";return;}
      remember(el);status.textContent="Teks dimasukkan";
    } catch(err){status.textContent="Tidak dapat memasukkan teks";console.warn("QuickText Float:",err);}
  }
  chrome.storage.local.get(DEFAULTS).then(saved=>{settings={...DEFAULTS,...saved};if(!Array.isArray(settings.snippets))settings.snippets=DEFAULTS.snippets;createUI();}).catch(createUI);
  chrome.storage.onChanged.addListener((changes,area)=>{if(area!=="local")return;for(const [key,change] of Object.entries(changes))settings[key]=change.newValue;render();});
  addEventListener("resize",updatePosition);addEventListener("scroll",updatePosition,true);
})();