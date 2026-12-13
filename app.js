const $ = id => document.getElementById(id);
const VAULT = window.VAULT_DATA;
/* Each public song or picture is stored once in VAULT.media; everything else points to it ("@m:3"). */
function expandMedia(o){
  if(typeof o === "string") return o.startsWith("@m:") ? ((VAULT.media || {})[o] || o) : o;
  if(o && typeof o === "object") Object.keys(o).forEach(k => o[k] = expandMedia(o[k]));
  return o;
}
function mediaTable(publicParts){
  const media = {}, ids = new Map();
  const collect = o => {
    if(typeof o === "string"){ if(o.length > 1000 && o.startsWith("data:") && !ids.has(o)){ const id = "@m:" + ids.size; ids.set(o, id); media[id] = o; } }
    else if(o && typeof o === "object") Object.values(o).forEach(collect);
  };
  publicParts.forEach(collect);
  const pack = o => typeof o === "string" ? (ids.get(o) || o) : Array.isArray(o) ? o.map(pack) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, pack(v)])) : o;
  return {media, pack};
}
expandMedia(VAULT.site); expandMedia(VAULT.previews);
const FXK = ["aurora","stars","scan","shimmer","pulse","glitch","neon","float","fade"];
const FXL = {aurora:"Moving aurora glow",stars:"Twinkling stars",scan:"Retro scanlines",shimmer:"Shimmering heading",pulse:"Pulsing glow on heading",glitch:"Glitch heading",neon:"Neon pulsing boxes",float:"Floating images",fade:"Fade in when the page opens"};
function setFx(list){ FXK.forEach(k => document.body.classList.toggle("fx-" + k, Array.isArray(list) && list.includes(k))); }
let HOME = null; const PICK_HOME = $("pickwrap").parentNode;
const clone = o => JSON.parse(JSON.stringify(o));

const DEFAULT_SOUNDS = {
  key:{notes:[{f:1500,d:.03,w:"square",v:7,t:0,s:0}], file:""},
  click:{notes:[{f:880,d:.05,w:"square",v:10,t:0,s:0}], file:""},
  ok:{notes:[{f:523,d:.2,w:"triangle",v:23,t:0,s:0},{f:659,d:.2,w:"triangle",v:23,t:.09,s:0},{f:784,d:.2,w:"triangle",v:23,t:.18,s:0},{f:1047,d:.2,w:"triangle",v:23,t:.27,s:0}], file:""},
  bad:{notes:[{f:190,d:.25,w:"sawtooth",v:20,t:0,s:90},{f:150,d:.25,w:"sawtooth",v:20,t:.13,s:70}], file:""},
  copy:{notes:[{f:1200,d:.06,w:"square",v:13,t:0,s:0},{f:1800,d:.08,w:"square",v:13,t:.06,s:0}], file:""}
};
const DEFAULT_SITE = {
  pageTitle:"Private Access", brand:"MEMBERS", showBrand:true, logo:"",
  loginTitle:"Private access", loginText:"Enter your username and password to continue.", panelTitle:"Sign in", userLabel:"Username", pwLabel:"Password", pwPlaceholder:"", loginButton:"Unlock",
  errorText:"That password isn't valid. Check it and try again.", checkingText:"Checking...", secureText:"This page needs a secure (https) connection.",
  showText:"Show", hideText:"Hide", showEye:true,
  vipTitle:"VIP ZONE", codeHeading:"Your code", copyButton:"Copy code", copiedText:"Copied", copyFailText:"Tap the code to select it",
  infoHeading:"Information", galleryHeading:"Gallery", emptyImage:"Image coming soon", lockLink:"Lock and go back", previewBack:"Back to owner panel",
  soundOn:"Sound on", soundOff:"Sound off", playMusic:"Play music", pauseMusic:"Pause music",
  rain:true, rainLogin:true, showGallery:true, hideEmpty:false, sound:true, glow:true, pagePreviews:true, loginFx:[],
  previewBtn:"Preview pages", previewSearch:"Search pages...", previewNone:"No page matches.", previewEmpty:"No previews yet.",
  pvNote:"Preview", pvNoteOwner:"Preview only. Nothing here is saved.", pvBackLogin:"Back to login", pvBackHome:"Back to my page", pvShowGal:"Show gallery", pvHideGal:"Hide gallery", pvPlay:"Play song", pvPause:"Pause song", pvNoSong:"No song",
  rainChars:"0123456789", rainSize:16, rainSpeed:55, rainOpacity:55,
  font:"dos", pageWidth:1024, loginWidth:560, padding:28, roundness:2, textSize:16, cardOpacity:62, blur:14,
  accent:"#7b97ff", accent2:"#3f55c8", bg:"#05060c", card:"#12162c", ink:"#e9eeff", muted:"#8e9ed8", heading:"#ffffff",
  rainColor:"#5b7cff", errColor:"#ff8a8a", btnInk:"",
  bgImage:"", bgDim:50, loginLayers:[], sounds:DEFAULT_SOUNDS, song:"", optAuto:true, optKbps:96, optSeen:[]
};
const SITE = {...DEFAULT_SITE, ...(VAULT.site || {})};
SITE.sounds = {...DEFAULT_SOUNDS, ...((VAULT.site && VAULT.site.sounds) || {})};
const OWNER_SITE = {...DEFAULT_SITE, brand:"OWNER PANEL", showBrand:true, logo:"", sound:false, bgImage:"", rain:false, rainLogin:false,
  accent:"#a9cbff", accent2:"#a7b2f2", bg:"#0f1526", card:"#1a2340", ink:"#e4ecff", muted:"#a9b6da", heading:"#d3e3ff", errColor:"#ffb3c4", btnInk:"#0f1a36", cardOpacity:88, glow:false};

const FONTS = {
  dos:'"Perfect DOS VGA 437","Perfect DOS VGA 437 Win","Px437 IBM VGA8","Lucida Console","Courier New",monospace',
  mono:'ui-monospace,SFMono-Regular,Menlo,Consolas,"Courier New",monospace',
  sans:'system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif',
  serif:'Georgia,"Times New Roman",serif'
};
const FONT_LABELS = {dos:"Pixel DOS (original)", mono:"Plain monospace", sans:"Clean sans-serif", serif:"Elegant serif"};
const COLOR_KEYS = [
  ["accent","Main color (buttons, section titles, glow)"], ["accent2","Second color (button gradient, glow)"],
  ["bg","Page background"], ["card","Window color"], ["ink","Text color"], ["muted","Soft text color"],
  ["heading","Big heading and code color"], ["rainColor","Falling characters color"], ["errColor","Wrong-password message color"]
];
const PRESETS = [
  ["Periwinkle (original)", {accent:"#7b97ff",accent2:"#3f55c8",bg:"#05060c",card:"#12162c",ink:"#e9eeff",muted:"#8e9ed8",heading:"#ffffff",rainColor:"#5b7cff",errColor:"#ff8a8a",btnInk:""}],
  ["Gold luxury", {accent:"#d4af37",accent2:"#8a6d1a",bg:"#0a0805",card:"#1c1608",ink:"#f6ecd2",muted:"#b9a574",heading:"#fff4d1",rainColor:"#b8942b",errColor:"#ff9a8a",btnInk:""}],
  ["Emerald", {accent:"#3ddc97",accent2:"#12805a",bg:"#04100b",card:"#0d231a",ink:"#e4fff2",muted:"#82b8a0",heading:"#ffffff",rainColor:"#2bb67a",errColor:"#ff9a9a",btnInk:""}],
  ["Crimson", {accent:"#ff4d6d",accent2:"#a01030",bg:"#0d0408",card:"#27101a",ink:"#ffe9ee",muted:"#c28a98",heading:"#ffffff",rainColor:"#d0334f",errColor:"#ffd166",btnInk:""}],
  ["Pearl (light)", {accent:"#3f55c8",accent2:"#24338f",bg:"#f4f6ff",card:"#ffffff",ink:"#14183a",muted:"#4c5688",heading:"#0b0f2e",rainColor:"#7b97ff",errColor:"#b3261e",btnInk:""}]
];

/* ---------- color math ---------- */
const HEX = /^#[0-9a-f]{6}$/i;
const hx = (v, d) => HEX.test(v || "") ? v.toLowerCase() : d;
function rgb(h){ const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function rgba(h, a){ const c = rgb(h); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
function toHex(r, g, b){ return "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join(""); }
function mix(a, b, t){ const x = rgb(a), y = rgb(b); return toHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }
function lum(h){ const c = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }
function contrast(a, b){ const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
const lighter = h => mix(h, "#ffffff", .5);

/* A full, safe theme from site settings plus optional per-page colors. */
function themeOf(s, over){
  const t = {...s};
  if(over) COLOR_KEYS.forEach(([k]) => { if(HEX.test(over[k] || "")) t[k] = over[k]; });
  COLOR_KEYS.forEach(([k]) => t[k] = hx(t[k], DEFAULT_SITE[k]));
  t.btnB = mix(t.accent, t.accent2, .5);
  if(HEX.test(t.btnInk || "")){ t.btnInkUse = t.btnInk.toLowerCase(); }
  else {
    const w = Math.min(contrast("#ffffff", t.accent), contrast("#ffffff", t.btnB));
    const k = Math.min(contrast("#000000", t.accent), contrast("#000000", t.btnB));
    t.btnInkUse = k >= w ? "#000000" : "#ffffff";
  }
  const op = Math.max(0, Math.min(100, Number(t.cardOpacity))) / 100;
  t.cardEff = mix(t.bg, t.card, op);
  return t;
}

let TH = themeOf(DEFAULT_SITE);
function paint(s, over){
  const t = themeOf(s, over); TH = t;
  const R = document.documentElement.style, set = (k, v) => R.setProperty(k, v);
  const light = lum(t.bg) > .4, glow = t.glow !== false;
  applySiteLook(s.siteLook, t);
  drawButtons(s);
  applySeason(s.season);
  set("--page-w", t.pageWidth + "px"); set("--login-w", t.loginWidth + "px"); set("--pad", t.padding + "px");
  set("--r", t.roundness + "px"); set("--fs", t.textSize + "px"); set("--blur", t.blur + "px");
  set("--font", FONTS[t.font] || FONTS.dos);
  set("--bg", t.bg); set("--ink", t.ink); set("--muted", t.muted); set("--heading", t.heading); set("--btn-ink", t.btnInkUse);
  set("--blue", t.accent); set("--blue-deep", t.accent2); set("--btn-b", t.btnB); set("--err", t.errColor);
  set("--glass", rgba(t.card, Math.max(0, Math.min(100, Number(t.cardOpacity))) / 100));
  set("--edge", rgba(t.accent, .32)); set("--field", rgba(t.bg, .85));
  set("--tintA", rgba(t.accent, .28)); set("--tintB", rgba(t.accent2, .30));
  set("--heroA", rgba(t.accent, .38)); set("--heroB", rgba(t.accent2, .34)); set("--heroC", rgba(t.card, .5));
  set("--slotA", rgba(t.accent, .14)); set("--slotB", rgba(t.bg, .5));
  set("--glow", glow ? rgba(t.accent, .45) : "transparent");
  set("--glowtext", glow ? "0 0 18px " + rgba(t.accent, .55) : "none");
  set("--shadow", light ? "rgba(20,24,60,.18)" : "rgba(0,0,10,.55)");
  set("--corner2", lighter(t.accent)); set("--stripe", rgba(t.ink, .04)); set("--hi", rgba(t.ink, .08));
  set("--rain-op", Math.max(0, Math.min(100, Number(t.rainOpacity))) / 100);
  set("--lpanel", rgba(t.card, Math.max(0, Math.min(100, Number(t.cardOpacity))) / 100 * .5)); set("--line", rgba(t.ink, .45));
  set("--bgdim", rgba(t.bg, Math.max(0, Math.min(100, Number(t.bgDim))) / 100));
  R.colorScheme = light ? "light" : "dark";
  const bi = $("bgimg"); bi.hidden = !t.bgImage; bi.style.backgroundImage = t.bgImage ? 'url("' + t.bgImage + '")' : "none";
}

/* ---------- crypto ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
const ITER_NEW = 250000, ITER_OLD = 100000;
const b64 = buf => { const u = new Uint8Array(buf); let s = ""; for(let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
/* Username + password together form the key. Usernames are not case-sensitive. */
const nu = s => String(s == null ? "" : s).trim().toLowerCase();
const sec = (u, p) => nu(u) + "\u0000" + p;
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function keyFor(pw, salt, n){
  const base = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2", salt, iterations:n, hash:"SHA-256"}, base, {name:"AES-GCM", length:256}, false, ["encrypt","decrypt"]);
}
async function seal(obj, pw){
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({name:"AES-GCM", iv}, await keyFor(pw, salt, ITER_NEW), enc.encode(JSON.stringify(obj)));
  return {s:b64(salt), i:b64(iv), c:b64(ct), n:ITER_NEW};
}
async function unseal(blob, pw){
  try{
    const pt = await crypto.subtle.decrypt({name:"AES-GCM", iv:unb64(blob.i)}, await keyFor(pw, unb64(blob.s), blob.n || ITER_OLD), unb64(blob.c));
    return expandMedia(JSON.parse(dec.decode(pt)));
  }catch(e){ return null; }
}

/* ---------- one shared key for the global windows ---------- */
/* The global windows are encrypted once with a random key. Every VIP page (and the owner) carries a copy of that key,
   so only people who got in with a password can read them. They are never stored as plain text in the file. */
async function sealG(obj, keyBytes){
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["encrypt"]);
  return {i:b64(iv), c:b64(await crypto.subtle.encrypt({name:"AES-GCM", iv}, k, enc.encode(JSON.stringify(obj))))};
}
async function unsealG(blob, keyB64){
  try{
    const k = await crypto.subtle.importKey("raw", unb64(keyB64), "AES-GCM", false, ["decrypt"]);
    return expandMedia(JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM", iv:unb64(blob.i)}, k, unb64(blob.c)))));
  }catch(e){ return null; }
}

/* ---------- state ---------- */
let ADMIN = null, PREVIEW = false, CUR = SITE, STAGE = "login", DIRTY = false, MUTED = false, TEST = null, SONG = null, audioCb = null;
let GLOB = null; /* global windows for the visitor who is logged in */
const STAR = $("badge").innerHTML;

function el(tag, props = {}, kids = []){
  const n = document.createElement(tag); Object.assign(n, props);
  (Array.isArray(kids) ? kids : [kids]).forEach(k => n.append(k)); return n;
}
function button(text, cls, fn){
  const b = el("button", {type:"button", className:"pill " + cls, textContent:text});
  b.addEventListener("click", fn); return b;
}
function touch(){ DIRTY = true; if(ADMIN) setStatus(); }
function normPage(p){
  const q = {pw:"", user:"", heading:"", title:"", code:"", info:"", image:"", gallery:[], song:"", codeHeading:"", infoHeading:"", galleryHeading:"", heroSz:null, gallerySz:[], ...p};
  q.user = String(q.user || ""); q.label = String(q.label || ""); q.fx = Array.isArray(q.fx) ? q.fx.filter(k => FXK.includes(k)) : []; q.colors = {...(p.colors || {})};
  if(p.accent && !q.colors.accent) q.colors.accent = p.accent;
  if(p.bg && !q.colors.bg) q.colors.bg = p.bg;
  delete q.accent; delete q.bg;delete q.gk; q.profile = normProfile(p.profile); /* each page can have its own profile card */
  if(!Array.isArray(q.gallery)) q.gallery = [];
  if(!Array.isArray(q.gallerySz)) q.gallerySz = [];
  q.layers = (Array.isArray(p.layers) ? p.layers : []).map(normLayer);
  return q;
}

/* ---------- placed images (free-position layers) ---------- */
const num = (v, d, a, b) => { v = Number(v); return isFinite(v) ? Math.max(a, Math.min(b, v)) : d; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r1 = v => Math.round(v * 10) / 10;
function normLayer(l){
  l = l || {};
  return {id:String(l.id || Math.random().toString(36).slice(2, 9)), src:(typeof l.src === "string" && /^(data:image\/|m\d+\.)/.test(l.src)) ? l.src : "",
    x:num(l.x, 35, -100, 200), y:num(l.y, 30, -100, 200), w:num(l.w, 30, 1, 400), h:num(l.h, 0, 0, 400),
    r:num(l.r, 0, -360, 360), o:num(l.o, 100, 0, 100), rad:num(l.rad, 0, 0, 50), front:!!l.front, nm:!!l.nm,
    fit:["cover","fill","contain"].includes(l.fit) ? l.fit : "cover"};
}
function geom(i, l){
  const s = i.style;
  s.left = l.x + "%"; s.top = l.y + "%"; s.width = l.w + "%"; s.height = l.h ? l.h + "%" : "auto";
  s.objectFit = l.fit || "cover"; s.opacity = l.o / 100; s.borderRadius = l.rad + "%"; s.transform = l.r ? "rotate(" + l.r + "deg)" : "none";
}
function layerEl(l){
  const i = el("img", {src:l.src, alt:"", draggable:false});
  i.className = "li" + (l.nm ? " nm" : ""); geom(i, l); return i;
}
function drawLayers(list){
  const b = $("layBack"), f = $("layFront"); b.replaceChildren(); f.replaceChildren();
  (list || []).map(normLayer).forEach(l => { if(l.src) (l.front ? f : b).append(layerEl(l)); });
}

/* ---------- global windows: one set, shown inside every VIP page ---------- */
let GTAB = "home", GOPEN = null;
const newId = () => Math.random().toString(36).slice(2, 10);
const str = v => String(v == null ? "" : v);
const safeUrl = u => { u = str(u).trim(); return /^(https?:\/\/|mailto:)/i.test(u) ? u : ""; };
const imgOk = v => (typeof v === "string" && /^(data:image\/|m\d+\.)/.test(v)) ? v : "";
function normWin(w){
  w = w || {};
  return {id:str(w.id) || newId(), show:w.show !== false, where:w.where === "tab" ? "tab" : "home", login:!!w.login, title:str(w.title), text:str(w.text), image:imgOk(w.image), btnText:str(w.btnText), btnUrl:str(w.btnUrl)};
}
function normPost(p){ p = p || {}; return {id:str(p.id) || newId(), date:str(p.date), title:str(p.title), text:str(p.text)}; }
const UL_COLORS = [["bg","Window background","#fbfbfc"],["bar","Title bar","#dfe0ea"],["panel","Panels","#f8f8fa"],["box","Text boxes","#ffffff"],["ink","Text","#34353d"],["head","Panel names and dates","#5d5e6a"],["line","Borders","#b4b7ca"]];
const UL_TEXTS = [["face","Symbol after the title","(@_@;)"],["buttons","Window buttons","_ \u25A1 \u00D7"],["greet","Name of the intro panel","Greeting.txt"],["status","Name of the status panel","Status.ini"],["count","Label for the number of updates","updates"],["latest","Label for the latest date","latest"],["untitled","Name for an update with no title","Update"]];
const UL_FX = [["popin","Pop in"],["slide","Panels slide in"],["fade","Panels fade in one by one"],["flip","Panels flip in"],["blur","Blur into focus"],["float","Floating window"],["glow","Pulsing glow"],["rainbow","Rainbow border"],["lift","Lift panel on hover"],["tilt","Tilt panel on hover"],["shake","Wiggle panel on hover"],["shimmer","Shiny title bar"],["typing","Typing title"],["breathe","Breathing picture"],["glitch","Glitch picture"],["scan","Moving scanlines"],["snow","Falling snow"],["hearts","Floating hearts"],["stars","Twinkling stars"],["bubbles","Rising bubbles"]];
const UL_TEX = {none:"No texture",dots:"Dots",grid:"Grid",stripes:"Stripes",checker:"Checkers",lines:"Notebook lines",noise:"Paper grain",own:"My own picture"};
const UL_WHERE = {window:"Window background",panels:"Panels",title:"Title bar",all:"Everything"};
function normLook(l){
  l = l || {}; const o = {};
  UL_COLORS.forEach(([k, , d]) => o[k] = /^#[0-9a-f]{6}$/i.test(l[k]) ? l[k] : d);
  UL_TEXTS.forEach(([k, , d]) => o[k] = l[k] == null ? d : String(l[k]));
  o.size = Math.max(10, Math.min(24, Number(l.size) || 14));
  o.fx = (Array.isArray(l.fx) ? l.fx : []).filter(k => UL_FX.some(f => f[0] === k));
  o.speed = Math.max(.25, Math.min(3, Number(l.speed) || 1));
  o.tex = Object.keys(UL_TEX).includes(l.tex) ? l.tex : "none"; o.texWhere = Object.keys(UL_WHERE).includes(l.texWhere) ? l.texWhere : "window";
  o.texImg = imgOk(l.texImg); o.texStrength = l.texStrength == null || l.texStrength === "" ? 25 : Math.max(0, Math.min(100, Number(l.texStrength) || 0));
  o.showStatus = l.showStatus !== false; o.rows = String(l.rows || "");
  return o;
}
function applySiteLook(raw, t){
  const L = normLook(raw), B = document.body, R = B.style;
  [...B.classList].filter(c => c.startsWith("g-")).forEach(c => B.classList.remove(c));
  L.fx.forEach(k => B.classList.add("g-" + k));
  R.setProperty("--gs", String(1 / L.speed));
  document.getElementById("sitefx")?.remove();
  const layer = el("div", {id:"sitefx", ariaHidden:"true"});
  [["snow","\u2744"],["hearts","\u2665"],["stars","\u2726"],["bubbles","\u25CB"]].forEach(([k, ch], n) => {
    if(!L.fx.includes(k)) return;
    for(let i = 0; i < 16; i++) layer.append(el("i", {className:"p-" + k, textContent:ch, style:"left:" + ((i * 37 + n * 11) % 97) + "%;top:" + ((i * 53 + n * 7) % 95) + "%;animation-delay:-" + ((i * 1.3) % 9) + "s;font-size:" + (10 + (i % 4) * 4) + "px"}));
  });
  B.append(layer);
  const a = L.texStrength / 100, c = "rgba(128,128,150," + a + ")";
  const TX = {
    dots:["radial-gradient(" + c + " 1.5px,transparent 2px)", "10px 10px"],
    grid:["linear-gradient(" + c + " 1px,transparent 1px),linear-gradient(90deg," + c + " 1px,transparent 1px)", "18px 18px"],
    stripes:["repeating-linear-gradient(45deg," + c + " 0 3px,transparent 3px 10px)", "auto"],
    checker:["conic-gradient(" + c + " 25%,transparent 0 50%," + c + " 0 75%,transparent 0)", "20px 20px"],
    lines:["repeating-linear-gradient(transparent 0 20px," + c + " 20px 21px)", "auto"],
    noise:['url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence baseFrequency='.8'/></filter><rect width='120' height='120' filter='url(#n)' opacity='" + a + "'/></svg>") + '")', "auto"],
    own:L.texImg ? ["linear-gradient(" + rgba(t.card, 1 - a) + "," + rgba(t.card, 1 - a) + "),url(\"" + L.texImg + "\")", "cover"] : null
  }[L.tex];
  if(TX){ B.classList.add("g-tex", "g-on-" + L.texWhere); R.setProperty("--gtx", TX[0]); R.setProperty("--gts", TX[1]); }
}
function normDonate(d){ d = d || {}; return {show:d.show !== false, text:d.text == null ? "Donate" : String(d.text), url:String(d.url || ""), image:imgOk(d.image)}; }
function normOwnerBtn(d){ const o = normDonate(d); if(!d || d.text == null) o.text = "Owner"; return o; }
function buttonEl(d, id, name){
  let u = d.url.trim();
  if(u && !/^[a-z]+:/i.test(u)) u = "https://" + u; /* lets paypal.me/name work */
  u = safeUrl(u);
  if(!d.show || !u) return null;
  const a = el("a", {id, className:"lbtn", href:u, target:"_blank", rel:"noopener noreferrer"});
  if(d.image) a.append(el("img", {src:d.image, alt:d.text.trim() ? "" : name}));
  if(d.text.trim()) a.append(el("span", {textContent:d.text}));
  if(!a.childElementCount) a.textContent = name;
  return a;
}
function drawButtons(s){
  document.getElementById("lbtns")?.remove();
  const kids = [buttonEl(normDonate(s.donate), "donate", "Donate"), buttonEl(normOwnerBtn(s.ownerBtn), "ownerbtn", "Owner")].filter(Boolean);
  if(!kids.length) return;
  const box = el("div", {id:"lbtns"}, kids);
  if(matchMedia("(max-width:900px)").matches){ box.classList.add("inflow"); document.querySelector("#login .lleft").prepend(box); }
  else document.querySelector("header.top").append(box);
}
/* move the buttons to the right spot when the window is resized or rotated */
matchMedia("(max-width:900px)").addEventListener("change", e => {
  const box = document.getElementById("lbtns"); if(!box) return;
  box.classList.toggle("inflow", e.matches);
  if(e.matches) document.querySelector("#login .lleft").prepend(box); else document.querySelector("header.top").append(box);
});
function ownerBtnGroup(){
  const d = ADMIN.site.ownerBtn = normOwnerBtn(ADMIN.site.ownerBtn);
  return group("Owner button (login page, under Donate)", [
    otoggle("Show the button", d, "show"),
    field("Link (any https link). The button stays hidden until you add one.", d.url, v => d.url = v),
    field("Text on the button", d.text, v => d.text = v),
    imgField("Picture on the button (optional)", () => d.image, v => d.image = v, {max:400, q:.85}),
    el("div", {className:"pbar"}, [button("Preview login page", "", previewLogin)])
  ], true);
}
const SEASONS = {none:"Off", christmas:"Christmas", newyear:"New Year", valentine:"Valentine's", spring:"Spring", summer:"Summer", halloween:"Halloween", autumn:"Autumn", winter:"Winter"};
/* pieces, direction, top string colours, soft tint */
const SEASON_LOOK = {
  christmas:[["\u2744\uFE0F","\uD83C\uDF84","\uD83C\uDF81","\u2744\uFE0F"],"fall",["#e33","#2b5","#fc3"],"#c8102e"],
  newyear:[["\u2728","\uD83C\uDF89","\uD83C\uDF8A","\u2B50"],"fall",["#fc3","#eee","#8af"],"#d4a017"],
  valentine:[["\uD83D\uDC97","\uD83D\uDC95","\uD83C\uDF39"],"rise",["#f58","#fac","#e34"],"#ff4f8b"],
  spring:[["\uD83C\uDF38","\uD83C\uDF3C","\uD83E\uDD8B"],"fall",["#fac","#ad6","#fd6"],"#8fd16a"],
  summer:[["\u2600\uFE0F","\uD83C\uDF34","\uD83E\uDEE7","\uD83C\uDF49"],"rise",["#fc3","#3cc","#f86"],"#ffb000"],
  halloween:[["\uD83C\uDF83","\uD83E\uDD87","\uD83D\uDC7B","\uD83D\uDD78\uFE0F"],"rise",["#f70","#84c","#f70"],"#ff6a00"],
  autumn:[["\uD83C\uDF41","\uD83C\uDF42","\uD83C\uDF44"],"fall",["#d62","#b83","#c33"],"#c0661b"],
  winter:[["\u2744\uFE0F","\u2603\uFE0F","\u2744\uFE0F"],"fall",["#9cf","#fff","#69d"],"#6fb7ff"]
};
function normSeason(x){ x = x || {}; return {name:Object.keys(SEASONS).includes(x.name) ? x.name : "none", amount:x.amount == null || x.amount === "" ? 18 : Math.max(0, Math.min(60, Number(x.amount) || 0)), string:x.string !== false, tint:x.tint !== false}; }
function applySeason(raw){
  const S = normSeason(raw); document.getElementById("season")?.remove();
  const k = SEASON_LOOK[S.name]; if(!k) return;
  const [pieces, dir, cols, tint] = k, box = el("div", {id:"season", ariaHidden:"true"});
  if(S.tint) box.style.background = "linear-gradient(" + tint + "33, transparent 30%, transparent 75%, " + tint + "2b)";
  if(S.string){
    const line = el("div", {className:"s-string"});
    for(let i = 0; i < 40; i++) line.append(el("b", {style:"background:" + cols[i % cols.length] + ";color:" + cols[i % cols.length] + ";animation-delay:" + (i % 3) * .5 + "s"}));
    box.append(line);
  }
  for(let i = 0; i < S.amount; i++) box.append(el("i", {className:"s-" + dir, textContent:pieces[i % pieces.length], style:"left:" + ((i * 37) % 97) + "%;font-size:" + (14 + (i % 4) * 5) + "px;animation-duration:" + (9 + i % 6) + "s;animation-delay:-" + ((i * 2.3) % 14) + "s"}));
  document.body.append(box);
}
function seasonGroup(){
  const S = ADMIN.site.season = normSeason(ADMIN.site.season);
  return group("Seasonal effects (whole site)", [
    oselect("Season (choose Off to remove it)", S, "name", SEASONS),
    field("How many falling or floating pieces (0 to 60)", String(S.amount), v => S.amount = v),
    otoggle("String of lights along the top", S, "string"),
    otoggle("Soft seasonal colour", S, "tint"),
    el("div", {className:"pbar"}, [button("Preview login page", "", previewLogin)])
  ], true);
}
function donateGroup(){
  const d = ADMIN.site.donate = normDonate(ADMIN.site.donate);
  return group("Donate button (login page)", [
    otoggle("Show the button", d, "show"),
    field("Link (your PayPal.me or any https link). The button stays hidden until you add one.", d.url, v => d.url = v),
    field("Text on the button", d.text, v => d.text = v),
    imgField("Picture on the button (optional)", () => d.image, v => d.image = v, {max:400, q:.85}),
    el("div", {className:"pbar"}, [button("Preview login page", "", previewLogin)])
  ], true);
}
function siteLookGroups(){
  const L = ADMIN.site.siteLook = normLook(ADMIN.site.siteLook);
  return [
    group("Effects for every page (tick the ones you want)", [
      ...UL_FX.map(([k, label]) => el("label", {className:"note", style:"display:block"}, [el("input", {type:"checkbox", checked:L.fx.includes(k), onchange:e => { L.fx = e.target.checked ? [...L.fx, k] : L.fx.filter(x => x !== k); touch(); }}), " " + label.replace("title bar", "headings").replace("title", "headings").replace("panel", "window")])),
      field("Animation speed (0.25 slow, 1 normal, 3 fast)", String(L.speed), v => L.speed = v),
      el("div", {className:"pbar"}, [button("Turn all effects off", "ghost", () => { L.fx = []; touch(); renderPanel(); }), button("Preview login page", "", previewLogin)])
    ], true),
    group("Textures for every page", [
      oselect("Texture", L, "tex", UL_TEX),
      oselect("Put it on", L, "texWhere", {window:"Page background", panels:"Windows and panels", title:"Top bar and headings", all:"Everything"}),
      field("Texture strength (0 to 100)", String(L.texStrength), v => L.texStrength = v),
      imgField("My own texture (choose \"My own picture\" above)", () => L.texImg, v => L.texImg = v, {max:600, q:.8})
    ], true)
  ];
}
function normGlobals(g){
  g = g || {}; const u = g.updates || {}, p = g.profile || {};
  return {
    homeLabel:str(g.homeLabel) || "My page",
    windows:(Array.isArray(g.windows) ? g.windows : []).map(normWin),
    updates:{enabled:u.enabled !== false, tabLabel:str(u.tabLabel) || "Updates", heading:u.heading == null ? "Updates" : str(u.heading), intro:str(u.intro), posts:(Array.isArray(u.posts) ? u.posts : []).map(normPost), image:imgOk(u.image), look:normLook(u.look), notesEverywhere:!!u.notesEverywhere, notes:(Array.isArray(u.notes) ? u.notes : []).map(n => ({title:str(n && n.title), text:str(n && n.text)}))},
    profile:normProfile(p)
  };
}
function normProfile(p){
  p = p || {};
  return {enabled:!!p.enabled, where:p.where === "home" ? "home" : "tab", tabLabel:str(p.tabLabel) || "Profile", avatar:imgOk(p.avatar), banner:imgOk(p.banner), bg:imgOk(p.bg), sticker:imgOk(p.sticker), role:str(p.role), quote:str(p.quote), aboutTitle:str(p.aboutTitle) || "About", tagsTitle:str(p.tagsTitle) || "main interests", bubbles:str(p.bubbles),
    sections:(Array.isArray(p.sections) ? p.sections : []).map(s => ({title:str(s && s.title), text:str(s && s.text)})), name:str(p.name), tagline:str(p.tagline), bio:str(p.bio),
    links:(Array.isArray(p.links) ? p.links : []).map(l => ({label:str(l && l.label), url:str(l && l.url)})),
    rows:(Array.isArray(p.rows) ? p.rows : []).map(r => ({label:str(r && r.label), value:str(r && r.value)})), btnText:str(p.btnText), btnUrl:str(p.btnUrl)};
}
/* Public windows for the login page (these are NOT encrypted: anyone can read them). */
function loginWins(){
  const list = (PREVIEW && ADMIN) ? ADMIN.globals.windows : (SITE.pubWindows || []).map(normWin);
  return list.filter(w => w.show && w.login && hasWinBody(w));
}
function drawLoginWins(){ const b = $("lWins"); b.replaceChildren(...loginWins().map(winCard)); b.hidden = !b.children.length; }
const hasUpdates = G => G.updates.enabled && (G.updates.posts.some(p => p.title || p.text || p.date) || G.updates.intro.trim() !== "" || G.updates.notes.some(n => n.title || n.text));
const hasProfile = G => { const p = G.profile; return p.enabled && !!(p.name || p.avatar || p.banner || p.sticker || p.role || p.quote || p.tagline || p.bio || p.bubbles.trim() || p.sections.some(s => s.title || s.text) || p.rows.some(r => r.label || r.value) || p.links.some(l => safeUrl(l.url))); };
const hasWinBody = w => !!(w.title || w.text || w.image);
function globalTabs(G){
  const t = [];
  if(hasUpdates(G)) t.push({id:"updates", label:G.updates.tabLabel});
  if(hasProfile(G) && G.profile.where !== "home") t.push({id:"profile", label:G.profile.tabLabel});
  G.windows.forEach(w => { if(w.show && w.where === "tab" && hasWinBody(w)) t.push({id:"w:" + w.id, label:w.title || "Window"}); });
  return t;
}
function linkBtn(text, url){
  const u = safeUrl(url); if(!u) return null;
  return el("a", {className:"gbtn", href:u, target:"_blank", rel:"noopener noreferrer", textContent:str(text).trim() || u});
}
function winCard(w){
  const k = [];
  if(w.title) k.push(el("h2", {textContent:w.title}));
  if(w.image) k.push(el("img", {className:"gimg", src:w.image, alt:w.title}));
  if(w.text) k.push(el("p", {className:"info", textContent:w.text}));
  const b = linkBtn(w.btnText, w.btnUrl); if(b) k.push(b);
  return el("div", {className:"card gwin"}, k);
}
function profileCard(P){
  const wrap = el("div", {className:"pw"});
  if(P.bg) wrap.append(el("img", {className:"pw-bg", src:P.bg, alt:""}), el("div", {className:"pw-dim"}));
  const inn = el("div", {className:"pw-in"}); wrap.append(inn);
  const ORN = "\u00B7 \u00B7 \u2014 \u2726 \u2014 \u00B7 \u00B7";
  if(P.quote){ inn.append(el("div", {className:"pw-orn", textContent:"\u2014\u2014 \u2766 \u2014\u2014"}), el("p", {className:"pw-quote", textContent:P.quote})); }
  const secs = P.sections.filter(s => s.title || s.text);
  let cur = -1; /* -1 = home */
  const mid = el("div", {className:"pw-mid"}), nav = el("ul", {className:"pw-nav"});
  const items = [{t:"Home", i:-1}, ...secs.map((s, i) => ({t:s.title || "Page " + (i + 1), i}))];
  function drawMid(){
    mid.replaceChildren();
    const label = cur < 0 ? P.aboutTitle : (secs[cur].title || ""), text = cur < 0 ? P.bio : secs[cur].text;
    if(label) mid.append(el("span", {className:"pw-label", textContent:label}));
    if(text) mid.append(el("p", {className:"info", textContent:text}));
    if(cur < 0){ const b = linkBtn(P.btnText, P.btnUrl); if(b) mid.append(b); }
    nav.querySelectorAll("button").forEach((b, k) => b.classList.toggle("on", items[k].i === cur));
  }
  if(secs.length){
    items.forEach(it => {
      const b = el("button", {type:"button"}, [el("u", {textContent:Array.from(it.t)[0] || ""}), it.t.slice(Array.from(it.t)[0] ? Array.from(it.t)[0].length : 0)]);
      b.addEventListener("click", () => { cur = it.i; drawMid(); });
      nav.append(el("li", {}, [b]));
    });
  }
  if(P.banner || secs.length){
    const bn = el("div", {className:"pw-banner"});
    if(P.banner) bn.append(el("img", {src:P.banner, alt:""}));
    if(secs.length) bn.append(nav);
    inn.append(bn);
  }
  /* left column: name tag, framed picture, link buttons, speech bubbles */
  const left = el("div", {className:"pw-left"});
  if(P.name || P.role){
    const tag = el("div", {className:"pw-tag"}, [el("i", {textContent:"\u2605"}), el("span", {}, [...(P.role ? [el("em", {className:"pw-role", textContent:P.role, style:"font-style:normal"})] : []), P.name])]);
    left.append(tag);
  }
  if(P.tagline) left.append(el("p", {className:"pw-sub", textContent:P.tagline}));
  if(P.avatar || P.name){
    const av = el("div", {className:"gav"});
    if(P.avatar) av.append(el("img", {src:P.avatar, alt:P.name})); else av.textContent = Array.from(P.name.trim())[0] || "?";
    left.append(el("div", {className:"pw-av"}, [av]));
  }
  const links = P.links.filter(l => safeUrl(l.url));
  if(links.length){
    const box = el("div", {className:"pw-icos"});
    links.forEach(l => { const t = l.label.trim() || safeUrl(l.url);
      box.append(el("a", {className:"pw-ico", href:safeUrl(l.url), target:"_blank", rel:"noopener noreferrer", title:t, textContent:Array.from(t)[0].toUpperCase()})); box.lastChild.setAttribute("aria-label", t); });
    left.append(box);
  }
  const bubs = P.bubbles.split("\n").map(x => x.trim()).filter(Boolean);
  if(bubs.length) left.append(el("div", {className:"pw-bubs"}, bubs.map(x => el("span", {className:"pw-bub", textContent:x}))));
  /* right column: sticker and tags */
  const right = el("div", {className:"pw-right"});
  if(P.sticker) right.append(el("img", {className:"pw-sticker", src:P.sticker, alt:""}));
  const rows = P.rows.filter(r => r.label || r.value);
  if(rows.length){
    right.append(el("div", {className:"pw-orn", textContent:ORN}));
    if(P.tagsTitle) right.append(el("div", {style:"text-align:center;margin-top:.5rem"}, [el("span", {className:"pw-label", textContent:P.tagsTitle})]));
    right.append(el("div", {className:"pw-tags"}, rows.map(r => el("div", {}, [...(r.label ? [el("b", {textContent:r.label})] : []), r.value]))));
    right.append(el("div", {className:"pw-orn", textContent:ORN}));
  }
  const cols = el("div", {className:"pw-cols"}, [left, mid, right]);
  inn.append(cols);
  if(P.quote) inn.append(el("div", {className:"pw-orn", style:"margin-top:1.4rem", textContent:"\u2014\u2014 \u2766 \u2014\u2014"}));
  drawMid();
  return wrap;
}
function updatesCards(U){
  const posts = U.posts.filter(p => p.title || p.text || p.date);
  const L = normLook(U.look);
  const win = (name, meta, kids) => el("div", {className:"ul-win"}, [el("div", {className:"ul-head"}, [el("span", {textContent:name}), el("small", {textContent:meta})]), el("div", {className:"ul-box"}, kids)]);
  const side = el("div", {className:"ul-side"});
  if(U.image) side.append(el("img", {className:"ul-pic", src:U.image, alt:""}));
  const extra = L.rows.split("\n").filter(x => x.trim()).map(x => { const n = x.indexOf(":"); return n < 0 ? [x, ""] : [x.slice(0, n), x.slice(n + 1).trim()]; });
  if(L.showStatus) side.append(win(L.status, "", [[L.count, String(posts.length)], [L.latest, (posts[0] && posts[0].date) || "-"], ...extra].map(([a, b]) => el("div", {className:"ul-row"}, [el("span", {textContent:a}), el("span", {textContent:b})]))));
  const main = el("div", {className:"ul-main"});
  if(U.intro.trim()) main.append(win(L.greet, "", [el("p", {textContent:U.intro})]));
  U.notes.filter(n => n.title || n.text).forEach(n => main.append(win(n.title || "Notes.txt", "", [el("p", {textContent:n.text})])));
  posts.forEach(p => main.append(win(p.title || L.untitled, p.date, [el("p", {textContent:p.text})])));
  const box = el("div", {className:"ulog"}, [
    el("div", {className:"ul-title"}, [el("span", {textContent:"\u25B8 " + (U.heading || U.tabLabel) + " " + L.face}), el("span", {textContent:L.buttons, ariaHidden:"true"})]),
    el("div", {className:"ul-body"}, side.childElementCount ? [side, main] : [main])]);
  UL_COLORS.forEach(([k]) => box.style.setProperty("--ul-" + k, L[k]));
  box.style.fontSize = L.size + "px";
  L.fx.forEach(k => box.classList.add("uf-" + k));
  box.style.setProperty("--sp", String(1 / L.speed));
  if(L.tex !== "none"){
    box.classList.add("tx-" + L.tex, "on-" + L.texWhere);
    box.style.setProperty("--to", String(L.texStrength / 100));
    if(L.tex === "own" && L.texImg) box.style.setProperty("--timg", 'url("' + L.texImg + '")');
  }
  [["snow","\u2744"],["hearts","\u2665"],["stars","\u2726"],["bubbles","\u25CB"]].forEach(([k, ch], n) => {
    if(!L.fx.includes(k)) return;
    const layer = el("div", {className:"ul-parts p-" + k, ariaHidden:"true"});
    for(let i = 0; i < 14; i++) layer.append(el("i", {textContent:ch, style:"left:" + ((i * 37 + n * 11) % 97) + "%;top:" + ((i * 53 + n * 7) % 90) + "%;animation-delay:-" + ((i * 1.3) % 9) + "s;font-size:" + (10 + (i % 4) * 4) + "px"}));
    box.append(layer);
  });
  return [box];
}
/* Draws the tab bar and the global windows inside a VIP page. G is null when nothing global should show. */
function drawGlobals(G){
  const nav = $("gtabs"), inl = $("gInline"), box = $("gTab"), grid = $("homeGrid");
  nav.replaceChildren(); inl.replaceChildren(); box.replaceChildren();
  const tabs = G ? globalTabs(G) : [];
  if(GTAB !== "home" && !tabs.some(t => t.id === GTAB)) GTAB = "home";
  const onHome = GTAB === "home";
  grid.hidden = !onHome; nav.hidden = !tabs.length; $("hero").hidden = !!G && GTAB === "profile";
  if(!G){ inl.hidden = true; box.hidden = true; $("hero").hidden = false; return; }
  tabs.length && [{id:"home", label:G.homeLabel}, ...tabs].forEach(t => {
    const b = el("button", {type:"button", className:"gtab" + (t.id === GTAB ? " on" : ""), textContent:t.label});
    b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(t.id === GTAB));
    b.addEventListener("click", () => { GTAB = t.id; drawGlobals(G); });
    nav.append(b);
  });
  if(onHome){
    const U = G.updates;
    if(U.enabled && U.notesEverywhere && U.notes.some(n => n.title || n.text)) inl.append(...updatesCards({...U, heading:"Notes", intro:"", posts:[], image:"", look:{...U.look, showStatus:false}}));
    if(hasProfile(G) && G.profile.where === "home") inl.append(profileCard(G.profile));
    G.windows.forEach(w => { if(w.show && w.where === "home" && hasWinBody(w)) inl.append(winCard(w)); });
  } else if(GTAB === "updates") box.append(...updatesCards(G.updates));
  else if(GTAB === "profile") box.append(profileCard(G.profile));
  else { const w = G.windows.find(x => "w:" + x.id === GTAB); if(w) box.append(winCard(w)); }
  inl.hidden = !inl.children.length; box.hidden = !box.children.length;
}

/* ---------- text and labels ---------- */
function refreshLabels(){
  $("eye").textContent = $("pw").type === "password" ? CUR.showText : CUR.hideText;
  $("eye").hidden = !CUR.showEye;
  $("mute").textContent = MUTED ? CUR.soundOff : CUR.soundOn;
  $("music").textContent = SONG && !SONG.paused ? CUR.pauseMusic : CUR.playMusic;
  $("pvsnd").textContent = !SONG ? CUR.pvNoSong : SONG.paused ? CUR.pvPlay : CUR.pvPause; $("pvsnd").disabled = !SONG;
}
function applyText(s){
  document.title = s.pageTitle;
  const br = $("brand"); br.textContent = s.brand; br.hidden = !s.showBrand || !s.brand;
  const b = $("badge");
  if(s.logo){ b.className = "badge logo"; b.replaceChildren(el("img", {src:s.logo, alt:""})); }
  else { b.className = "badge"; b.innerHTML = STAR; }
  $("fav").href = s.logo || "data:,";
  $("lTitle").textContent = s.loginTitle; $("lText").textContent = s.loginText; $("pTitle").textContent = s.panelTitle;
  $("lUser").textContent = s.userLabel; $("user").placeholder = s.userLabel;
  $("lPw").textContent = s.pwLabel; $("pw").placeholder = s.pwPlaceholder || s.pwLabel; $("go").textContent = s.loginButton;
  $("mute").hidden = !s.sound;
  $("pickbtn").textContent = s.previewBtn; $("pickq").placeholder = s.previewSearch; $("pickq").setAttribute("aria-label", s.previewSearch);
  refreshLabels();
}

/* ---------- sounds ---------- */
let AC = null;
function tone(freq, dur, type, vol, delay, slide, force){
  if(!force && (!CUR.sound || MUTED)) return;
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if(AC.state === "suspended") AC.resume();
    freq = Math.min(8000, Math.max(20, freq)); dur = Math.min(3, Math.max(.01, dur));
    const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if(slide > 0) o.frequency.exponentialRampToValueAtTime(Math.min(8000, Math.max(20, slide)), t + dur);
    g.gain.setValueAtTime(Math.max(.0002, vol), t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + .02);
  } catch(e){}
}
function play(name, snd, force){
  snd = snd || (CUR.sounds && CUR.sounds[name]);
  if(!snd || (!force && (!CUR.sound || MUTED))) return;
  if(snd.file){ try{ const a = new Audio(snd.file); a.volume = .7; a.play().catch(() => {}); } catch(e){} }
  (snd.notes || []).forEach(n => tone(n.f * (name === "key" ? .9 + Math.random() * .2 : 1), n.d, n.w, n.v / 100 * .3, n.t, n.s, force));
}
const SFX = {click(){ play("click"); }, key(){ play("key"); }, ok(){ play("ok"); }, bad(){ play("bad"); }, copy(){ play("copy"); }};

/* ---------- songs ---------- */
const PLAYER = new Audio(); PLAYER.loop = true; PLAYER.volume = .6;
let SONG_SRC = "", MUSIC_OFF = false, ONLY = false;
const BLOBS = new Map();
/* Phones often refuse to play a long "data:" song, so turn it into a normal file address first. */
function playable(src){
  if(!src.startsWith("data:")) return src;
  if(!BLOBS.has(src)){
    try{
      const cut = src.indexOf(","), bytes = unb64(src.slice(cut + 1)), tag = (a, b) => String.fromCharCode(...bytes.subarray(a, b));
      let type = src.slice(5, cut).split(";")[0];
      if(tag(0, 3) === "ID3" || (bytes[0] === 255 && (bytes[1] & 224) === 224 && (bytes[1] & 6) !== 0)) type = "audio/mpeg";
      else if(tag(4, 8) === "ftyp") type = "audio/mp4";
      else if(tag(0, 4) === "OggS") type = "audio/ogg";
      else if(tag(0, 4) === "RIFF") type = "audio/wav";
      BLOBS.set(src, URL.createObjectURL(new Blob([bytes], {type})));
    } catch(e){ return src; }
  }
  return BLOBS.get(src);
}
/* One second of silence: lets the browser "allow" the player during a tap, before the password check finishes. */
const SILENCE = (() => {
  const n = 8000, u = new Uint8Array(44 + n), d = new DataView(u.buffer), w = (o, t) => [...t].forEach((c, i) => u[o + i] = c.charCodeAt(0));
  w(0, "RIFF"); d.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, "data"); d.setUint32(40, n, true); u.fill(128, 44);
  return URL.createObjectURL(new Blob([u], {type:"audio/wav"}));
})();
PLAYER.addEventListener("play", () => refreshLabels());
PLAYER.addEventListener("pause", () => refreshLabels());
/* Backup player: decodes the file itself, for browsers or viewers that refuse the normal one. */
function backupPlayer(src){
  let node = null, buf = null, turn = 0;
  return {paused:true,
    async play(){
      const mine = ++turn;
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      await AC.resume();
      buf = buf || await AC.decodeAudioData(unb64(src.slice(src.indexOf(",") + 1)).buffer);
      if(mine !== turn) return;
      if(node) node.stop();
      const g = AC.createGain(); g.gain.value = .6; g.connect(AC.destination);
      node = AC.createBufferSource(); node.buffer = buf; node.loop = true; node.connect(g); node.start();
      this.paused = false; refreshLabels();
    },
    pause(){ turn++; if(node){ node.stop(); node = null; } this.paused = true; refreshLabels(); }
  };
}
function cantPlay(){ $("music").textContent = $("pvsnd").textContent = "Song can't play"; }
function startSong(){
  const s = SONG; if(!s) return;
  s.play().catch(e => {
    if(s !== SONG || e.name === "NotAllowedError" || e.name === "AbortError") { refreshLabels(); return; }
    if(s !== PLAYER || !SONG_SRC.startsWith("data:")){ cantPlay(); return; }
    SONG = backupPlayer(SONG_SRC); SONG.play().catch(cantPlay);
  });
}
function setSong(src){
  const b = $("music"); b.hidden = !src || STAGE === "admin";
  if(src && src === SONG_SRC){ refreshLabels(); return; }
  if(SONG) SONG.pause(); PLAYER.pause(); SONG_SRC = src || ""; SONG = src ? PLAYER : null;
  if(src) PLAYER.src = playable(src);
  refreshLabels();
}
function playSong(){ if(!MUSIC_OFF) startSong(); }
function unlockAudio(){
  if(!PLAYER.paused) return;
  if(SONG){ playSong(); return; }
  PLAYER.src = SILENCE; PLAYER.play().catch(() => {});
}
/* Browsers block music until the visitor taps or types, so start it on the first one. */
function firstTouch(e){
  if(STAGE === "admin" || ONLY || (e.target.closest && e.target.closest("#music,#pvsnd"))) return;
  if(SONG && SONG.paused) playSong();
}
document.addEventListener("click", firstTouch);
document.addEventListener("keydown", firstTouch);

/* ---------- views ---------- */
function view(name){
  ["login", "result", "admin"].forEach(n => $(n).hidden = n !== name);
  STAGE = name;
  document.body.classList.toggle("adm", name === "admin");
  document.body.classList.toggle("log", name === "login");
  $("pvbar").hidden = !PREVIEW;
  $("pvsnd").hidden = !ONLY; $("pvgal").hidden = true; if(ONLY) $("music").hidden = true;
  refreshLabels();
  if(TEST){ TEST.pause(); TEST = null; }
  if(name === "admin"){ setFx([]); setSong(""); $("music").hidden = true; $("mute").hidden = true; }
  const on = (name === "result" && TH.rain) || (name === "login" && TH.rainLogin);
  if(on) startRain(); else stopRain();
}
function sizeSlot(box, sz){
  const w = sz && Number(sz.w) > 0 ? clamp(Number(sz.w), 5, 100) : 100, ra = sz && Number(sz.ra) > 0 ? clamp(Number(sz.ra), 10, 400) : 0;
  box.style.width = w < 100 ? w + "%" : ""; box.style.margin = w < 100 ? "0 auto" : "";
  box.style.aspectRatio = ra ? (100 / ra) + "" : ""; box.style.minHeight = ra ? "0" : "";
}
function fill(box, src, label){
  box.replaceChildren();
  if(src){ box.append(el("img", {src, alt:label})); } else { box.textContent = CUR.emptyImage; }
}
function showLogin(only){
  ONLY = only === true;
  applyText(CUR); paint(CUR); setSong(CUR.song); drawLayers(CUR.loginLayers); setFx(CUR.loginFx); drawLoginWins(); $("err").textContent = ""; view("login");
  PICK_HOME.append($("pickwrap")); closePick(); $("pickwrap").hidden = CUR.pagePreviews === false;
}
function lock(){
  ADMIN = null; HOME = null; PREVIEW = false; ONLY = false; CUR = SITE; DIRTY = false; GLOB = null;
  $("pw").type = "password"; $("pw").value = ""; $("user").value = "";
  showLogin(); scrollTo(0, 0); $("user").focus();
}
/* Login preview: show just a profile card. Order: this page's own card, then the default (main) card, else nothing (the main page stays). */
function previewCard(e){
  if(hasProfile({profile:e.profile})) return e.profile;
  const D = ADMIN ? normGlobals(ADMIN.globals).profile : (SITE.pubProfile ? normProfile(SITE.pubProfile) : null);
  return D && hasProfile({profile:D}) ? D : null;
}
function drawPreviewCard(e){
  const P = previewCard(e); if(!P) return false;
  $("hero").hidden = true; $("gtabs").hidden = true; $("homeGrid").hidden = true; $("gInline").hidden = true;
  $("gTab").replaceChildren(profileCard(P)); $("gTab").hidden = false;
  return true;
}
function showVip(raw, preview, only){
  const e = normPage(raw); PREVIEW = !!preview; ONLY = !!only;
  applyText(CUR); paint(CUR, e.colors); drawLayers(e.layers); setFx(e.fx);
  $("vTitle").textContent = e.heading || CUR.vipTitle;
  $("rTitle").textContent = e.title; $("rTitle").hidden = !e.title;
  $("cH").textContent = e.codeHeading || CUR.codeHeading; $("iH").textContent = e.infoHeading || CUR.infoHeading; $("gH").textContent = e.galleryHeading || CUR.galleryHeading;
  $("rCode").textContent = e.code; $("rInfo").textContent = e.info;
  $("codeCard").hidden = !e.code; $("infoCard").hidden = !e.info;
  $("copy").textContent = CUR.copyButton; $("copy").hidden = !e.code;
  const noHero = CUR.hideEmpty && !e.image;
  $("heroImg").hidden = noHero; $("hero").classList.toggle("single", noHero);
  fill($("heroImg"), e.image, "VIP image"); sizeSlot($("heroImg"), e.heroSz);
  let imgs = e.gallery.map((src, i) => ({src, sz:(e.gallerySz || [])[i]})); if(CUR.hideEmpty) imgs = imgs.filter(x => x.src);
  $("galleryCard").hidden = !CUR.showGallery || !imgs.length;
  $("slots").replaceChildren();
  imgs.forEach((x, i) => { const d = el("div", {className:"slot"}); fill(d, x.src, "Gallery image " + (i + 1)); sizeSlot(d, x.sz); $("slots").append(d); });
  $("back").textContent = PREVIEW ? CUR.previewBack : CUR.lockLink;
  $("pvback").textContent = CUR.previewBack;
  if(PREVIEW && !ADMIN) $("back").textContent = $("pvback").textContent = HOME ? CUR.pvBackHome : CUR.pvBackLogin;
  $("pvbar").querySelector("span").textContent = PREVIEW && !ADMIN ? CUR.pvNote : CUR.pvNoteOwner;
  const hasGal = !$("galleryCard").hidden;
  if(ONLY){ $("codeCard").hidden = true; $("infoCard").hidden = true; $("galleryCard").hidden = true; }
  GTAB = GOPEN || "home"; GOPEN = null;
  const GSRC = ONLY ? null : (ADMIN ? ADMIN.globals : GLOB); /* public previews never show global windows */
  const GN = GSRC ? normGlobals(GSRC) : (!ONLY && e.profile.enabled ? normGlobals(null) : null);
  if(GN && e.profile.enabled) GN.profile = {...e.profile}; /* this page has its own profile card */
  drawGlobals(GN);
  $("err").textContent = ""; view("result"); scrollTo(0, 0);
  const pk = $("pickwrap"); closePick();
  if(HOME && !PREVIEW && !ADMIN && CUR.pagePreviews !== false){ $("result").append(pk); pk.hidden = false; }
  else { PICK_HOME.append(pk); pk.hidden = true; }
  if(!PREVIEW) SFX.ok();
  setSong(e.song || CUR.song); if(!PREVIEW) playSong();
  if(ONLY){ $("music").hidden = true; $("pvgal").hidden = !hasGal; $("pvgal").textContent = CUR.pvShowGal; if(drawPreviewCard(e)) $("pvgal").hidden = true; }
}

async function tryLogin(){
  if(PREVIEW) return;
  const raw = $("pw").value;
  if(!raw.trim()) return;
  if(!(window.crypto && crypto.subtle)){ $("err").textContent = CUR.secureText; return; }
  unlockAudio();
  $("err").textContent = CUR.checkingText; $("go").disabled = true;
  try{
    const tries = [...new Set([raw, raw.trim()])], u = nu($("user").value), legacy = VAULT.v !== 2;
    const jobs = [];
    tries.forEach(pw => {
      jobs.push(unseal(VAULT.admin, sec(u, pw)).then(r => r && {admin:r, pw}));
      /* Files saved before usernames existed: the owner opens with "insa" until the first save. */
      if(legacy && u === "insa") jobs.push(unseal(VAULT.admin, pw).then(r => r && {admin:r, pw}));
      VAULT.pages.forEach(b => {
        [...new Set([u, ""])].forEach(uu => jobs.push(unseal(b, sec(uu, pw)).then(r => r && {page:r})));
        if(legacy) jobs.push(unseal(b, pw).then(r => r && {page:r}));
      });
    });
    const hit = (await Promise.all(jobs)).find(Boolean);
    if(hit){ $("pw").value = ""; $("pw").type = "password"; }
    if(hit && hit.admin) await openAdmin(hit.admin, hit.pw);
    else if(hit && hit.page){ HOME = hit.page; GLOB = (VAULT.gl && hit.page.gk) ? await unsealG(VAULT.gl, hit.page.gk) : null; showVip(hit.page, false); }
    else { $("err").textContent = CUR.errorText; SFX.bad(); }
  } catch(e){ $("err").textContent = CUR.errorText; }
  finally { $("go").disabled = false; }
}

async function openAdmin(adm, pw){
  let pages;
  if(Array.isArray(adm.pages)) pages = adm.pages;
  else {
    const list = await Promise.all((adm.pws || []).map(async (p, i) => { const u = (adm.users || [])[i] || "", c = VAULT.pages[i] ? await unseal(VAULT.pages[i], VAULT.v === 2 ? sec(u, p) : p) : null; return c && {...c, pw:p, user:u}; }));
    pages = list.filter(Boolean);
  }
  ADMIN = {pw, user:nu(adm.ownerUser || "insa"), pages:pages.map(normPage), site:clone(SITE)};
  ADMIN.site.loginLayers = (Array.isArray(ADMIN.site.loginLayers) ? ADMIN.site.loginLayers : []).map(normLayer);
  ADMIN.gk = adm.gk || "";
  ADMIN.globals = normGlobals((VAULT.gl && adm.gk) ? await unsealG(VAULT.gl, adm.gk) : null);
  DIRTY = (!VAULT.previews || VAULT.pv !== 2) && SITE.pagePreviews !== false; PREVIEW = false; CUR = SITE; SFX.ok(); showAdmin();
  if(VAULT.previews && VAULT.pv !== 2 && SITE.pagePreviews !== false) msg("Press Save once (top right) so visitors can see the profile cards in the login preview. Then upload the saved data.js to your host.");
  else if(!VAULT.previews && SITE.pagePreviews !== false) msg("Visitors cannot see any page previews yet. Press Save (top right), then upload the data.js it downloads to your host, replacing the old one.");
}

/* ---------- owner panel ---------- */
function msg(t){ $("adminMsg").textContent = t; document.querySelectorAll(".savenote").forEach(n => n.textContent = t); }

function field(label, value, onInput, multi, hint){
  const inp = multi ? el("textarea", {value}) : el("input", {value, type:"text", autocomplete:"off"});
  inp.addEventListener("input", () => onInput(inp.value));
  const kids = [el("span", {textContent:label}), inp];
  if(hint) kids.push(el("span", {className:"note", textContent:hint}));
  return el("label", {className:"field"}, kids);
}
function sfield(label, key, hint){ return field(label, ADMIN.site[key], v => ADMIN.site[key] = v, false, hint); }

function readImage(file, max, q){
  return new Promise((res, rej) => {
    if(file.type === "image/svg+xml"){
      if(file.size > 300000){ rej(new Error("That SVG is too big.")); return; }
      const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); return;
    }
    const im = new Image(), u = URL.createObjectURL(file);
    im.onload = () => {
      const r = Math.min(1, max / Math.max(im.width, im.height)), c = el("canvas");
      c.width = Math.max(1, Math.round(im.width * r)); c.height = Math.max(1, Math.round(im.height * r));
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      let out = c.toDataURL("image/webp", q);
      if(!out.startsWith("data:image/webp")) out = c.toDataURL("image/jpeg", q);
      res(out);
    };
    im.onerror = () => { URL.revokeObjectURL(u); rej(new Error("Could not read that image.")); };
    im.src = u;
  });
}
function imgField(label, get, set, opts = {}){
  const box = el("div", {className:"slot thumb" + (opts.wide ? " wideimg" : "")});
  const paint2 = () => { box.replaceChildren(); const v = get(); if(v){ box.append(el("img", {src:v, alt:label})); } else { box.textContent = "Empty"; } };
  const file = el("input", {type:"file", accept:"image/*", hidden:true});
  file.addEventListener("change", async () => {
    if(file.files[0]){
      try{ set(await readImage(file.files[0], opts.max || 900, opts.q || .82)); paint2(); touch(); }
      catch(e){ msg(e.message || "Could not read that image."); }
    }
    file.value = "";
  });
  paint2();
  const bar = [button("Upload", "ghost", () => file.click()), button("Remove image", "ghost", () => { set(""); paint2(); touch(); }), file];
  if(opts.extra) bar.push(...opts.extra);
  return el("div", {className:"field"}, [el("span", {textContent:label}), box, el("div", {className:"pbar"}, bar)]);
}

function sizeControls(get, set){
  const wrap = el("div", {className:"lctl"});
  const cur = () => get() || {};
  const mk = (label, key, min, max, def, unit, hint) => {
    const v = Number(cur()[key]) || def, out = el("span", {textContent:(Number(cur()[key]) ? v + unit : hint)});
    const r = el("input", {type:"range", min, max, step:1, value:v});
    r.addEventListener("input", () => { set({...cur(), [key]:Number(r.value)}); out.textContent = r.value + unit; touch(); });
    return el("label", {className:"field"}, [el("span", {textContent:label}), r, out]);
  };
  wrap.append(mk("Width (percent of its space)", "w", 5, 100, 100, " %", "full width"), mk("Height compared to width (shape)", "ra", 10, 400, 75, " %", "default shape"),
    button("Reset size", "ghost", () => { set(null); touch(); renderPanel(); }));
  return wrap;
}
function colorRow(label, get, set, fallback, resetLabel){
  const inp = el("input", {type:"color", value:hx(get() || fallback(), "#000000")});
  const txt = el("input", {type:"text", value:get() || "", placeholder:fallback(), maxLength:7, autocomplete:"off", spellcheck:false});
  inp.addEventListener("input", () => { set(inp.value); txt.value = inp.value; touch(); refreshContrast(); });
  txt.addEventListener("input", () => {
    let v = txt.value.trim(); if(v && v[0] !== "#") v = "#" + v;
    if(HEX.test(v)){ set(v.toLowerCase()); inp.value = v.toLowerCase(); touch(); refreshContrast(); }
  });
  const reset = button(resetLabel, "ghost", () => { set(""); txt.value = ""; inp.value = hx(fallback(), "#000000"); touch(); refreshContrast(); });
  return el("div", {className:"field"}, [el("span", {textContent:label}), el("div", {className:"colorrow"}, [inp, txt, reset])]);
}

function contrastBox(getTheme){
  const box = el("p", {className:"note cbox"});
  box._run = () => {
    const t = getTheme(), rows = [
      ["Text on windows", t.ink, t.cardEff, 4.5], ["Soft text on windows", t.muted, t.cardEff, 4.5],
      ["Big heading on page", t.heading, t.bg, 3], ["Section titles on windows", t.accent, t.cardEff, 3],
      ["Links on page", t.accent, t.bg, 4.5], ["Button text (left end)", t.btnInkUse, t.accent, 4.5],
      ["Button text (right end)", t.btnInkUse, t.btnB, 4.5], ["Wrong-password message", t.errColor, t.cardEff, 4.5]
    ];
    const bad = rows.filter(r => contrast(r[1], r[2]) < r[3]);
    box.textContent = "Readability check (higher is clearer)\n" + rows.map(r => {
      const c = contrast(r[1], r[2]); return (c >= r[3] ? "OK  " : "LOW ") + c.toFixed(1) + "  " + r[0];
    }).join("\n") + (bad.length ? "\nLOW rows are hard to read. Change those colors." : "\nEverything is easy to read.");
  };
  box._run(); return box;
}
function refreshContrast(){ document.querySelectorAll(".cbox").forEach(b => b._run && b._run()); }

function group(title, kids, wide){
  return el("div", {className:"card pc" + (wide ? " span2" : "")}, [el("h2", {textContent:title}), ...kids]);
}
function toggle(label, key){
  const cb = el("input", {type:"checkbox", checked:!!ADMIN.site[key]});
  cb.addEventListener("change", () => { ADMIN.site[key] = cb.checked; touch(); });
  return el("label", {className:"field check"}, [cb, el("span", {textContent:label})]);
}
function fxGroup(obj, key, title){
  if(!Array.isArray(obj[key])) obj[key] = [];
  return group(title, [el("p", {className:"note", textContent:"Tick any effects you like. They can be mixed. Use the preview buttons to see them."}), ...FXK.map(k => {
    const cb = el("input", {type:"checkbox", checked:obj[key].includes(k)});
    cb.addEventListener("change", () => { obj[key] = obj[key].filter(x => x !== k); if(cb.checked) obj[key].push(k); touch(); });
    return el("label", {className:"field check"}, [cb, el("span", {textContent:FXL[k]})]);
  })]);
}
function slider(label, key, min, max, step, unit){
  const out = el("span", {textContent:ADMIN.site[key] + unit});
  const r = el("input", {type:"range", min, max, step, value:ADMIN.site[key]});
  r.addEventListener("input", () => { ADMIN.site[key] = Number(r.value); out.textContent = r.value + unit; touch(); });
  return el("label", {className:"field"}, [el("span", {textContent:label}), r, out]);
}
function selectField(label, key, opts){
  const sel = el("select");
  Object.entries(opts).forEach(([v, t]) => sel.append(el("option", {value:v, textContent:t})));
  sel.value = ADMIN.site[key]; sel.addEventListener("change", () => { ADMIN.site[key] = sel.value; touch(); });
  return el("label", {className:"field"}, [el("span", {textContent:label}), sel]);
}

function songField(label, get, set){
  const note = el("p", {className:"note"});
  const paint2 = () => { note.textContent = get() ? "A song is added. Press Save, then upload the new file to keep it." : "No song yet."; };
  const bar = el("div", {className:"pbar"}, [
    button("Upload song", "ghost", () => {
      audioCb = file => {
        if(file.size > 20 * 1024 * 1024){ note.textContent = "That song is too big (max 20 MB). Choose a smaller file."; return; }
        optimizeSongFile(file, note).then(url => { set(url); paint2(); touch(); }).catch(() => { note.textContent = "Could not read that file."; });
      };
      $("audioPick").click();
    }),
    button("Play", "ghost", () => { if(get()){ if(TEST) TEST.pause(); const src = get(), ok = () => { note.textContent = "Playing."; }, no = () => { note.textContent = "This file can't be played. Try a different MP3."; };
      TEST = new Audio(playable(src)); TEST.play().then(ok).catch(() => { TEST = backupPlayer(src); TEST.play().then(ok).catch(no); }); } }),
    button("Stop", "ghost", () => { if(TEST) TEST.pause(); }),
    button("Remove song", "ghost danger", () => { set(""); paint2(); touch(); })
  ]);
  paint2();
  return el("div", {className:"field"}, [el("span", {textContent:label}), note, bar]);
}

const SOUND_NAMES = {key:"Typing in the password box", click:"Pressing a button", ok:"Correct password", bad:"Wrong password", copy:"Copying the code"};
const WAVES = {"Soft (sine)":"sine", "Retro (square)":"square", "Buzzy (sawtooth)":"sawtooth", "Smooth (triangle)":"triangle"};
function numField(label, obj, key, min, max, step){
  const inp = el("input", {type:"number", value:obj[key], min, max, step});
  inp.addEventListener("input", () => { const v = parseFloat(inp.value); if(!isNaN(v)){ obj[key] = v; touch(); } });
  return el("label", {className:"field"}, [el("span", {textContent:label}), inp]);
}
function waveField(n){
  const sel = el("select");
  Object.entries(WAVES).forEach(([k, v]) => sel.append(el("option", {value:v, textContent:k})));
  sel.value = n.w; sel.addEventListener("change", () => { n.w = sel.value; touch(); });
  return el("label", {className:"field"}, [el("span", {textContent:"Sound type"}), sel]);
}
function soundsGroup(){
  const box = el("div"), say = el("p", {className:"note", textContent:"Change a sound, then press Test to hear it. Uploaded sound files replace the beeps (keep them short, under about 400 KB)."});
  const draw = () => {
    box.replaceChildren();
    Object.keys(SOUND_NAMES).forEach(name => {
      const snd = ADMIN.site.sounds[name], wrap = el("div", {className:"field"});
      wrap.append(el("p", {className:"sub", textContent:SOUND_NAMES[name]}));
      snd.notes.forEach((n, i) => {
        const row = el("div", {className:"notegrid"});
        row.append(numField("Pitch (Hz)", n, "f", 40, 4000, 10), numField("Length (sec)", n, "d", .02, 2, .01), waveField(n),
          numField("Loudness (1-100)", n, "v", 1, 100, 1), numField("Starts after (sec)", n, "t", 0, 2, .01),
          numField("Glide to pitch (0 = none)", n, "s", 0, 4000, 10),
          button("Delete note", "ghost danger", () => { snd.notes.splice(i, 1); touch(); draw(); }));
        wrap.append(row);
      });
      if(snd.file) wrap.append(el("p", {className:"note", textContent:"This sound uses your own file."}));
      if(!snd.file && !snd.notes.length) wrap.append(el("p", {className:"note", textContent:"This sound is empty, so it plays nothing."}));
      wrap.append(el("div", {className:"pbar"}, [
        button("Test", "", () => play(name, snd, true)),
        button("Add note", "ghost", () => { snd.notes.push({f:880, d:.1, w:"square", v:15, t:0, s:0}); touch(); draw(); }),
        button("Upload my sound", "ghost", () => {
          audioCb = file => {
            if(file.size > 400000){ say.textContent = "That file is too big (max about 400 KB). Try a shorter clip."; return; }
            const r = new FileReader();
            r.onload = () => { snd.file = r.result; snd.notes = []; say.textContent = "Added " + file.name + "."; touch(); draw(); };
            r.readAsDataURL(file);
          };
          $("audioPick").click();
        }),
        ...(snd.file ? [button("Delete my sound", "ghost danger", () => { snd.file = ""; touch(); draw(); })] : []),
        button("Reset to default", "ghost", () => { ADMIN.site.sounds[name] = clone(DEFAULT_SOUNDS[name]); touch(); draw(); })
      ]));
      box.append(wrap);
    });
  };
  draw();
  return group("Sounds", [say, el("div", {}, [box])], true);
}

function colorsGroup(){
  const kids = [];
  const presets = el("div", {className:"pbar"});
  PRESETS.forEach(([name, vals]) => presets.append(button(name, "ghost", () => {
    Object.assign(ADMIN.site, vals); touch(); renderPanel(); msg("Applied the " + name + " colors. Use the preview buttons to see them.");
  })));
  kids.push(el("span", {className:"note", textContent:"Start from a ready-made color set, then fine-tune below:"}), presets);
  COLOR_KEYS.forEach(([key, label]) => kids.push(colorRow(label, () => ADMIN.site[key], v => ADMIN.site[key] = v || DEFAULT_SITE[key], () => ADMIN.site[key] || DEFAULT_SITE[key], "Original")));
  kids.push(colorRow("Button text color (empty = picked automatically for best contrast)", () => ADMIN.site.btnInk, v => ADMIN.site.btnInk = v, () => themeOf(ADMIN.site).btnInkUse, "Auto"));
  kids.push(contrastBox(() => themeOf(ADMIN.site)));
  kids.push(el("p", {className:"note", textContent:"These colors are for the whole site. Each page can override them in its own section. The owner panel always keeps its own fixed colors so you can never lock yourself out with a bad color. Use the preview buttons to see the real result."}));
  return group("Colors", kids, true);
}

const ICONS = {
  globals:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
  settings:'<path d="M3 11l9-8 9 8v10a1 1 0 01-1 1h-5v-7H9v7H4a1 1 0 01-1-1z"/>',
  texts:'<path d="M4 6h16M4 12h10M4 18h16"/>',
  look:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  colors:'<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16" cy="10" r="1"/>',
  rain:'<path d="M6 3v6M12 7v8M18 3v10M9 13v7M15 17v4"/>',
  sound:'<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15 9a4 4 0 010 6M18 6a8 8 0 010 12"/>',
  pages:'<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
  place:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-9 9"/>'
};
const TABS = [["settings", "Settings"], ["texts", "Texts"], ["look", "Look"], ["place", "Place images"], ["colors", "Colors"], ["rain", "Falling characters"], ["sound", "Sound and music"], ["pages", "Pages"], ["globals", "Global windows"]];
let TAB = "settings", PAGE_I = 0;

function setStatus(){
  $("statusT").textContent = DIRTY ? "Unsaved changes" : "All saved";
  $("status").classList.toggle("warn", DIRTY);
}
function tile(label, value){ return el("div", {className:"tile"}, [el("b", {textContent:String(value)}), el("span", {textContent:label})]); }

function settingsPanel(){
  const pg = ADMIN.pages;
  const imgs = pg.reduce((n, p) => n + (p.image ? 1 : 0) + p.gallery.filter(Boolean).length, 0) + (ADMIN.site.logo ? 1 : 0) + (ADMIN.site.bgImage ? 1 : 0);
  const songs = pg.filter(p => p.song).length + (ADMIN.site.song ? 1 : 0);
  return [
    el("div", {className:"tiles span2"}, [tile("VIP pages", pg.length), tile("Passwords", pg.length + 1), tile("Images", imgs), tile("Songs", songs)]),
    group("Owner access", [
      field("Owner username (type this on the login page to open this panel)", ADMIN.user, v => ADMIN.user = v, false, "Not case-sensitive. The default is insa."),
      field("Owner password (opens this panel)", ADMIN.pw, v => ADMIN.pw = v),
      el("p", {className:"note", textContent:"Use a long password (12+ characters). Every VIP page needs its own different password, set in the Pages section. Both the username and the password must be right to get in."})
    ]),
    optGroup(),
    group("How to save and publish", [
      el("p", {className:"note", textContent:"1. Make your changes in any section.\n2. Use the preview buttons to check them.\n3. Press Save (top right, or inside Place images).\n4. Upload that data.js to your host, replacing the old one."})
    ])
  ];
}
function textsPanel(){
  return [
    group("Login page text", [sfield("Browser tab name", "pageTitle"), sfield("Big heading on the left", "loginTitle"), sfield("Sentence under the heading", "loginText"), sfield("Title above the boxes", "panelTitle"), sfield("Username box label", "userLabel"), sfield("Password box label", "pwLabel"), sfield("Text inside the empty password box (empty = the label)", "pwPlaceholder"), sfield("Unlock button", "loginButton"), sfield("Show password button", "showText"), sfield("Hide password button", "hideText")]),
    group("VIP page text", [sfield("Default big heading", "vipTitle", "Each page can use its own heading instead."), sfield("Code heading", "codeHeading"), sfield("Copy button", "copyButton"), sfield("Information heading", "infoHeading"), sfield("Gallery heading", "galleryHeading"), sfield("Empty picture text", "emptyImage"), sfield("Lock link", "lockLink"), sfield("Back to owner panel button (previews)", "previewBack")]),
    group("Preview buttons text", [sfield("Preview button on the login page", "previewBtn"), sfield("Search box text", "previewSearch"), sfield("When nothing matches the search", "previewNone"), sfield("When there are no previews yet", "previewEmpty"), sfield("Bar text for visitors", "pvNote"), sfield("Bar text for the owner", "pvNoteOwner"), sfield("Back to login button", "pvBackLogin"), sfield("Back to my page button (when a logged-in visitor looks at another page)", "pvBackHome"), sfield("Show gallery button", "pvShowGal"), sfield("Hide gallery button", "pvHideGal"), sfield("Play song button", "pvPlay"), sfield("Pause song button", "pvPause"), sfield("Text when a page has no song", "pvNoSong")]),
    group("Messages and small buttons", [sfield("Wrong password message", "errorText"), sfield("While checking the password", "checkingText"), sfield("Message when the page is not on https", "secureText"), sfield("After copying the code", "copiedText"), sfield("If copying fails", "copyFailText"), sfield("Sound on button", "soundOn"), sfield("Sound off button", "soundOff"), sfield("Play music button", "playMusic"), sfield("Pause music button", "pauseMusic")])
  ];
}
function lookPanel(){
  return [
    donateGroup(),
    ownerBtnGroup(),
    seasonGroup(),
    ...siteLookGroups(),
    fxGroup(ADMIN.site, "loginFx", "Login page effects"),
    group("Logo and name", [
      toggle("Show the small name at the top", "showBrand"), sfield("Small name at the top", "brand"),
      imgField("Logo (replaces the star; also used as the browser tab icon)", () => ADMIN.site.logo, v => ADMIN.site.logo = v, {max:256, q:.9})
    ]),
    group("What is shown", [toggle("Show the falling characters on the VIP page", "rain"), toggle("Show the falling characters on the login page too", "rainLogin"), toggle("Show the gallery", "showGallery"), toggle("Let anyone preview page images and songs from the login page (no password)", "pagePreviews"), toggle("Hide empty picture slots (no 'coming soon' boxes)", "hideEmpty"), toggle("Show the show/hide password button", "showEye"), toggle("Glow on headings and buttons", "glow"), toggle("Play sounds (visitors get a Sound on/off button)", "sound")]),
    group("Font, sizes and style", [
      selectField("Font", "font", FONT_LABELS),
      slider("Page width", "pageWidth", 480, 1400, 10, " px"), slider("Login panel width", "loginWidth", 320, 900, 20, " px"),
      slider("Space inside windows", "padding", 8, 56, 2, " px"), slider("Corner roundness", "roundness", 0, 32, 1, " px"),
      slider("Text size (16 and 24 look sharpest with the pixel font)", "textSize", 14, 24, 1, " px"),
      slider("Window see-through (higher = more solid)", "cardOpacity", 0, 100, 2, " %"), slider("Window blur", "blur", 0, 30, 1, " px")
    ]),
    group("Background picture", [
      imgField("Picture behind everything (empty = plain color)", () => ADMIN.site.bgImage, v => ADMIN.site.bgImage = v, {wide:true, max:1600, q:.7}),
      slider("How much the page color covers the picture", "bgDim", 0, 95, 5, " %")
    ])
  ];
}
function rainPanel(){
  return [group("Falling characters", [
    toggle("Show the falling characters on the VIP page", "rain"), toggle("Show the falling characters on the login page too", "rainLogin"),
    sfield("Characters that fall", "rainChars", "Any letters, symbols or emojis. Default is the digits 0-9."),
    slider("Character size", "rainSize", 10, 32, 1, " px"), slider("Speed (lower number = faster)", "rainSpeed", 30, 150, 5, " ms"), slider("Visibility", "rainOpacity", 5, 100, 5, " %")
  ]), group("Falling characters color", [
    colorRow("Falling characters color", () => ADMIN.site.rainColor, v => ADMIN.site.rainColor = v || DEFAULT_SITE.rainColor, () => ADMIN.site.rainColor || DEFAULT_SITE.rainColor, "Original")
  ])];
}
function soundPanel(){
  return [group("Music", [
    songField("Song on the login page", () => ADMIN.site.song || "", v => ADMIN.site.song = v),
    el("p", {className:"note", textContent:"Pages without their own song play this one. Each page has its own song field in the Pages section. Visitors get a Play/Pause music button."})
  ]), soundsGroup()];
}

/* ---------- owner panel: place images anywhere ---------- */
let LAY_T = "login";
function placePanel(){
  if(LAY_T !== "login" && !ADMIN.pages[Number(LAY_T)]) LAY_T = "login";
  const isLogin = LAY_T === "login", page = isLogin ? null : ADMIN.pages[Number(LAY_T)];
  const list = isLogin ? ADMIN.site.loginLayers : page.layers;
  let SEL = null, drag = null;

  const tabs = el("div", {className:"subtabs span2"});
  [["login", "Login page"], ...ADMIN.pages.map((p, i) => [String(i), "VIP page " + (i + 1)])].forEach(([k, t]) => {
    const b = el("button", {type:"button", className:"chip" + (k === LAY_T ? " primary" : ""), textContent:t});
    b.addEventListener("click", () => { LAY_T = k; renderPanel(); });
    tabs.append(b);
  });

  const cv = el("div", {className:"pcv"}), back = el("div", {className:"lay"}), mock = el("div", {className:"lay pmock"}), front = el("div", {className:"lay"});
  const selb = el("div", {className:"selbox", hidden:true}), handle = el("div", {className:"selh", title:"Drag to resize (hold Shift to keep the shape)"}),
    hE = el("div", {className:"selh e", title:"Drag to change the width"}), hS = el("div", {className:"selh s", title:"Drag to change the height"});
  selb.append(handle, hE, hS); cv.append(back, mock, front, selb);
  const strip = el("div", {className:"pbar"}), ctl = el("div"), imgs = new Map();
  const pick = el("input", {type:"file", accept:"image/*", multiple:true, hidden:true});
  const get = () => list.find(l => l.id === SEL);

  function skin(){
    const t = themeOf(ADMIN.site, page ? page.colors : null), op = clamp(Number(t.cardOpacity), 0, 100) / 100, bgs = [];
    if(t.bgImage){ const d = rgba(t.bg, clamp(Number(t.bgDim), 0, 100) / 100); bgs.push("linear-gradient(" + d + "," + d + ")", 'url("' + t.bgImage + '") center/cover no-repeat'); }
    bgs.push("radial-gradient(60% 50% at 85% 0%," + rgba(t.accent, .28) + ",transparent 60%)", "radial-gradient(50% 45% at 0% 100%," + rgba(t.accent2, .3) + ",transparent 60%)", t.bg);
    cv.style.background = bgs.join(",");
    mock.replaceChildren();
    const mk = (cls, css, txt) => { const d = el("div", {className:"mk " + cls}, [el("span", {textContent:txt})]); Object.assign(d.style, css); mock.append(d); };
    if(isLogin){
      const w = Math.min(90, ADMIN.site.loginWidth / 14.4);
      mk("mkp", {left:(100 - w) + "%", top:"0", width:w + "%", height:"100%", background:rgba(t.card, op * .5)}, "Login panel (glass)");
      mk("", {left:"4%", bottom:"8%", width:"34%", height:"20%"}, "Title and text");
    } else {
      const bg = rgba(t.card, op * .5);
      mk("", {left:"6%", top:"7%", width:"88%", height:"28%", background:bg}, "Top banner");
      mk("", {left:"6%", top:"38%", width:"42%", height:"22%", background:bg}, "Code");
      mk("", {left:"52%", top:"38%", width:"42%", height:"22%", background:bg}, "Information");
      mk("", {left:"6%", top:"63%", width:"88%", height:"30%", background:bg}, "Gallery");
    }
  }
  function syncSel(){
    const l = get(), i = l && imgs.get(l.id);
    if(!i){ selb.hidden = true; return; }
    selb.hidden = false; const s = selb.style;
    s.left = i.offsetLeft + "px"; s.top = i.offsetTop + "px"; s.width = i.offsetWidth + "px"; s.height = i.offsetHeight + "px";
    s.transform = l.r ? "rotate(" + l.r + "deg)" : "none";
  }
  function build(){
    back.replaceChildren(); front.replaceChildren(); imgs.clear();
    list.forEach(l => {
      const i = layerEl(l); i.dataset.id = l.id; i.addEventListener("load", syncSel);
      imgs.set(l.id, i); (l.front ? front : back).append(i);
    });
    syncSel();
  }
  function drawStrip(){
    strip.replaceChildren();
    list.forEach((l, i) => {
      const b = el("button", {type:"button", className:"lthumb" + (l.id === SEL ? " on" : ""), title:"Image " + (i + 1)});
      b.append(el("img", {src:l.src, alt:"Image " + (i + 1)}));
      b.addEventListener("click", () => select(l.id)); strip.append(b);
    });
    if(!list.length) strip.append(el("span", {className:"note", textContent:"No images here yet. Press Add image, or drop pictures onto the preview."}));
  }
  function select(id){ SEL = id; syncSel(); drawStrip(); drawCtl(); }
  function refresh(){ build(); drawStrip(); drawCtl(); }
  function bump(d){
    const l = get(); if(!l) return;
    const i = list.indexOf(l); let j = i + d;
    while(j >= 0 && j < list.length && list[j].front !== l.front) j += d;
    if(j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]]; touch(); refresh();
  }
  async function addFiles(fl, px, py){
    const arr = [...fl].filter(f => /^image\//.test(f.type));
    if(!arr.length){ msg("Please choose an image file."); return; }
    for(const f of arr){
      try{
        const src = await readImage(f, 1600, .82), k = list.length;
        const l = normLayer({src, x:px != null ? px - 15 : 30 + k * 2, y:py != null ? py - 10 : 22 + k * 2, w:30});
        list.push(l); SEL = l.id; touch();
      } catch(e){ msg(e.message || "Could not read that image."); }
    }
    refresh();
  }
  function drawCtl(){
    ctl.replaceChildren(); const l = get();
    if(!l){
      ctl.append(el("p", {className:"note", textContent:"Click an image on the preview (or a small picture above) to edit it. Drag it to move it. Pull the round dot to make it bigger or smaller."}));
      return;
    }
    const apply = () => { geom(imgs.get(l.id), l); syncSel(); touch(); };
    const sl = (label, key, min, max, step, unit) => {
      const cur = key === "h" && !l.h ? r1(clamp(imgs.get(l.id).offsetHeight / cv.clientHeight * 100, 1, 400)) : l[key];
      const out = el("span", {textContent:cur + unit}), r = el("input", {type:"range", min, max, step, value:cur});
      r.addEventListener("input", () => { l[key] = Number(r.value); out.textContent = r.value + unit; apply(); });
      return el("label", {className:"field"}, [el("span", {textContent:label}), r, out]);
    };
    const tg = (label, key) => {
      const cb = el("input", {type:"checkbox", checked:!!l[key]});
      cb.addEventListener("change", () => { l[key] = cb.checked; touch(); build(); });
      return el("label", {className:"field check"}, [cb, el("span", {textContent:label})]);
    };
    const fields = [sl("Left to right", "x", -100, 200, .5, " %"), sl("Top to bottom", "y", -100, 200, .5, " %"), sl("Width", "w", 1, 400, .5, " %"), sl("Height", "h", 1, 400, .5, " %")];
    fields.push(sl("See-through (lower = more see-through)", "o", 0, 100, 1, " %"), sl("Turn", "r", -180, 180, 1, "°"), sl("Round the corners (50 = circle)", "rad", 0, 50, 1, " %"));
    const one = el("input", {type:"file", accept:"image/*", hidden:true});
    one.addEventListener("change", async () => {
      if(one.files[0]){ try{ l.src = await readImage(one.files[0], 1600, .82); touch(); refresh(); } catch(e){ msg(e.message || "Could not read that image."); } }
      one.value = "";
    });
    let armed = false;
    const del = button("Delete image", "ghost danger", () => {
      if(!armed){ armed = true; del.textContent = "Tap again to delete"; return; }
      list.splice(list.indexOf(l), 1); SEL = null; touch(); refresh();
    });
    const fitSel = el("select", {}, [["cover", "Crop to fill the box"], ["fill", "Stretch to fill the box"], ["contain", "Show the whole picture"]].map(([v, t]) => el("option", {value:v, textContent:t, selected:l.fit === v})));
    fitSel.addEventListener("change", () => { l.fit = fitSel.value; apply(); });
    ctl.append(
      el("div", {className:"lctl"}, fields),
      el("label", {className:"field"}, [el("span", {textContent:"When width and height are changed separately, the picture should:"}), fitSel]),
      tg("Show it in front of the login panel / page content", "front"),
      tg("Hide it on phones", "nm"),
      el("div", {className:"pbar"}, [
        button("Center", "ghost", () => {
          const i = imgs.get(l.id), hh = l.h || (i.offsetHeight / cv.clientHeight * 100);
          l.x = r1((100 - l.w) / 2); l.y = r1((100 - hh) / 2); touch(); refresh();
        }),
        button("Fill the whole screen", "ghost", () => { Object.assign(l, {x:0, y:0, w:100, h:100, r:0, rad:0}); touch(); refresh(); }),
        ...(l.h ? [button("Original shape", "ghost", () => { l.h = 0; touch(); refresh(); })] : []),
        button("Bring forward", "ghost", () => bump(1)), button("Send back", "ghost", () => bump(-1)),
        button("Duplicate", "ghost", () => { const c = normLayer({...l, id:"", x:l.x + 3, y:l.y + 3}); list.splice(list.indexOf(l) + 1, 0, c); SEL = c.id; touch(); refresh(); }),
        button("Replace picture", "ghost", () => one.click()), one, del
      ])
    );
  }

  cv.addEventListener("pointerdown", e => {
    if(e.button > 0) return;
    const rect = cv.getBoundingClientRect();
    if(e.target === handle || e.target === hE || e.target === hS){
      const l = get(); if(!l) return;
      const im = imgs.get(l.id);
      if(!l.h) l.h = r1(clamp(im.offsetHeight / cv.clientHeight * 100, 1, 400));
      drag = {k:"size", axis:e.target === hE ? "x" : e.target === hS ? "y" : "xy", sx:e.clientX, sy:e.clientY, w:l.w, h:l.h, rect};
    } else {
      const i = e.target.closest && e.target.closest(".li");
      if(!i){ select(null); return; }
      select(i.dataset.id); const l = get();
      drag = {k:"move", sx:e.clientX, sy:e.clientY, x:l.x, y:l.y, rect};
    }
    cv.setPointerCapture(e.pointerId); e.preventDefault();
  });
  cv.addEventListener("pointermove", e => {
    if(!drag) return;
    const l = get(); if(!l){ drag = null; return; }
    const dx = (e.clientX - drag.sx) / drag.rect.width * 100, dy = (e.clientY - drag.sy) / drag.rect.height * 100;
    if(drag.k === "move"){ l.x = r1(clamp(drag.x + dx, -100, 200)); l.y = r1(clamp(drag.y + dy, -100, 200)); }
    else {
      let nw = drag.w, nh = drag.h;
      if(drag.axis !== "y") nw = clamp(drag.w + dx, 1, 400);
      if(drag.axis !== "x") nh = clamp(drag.h + dy, 1, 400);
      if(drag.axis === "xy" && e.shiftKey){ const f = Math.max(nw / drag.w, nh / drag.h); nw = clamp(drag.w * f, 1, 400); nh = clamp(drag.h * f, 1, 400); }
      l.w = r1(nw); l.h = r1(nh);
    }
    geom(imgs.get(l.id), l); syncSel(); touch();
  });
  const endDrag = () => { if(drag){ drag = null; drawCtl(); } };
  cv.addEventListener("pointerup", endDrag); cv.addEventListener("pointercancel", endDrag);
  cv.addEventListener("dragover", e => e.preventDefault());
  cv.addEventListener("drop", e => {
    e.preventDefault(); const r = cv.getBoundingClientRect();
    addFiles(e.dataTransfer.files, (e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
  });
  pick.addEventListener("change", () => { addFiles(pick.files); pick.value = ""; });
  if(window.ResizeObserver) new ResizeObserver(syncSel).observe(cv);

  const saveRow = () => el("div", {className:"savebar"}, [button("Save changes (keeps it forever)", "", () => exportPage("save")), button("Download a copy", "", () => exportPage("download"))]);
  skin(); build(); drawStrip(); drawCtl();
  return [tabs, group("Place images on the " + (isLogin ? "login page" : "VIP page " + (Number(LAY_T) + 1)), [
    el("p", {className:"note", textContent:"This is a small copy of the page. Add any picture, drag it where you want it and resize it. Dashed boxes show where the text and windows sit. Pictures marked \"in front\" cover the window, the others sit behind it (the glass blurs them). Phones show a single column, so use \"Hide on phones\" for big decorations."}),
    el("div", {className:"pbar"}, [button("Add image", "", () => pick.click()), pick, button("Save changes (keeps it forever)", "", () => exportPage("save")), button("Download a copy", "", () => exportPage("download"))]),
    cv, strip, ctl,
    el("p", {className:"note savenote", textContent:"Save writes the pictures into your data.js for good (Download gives you a copy). Upload that file to your host and they stay exactly like this for everyone."}),
    saveRow()
  ], true)];
}

function pageColorTheme(p){ return themeOf(ADMIN.site, p.colors); }
function pagesPanel(){
  const out = [], pages = ADMIN.pages;
  if(PAGE_I >= pages.length) PAGE_I = Math.max(0, pages.length - 1);
  const bar = el("div", {className:"subtabs span2"});
  let curBtn = null;
  const label = (p, i) => "Page " + (i + 1) + (p.pw ? " - " + p.pw : "");
  pages.forEach((p, i) => {
    const b = el("button", {type:"button", className:"chip" + (i === PAGE_I ? " primary" : ""), textContent:label(p, i)});
    b.addEventListener("click", () => { PAGE_I = i; renderPanel(); });
    if(i === PAGE_I) curBtn = b;
    bar.append(b);
  });
  const add = el("button", {type:"button", className:"chip dark", textContent:"+ Add page"});
  add.addEventListener("click", () => { pages.push(normPage({pw:"", title:"Welcome", gallery:["", "", ""]})); PAGE_I = pages.length - 1; touch(); renderPanel(); });
  bar.append(add); out.push(bar);
  if(!pages.length){ out.push(group("No pages yet", [el("p", {className:"note", textContent:"Press + Add page to create your first VIP page."})], true)); return out; }
  const idx = PAGE_I, p = pages[idx];
  out.push(group("Access and text", [
    field("Username (visitors type this with the password; empty = any username works)", p.user, v => p.user = v),
    field("Preview button name on the login page (empty = the username above)", p.label, v => p.label = v),
    field("Password (visitors type this to reach this page)", p.pw, v => { p.pw = v; if(curBtn) curBtn.textContent = label(p, idx); }),
    field("Big heading (empty = the site default)", p.heading, v => p.heading = v),
    field("Welcome line under the heading", p.title, v => p.title = v),
    field("Code (empty = the code box is hidden)", p.code, v => p.code = v),
    field("Information (empty = the information box is hidden)", p.info, v => p.info = v, true),
    field("Code heading (empty = site default)", p.codeHeading, v => p.codeHeading = v),
    field("Information heading (empty = site default)", p.infoHeading, v => p.infoHeading = v),
    field("Gallery heading (empty = site default)", p.galleryHeading, v => p.galleryHeading = v)
  ]));
  out.push(fxGroup(p, "fx", "Effects for this page"));
  const imgs = [el("p", {className:"note", textContent:"Want to put an image anywhere on this page? Use the Place images section."}), imgField("Top image", () => p.image, v => p.image = v, {wide:true}), sizeControls(() => p.heroSz, v => p.heroSz = v)];
  p.gallery.forEach((_, g) => imgs.push(imgField("Gallery image " + (g + 1), () => p.gallery[g], v => p.gallery[g] = v, {
    extra:[button("Delete this slot", "ghost danger", () => { p.gallery.splice(g, 1); p.gallerySz.splice(g, 1); touch(); renderPanel(); })]
  }), sizeControls(() => p.gallerySz[g], v => { p.gallerySz[g] = v; })));
  imgs.push(el("div", {className:"pbar"}, [button("Add gallery slot", "ghost", () => { p.gallery.push(""); p.gallerySz.push(null); touch(); renderPanel(); })]));
  out.push(group("Images", imgs));
  out.push(...pageProfileGroups(p));
  const cols = COLOR_KEYS.map(([key, lab]) => colorRow(lab, () => p.colors[key], v => { if(v) p.colors[key] = v; else delete p.colors[key]; }, () => ADMIN.site[key] || DEFAULT_SITE[key], "Use site color"));
  out.push(group("Colors for this page only", [...cols, contrastBox(() => pageColorTheme(p))]));
  let armed = false;
  const del = button("Delete page", "ghost danger", () => {
    if(!armed){ armed = true; del.textContent = "Tap again to delete"; return; }
    pages.splice(idx, 1); touch(); renderPanel();
  });
  const move = d => () => { const j = idx + d; if(j < 0 || j >= pages.length) return; [pages[idx], pages[j]] = [pages[j], pages[idx]]; PAGE_I = j; touch(); renderPanel(); };
  out.push(group("Song and actions", [
    songField("Song for this page", () => p.song || "", v => p.song = v),
    el("div", {className:"pbar"}, [
      button("Preview", "", () => { ADMIN.scroll = scrollY; PREVIEW = true; CUR = ADMIN.site; showVip(p, true); }),
      button("Move left", "ghost", move(-1)), button("Move right", "ghost", move(1)),
      button("Duplicate", "ghost", () => { const c = clone(p); c.pw = ""; c.user = ""; pages.splice(idx + 1, 0, c); PAGE_I = idx + 1; touch(); renderPanel(); }),
      del
    ])
  ]));
  return out;
}
/* ---------- owner panel: global windows ---------- */
let GSUB = "windows";
function otoggle(label, obj, key){
  const cb = el("input", {type:"checkbox", checked:!!obj[key]});
  cb.addEventListener("change", () => { obj[key] = cb.checked; touch(); });
  return el("label", {className:"field check"}, [cb, el("span", {textContent:label})]);
}
function oselect(label, obj, key, opts){
  const sel = el("select");
  Object.entries(opts).forEach(([v, t]) => sel.append(el("option", {value:v, textContent:t})));
  sel.value = obj[key]; sel.addEventListener("change", () => { obj[key] = sel.value; touch(); });
  return el("label", {className:"field"}, [el("span", {textContent:label}), sel]);
}
function todayText(){ try{ return new Date().toLocaleDateString(undefined, {year:"numeric", month:"short", day:"numeric"}); } catch(e){ return ""; } }
function moveItem(list, i, d){ const j = i + d; if(j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; touch(); renderPanel(); }
function armedDelete(label, fn){
  let armed = false;
  const b = button(label, "ghost danger", () => { if(!armed){ armed = true; b.textContent = "Tap again to delete"; return; } fn(); });
  return b;
}
function previewGlobals(tab){
  if(!ADMIN.pages.length){ msg("Add at least one VIP page first (Pages section). The global windows appear inside the VIP pages."); return; }
  const p = ADMIN.pages[Math.min(PAGE_I, ADMIN.pages.length - 1)];
  ADMIN.scroll = scrollY; PREVIEW = true; CUR = ADMIN.site; GOPEN = tab || null; showVip(p, true);
}
function windowsAdmin(G){
  const out = [];
  out.push(group("Global windows", [
    el("p", {className:"note", textContent:"These windows are the same on every VIP page, so you can talk to everyone from here. They use the colors of the page they appear on: if a page has its own colors, the windows change with it. A window can sit under the page content on every page, or get its own tab at the top. Windows marked for the login page are also shown there to everyone, without a password."}),
    field("Name of the first tab (the normal page). It shows only when something has its own tab.", G.homeLabel, v => G.homeLabel = v),
    el("div", {className:"pbar"}, [button("Add window", "", () => { G.windows.push(normWin({title:"New window", where:"home", login:true})); touch(); renderPanel(); }), button("Preview as a visitor", "ghost", () => previewGlobals())]),
    el("p", {className:"note", textContent:"Press Save (top right) and upload the new data.js to your host. Until then only you can see these changes."})
  ], true));
  if(!G.windows.length) out.push(group("No windows yet", [el("p", {className:"note", textContent:"Press Add window to make your first one. Write anything: a message, rules, news, a link."})]));
  G.windows.forEach((w, i) => out.push(group("Window " + (i + 1) + (w.title ? " - " + w.title : ""), [
    otoggle("Show this window", w, "show"),
    oselect("Where it appears (after login)", w, "where", {home:"Under the page content, on every page", tab:"In its own tab"}),
    otoggle("Also show it on the login page (PUBLIC: anyone can read it, no password)", w, "login"),
    field("Title", w.title, v => w.title = v),
    field("Text", w.text, v => w.text = v, true),
    imgField("Picture (optional)", () => w.image, v => w.image = v, {wide:true, max:900, q:.8}),
    field("Button text (optional)", w.btnText, v => w.btnText = v),
    field("Button link (starts with https://)", w.btnUrl, v => w.btnUrl = v),
    el("div", {className:"pbar"}, [
      button("Preview", "", () => previewGlobals(w.where === "tab" ? "w:" + w.id : null)),
      button("Move up", "ghost", () => moveItem(G.windows, i, -1)), button("Move down", "ghost", () => moveItem(G.windows, i, 1)),
      button("Duplicate", "ghost", () => { G.windows.splice(i + 1, 0, normWin({...w, id:""})); touch(); renderPanel(); }),
      armedDelete("Delete window", () => { G.windows.splice(i, 1); touch(); renderPanel(); })
    ])
  ])));
  return out;
}
function updatesAdmin(G){
  const U = G.updates, out = [];
  out.push(group("Update page", [
    el("p", {className:"note", textContent:"A page inside every VIP page, with its own tab. It shows whatever you type here, the same for everyone. The newest update goes on top. The tab appears once there is some text or at least one update."}),
    otoggle("Show the update page", U, "enabled"),
    field("Name of the tab", U.tabLabel, v => U.tabLabel = v),
    field("Title at the top of the page", U.heading, v => U.heading = v),
    field("Text under the title (optional)", U.intro, v => U.intro = v, true),
        imgField("Update log picture (optional)", () => U.image, v => U.image = v, {max:600, q:.8}),
    el("div", {className:"pbar"}, [button("Add update", "", () => { U.posts.unshift(normPost({date:todayText()})); touch(); renderPanel(); }), button("Preview as a visitor", "ghost", () => previewGlobals("updates"))])
  ], true));
  const L = U.look;
  const pick = ([k, label]) => el("label", {className:"note", style:"display:block"}, [el("input", {type:"color", value:L[k], oninput:e => { L[k] = e.target.value; touch(); }}), " " + label]);
  out.push(group("Colours of the update page", [...UL_COLORS.map(pick),
    el("div", {className:"pbar"}, [button("Reset colours", "ghost", () => { UL_COLORS.forEach(([k, , d]) => L[k] = d); touch(); renderPanel(); })])
  ], true));
  out.push(group("Words and panels", [
    ...UL_TEXTS.map(([k, label]) => field(label, L[k], v => L[k] = v)),
    field("Text size (10 to 24)", String(L.size), v => L.size = v),
    otoggle("Show the status panel", L, "showStatus"),
    field("Extra status lines, one per line (like mood: happy)", L.rows, v => L.rows = v, true)
  ], true));
  out.push(group("Effects and animations (tick the ones you want)", [
    ...UL_FX.map(([k, label]) => el("label", {className:"note", style:"display:block"}, [el("input", {type:"checkbox", checked:L.fx.includes(k), onchange:e => { L.fx = e.target.checked ? [...L.fx, k] : L.fx.filter(x => x !== k); touch(); }}), " " + label])),
    field("Animation speed (0.25 slow, 1 normal, 3 fast)", String(L.speed), v => L.speed = v),
    el("div", {className:"pbar"}, [button("Turn all effects off", "ghost", () => { L.fx = []; touch(); renderPanel(); })])
  ], true));
  out.push(group("Textures", [
    oselect("Texture", L, "tex", UL_TEX),
    oselect("Put it on", L, "texWhere", UL_WHERE),
    field("Texture strength (0 to 100)", String(L.texStrength), v => L.texStrength = v),
    imgField("My own texture (choose \"My own picture\" above)", () => L.texImg, v => L.texImg = v, {max:600, q:.8})
  ], true));
  out.push(group("Notes", [
    otoggle("Also show the notes on the first tab of every VIP page", U, "notesEverywhere"),
    el("div", {className:"pbar"}, [button("Add note", "", () => { U.notes.push({title:"", text:""}); touch(); renderPanel(); }), button("Preview notes", "ghost", () => previewGlobals("updates"))])
  ], true));
  U.notes.forEach((n, i) => out.push(group("Note " + (i + 1) + (n.title ? " - " + n.title : ""), [
    field("Title", n.title, v => n.title = v),
    field("Text", n.text, v => n.text = v, true),
    el("div", {className:"pbar"}, [
      button("Move up", "ghost", () => moveItem(U.notes, i, -1)), button("Move down", "ghost", () => moveItem(U.notes, i, 1)),
      armedDelete("Delete note", () => { U.notes.splice(i, 1); touch(); renderPanel(); })
    ])
  ])));
  if(!U.posts.length) out.push(group("No updates yet", [el("p", {className:"note", textContent:"Press Add update, then write your message. Each update is its own window on the update page."})]));
  U.posts.forEach((p, i) => out.push(group("Update " + (i + 1) + (p.title ? " - " + p.title : ""), [
    field("Date (any text you like)", p.date, v => p.date = v),
    field("Title", p.title, v => p.title = v),
    field("Text", p.text, v => p.text = v, true),
    el("div", {className:"pbar"}, [
      button("Move up", "ghost", () => moveItem(U.posts, i, -1)), button("Move down", "ghost", () => moveItem(U.posts, i, 1)),
      armedDelete("Delete update", () => { U.posts.splice(i, 1); touch(); renderPanel(); })
    ])
  ])));
  return out;
}
function profileGroups(P, own, copyAll){
  const out = [group(own ? "Profile card for this page" : "Default profile card", [
    el("p", {className:"note", textContent:own ? "Give this page its own profile page. If this is off, the page uses the default card from the Global windows section, when that one is on." : "Used on every page that does not have its own card. Each page can have its own card in the Pages section."}),
    otoggle(own ? "Use my own card on this page" : "Show the default card", P, "enabled"),
    oselect("Where it appears", P, "where", {tab:"In its own tab", home:"Under the page content"}),
    field("Name of the tab", P.tabLabel, v => P.tabLabel = v),
    field("Quote at the very top (optional)", P.quote, v => P.quote = v),
    field("Small job or role above the name (like Illustrator)", P.role, v => P.role = v),
    field("Name", P.name, v => P.name = v),
    field("Short line under the name tag", P.tagline, v => P.tagline = v),
    imgField("Picture (in the frame)", () => P.avatar, v => P.avatar = v, {max:480, q:.85}),
    imgField("Banner (behind the menu)", () => P.banner, v => P.banner = v, {wide:true, max:1000, q:.8}),
    imgField("Sticker or QR picture (right side)", () => P.sticker, v => P.sticker = v, {max:420, q:.9}),
    imgField("Background behind everything (optional)", () => P.bg, v => P.bg = v, {wide:true, max:1400, q:.7}),
    field("Title above the bio", P.aboutTitle, v => P.aboutTitle = v),
    field("Bio (the Home text)", P.bio, v => P.bio = v, true),
    field("Chat bubbles, one per line (like HELLO, LOVE)", P.bubbles, v => P.bubbles = v, true),
    field("Button text (optional)", P.btnText, v => P.btnText = v),
    field("Button link (starts with https://)", P.btnUrl, v => P.btnUrl = v),
    el("div", {className:"pbar"}, [button("Preview as a visitor", "", () => { if(own) copyAll && copyAll("preview"); else previewGlobals(P.where === "tab" ? "profile" : null); }),
      ...(own && copyAll ? [button("Copy this card to every page", "ghost", () => copyAll("all"))] : [])])
  ], !own)];
  out.push(group(own ? "Menu pages on this card" : "Menu pages on the default card", [
    el("p", {className:"note", textContent:"Each page here adds a link in the menu on the banner (Home is always first). Visitors click it and its text replaces the middle column. Examples: About, Interests, Boundaries."}),
    ...P.sections.map((s, i) => el("div", {className:"notegrid"}, [
      field("Menu name", s.title, v => s.title = v), field("Text", s.text, v => s.text = v, true),
      button("Up", "ghost", () => moveItem(P.sections, i, -1)), button("Down", "ghost", () => moveItem(P.sections, i, 1)),
      button("Delete", "ghost danger", () => { P.sections.splice(i, 1); touch(); renderPanel(); })
    ])),
    el("div", {className:"pbar"}, [button("Add menu page", "ghost", () => { P.sections.push({title:"", text:""}); touch(); renderPanel(); })])
  ], !own));
  out.push(group(own ? "Link buttons on this page's card" : "Link buttons on the default card", [
    ...(P.links.length ? [] : [el("p", {className:"note", textContent:"Round buttons under the picture (Discord, Instagram, YouTube...). Each needs a name and a link starting with https://"})]),
    ...P.links.map((l, i) => el("div", {className:"notegrid"}, [
      field("Name", l.label, v => l.label = v), field("Link (https://...)", l.url, v => l.url = v),
      button("Delete", "ghost danger", () => { P.links.splice(i, 1); touch(); renderPanel(); })
    ])),
    el("div", {className:"pbar"}, [button("Add link", "ghost", () => { P.links.push({label:"", url:""}); touch(); renderPanel(); })])
  ], !own));
  out.push(group(own ? "Interests list on this page's card" : "Interests list on the default card", [
    field("Title of the list", P.tagsTitle, v => P.tagsTitle = v),
    ...(P.rows.length ? [] : [el("p", {className:"note", textContent:"Lines under the sticker. Each line has an optional label and a value, like Age - 18 or just a few interests."})]),
    ...P.rows.map((r, i) => el("div", {className:"notegrid"}, [
      field("Label (optional)", r.label, v => r.label = v), field("Value", r.value, v => r.value = v),
      button("Delete", "ghost danger", () => { P.rows.splice(i, 1); touch(); renderPanel(); })
    ])),
    el("div", {className:"pbar"}, [button("Add line", "ghost", () => { P.rows.push({label:"", value:""}); touch(); renderPanel(); })])
  ], !own));
  return out;
}
function profileAdmin(G){ return profileGroups(G.profile, false); }
function pageProfileGroups(p){
  return profileGroups(p.profile, true, mode => {
    if(mode === "all"){ ADMIN.pages.forEach(q => { if(q !== p) q.profile = clone(p.profile); }); touch(); msg("Copied this card to every page. Change each name or picture in that page's own section."); return; }
    ADMIN.scroll = scrollY; PREVIEW = true; CUR = ADMIN.site; GOPEN = p.profile.where === "tab" ? "profile" : null; showVip(p, true);
  });
}
function globalsPanel(){
  const G = ADMIN.globals, out = [], bar = el("div", {className:"subtabs span2"});
  [["windows", "Windows"], ["updates", "Update page"], ["profile", "Profile card"]].forEach(([k, t]) => {
    const b = el("button", {type:"button", className:"chip" + (k === GSUB ? " primary" : ""), textContent:t});
    b.addEventListener("click", () => { GSUB = k; renderPanel(); });
    bar.append(b);
  });
  out.push(bar, ...(GSUB === "updates" ? updatesAdmin(G) : GSUB === "profile" ? profileAdmin(G) : windowsAdmin(G)));
  return out;
}
const PANELS = {settings:settingsPanel, texts:textsPanel, look:lookPanel, place:placePanel, colors:() => [colorsGroup()], rain:rainPanel, sound:soundPanel, pages:pagesPanel, globals:globalsPanel};

function renderNav(){
  const nav = $("nav"); nav.replaceChildren();
  TABS.forEach(([id, label]) => {
    const b = el("button", {type:"button", className:"navi" + (id === TAB ? " on" : "")});
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[id] + "</svg>";
    b.append(el("span", {textContent:label}));
    b.addEventListener("click", () => { TAB = id; $("q").value = ""; renderPanel(); scrollTo(0, 0); });
    nav.append(b);
  });
}
function applySearch(){
  const q = $("q").value.trim().toLowerCase();
  document.querySelectorAll("#panel .pc").forEach(c => {
    const fields = c.querySelectorAll(".field");
    const titleHit = !q || c.querySelector("h2").textContent.toLowerCase().includes(q);
    let any = false;
    fields.forEach(f => {
      const inp = f.querySelector("input[type=text],textarea");
      const hit = titleHit || f.textContent.toLowerCase().includes(q) || (inp && inp.value.toLowerCase().includes(q));
      f.hidden = !hit; if(hit) any = true;
    });
    c.hidden = !!q && !titleHit && !any;
  });
  document.querySelectorAll("#panel .tiles,#panel .subtabs").forEach(t => t.hidden = !!q && TAB !== "pages");
}
function renderPanel(){
  renderNav();
  $("secTitle").textContent = TABS.find(t => t[0] === TAB)[1];
  const g = el("div", {className:"pgrid"}); g.append(...PANELS[TAB]());
  $("panel").replaceChildren(g);
  applySearch();
}

function showAdmin(){
  const keep = ADMIN.scroll || 0; ADMIN.scroll = 0;
  PREVIEW = false; ONLY = false; CUR = SITE;
  $("err").textContent = "";
  applyText({...OWNER_SITE, pageTitle:ADMIN.site.pageTitle}); paint(OWNER_SITE); drawLayers([]);
  setStatus(); renderPanel(); view("admin"); scrollTo(0, keep);
}
function backToAdmin(){ if(ADMIN) showAdmin(); else if(HOME) showVip(HOME, false); else lock(); }
function closePick(){ $("pickbox").hidden = true; $("pickbtn").setAttribute("aria-expanded", "false"); }
/* Only these parts of a page are public (the username is shown on the preview buttons). The code, information and passwords stay locked. A page's own profile card is public too, so it can be shown in the login preview. */
function publicOf(p){ const {label, user, heading, image, gallery, heroSz, gallerySz, layers, song, colors, galleryHeading} = p; const out = {label, user, heading, image, gallery, heroSz, gallerySz, layers, song, colors, galleryHeading}; if(p.profile && p.profile.enabled) out.profile = p.profile; return out; }
function previewList(){
  if(CUR.pagePreviews === false) return [];
  return PREVIEW && ADMIN ? ADMIN.pages.map(publicOf) : (VAULT.previews || []);
}
function drawPick(){
  const q = $("pickq").value.trim().toLowerCase();
  const items = previewList().map((p, i) => ({p, name:(p.label || "").trim() || (p.user || "").trim() || p.heading || ("VIP page " + (i + 1))}));
  const hits = items.filter(x => x.name.toLowerCase().includes(q));
  $("picklist").replaceChildren(...hits.map(x => {
    const b = el("button", {type:"button", textContent:x.name});
    b.addEventListener("click", e => { e.stopPropagation(); if(ADMIN) ADMIN.scroll = scrollY; showVip(x.p, true, true); });
    return b;
  }));
  if(!hits.length) $("picklist").textContent = items.length ? CUR.previewNone : CUR.previewEmpty;
}
$("pickbtn").addEventListener("click", () => {
  const open = $("pickbox").hidden; $("pickbox").hidden = !open; $("pickbtn").setAttribute("aria-expanded", String(open));
  if(open){ $("pickq").value = ""; drawPick(); $("pickq").focus(); }
});
$("pickq").addEventListener("input", drawPick);
$("pickbox").addEventListener("keydown", e => { if(e.key === "Escape"){ closePick(); $("pickbtn").focus(); } });
document.addEventListener("click", e => { if(!e.target.closest(".pick")) closePick(); });
$("pvgal").addEventListener("click", () => {
  const g = $("galleryCard"); g.hidden = !g.hidden; $("pvgal").textContent = g.hidden ? CUR.pvShowGal : CUR.pvHideGal;
  if(!g.hidden) g.scrollIntoView({behavior:"smooth", block:"nearest"});
});
$("pvsnd").addEventListener("click", () => { if(!SONG) return; if(SONG.paused) startSong(); else SONG.pause(); });
function previewLogin(){ ADMIN.scroll = scrollY; PREVIEW = true; CUR = ADMIN.site; showLogin(); scrollTo(0, 0); }

let LAST_DL = "";
async function saveFile(name, text){
  LAST_DL = "";
  try{
    const d = window.claude && typeof window.claude.use === "function" && await window.claude.use("downloads");
    if(d){ await d.save({filename:name, data:text}); return; }
  } catch(e){ if(e && e.code === "declined") return; }
  LAST_DL = URL.createObjectURL(new Blob([text], {type:"application/octet-stream"})); /* forces a download instead of opening the page */
  const a = el("a", {href:LAST_DL, download:name});
  document.body.append(a); a.click(); a.remove();
}

/* ---------- save straight to GitHub ---------- */
const GH_KEY = "gh-token";
function ghTarget(){
  let owner = "", repo = "", dirs = location.pathname.split("/").slice(1, -1).filter(Boolean);
  if(location.hostname.endsWith(".github.io")){
    owner = location.hostname.split(".")[0];
    repo = dirs.length ? dirs.shift() : location.hostname;
  } else {
    const t = prompt("GitHub repository (user/repository):");
    if(!t) return null;
    [owner, repo] = t.trim().split("/"); dirs = [];
    if(!owner || !repo) throw new Error("write it as user/repository");
  }
  return {owner, repo, path:[...dirs, "data.js"].join("/")};
}
async function saveToGitHub(text){
  const t = ghTarget(); if(!t) return "";
  let token = ""; try{ token = sessionStorage.getItem(GH_KEY) || ""; }catch(e){}
  if(!token) token = (prompt("Paste your GitHub token (it is only kept while this tab is open):") || "").trim();
  if(!token) return "";
  const url = "https://api.github.com/repos/" + t.owner + "/" + t.repo + "/contents/" + t.path;
  const headers = {Authorization:"Bearer " + token, Accept:"application/vnd.github.object+json"};
  const fail = r => {
    if(r.status === 401 || r.status === 403){ try{ sessionStorage.removeItem(GH_KEY); }catch(e){} return new Error("GitHub rejected the token. Check that it has Contents: Read and write on this repository"); }
    if(r.status === 404) return new Error("GitHub could not find " + t.path + " in " + t.owner + "/" + t.repo + ", or the token has no access to it");
    return new Error("GitHub error " + r.status);
  };
  const cur = await fetch(url, {headers, cache:"no-store"});
  if(!cur.ok) throw fail(cur);
  const sha = (await cur.json()).sha;
  const content = await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result.split(",")[1]); f.onerror = rej; f.readAsDataURL(new Blob([text])); });
  const put = await fetch(url, {method:"PUT", headers, body:JSON.stringify({message:"Update page from owner panel", content, sha})});
  if(!put.ok) throw fail(put);
  try{ sessionStorage.setItem(GH_KEY, token); }catch(e){}
  return "github";
}
let FILE_HANDLE = null;
const setBusy = on => { $("save").disabled = on; $("dl").disabled = on; $("opt").disabled = on; };
/* Save = write straight into the user's own data.js (browsers that allow it). Download = always a normal download. */
async function writeOut(text, mode){
  if(mode === "save") return await saveToGitHub(text);
  await saveFile("data.js", text); return "download";
}
async function exportPage(mode){
  mode = mode === "download" ? "download" : "save";
  const pws = ADMIN.pages.map(p => p.pw.trim()), owner = ADMIN.pw.trim(), ownerU = nu(ADMIN.user), users = ADMIN.pages.map(p => nu(p.user));
  if(!ownerU){ msg("The owner username can't be empty."); return; }
  if(!owner){ msg("The owner password can't be empty."); return; }
  if(pws.some(x => !x)){ msg("Every page needs a password."); return; }
  if(new Set(pws).size !== pws.length || pws.includes(owner)){ msg("Each password must be different, including the owner one."); return; }
  if(!(window.crypto && crypto.subtle)){ msg("Saving needs a secure (https) connection."); return; }
  msg(mode === "save" ? "Locking everything up and saving..." : "Locking everything up..."); setBusy(true);
    if(mode === "save" && ADMIN.site.optAuto !== false){ try{ const r = await optimizeAll(msg); if(r && r.changed) renderPanel(); }catch(e){ /* keep going: saving matters more than shrinking */ } }
  try{
    ADMIN.pw = owner; ADMIN.user = ownerU; ADMIN.pages.forEach((p, i) => { p.pw = p.pw.trim(); p.user = users[i]; });
    const gkBytes = crypto.getRandomValues(new Uint8Array(32)), gk = b64(gkBytes);
    const site = clone(ADMIN.site);
    site.pubWindows = normGlobals(ADMIN.globals).windows.filter(w => w.show && w.login && hasWinBody(w)).map(w => ({...w, where:"home", show:true, login:true}));
    const dP = normGlobals(ADMIN.globals).profile; site.pubProfile = hasProfile({profile:dP}) ? dP : null; /* public on purpose: shown in the login preview */
    const previews = site.pagePreviews === false ? [] : ADMIN.pages.map(publicOf);
    const {media, pack} = mediaTable([site, previews]);
    const gl = await sealG(pack(normGlobals(ADMIN.globals)), gkBytes);
    const pages = await Promise.all(ADMIN.pages.map(({pw, user, ...rest}, i) => seal(pack({...rest, gk}), sec(users[i], pw))));
    const admin = await seal({pws, users, ownerUser:ownerU, gk}, sec(ownerU, owner));
    const json = JSON.stringify({site:pack(site), pages, admin, previews:pack(previews), gl, v:2, pv:2, media}).replace(/</g, "\\u003c");
    const html = "window.VAULT_DATA = " + json + ";\n";
    const where = await writeOut(html, mode);
    if(!where){ msg("Save cancelled. Nothing was changed."); return; }
    VAULT.previews = previews; VAULT.site = site; VAULT.pages = pages; VAULT.admin = admin; VAULT.gl = gl; VAULT.v = 2; VAULT.pv = 2; VAULT.media = media;
    Object.keys(SITE).forEach(k => delete SITE[k]); Object.assign(SITE, clone(site));
    DIRTY = false; setStatus();
    const kb = Math.round(html.length / 1024);
    msg(where === "github" ? "Saved to GitHub. The live page updates in a minute or two; wait before reloading." : "Downloaded a copy of data.js.");
    if(LAST_DL) $("adminMsg").append(" ", el("a", {href:LAST_DL, download:"data.js", textContent:"Nothing downloaded? Tap here."}));
  } catch(e){ msg("Something went wrong while saving (" + ((e && e.message) || "unknown error") + "). Try again, or press Download to get a copy."); }
  finally { setBusy(false); }
}

$("save").addEventListener("click", () => exportPage("save"));
$("dl").addEventListener("click", () => exportPage("download"));
$("opt").addEventListener("click", runOptimize);
$("pvlogin").addEventListener("click", previewLogin);
$("pvback").addEventListener("click", backToAdmin);
$("q").addEventListener("input", applySearch);
let lockArmed = false;
$("lock2").addEventListener("click", () => {
  if(DIRTY && !lockArmed){ lockArmed = true; msg("You have changes that are not saved yet. Press Lock again to throw them away, or press Save first."); return; }
  lockArmed = false; lock();
});
$("admin").addEventListener("input", e => { if(!["q", "pickq"].includes(e.target.id)) touch(); });
addEventListener("beforeunload", e => { if(DIRTY){ e.preventDefault(); e.returnValue = ""; } });

$("copy").addEventListener("click", async () => {
  const text = $("rCode").textContent;
  try{ await navigator.clipboard.writeText(text); $("copy").textContent = CUR.copiedText; SFX.copy(); }
  catch(e){
    try{
      const r = document.createRange(); r.selectNodeContents($("rCode"));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      if(document.execCommand("copy")){ $("copy").textContent = CUR.copiedText; SFX.copy(); } else { $("copy").textContent = CUR.copyFailText; }
    } catch(e2){ $("copy").textContent = CUR.copyFailText; }
  }
  setTimeout(() => { $("copy").textContent = CUR.copyButton; }, 2500);
});

/* ---------- falling characters (transparent canvas: works on any color) ---------- */
const cv = $("rain"), cx = cv.getContext("2d");
let drops = [], raf = 0, last = 0, running = false, rainW = 0;
function sizeRain(){
  cv.width = innerWidth; cv.height = innerHeight; rainW = innerWidth;
  const fs = Math.max(8, Number(TH.rainSize) || 16);
  drops = Array.from({length: Math.ceil(cv.width / fs)}, () => Math.random() * -40);
  cx.clearRect(0, 0, cv.width, cv.height);
}
function step(){
  const fs = Math.max(8, Number(TH.rainSize) || 16), chars = Array.from(TH.rainChars || "0123456789");
  if(!chars.length) return;
  cx.globalCompositeOperation = "destination-out"; cx.fillStyle = "rgba(0,0,0,.14)"; cx.fillRect(0, 0, cv.width, cv.height);
  cx.globalCompositeOperation = "source-over";
  cx.font = fs + "px " + (FONTS[TH.font] || FONTS.dos);
  const hi = lighter(TH.rainColor);
  drops.forEach((y, i) => {
    cx.fillStyle = Math.random() < .08 ? hi : TH.rainColor;
    cx.fillText(chars[Math.floor(Math.random() * chars.length)], i * fs, y * fs);
    drops[i] = (y * fs > cv.height && Math.random() > .975) ? 0 : y + 1;
  });
}
function loop(t){
  if(!running) return;
  raf = requestAnimationFrame(loop);
  if(t - last < (Number(TH.rainSpeed) || 55)) return;
  last = t; step();
}
function startRain(){
  cv.hidden = false; sizeRain();
  if(document.fonts && document.fonts.load) document.fonts.load("16px 'Perfect DOS VGA 437'").catch(() => {});
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){ for(let k = 0; k < 40; k++) step(); return; }
  running = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
}
function stopRain(){ running = false; cancelAnimationFrame(raf); cv.hidden = true; }
addEventListener("resize", () => { if(!cv.hidden && innerWidth !== rainW) sizeRain(); });

/* ---------- wiring ---------- */
$("go").addEventListener("click", tryLogin);
$("pw").addEventListener("keydown", e => { if(e.key === "Enter") tryLogin(); else SFX.key(); });
$("user").addEventListener("keydown", e => { if(e.key === "Enter"){ e.preventDefault(); if($("pw").value) tryLogin(); else $("pw").focus(); } else SFX.key(); });
$("back").addEventListener("click", () => PREVIEW ? backToAdmin() : lock());
$("eye").addEventListener("click", () => {
  $("pw").type = $("pw").type === "password" ? "text" : "password";
  refreshLabels(); $("pw").focus();
});
$("music").addEventListener("click", () => { if(SONG){ MUSIC_OFF = !SONG.paused; if(SONG.paused) startSong(); else SONG.pause(); } });
$("audioPick").addEventListener("change", () => {
  const f = $("audioPick").files[0]; $("audioPick").value = "";
  if(f && audioCb) audioCb(f);
});
$("mute").addEventListener("click", () => { MUTED = !MUTED; refreshLabels(); SFX.click(); });
document.addEventListener("click", e => { if(e.target.closest("button") && !["mute", "music"].includes(e.target.id)) SFX.click(); });


/* ---------- file optimizer: makes songs and pictures smaller ---------- */
/* Songs become MP3 (browser decodes them, a small encoder inside this page re-encodes them). Big pictures become WebP.
   Runs when a song is uploaded, when "Shrink everything now" is pressed, and again on Save (if the option is on).
   Files that were already shrunk are remembered (site.optSeen) so they are never re-encoded twice. */
let LAME = null, OPT_BUSY = false;
const OPT_CACHE = new Map();
const mb = n => (n / 1048576).toFixed(1) + " MB";
const tick = () => new Promise(r => setTimeout(r, 0));
function loadLame(){
  if(LAME) return;
    let L = window.lamejs;
  if(typeof L === "function" && !L.Mp3Encoder){ try{ const r = L(); if(!L.Mp3Encoder && r && r.Mp3Encoder) L = r; }catch(e){} }
  if(!L || !L.Mp3Encoder) throw new Error("The MP3 encoder could not start.");
  LAME = L;
}
const dataBytes = src => unb64(src.slice(src.indexOf(",") + 1));
const fpOf = src => { let h = 0; const t = src.slice(-400) + src.slice(200, 600); for(let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return src.length + ":" + h; };
const optSeen = () => { const S = ADMIN.site; if(!Array.isArray(S.optSeen)) S.optSeen = []; return S.optSeen; };
const markSeen = src => { const a = optSeen(), f = fpOf(src); if(!a.includes(f)){ a.push(f); if(a.length > 300) a.shift(); } };
const isSeen = src => optSeen().includes(fpOf(src));

async function compressAudio(bytes, kbps, onP){
  loadLame();
  const AC = window.AudioContext || window.webkitAudioContext;
  if(!AC) throw new Error("This browser cannot read audio here.");
  let ctx; try{ ctx = new AC({sampleRate:44100}); }catch(e){ ctx = new AC(); }
  let buf;
  try{
    buf = await new Promise((res, rej) => {
      const p = ctx.decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), res, rej);
      if(p && p.catch) p.catch(rej);
    });
  } finally { try{ ctx.close(); }catch(e){} }
  const ch = Math.min(2, buf.numberOfChannels), n = buf.length, rate = Math.round(buf.sampleRate);
  const enc = new LAME.Mp3Encoder(ch, rate, ch === 1 ? Math.min(kbps, 64) : kbps);
  const A = buf.getChannelData(0), B = ch > 1 ? buf.getChannelData(1) : null;
  const to16 = (f, a, b) => { const o = new Int16Array(b - a); for(let i = a; i < b; i++){ const v = Math.max(-1, Math.min(1, f[i])); o[i - a] = v < 0 ? v * 32768 : v * 32767; } return o; };
  const parts = [], step = 1152 * 40;
  const keep = out => { if(out && out.length) parts.push(new Uint8Array(out.buffer, out.byteOffset, out.length)); };
  for(let i = 0, k = 0; i < n; i += step, k++){
    const e = Math.min(n, i + step), l = to16(A, i, e);
    keep(B ? enc.encodeBuffer(l, to16(B, i, e)) : enc.encodeBuffer(l));
    if(k % 6 === 0){ if(onP) onP(i / n); await tick(); }
  }
  keep(enc.flush());
  let size = 0; parts.forEach(p => size += p.length);
  const all = new Uint8Array(size); let o = 0; parts.forEach(p => { all.set(p, o); o += p.length; });
  return all;
}
async function optAudio(src, kbps, onP){
  if(!/^data:audio\//.test(src) || isSeen(src)) return src;
  if(OPT_CACHE.has(src)) return OPT_CACHE.get(src);
  let out = src;
  try{
    const bytes = dataBytes(src), mp3 = await compressAudio(bytes, kbps, onP);
    if(mp3.length < bytes.length * 0.85) out = "data:audio/mpeg;base64," + b64(mp3);
  } catch(e){ OPT_FAIL.push(String(e && e.message || e)); return src; }
  markSeen(out); OPT_CACHE.set(src, out); return out;
}
let OPT_FAIL = [];
function optImage(src){
  return new Promise(res => {
    if(!/^data:image\/(webp|png|jpeg)/.test(src) || src.length < 120000 || isSeen(src)){ res(src); return; }
    if(OPT_CACHE.has(src)){ res(OPT_CACHE.get(src)); return; }
    const im = new Image();
    im.onload = () => {
      try{
        const r = Math.min(1, 1600 / Math.max(im.width, im.height)), c = el("canvas");
        c.width = Math.max(1, Math.round(im.width * r)); c.height = Math.max(1, Math.round(im.height * r));
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        const out = c.toDataURL("image/webp", .8), pick = out.startsWith("data:image/webp") && out.length < src.length * 0.85 ? out : src;
        markSeen(pick); OPT_CACHE.set(src, pick); res(pick);
      } catch(e){ res(src); }
    };
    im.onerror = () => res(src);
    im.src = src;
  });
}
function optTargets(){
  const T = [], S = ADMIN.site, G = ADMIN.globals;
  const add = (kind, get, set) => { const v = get(); if(typeof v === "string" && v.startsWith("data:")) T.push({kind, get, set}); };
  const prof = P => { if(P) ["avatar", "banner", "bg", "sticker"].forEach(k => add("i", () => P[k], v => P[k] = v)); };
  const layers = L => (L || []).forEach(l => add("i", () => l.src, v => l.src = v));
  add("a", () => S.song, v => S.song = v); add("i", () => S.logo, v => S.logo = v); add("i", () => S.bgImage, v => S.bgImage = v); layers(S.loginLayers);
  ADMIN.pages.forEach(p => {
    add("a", () => p.song, v => p.song = v); add("i", () => p.image, v => p.image = v);
    (p.gallery || []).forEach((_, i) => add("i", () => p.gallery[i], v => p.gallery[i] = v));
    layers(p.layers); prof(p.profile);
  });
  if(G){ (G.windows || []).forEach(w => add("i", () => w.image, v => w.image = v)); prof(G.profile); }
  return T;
}
/* Returns {changed, saved, failed}. say(text) shows progress. */
async function optimizeAll(say){
  if(OPT_BUSY) return null;
  OPT_BUSY = true; OPT_FAIL = [];
  let changed = 0, saved = 0;
  try{
    const kbps = [64, 96, 128, 160].includes(Number(ADMIN.site.optKbps)) ? Number(ADMIN.site.optKbps) : 96;
    const T = optTargets();
    for(let i = 0; i < T.length; i++){
      const t = T[i], before = t.get();
      const label = (t.kind === "a" ? "song" : "picture") + " " + (i + 1) + " of " + T.length;
      if(say) say("Shrinking " + label + "...");
      const after = t.kind === "a" ? await optAudio(before, kbps, p => { if(say) say("Shrinking " + label + " (" + Math.round(p * 100) + "%)..."); }) : await optImage(before);
      if(after !== before){ t.set(after); changed++; saved += (before.length - after.length) * 0.75; }
    }
  } finally { OPT_BUSY = false; }
  return {changed, saved, failed:OPT_FAIL.length};
}
async function runOptimize(){
  if(!ADMIN || OPT_BUSY) return;
  setBusy(true);
  try{
    const r = await optimizeAll(msg);
    if(!r) return;
    if(r.changed){ touch(); renderPanel(); msg("Shrunk " + r.changed + " file" + (r.changed === 1 ? "" : "s") + ", about " + mb(r.saved) + " smaller. Press Save to keep it." + (r.failed ? " (" + r.failed + " could not be read by this browser and were left as they are.)" : "")); }
    else msg(r.failed ? "This browser could not read " + r.failed + " file(s), so they were left as they are. Try Chrome or Edge." : "Everything is already small. Nothing to shrink.");
  } catch(e){ msg("Could not shrink the files (" + ((e && e.message) || "unknown error") + "). Nothing was changed."); }
  finally { setBusy(false); }
}
async function optimizeSongFile(file, note){
  const raw = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
  if(ADMIN.site.optAuto === false) return raw;
  const kbps = [64, 96, 128, 160].includes(Number(ADMIN.site.optKbps)) ? Number(ADMIN.site.optKbps) : 96;
  OPT_FAIL = [];
  const show = t => { note.textContent = t; };
  show("Compressing the song...");
  const out = await optAudio(raw, kbps, p => show("Compressing the song... " + Math.round(p * 100) + "%"));
  msg(out !== raw ? "Song compressed from " + mb(raw.length * 0.75) + " to " + mb(out.length * 0.75) + ". Press Save to keep it." : "Song added as it is (this browser could not shrink it, or it was already small).");
  return out;
}
function optGroup(){
  return group("Make the file smaller", [
    el("p", {className:"note", textContent:"Songs and pictures are almost all of the file size. This shrinks them: songs become MP3, big pictures become WebP. It runs by itself when you upload a song and when you press Save. Use the button to shrink everything that is already added."}),
    toggle("Shrink songs and pictures automatically (on upload and on Save)", "optAuto"),
    selectField("Song quality", "optKbps", {"64":"Smallest file (64 kbps)", "96":"Good and small (96 kbps)", "128":"Better sound (128 kbps)", "160":"Best sound (160 kbps)"}),
    el("div", {className:"pbar"}, [button("Shrink everything now", "", runOptimize)])
  ]);
}

showLogin();
