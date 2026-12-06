/* wecom onboarding: working prototype of the sale and SIM activation flows designed in Figma.
   Nothing leaves the browser. Orders are kept in localStorage so the flow survives a reload. */
(() => {
  "use strict";
  const A = "/sale/assets/", AREA = "/personal-area/", app = document.getElementById("app"), layer = document.getElementById("layer");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (id) => document.getElementById(id);
  const digits = (s) => String(s || "").replace(/\D/g, "");
  const fmtNum = (n) => { const d = digits(n); return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : d; };
  const num = (n) => `<span class="num">${esc(fmtNum(n))}</span>`;
  const ils = (n) => `<span class="num">${Number(n).toFixed(2)}</span> ש״ח`;

  /* ---------- plans: cards, prices and terms as published on we-com.co.il, 24.11.2026 ---------- */
  const PDF = "https://we-com.co.il/wp-content/uploads/2026/";
  const TERMS = ["מחיר דקת שיחה יוצאת לאחר סיום הדקות בחבילה: 20 אג׳", "מחיר הודעת SMS יוצאת בארץ לאחר סיום ההודעות בחבילה: 10 אג׳", "מחיר הודעת SMS יוצאת ליעד בינלאומי: 38 אג׳"];
  const EXT = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
  const PLANS = {
    free: { name: "Free", title: "גלישה חופשית 4G", badge: "November Sale", price: 25, after: 32, join: 0, per: "לחודש, בחודשיים הראשונים", note: "מהחודש השלישי 32 ש״ח לחודש. *ההטבה בתוקף עד ה- 30.11.2026", il: ["גלישה חופשית בארץ בדור 4", "3,000 דקות / 3,000 SMS", "ללא דמי חיבור", "ללא עלות סים", "חיבור מיידי ב eSim"], brief: ["גלישה חופשית בארץ בדור 4", "3,000 דקות / 3,000 SMS"],
      more: ["ההטבה בתוקף עד ה- 30.11.2026", "תשלום חודשי – 25 ש״ח לחודש בחודשיים הראשונים, ומהחודש השלישי 32 ש״ח לחודש", "3,000 דקות / 3,000 SMS בישראל", "ללא דמי חיבור", "ללא עלות סים", "גלישה סלולרית בישראל דור 4 (10,000GB בחודש בשימוש אישי, סביר והוגן)", ...TERMS] },
    extra: { name: "Free 5G", title: "גלישה חופשית 5G", badge: "הנמכרת ביותר", price: 35, after: 39, join: 0, per: "לחודש, בחודשיים הראשונים", note: "מהחודש השלישי 39 ש״ח לחודש", il: ["גלישה חופשית בארץ בדור 5", "5,000 דקות / 5,000 SMS", "ללא דמי חיבור", "ללא עלות סים", "חיבור מיידי ב eSim"], brief: ["גלישה חופשית בארץ בדור 5", "5,000 דקות / 5,000 SMS"], link: ["devices", "מכשירים הנתמכים ב-5G"],
      more: ["תשלום חודשי – 35 ש״ח לחודש בחודשיים הראשונים, ומהחודש השלישי 39 ש״ח לחודש", "5,000 דקות / 5,000 SMS בישראל", "ללא דמי חיבור", "ללא עלות סים", "גלישה סלולרית בישראל דור 5 *החבילה מיועדת למכשירים תומכי דור 5 ברשת wecom (10,000GB בחודש בשימוש אישי, סביר והוגן)", ...TERMS, EXT(PDF + "11/wecomFree-5G_Nov2026.pdf", "לעיקרי התוכנית")] },
    global: { name: "Global", title: "חו״ל כלול", price: 49.9, after: 49.9, join: 79.9, per: "לחודש", note: "* דמי הצטרפות חד פעמיים בסך 79.90 ש״ח", il: ["גלישה חופשית בארץ", "3,000 דקות / 3,000 SMS", "חיבור מיידי ב eSim"], abroad: ["5GB גלישה בחו״ל בכל חודש!", "תעריף מוזל בשיחות בחו״ל"], brief: ["גלישה חופשית בארץ", "5GB גלישה בחו״ל בכל חודש!"], link: ["countries", "לרשימת המדינות"],
      more: ["תשלום חודשי 49.90 ש״ח", "3,000 דקות / 3,000 SMS בישראל", "דמי חיבור 79.90 ש״ח", "ללא עלות סים", "גלישה סלולרית בישראל דור 4 (10,000GB בחודש בשימוש אישי, סביר והוגן)", "גלישה סלולרית בחו״ל 5GB בחודש במדינות נבחרות", ...TERMS, "מחירון שיחות והודעות ללקוחות wecom השוהים בחו״ל, לקוחות המנויים לחבילות החו״ל כלול, או לקוחות הרוכשים חבילות גלישה לחו״ל של wecom. נהנים ממחירון חו״ל מוזל. " + EXT("https://we-com.co.il/price-list-for-overseas-customers/", "למחירון"), EXT(PDF + "07/wecomGlobal.pdf", "לעיקרי התוכנית")] },
    data: { title: "גלישה בלבד", big: 1, price: 24.9, after: 24.9, join: 0, per: "לחודש", il: ["התוכנית כוללת 500GB גלישה סלולרית בישראל ברשת דור 4 ללא שיחות וללא SMS. בשימוש אישי והוגן", "ללא דמי חיבור ועלות סים", "מיועד למכשירים התומכים בהגדרת APN באופן ידני", "התוכנית מיועדת לגלישה בישראל בלבד ואינה כוללת שירותי נדידה בחו״ל"], brief: ["500GB גלישה בדור 4", "ללא שיחות וללא SMS"] },
    data5: { title: "גלישה בלבד 5G", big: 1, price: 34.9, after: 34.9, join: 0, per: "לחודש", il: ["התוכנית כוללת 500GB גלישה סלולרית בישראל ברשת דור 5 ללא שיחות וללא SMS. בשימוש אישי והוגן", "ללא דמי חיבור ועלות סים", "מיועד למכשירים התומכים בהגדרת APN באופן ידני", "התוכנית מיועדת לגלישה בישראל בלבד ואינה כוללת שירותי נדידה בחו״ל"], brief: ["500GB גלישה בדור 5", "ללא שיחות וללא SMS"] },
  };
  const CELL = ["free", "extra", "global"], FAM = "חבילת גלישה נוספת של 5GB לבני המשפחה ב-49 ₪ בלבד";
  const ROAM = [["70GB גלישה בחו״ל", "בתוקף ל- 60 יום", 499, FAM], ["50GB גלישה משפחתית בחו״ל", "בתוקף ל-30 ימים", 399, "", "חבילה משותפת ללקוח משלם המחזיק עד 8 מנויים"], ["30GB גלישה בחו״ל", "בתוקף ל- 30 יום", 269, FAM], ["15GB גלישה בחו״ל", "בתוקף ל- 30 יום", 249, FAM], ["10GB גלישה בחו״ל", "בתוקף ל- 30 יום", 219, FAM], ["5GB גלישה בחו״ל", "בתוקף ל- 30 יום", 199], ["3GB גלישה בחו״ל", "בתוקף ל-7 יום", 149], ["1GB גלישה בחו״ל", "בתוקף ל-3 ימים", 79]];
  const POOL = ["0512468547", "0512456917", "0512654184", "0515774040", "0515774041", "0512470018", "0512431266", "0512490377", "0512488120"];
  const COUNTRIES = "אוסטריה, אוקראינה, איטליה, איסלנד, אירלנד, אלבניה, אנגליה, אנדורה, ארצות הברית, בולגריה, בלגיה, גאורגיה, ג׳רזי, גרמניה, גרנדה, דנמרק, דרום אפריקה, הולנד, הונג קונג, הונגריה, טורקיה, טאיוואן, טנזניה, יוון, לטביה, ליטא, לוקסמבורג, ליכטנשטיין, מדגסקר, מולדובה, מוסראט, מלטה, מקדוניה, ניו זילנד, ניזר, נורבגיה, סין, סלובניה, סלובקיה, ספרד, סרביה, פולין, פורטוגל, פינלנד, צ׳כיה, צ׳ילה, צרפת, קנדה, קוריאה, קפריסין, קרואטיה, רומניה, רוסיה, שוודיה, שוויץ, תאילנד".split(", ");
  const DEVICES = ["<b>Samsung</b> סדרת Galaxy A, Galaxy S21 ומעלה, Galaxy Z Fold ומעלה, Galaxy Z Flip ומעלה", "<b>iPhone</b> iPhone 12 ומעלה", "<b>Nothing</b> phone (1) ומעלה", ...["OnePlus", "realme", "vivo", "OPPO", "Xiaomi"].map((x) => `<b>${x}</b> רוב המכשירים אשר תומכים ב-5G (ברמת המכשיר) נתמכים גם ברשת wecom`)];

  /* ---------- state ---------- */
  const KEY = "wecom-original:v1";
  const fresh = () => ({ known: false, admin: null, lines: [], f: { kind: "private", sim: "esim", bill: "mail" }, intl: "אקספון", agree: false, order: null, acts: {}, act: null, nextPlan: null, user: null });
  let S = load();
  const ui = { tab: "cell", openPlan: {}, choice: null, number: null, portNum: "", shown: 3, adding: false, planFor: null, code: null, month: 0, newNum: "", nextPlan: null, dDay: null, dTime: null, hide: false, askKnown: true, otpFor: null, filled: false };
  function load() { try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return fresh(); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } }
  const go = (h) => { if (location.hash === "#" + h) render(); else location.hash = h; };
  const line = (id) => S.lines.find((l) => l.id === id);
  const ready = () => S.lines.length > 0 && S.lines.every((l) => l.number && l.plan);

  /* ---------- validation ---------- */
  function idOk(v) {
    const d = digits(v); if (d.length < 8 || d.length > 9) return false;
    return d.padStart(9, "0").split("").reduce((s, c, i) => { let n = +c * (i % 2 + 1); if (n > 9) n -= 9; return s + n; }, 0) % 10 === 0 && +d > 0;
  }
  const phoneOk = (v) => /^05\d{8}$/.test(digits(v));
  const mailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || "");
  const must = (m) => (v) => (String(v || "").trim() ? "" : m);

  /* ---------- pieces ---------- */
  /* header from the redesign */
  const IC = { mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>', lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.1"/>', down: '<path d="M6 9.5l6 6 6-6"/>', qr: '<path d="M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4Z"/><path d="M14 14h2.5v2.5M20 14v6h-3.5M14 20h.1"/>', truck: '<path d="M2.5 6h11.5v10.5H2.5ZM14 9.5h4l3.5 3.5v3.5H14Z"/><circle cx="7" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', pen: '<path d="M4 20l1-4L16.5 4.5a1.8 1.8 0 0 1 2.6 0l.4.4a1.8 1.8 0 0 1 0 2.6L8 19Z"/><path d="M14.5 6.5l3 3"/>', bin: '<path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l1 14h9l1-14M10.2 10.5v6M13.8 10.5v6"/>', plus: '<path d="M12 5v14M5 12h14"/>', head: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 14.5h3v5.5H5.5A1.5 1.5 0 0 1 4 18.5ZM20 14.5h-3v5.5h1.5a1.5 1.5 0 0 0 1.5-1.5Z"/>', store: '<path d="M4.5 10.5v10h15v-10M3 8.5l1.5-5h15l1.5 5c0 1.5-1.2 2.5-2.7 2.5s-2.8-1-2.8-2.5c0 1.5-1.2 2.5-2.7 2.5S9 10 9 8.5C9 10 7.7 11 6 11S3 10 3 8.5Z"/><path d="M10 20.5v-5.5h4v5.5"/>', swap: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>', phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M11 18.5h2"/>', sim: '<path d="M6 4.5A2 2 0 0 1 8 2.5h6l4.5 4.5v12.5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z"/><path d="M9 12h6.5v6H9ZM12.2 12v6M9 15h6.5"/>', user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/>', cart: '<path d="M3 4h2.2l2.3 11.2h10l2-8H6.2"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="16.5" cy="19.5" r="1.5"/>', back: '<path d="M5 12h14M13 6l6 6-6 6"/>' };
  const ic = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
  const header = (kind) => {
    const n = S.lines.filter((l) => l.number).length, site = kind === "home" || kind === "account", flow = kind === "sale" || kind === "start";
    const acts = `<a class="hd-a shop-m" href="/shop/" aria-label="חנות">${ic("store")}</a><a class="hd-a" href="#activate">${ic("sim")}<span>הפעלת סים</span></a><a class="hd-a" href="${S.user ? AREA : "#login"}">${ic("user")}<span>${S.user ? `שלום ${esc(S.user.split(" ")[0])}` : "אזור אישי"}</span></a>`;
    const cart = `<button class="hd-a cart" data-a="cart" aria-label="ההזמנה שלי, ${n} קווים">${ic("cart")}<span>ההזמנה שלי</span>${n ? `<b>${n}</b>` : ""}</button>`;
    return `<header class="hd"><div class="hd-in">
      ${site ? `<nav class="nav" aria-label="ראשי">${["חבילות סלולר", "גלישה בחו״ל", "סים דאטה", "חבילות משפחתיות", "חנות", "מידע ותמיכה"].map((t, i) => `<button data-a="nav" data-i="${i}">${t}</button>`).join("")}</nav>` : `<button class="hd-a back" data-a="back">${ic("back")}<span>חזרה</span></button>`}
      <div class="hd-l">${site || kind === "start" ? acts : ""}${flow || (kind === "account" && n) ? cart : ""}<a class="logo" href="#home" aria-label="wecom, לעמוד הבית"><img src="${A}logo.png" alt="wecom" width="92" height="42"></a></div></div></header>`;
  };
  const STEP = [["number", "בוחרים מספר"], ["details", "ממלאים פרטים"], ["order", "מאשרים הזמנה"], ["pay", "משלמים"]];
  const steps = (at) => `<ol class="steps" aria-label="שלבי ההזמנה">${STEP.map(([r, t], i) => `<li class="${i === at ? "on" : i < at ? "done" : ""}" ${i === at ? 'aria-current="step"' : ""} ${i < at ? `data-a="go" data-h="${r}" tabindex="0" role="link"` : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${SI[r]}</svg><i></i><span><b>0${i + 1}</b>${t}</span></li>`).join("")}</ol>`;
  const fld = (id, label, help, o = {}) => `<div class="fld" data-f="${id}"><input id="${id}" name="${id}" placeholder=" " class="${o.ltr ? "num" : ""}" value="${esc(o.val ?? S.f[id] ?? "")}" ${o.attr || ""} autocomplete="off" aria-describedby="${id}-h"><label for="${id}">${label}</label><small id="${id}-h" data-help="${esc(help || "")}">${help || ""}</small></div>`;
  const tick = (name, val, label, on, type = "radio", cls = "") => `<label class="tick ${cls}"><input type="${type}" name="${name}" value="${val}" ${on ? "checked" : ""}><i></i><span>${label}</span></label>`;
  /* option card + plainly labelled field, from the redesign */
  const opt = (name, val, icon, t, s, on) => `<label class="opt"><input type="radio" name="${name}" value="${val}" ${on ? "checked" : ""}><span class="opt-b"><span class="opt-i">${ic(icon, 22)}</span><span class="opt-t"><b>${t}</b><small>${s}</small></span><span class="dot"></span></span></label>`;
  const lfld = (id, label, help, o = {}) => `<div class="fld lf" data-f="${id}"><label for="${id}">${label}</label><input id="${id}" name="${id}" class="num" value="${esc(o.val || "")}" placeholder="${o.ph}" inputmode="tel" maxlength="12" autocomplete="off" aria-describedby="${id}-h"><small id="${id}-h" data-help="${esc(help)}">${help}</small></div>`;
  const planName = (p) => (PLANS[p].name ? `wecom<b class="red">${esc(PLANS[p].name)}</b>` : `<b class="red">${PLANS[p].title}</b>`);
  const ck = (a) => `<ul class="ck">${a.map((t) => `<li>${t}</li>`).join("")}</ul>`;
  const LEFT = '<svg class="t-ar" viewBox="0 0 320 512" aria-hidden="true"><path d="M34.52 239.03L228.87 44.69c9.37-9.37 24.57-9.37 33.94 0l22.67 22.67c9.36 9.36 9.37 24.52.04 33.9L131.49 256l154.02 154.75c9.34 9.38 9.32 24.54-.04 33.9l-22.67 22.67c-9.37 9.37-24.57 9.37-33.94 0L34.52 272.97c-9.37-9.37-9.37-24.57 0-33.94z" fill="currentColor"/></svg>';
  const DOWN = '<svg class="t-dn" viewBox="0 0 448 512" aria-hidden="true"><path d="M207.029 381.476L12.686 187.132c-9.373-9.373-9.373-24.569 0-33.941l22.667-22.667c9.357-9.357 24.522-9.375 33.901-.04L224 284.505l154.745-154.021c9.379-9.335 24.544-9.317 33.901.04l22.667 22.667c9.373 9.373 9.373 24.569 0 33.941L240.971 381.476c-9.373 9.372-24.569 9.372-33.942 0z" fill="currentColor"/></svg>';
  const tick2 = (l, hot) => `<ul class="t-ck">${l.map((t, i) => `<li><p class="${hot && !i ? "hot" : ""}">${t}</p></li>`).join("")}</ul>`;
  const planCard = (k, act, ids = "") => {
    const p = PLANS[k], open = ui.openPlan[k + ids];
    return `<article class="tier ${open ? "open" : ""} ${p.big ? "big" : ""}">${p.badge ? `<div class="t-bg"><span>${p.badge}</span></div>` : ""}<header><h3>${p.title}</h3></header>
      <div class="t-b">${tick2(p.il)}${p.abroad ? `<h4>בחו״ל:</h4>${tick2(p.abroad)}` : ""}<hr><p class="t-p"><span class="num">${p.price % 1 ? p.price.toFixed(2) : p.price}</span><small><span>₪</span>${p.per}</small></p><p class="t-n">${p.note || ""}</p></div>
      <button class="t-cta" data-a="${act}" data-p="${k}"><span>הצטרפות אונליין</span>${LEFT}</button>${p.big ? "" : `<button class="t-cta two" data-a="agent">הצטרפות דרך נציג</button>`}
      ${p.more ? `<button class="t-more" data-a="more" data-k="${k + ids}" aria-expanded="${!!open}"><span>${open ? "סגירה" : "פרטי החבילה"}</span>${DOWN}</button>${open ? `<div class="t-d">${tick2(p.more)}</div>` : ""}` : ""}
      <div class="t-l">${p.link ? `<button data-a="${p.link[0]}">${p.link[1]}</button>` : ""}</div></article>`;
  };
  const roamCard = ([t, v, n, fam, extra]) => `<article class="tier roam"><header><h3>${t}</h3></header><div class="t-b">${tick2(["גלישה בחו״ל בדור 5 במדינות נבחרות", "זמין לשימוש במעל 120 מדינות", ...(extra ? [extra] : []), v], true)}<hr><p class="t-p"><span class="num">₪${n}</span></p><p class="t-n"></p></div><button class="t-cta" data-a="roam"><span>לרכישה</span>${LEFT}</button><div class="t-l"><button data-a="off">פרטי החבילה</button><button data-a="countries">לרשימת המדינות</button></div>${fam ? `<p class="t-f">${fam}</p>` : ""}</article>`;
  const tiers = (keys, act, ids = "") => `<div class="tiers">${keys.map((k) => planCard(k, act, ids)).join("")}</div>`;
  const offer = () => `<section class="card offer"><h2>לקוח חדש? מגיעה לך עוד הטבה</h2><p>רוכשים חבילת סלולר של 10GB ומצרפים בן משפחה ב-<span class="num">49₪</span> בלבד!</p><p style="margin-top:8px">מחיר <span class="red">ללא תחרות</span> רק ללקוחות wecom</p><small>*בני משפחה תחת אותו שם לקוח</small><button class="btn wide" data-a="agent">לקבלת ההטבה באמצעות נציג</button></section>`;
  const footer = () => `<footer class="ft"><div class="wrap ft-in"><div><img class="logo2" src="${A}foot3.png" alt="wecom"><h3>עקבו אחרינו</h3><div class="soc"><img src="${A}fb.svg" alt="Facebook"><img src="${A}insta.svg" alt="Instagram"><img src="${A}tiktok.svg" alt="TikTok"></div></div>${[["מידע שימושי", ["אודות wecom", "הפסקת שירות", "מידע על אובדן או גניבה", "כניסת משווק", "סגירת רשתות", "הצהרת נגישות", "הגדרת eSIM", "הגדרות גלישה"]], ["תנאי התקשרות", ["תנאים כלליים", "תנאי תכניות ומחירים", "תנאי שימוש באתר", "מידע לגלישה בטוחה", "רישיון סלולר", "הסכם פשרה", "מדיניות פרטיות"]], ["צור קשר", ["פעילות המוקדים", "נציב תלונות הציבור", "חברי הנהלה", "דרושים"]]].map(([h, l], i) => `<div><h3>${h}</h3><ul>${l.map((t) => `<li><button data-a="off">${t}</button></li>`).join("")}</ul>${i === 2 ? `<h3 style="margin-top:20px">להורדת האפליקציה</h3><img class="badge" src="${A}foot1.png" alt="App Store, Google Play">` : ""}</div>`).join("")}</div></footer>`;

  /* activation steps: the steps of the redesign, drawn like the sale's step bar */
  const SI = { number: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>', details: '<path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8Z"/><path d="M14 2.5V8h5.5M8 12h8M8 15.5h5"/>', order: '<path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8Z"/><path d="M14 2.5V8h5.5"/><path d="M7.5 12.5l1.2 1.2 2.2-2.2M12.5 12.5h4M7.5 17l1.2 1.2 2.2-2.2M12.5 17h4"/>', pay: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 8.5h19M2.5 11h19"/><rect x="5.5" y="13.5" width="4" height="3" rx=".6"/><path d="M12 15h3M16.5 15h2"/>', activate: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>', when: '<rect x="3.5" y="4.5" width="17" height="16" rx="2.5"/><path d="M3.5 9.5h17M8 2.5v4M16 2.5v4"/><path d="M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2"/>', verify: '<path d="M12 2.5l7.5 3v5.7c0 4.6-3.2 8.6-7.5 10.3-4.3-1.7-7.5-5.7-7.5-10.3V5.5Z"/><path d="M8.6 12.2l2.3 2.3 4.5-4.6"/>', qr: '<rect x="5.5" y="1.8" width="13" height="20.4" rx="2.5"/><path d="M10.5 19h3"/><path d="M8.5 6h3v3h-3ZM12.5 6h3v3h-3ZM8.5 10.5h3v3h-3ZM13 11v2.5h2.5M15.5 10.5v.1"/>', live: '<path d="M7 2.5h7l4.5 4.5v12.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Z"/><circle cx="16" cy="17" r="4.5" fill="#fff"/><path d="M14 17l1.5 1.5 2.6-2.7"/><path d="M8.5 10h6M8.5 13.5h3.5"/>' };
  const actSteps = (key) => {
    const a = S.act || {}, l = S.lines.find((x) => x.number === a.phone), port = l ? !!l.port : !a.ok;
    const list = [["activate", "פרטי הקו"], ...(port ? [["verify", "אימות"]] : []), ...(a.type === "esim" ? [["qr", "התקנת eSIM"]] : []), ["live", "סיום"]], at = list.findIndex((x) => x[0] === key);
    return `<ol class="steps asteps" style="--n:${list.length}" aria-label="שלבי ההפעלה">${list.map(([r, t], i) => `<li class="${i === at ? "on" : i < at ? "done" : ""}" ${i === at ? 'aria-current="step"' : ""} ${i < at && (r === "activate" || r === "when") ? `data-a="go" data-h="${r}" tabindex="0" role="link"` : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${SI[r]}</svg><i></i><span><b>0${i + 1}</b>${t}</span></li>`).join("")}</ol>`;
  };
  /* sale pages end with a way back up, as in the design */
  const stepFoot = () => `<div class="up"><button data-a="top" aria-label="חזרה לראש העמוד"><img src="${A}arrow.svg" alt=""></button></div>`;

  /* ---------- pages ---------- */
  const P = {};
  P.home = () => {
    return `${header("home")}<main class="pg home"><div class="banner"><img src="${A}banner-5990.png" alt="מפסיקים לחפש WiFi. חבילת סלולר ב-59.90 ₪ לחודש, גם בארץ וגם בחו״ל"></div>
      <div class="band"><div class="wrap"><div class="home-h"><h1 class="h1" id="plans">מגוון חבילות סלולר וגלישה בארץ ובחו״ל של wecom</h1></div>
      <div class="tabs" role="tablist">${[["cell", "חבילות סלולר"], ["abroad", "חבילות חו״ל"], ["data", "חבילות SIM DATA"]].map(([k, t]) => `<button role="tab" aria-selected="${ui.tab === k}" data-a="tab" data-k="${k}">${t}</button>`).join("")}</div>
      ${ui.tab === "cell" ? tiers(CELL, "join") : ui.tab === "data" ? tiers(["data", "data5"], "join") : `<div class="tiers r">${ROAM.slice(0, ui.allRoam ? 8 : 5).map(roamCard).join("")}</div>${ui.allRoam ? "" : `<p class="center" style="margin:6px 0 34px"><button class="btn" data-a="allroam">לצפייה בחבילות חו״ל נוספות</button></p>`}`}
      ${offer()}</div></div></main>${footer()}`;
  };

  const chooser = (key) => `<div class="choose">
    <div class="opts two" role="radiogroup" aria-label="בחירת מספר">${opt("ch" + key, "keep", "phone", "אני רוצה לשמור על המספר שלי", "מעבירים את המספר הקיים ל-wecom", ui.choice === "keep")}${opt("ch" + key, "new", "swap", "אני רוצה מספר חדש", "בוחרים מספר מתוך הרשימה", ui.choice === "new")}</div>
    ${ui.choice === "keep" ? `<form class="cf" id="port-f" novalidate>${lfld("port", "מה מספר הטלפון שלך?", "נשלח קוד אימות למספר הזה", { val: fmtNum(ui.portNum), ph: "050-000-0000" })}<button class="btn">שליחת קוד</button></form>` : ""}
    ${ui.choice === "new" ? `<form class="cf" id="new-f" novalidate><fieldset><legend>בחרו אחד מהמספרים</legend><div class="nums3">${free().slice(0, ui.shown).map((n) => `<button type="button" class="n" data-a="num" data-n="${n}" aria-pressed="${ui.number === n}">${num(n)}</button>`).join("")}</div>${free().length > ui.shown ? `<button type="button" class="link" data-a="morenums">הצע לי מספרים נוספים</button>` : ""}</fieldset><button type="button" class="btn next" data-a="takenum">להמשך</button></form>` : ""}</div>`;
  const mine = (n) => S.lines.concat((S.past && S.past.lines) || []).some((l) => l.number === n);
  const free = () => POOL.filter((n) => !mine(n));

  /* the order so far, next to the number step */
  const orderBody = () => {
    const L = S.lines.filter((l) => l.number || l.plan), P1 = L.filter((l) => l.plan), t = (k) => Math.round(P1.reduce((s, l) => s + PLANS[l.plan][k], 0) * 100) / 100, a = t("price"), b = t("after"), join = t("join"), ship = 0; /* SIM delivery home is free */
    const row = (x, y, c = "") => `<div class="os-kv ${c}"><span>${x}</span><span>${y}</span></div>`;
    return `${L.length ? L.map((l) => `<div class="os-l"><div>${l.number ? `<b>${num(l.number)}</b>` : '<b class="os-m">מספר טרם נבחר</b>'}<span>${l.plan ? planName(l.plan) : "<span class=\"os-need\">יש לבחור חבילה</span>"}</span></div><span>${l.plan ? ils(PLANS[l.plan].price) : ""}</span></div>`).join("") : '<p class="os-m">בחרו חבילה כדי להתחיל.</p>'}
      ${P1.length ? `${row("חיוב חודשי", ils(a))}${a !== b ? row("מהחודש השלישי", ils(b), "os-m") : ""}${ship ? row("דמי משלוח SIM", ils(ship)) : ""}${join ? row("דמי הצטרפות", ils(join)) : ""}${row("סה״כ לתשלום", ils(a + join + ship), "os-t")}` : ""}`;
  };
  const orderSide = () => `<aside class="os" aria-label="ההזמנה שלי"><div class="card"><h2>ההזמנה שלי</h2>${orderBody()}</div>
      <p class="os-h">${ic("head", 18)}<span>צריכים עזרה? אנחנו כאן 24/7 במספר <span class="num">*5166</span></span></p></aside>`;

  P.number = () => {
    const has = S.lines.filter((l) => l.number), pending = S.lines.some((l) => !l.number), more = S.lines.length < 5;
    const pick = has.find((l) => ui.planFor === l.id) || has.find((l) => !l.plan);
    const rows = has.map((l, i) => `<section class="card linecard lrow ${l.plan ? "" : "need"}"><span class="lr-i">${ic("phone", 22)}</span><div class="lr-t"><b>${num(l.number)}</b><span>קו ${i + 1} · ${l.port ? "ניוד מספר קיים" : "מספר חדש"}</span></div>
      <div class="lr-p">${l.plan ? `<span class="lr-n">${planName(l.plan)}</span><span>${ils(PLANS[l.plan].price)} לחודש</span>` : `<button type="button" class="needpick" data-a="editplan" data-id="${l.id}">בחירת חבילה${ic("down", 16)}</button>`}</div>
      <div class="lr-a">${l.plan ? `<button data-a="editplan" data-id="${l.id}" aria-label="שינוי חבילה לקו ${i + 1}" aria-expanded="${pick === l}">${ic("pen", 18)}</button>` : ""}<button data-a="rm" data-id="${l.id}" aria-label="הסרת קו ${i + 1}">${ic("bin", 18)}</button></div></section>`).join("");
    return `${header(has.length ? "sale" : "start")}<main class="pg"><div class="wrap">${steps(0)}
      <div class="ncols"><div><h1 class="h1" style="margin-bottom:16px">בוחרים מספר</h1>${rows}
        ${!has.length || pending ? `<section class="card linecard first">${chooser("a")}</section>` : ""}
        ${has.length && !pending ? (ui.adding ? `<section class="card linecard"><h2 class="h3">רוצים להוסיף קו נוסף?</h2>${chooser("b")}<button class="link" data-a="noadd">ביטול</button></section>` : ready() && more ? `<button class="addl" data-a="add">${ic("plus")}רוצים להוסיף קו נוסף?</button>` : "") : ""}
        ${ready() && !ui.adding && !ui.planFor ? `<div class="after lnext"><button class="btn next" data-a="go" data-h="details">המשך לשלב הבא</button><button class="btn text" data-a="go" data-h="home">חזרה</button></div>` : ""}</div>${orderSide()}</div>
      ${pick ? `<section class="card linecard lpick"><h3 data-id="${pick.id}">${pick.plan ? "שינוי חבילה" : "זה הזמן לבחור חבילת סלולר חדשה"} לקו ${num(pick.number)}</h3><div class="panel">${tiers(CELL, "setplan", pick.id)}${offer()}</div></section>` : ""}
      ${ready() && more && !ui.adding && !ui.planFor ? `<section class="xsell"><h2 class="h1 center">עוד חבילות שיעניינו אותך</h2>${tiers(CELL, "addplan", "x")}${offer()}</section>` : ""}</div></main>${stepFoot()}`;
  };

  /* ממלאים פרטים: the page from the redesign, as is (its own x- class names) */
  const xfld = (id, label, help, o = {}) => `<div class="x-fld ${o.cls || ""}" data-f="${id}"><label for="${id}">${label}</label><input id="${id}" name="${id}" class="${o.ltr ? "num" : ""}" value="${esc(o.val ?? S.f[id] ?? "")}" ${o.attr || ""} placeholder="${esc(o.ph || "")}" autocomplete="off" aria-describedby="${id}-h"><small id="${id}-h" data-help="${esc(help || "")}" ${help ? "" : "hidden"}>${help || ""}</small></div>`;
  const xopt = (name, val, icon, t, s, on) => `<label class="x-opt"><input type="radio" name="${name}" value="${val}" ${on ? "checked" : ""}><span class="x-opt-b">${icon ? `<span class="x-opt-i">${ic(icon, 22)}</span>` : ""}<span class="x-opt-t"><b>${t}</b>${s ? `<small>${s}</small>` : ""}</span><span class="x-dot"></span></span></label>`;
  const xseg = (name, label, items, cur) => `<div class="x-seg" role="radiogroup" aria-label="${label}">${items.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}" ${cur === v ? "checked" : ""}><span>${t}</span></label>`).join("")}</div>`;
  const xchk = (name, label, on) => `<label class="x-chk"><input type="checkbox" name="${name}" value="1" ${on ? "checked" : ""}><span class="x-box">${ic("check", 14)}</span><span>${label}</span></label>`;
  const xfoot = (primary, back) => `<div class="x-acts">${primary}${back ? `<button type="button" class="btn text" data-a="go" data-h="${back}">חזרה</button>` : ""}</div>`;
  P.details = () => {
    const b = S.f.kind === "business", D = (id) => { const l = { city: "יישוב*", street: "רחוב*", house: "בית*", apt: "דירה*", floor: "קומה", ent: "כניסה" }[id]; return xfld(id, l, "", { cls: "x-" + id, attr: /house|apt|floor/.test(id) ? 'inputmode="numeric"' : "" }); };
    return `${header("sale")}<main class="pg"><div class="wrap x-page">${steps(1)}<div class="ncols"><div class="x-main"><h1>ממלאים פרטים</h1>${S.known && digits(S.f.idn) === KNOWN.idn ? `<p class="x-note-ok">${ic("check", 18)}שלום ${esc(S.f.first)}, זיהינו אותך. מילאנו את הפרטים שכבר יש לנו.</p>` : ""}
    <form id="det" novalidate>
      <section class="x-card"><div class="x-sec-h"><h2>פרטי בעל המנוי</h2>${xseg("kind", "סוג לקוח", [["private", "לקוח פרטי"], ["business", "לקוח עסקי"]], b ? "business" : "private")}</div>
        <div class="x-g2">${xfld("first", "שם פרטי*")}${xfld("last", "שם משפחה*")}${b ? xfld("biz", "מספר ח.פ*", "", { ltr: 1, attr: 'inputmode="numeric" maxlength="9"' }) : ""}${xfld("idn", "מספר תעודת זהות*", b ? "של מורשה החתימה, 9 ספרות" : "9 ספרות, כולל ספרת ביקורת", { ltr: 1, attr: 'inputmode="numeric" maxlength="9"' })}${xfld("tel", "מספר טלפון*", "", { ltr: 1, ph: "050-000-0000", attr: 'inputmode="tel" maxlength="12"' })}${xfld("mail", "דואר אלקטרוני*", "כתובת זו תעודכן ככתובת הראשית לקבלת דיוורים מ-wecom", { ltr: 1, ph: "name@example.com", cls: "x-full", attr: 'type="email"' })}</div>
        <div class="x-consent">${xchk("promo", `אני מאשר.ת קבלת דברי פרסומת מ-wecom בדוא״ל, הודעות SMS, ב-WhatsApp וכו׳ במגוון נושאים. כמפורט להלן: <button type="button" class="x-link" data-a="promo" aria-expanded="${!!ui.promo}">${ui.promo ? "סגור" : "עוד"}</button>`, S.f.promo)}<p class="x-promo">לתשומת ליבך, פרטי הקשר שמסרתם ל-wecom ישמשו למשלוח תוכן שיווקי הנוגע לשירותי wecom באחת מהדרכים האמורות לעיל, גם <b>ללא</b> סימון התיבה, אלא אם תתבקש על ידכם הסרה באחת מהדרכים שפורטו לעיל.</p>${ui.promo ? `<p>האישור מהווה הסכמה לקבלת פרסומות מ-wecom במגוון נושאים, כולל פרסומות מותאמות אישית. למימוש זכויותיך להסרה ניתן לפנות לשירות הלקוחות בכל עת. אפשרות להסרה תופיע בגוף כל פרסום. מידע נוסף ניתן למצוא במדיניות הפרטיות של wecom.</p>` : ""}</div></section>
      <section class="x-card"><h2>כתובת בעל המנוי</h2><div class="x-g6">${["city", "street", "house", "apt", "floor", "ent"].map(D).join("")}</div></section>
      <section class="x-card"><div class="x-sec-h"><h2>סוג הסים</h2><button type="button" class="x-link" data-a="devices">מכשירים תומכי eSIM</button></div>
        <div class="x-opts x-three" role="radiogroup" aria-label="סוג סים">${xopt("sim", "esim", "qr", "eSIM", "נשלח למייל, ללא עלות", S.f.sim === "esim")}${xopt("sim", "pickup", "store", "איסוף עצמי", "SIM בחנות הום סנטר", S.f.sim === "pickup")}${xopt("sim", "courier", "truck", "שליח עד הבית", "SIM, ללא עלות", S.f.sim === "courier")}</div>
        ${S.f.sim === "courier" ? `<div class="x-ship"><p>${ic("truck", 18)}<span><b>כתובת למשלוח</b>${S.f.same === false ? "כתובת אחרת" : S.f.street ? esc(addr()) : "לכתובת בעל המנוי"}</span><button type="button" class="x-link" data-a="ship" aria-expanded="${S.f.same === false}">${S.f.same === false ? "לכתובת בעל המנוי" : "שינוי"}</button></p>${S.f.same === false ? `<div class="x-g2">${xfld("shName", "שם הנמען*")}${xfld("shCity", "יישוב*")}${xfld("shAddr", "רחוב, בית ודירה*", "", { cls: "x-full" })}</div>` : ""}</div>` : ""}</section>
      <section class="x-card"><div class="x-sec-h"><h2>אופן קבלת חשבונית</h2>${xseg("bill", "חשבונית", [["mail", "דואר אלקטרוני"], ["area", "אזור אישי"]], S.f.bill)}</div></section>
      <p class="x-legal">הפרטים שמילאת בעמוד זה ישמשו את wecom להקמת המנוי ולהתכתבות רשמית עם המנוי בהתאם לכל דין.</p>
      <p class="x-alert" id="det-e" role="alert" hidden></p><div class="x-after">${xfoot(`<button class="btn next">המשך לשלב הבא</button>`, "number")}</div></form></div>${orderSide()}</div></div></main>${stepFoot()}`;
  };
  const addr = () => `${S.f.street || ""} ${S.f.house || ""}, דירה ${S.f.apt || ""}, ${S.f.city || ""}`;
  const shipTo = () => (S.f.sim === "courier" ? (S.f.same === false ? `${S.f.shName}, ${S.f.shAddr}, ${S.f.shCity}` : addr()) : S.f.sim === "pickup" ? "איסוף עצמי בחנות הום סנטר" : "eSIM נשלח למייל");
  const sums = () => {
    const a = S.lines.reduce((s, l) => s + PLANS[l.plan].price, 0), b = S.lines.reduce((s, l) => s + PLANS[l.plan].after, 0), join = S.lines.reduce((s, l) => s + PLANS[l.plan].join, 0), ship = 0; /* SIM delivery home is free */
    return { a, b, join, ship, once: join + ship };
  };

  const charges = (compact) => {
    const s = sums(), card = (l) => `<div class="card"><dl><dt>מספר המנוי</dt><dd>${num(l.number)}</dd><dt>שם החבילה</dt><dd>${planName(l.plan)}</dd></dl>${compact === 2 ? "" : `<button class="pen" data-a="editplan" data-id="${l.id}" data-go="1">עריכה<img src="${A}raw-4c30.png" alt=""></button>`}</div>`;
    const once = S.lines.filter((l, i) => PLANS[l.plan].join || (s.ship && i === 0));
    return `<div class="ord"><h3 class="h3">חיובים חודשיים</h3>
      ${S.lines.map((l) => { const p = PLANS[l.plan]; return `<div>${card(l)}<div style="padding-top:10px">${p.price === p.after ? `<div class="kv"><span>חיוב חודשי קבוע</span><span>${ils(p.price)}</span></div>` : `<div class="kv"><span>חיוב חודשי בחודשיים הראשונים</span><span>${ils(p.price)}</span></div><div class="kv"><span>חיוב חודשי מהחודש השלישי</span><span>${ils(p.after)}</span></div>`}</div></div>`; }).join("")}
      <div class="tots"><div class="kv tot"><span>סה״כ דמי מנוי חודשיים בחודשיים הראשונים</span><span>${ils(s.a)}</span></div><div class="kv tot"><span>סה״כ דמי מנוי חודשיים מהחודש השלישי</span><span>${ils(s.b)}</span></div></div>
      <h3 class="h3" style="margin-top:22px">חיובים חד-פעמיים</h3>${once.map((l) => `<div>${card(l)}<div style="padding-top:10px">${s.ship && l === S.lines[0] ? `<div class="kv"><span>דמי משלוח SIM</span><span>${ils(25)}</span></div>` : ""}${PLANS[l.plan].join ? `<div class="kv"><span>דמי הצטרפות</span><span>${ils(PLANS[l.plan].join)}</span></div>` : ""}</div></div>`).join("") || `<div class="kv"><span>אין חיובים חד-פעמיים בהזמנה זו</span><span></span></div>`}
      <div class="tots"><div class="kv tot"><span>סה״כ חיובים חד-פעמיים</span><span>${ils(s.once)}</span></div></div></div>`;
  };
  /* plan cards: a carousel when they do not all fit (arrows on desktop, swipe and dots on phones) */
  function carousel(t) {
    if (t.parentNode.classList.contains("car")) return;
    const box = document.createElement("div"); box.className = "car"; t.before(box); box.append(t);
    const fits = () => t.querySelectorAll(":scope > .tier").length * step() - 30 <= t.clientWidth + 2;
    const step = () => (t.querySelector(".tier")?.offsetWidth || 250) + 30;
    const mk = (cls, label, dir) => { const b = document.createElement("button"); b.type = "button"; b.className = "car-b " + cls; b.setAttribute("aria-label", label); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'; b.onclick = () => t.scrollBy({ left: dir * step(), behavior: "smooth" }); box.append(b); return b; };
    const next = mk("car-n", "החבילות הבאות", -1), prev = mk("car-p", "החבילות הקודמות", 1);
    const dots = document.createElement("div"); dots.className = "car-d"; box.append(dots);
    const cards = [...t.querySelectorAll(":scope > .tier")];
    dots.innerHTML = cards.map(() => "<i></i>").join("");
    const sync = () => {
      const f = fits(); box.classList.toggle("on", !f); if (f) return;
      const x = Math.abs(t.scrollLeft), max = t.scrollWidth - t.clientWidth;
      prev.disabled = x < 4; next.disabled = x > max - 4;
      const i = Math.round(x / step()); [...dots.children].forEach((d, k) => d.classList.toggle("on", k === Math.min(i, cards.length - 1)));
    };
    t.addEventListener("scroll", sync, { passive: true }); addEventListener("resize", sync); requestAnimationFrame(sync);
  }
  /* a dropdown that matches the fields: opens below, one open at a time, keyboard and outside click */
  const INTL = ["אקספון", "סלקום", "קווי זהב/012", "בזק בינלאומי", "הלו", "גולן", "הוט", "טלזר"];
  const dd = (id, label, items, cur) => { const now = items.find((x) => x[0] === cur) || items[0]; return `<div class="x-fld dd" data-dd="${id}"><label id="${id}-l">${label}</label><button type="button" class="dd-b" id="${id}" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="${id}-l ${id}"><span>${now[1]}</span>${ic("down", 18)}</button><ul class="dd-l" role="listbox" aria-labelledby="${id}-l" tabindex="-1" hidden>${items.map(([v, t]) => `<li role="option" data-v="${esc(v)}" aria-selected="${v === now[0]}">${t}${ic("check", 16)}</li>`).join("")}</ul></div>`; };
  function wireDd(box, pick) {
    const b = box.querySelector(".dd-b"), l = box.querySelector(".dd-l"), opts = [...l.children];
    let at = Math.max(0, opts.findIndex((o) => o.getAttribute("aria-selected") === "true"));
    const mark = () => opts.forEach((o, k) => o.classList.toggle("hot", k === at));
    const open = (v) => { box.classList.toggle("open", v); b.setAttribute("aria-expanded", v); l.hidden = !v; if (v) { mark(); l.focus(); } };
    const choose = (k) => { const o = opts[k]; opts.forEach((x) => x.setAttribute("aria-selected", x === o)); b.querySelector("span").textContent = o.textContent; pick(o.dataset.v); open(false); b.focus(); };
    b.addEventListener("click", () => open(l.hidden));
    opts.forEach((o, k) => { o.addEventListener("click", () => choose(k)); o.addEventListener("mousemove", () => { at = k; mark(); }); });
    l.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { at = Math.min(opts.length - 1, at + 1); mark(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { at = Math.max(0, at - 1); mark(); e.preventDefault(); }
      else if (e.key === "Enter" || e.key === " ") { choose(at); e.preventDefault(); }
      else if (e.key === "Escape" || e.key === "Tab") { open(false); if (e.key === "Escape") b.focus(); }
    });
    document.addEventListener("pointerdown", (e) => { if (!box.contains(e.target) && !l.hidden) open(false); });
  }
  function cartPop() {
    if (!ready()) { toast(S.lines.some((l) => l.number) ? "בחרו חבילה לכל קו כדי לראות את ההזמנה" : "ההזמנה עדיין ריקה"); return; }
    const s = sums();
    pop(`<h2 class="h2" style="margin:0 0 14px">ההזמנה שלי</h2><div class="cartbody osb">${orderBody()}</div><div class="cartfoot"><button class="btn next" data-a="cartGo">להשלמת ההזמנה</button></div>`, "cartp");
  }
  /* מאשרים הזמנה: the page from the redesign, as is (its own x- class names) */
  const xkv = (a, b, c = "") => `<div class="x-kv ${c && "x-" + c}"><span>${a}</span><span>${b}</span></div>`;
  const xplan = (p) => `<bdi class="x-pn">${planName(p)}</bdi>`;
  P.order = () => {
    const s = sums(), L = S.lines, row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`;
    return `${header("sale")}<main class="pg"><div class="wrap x-page">${steps(2)}<div class="ncols"><div class="x-main"><h1>מאשרים הזמנה</h1>
      <section class="x-card"><div class="x-sec-h"><h2>פרטי המנוי</h2><button class="x-link" data-a="go" data-h="details">${ic("pen", 16)}עריכה</button></div><dl class="x-dl">${row("שם הלקוח", `${esc(S.f.first)} ${esc(S.f.last)}`)}${S.f.kind === "business" ? row("מספר ח.פ", `<span class="num">${esc(S.f.biz || "")}</span>`) : ""}${row("מספר זהות", `<span class="num">${esc(S.f.idn)}</span>`)}${row("טלפון", num(S.f.tel))}${row("כתובת", esc(addr()))}${row("אספקת הסים", esc(shipTo()))}${row("חשבונית", S.f.bill === "mail" ? "דואר אלקטרוני" : "אזור אישי")}</dl></section>
      <section class="x-card"><h2>חיובים חודשיים</h2><table class="x-tb"><thead><tr><th>מנוי</th><th>בחודשיים הראשונים</th><th>מהחודש השלישי</th><th><span class="vh">עריכה</span></th></tr></thead><tbody>${L.map((l) => { const p = PLANS[l.plan]; return `<tr><td><b>${num(l.number)}</b>${xplan(l.plan)}</td><td>${ils(p.price)}</td><td>${ils(p.after)}</td><td><button class="x-icb" data-a="editplan" data-id="${l.id}" data-go="1" aria-label="שינוי חבילה">${ic("pen", 18)}</button></td></tr>`; }).join("")}</tbody><tfoot><tr><td>סה״כ דמי מנוי</td><td>${ils(s.a)}</td><td>${ils(s.b)}</td><td></td></tr></tfoot></table></section>
      <section class="x-card"><h2>חיובים חד-פעמיים</h2>${s.once ? `${s.ship ? xkv(`דמי משלוח SIM <small>${num(L[0].number)}</small>`, ils(25)) : ""}${L.filter((l) => PLANS[l.plan].join).map((l) => xkv(`דמי הצטרפות <small>${num(l.number)}</small>`, ils(PLANS[l.plan].join))).join("")}${xkv("סה״כ חיובים חד-פעמיים", ils(s.once), "tot")}` : `<p class="x-mute">אין חיובים חד-פעמיים בהזמנה זו.</p>`}</section>
      <section class="x-card"><h2>חיוג בינלאומי</h2><p class="x-body">כל המנויים במסגרת הזמנה זו ישויכו לאקספון 018 לצורך ביצוע חיוג מהארץ לחו״ל, אלא אם הלקוח ביקש אחרת. חיוג לחו״ל יש לבצע באמצעות קידומת 018. החיובים יופיעו בחשבונית המנוי. כל עוד לא יבוצע חיוג לחו״ל לא יופיעו כל חיובים בגין השירות 018.</p>${dd("intl", "מפעיל בינלאומי", [["", "ללא מפעיל בינלאומי"], ...INTL.map((x) => [x, x])], S.intl || "")}</section>
      <div class="x-agree">${xchk("agree", "קראתי ואני מסכים לעיקרי התכניות, לתקנון ולתנאים הכלליים", S.agree)}<button type="button" class="x-link" data-a="off">לקריאה</button></div>
      <p class="x-alert" id="ord-e" role="alert" hidden></p><div class="x-after">${xfoot(`<button class="btn next" data-a="toPay">אישור ומעבר לתשלום</button>`, "details")}</div></div>${orderSide()}</div></div></main>${stepFoot()}`;
  };

  /* משלמים: the page from the redesign, as is (its own x- class names) */
  P.pay = () => { const s = sums(); return `${header("sale")}<main class="pg"><div class="wrap x-page">${steps(3)}<div class="ncols"><div class="x-main"><h1>תשלום באמצעות כרטיס אשראי</h1><form id="pay" novalidate><section class="x-card x-pay"><p class="x-note-i">${ic("info", 18)}אב טיפוס: לא מתבצע חיוב. נא לא להזין כרטיס אמיתי.</p><div class="x-g2">${xfld("cname", "שם בעל הכרטיס", "", { cls: "x-full", val: "" })}${xfld("cnum", "מספר כרטיס", "", { cls: "x-full", ltr: 1, val: "", ph: "1234  5678  9101  1121", attr: 'inputmode="numeric" maxlength="23"' })}${xfld("cexp", "תוקף", "", { ltr: 1, val: "", ph: "MM/YY", attr: 'inputmode="numeric" maxlength="5"' })}${xfld("ccvv", "CVV", "", { ltr: 1, val: "", ph: "123", attr: 'inputmode="numeric" maxlength="4"' })}</div>${xchk("keep", "שמור פרטי כרטיס אשראי", false)}</section>
      <div class="x-after">${xfoot(`<button class="btn" id="pay-b">${ic("lock", 18)}<span>תשלום ${ils(s.a + s.once)}</span></button>`, "order")}</div><p class="x-legal">המידע האישי שלך ישמש לעיבוד ההזמנה, לתמיכה בחוויית השימוש שלך באתר זה ולמטרות אחרות המתוארות במדיניות הפרטיות שלנו.</p></form></div>${orderSide()}</div></div></main>${stepFoot()}`; };

  P.done = () => {
    const o = S.order, e = o.sim === "esim";
    return `${header("home")}<main class="pg v-mid"><div class="wrap center"><div class="sigw"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="w w3" cx="60" cy="60" r="56"/><circle class="w w2" cx="60" cy="60" r="44"/><circle class="core" cx="60" cy="60" r="30"/><path class="tick-p" d="M47 61l9 9 17-19"/></svg></div><h1 class="h1">${esc(o.first)},<br><span class="red">ברוכים הבאים ל-wecom!</span></h1>
      <p class="h3" style="margin-top:26px;font-size:32px">הזמנתך הושלמה בהצלחה.</p><p class="h3">מספר ההזמנה <span class="num">${o.no}</span></p><p style="margin-top:6px">פרטי ההזמנה נשלחו אליך בכתובת הדואר האלקטרוני<br>ויופיעו גם באזור האישי.</p>
      <h2 class="h2" style="font-weight:400">אז מה קורה עכשיו?</h2>
      <ol class="flow card">${e ? `<li><div class="o"><img src="${A}qr.svg" alt=""></div><div><b><span class="fnum">1</span>מקבלים eSIM</b>פרופיל ה-eSIM שלך מוכן, ונשלח אליך לכתובת המייל. <br>לכל קו יתקבל מייל נפרד עם פרטי התכנית שנבחרה עבורו.</div></li><li><div class="o"><img src="${A}del1.png" alt=""></div><div><b><span class="fnum">2</span>מפעילים את המנוי</b>אצלנו להפעיל את הקו זה פשוט וקל. <br>להשלמת תהליך ההתחברות, עקבו אחר ההוראות <br>שקיבלתם במייל.</div></li>`
        : `<li><div class="o"><img src="${A}del2.png" alt=""></div><div><b><span class="fnum">1</span>מקבלים SIM</b>${o.sim === "pickup" ? "ניתן לאסוף את ה-SIM באחת מחנויות הום סנטר, <br>ללא כל תיאום מראש." : "מוקד השליחויות ייצור עמכם קשר בהקדם <br>לתיאום מועד קבלת ה-SIM."}</div></li><li><div class="o"><img src="${A}del1.png" alt=""></div><div><b><span class="fnum">2</span>מפעילים SIM</b>אצלנו להפעיל את ה-SIM זה פשוט וקל. <br>עקבו אחר ההוראות הרשומות על גבי המעטפה.</div></li>`}</ol>
      ${o.sim === "courier" ? "" : `<p class="h3">כעת ניתן להמשיך להפעלת הקו<br>ולהשלמת תהליך ההתחברות בכמה צעדים פשוטים.</p>`}<p>מוקד השירות שלנו זמין 24/7 במספר <span class="num">*5166</span></p>
      ${o.sim === "courier" ? `<section class="wait-sim"><p class="h3 red">תודה שבחרת wecom</p><p><b>לאחר קבלת המשלוח של כרטיס ה-SIM תוכל לחזור לאתר שלנו על מנת להפעיל את המנוי.</b></p></section>` : `<div class="row mid" style="margin-top:18px"><button class="btn next full" data-a="activateNext">להפעלת המנוי</button></div>`}</div></main>${footer()}`;
  };

  /* ---------- activation ---------- */
  const girl = `<img class="girl" src="${A}girl.png" alt="">`;
  P.activate = () => {
    const a = S.act || (S.act = { type: S.order ? (S.order.sim === "esim" ? "esim" : "sim") : "esim" });
    return `${header("act")}<main class="pg side"><div class="wrap">${actSteps("activate")}<div class="act x-act"><h1>להפעיל את הסים שלנו זה קל ופשוט</h1>${girl}<form class="act-f x-page" id="act" novalidate>
      <div class="x-simt"><span>סוג הסים שברשותכם</span><div class="x-simg" role="group" aria-label="סוג סים"><button type="button" data-a="chip" data-k="esim" aria-pressed="${a.type === "esim"}">eSIM</button><button type="button" data-a="chip" data-k="sim" aria-pressed="${a.type === "sim"}">SIM</button></div></div>
      <div class="stack">${xfld("aPhone", "מה מספר הטלפון שלך?", "הקישו את מספר הטלפון הנייד אותו תרצו להגדיר על כרטיס ה-SIM", { ltr: 1, val: fmtNum(a.phone || ""), attr: 'inputmode="tel" maxlength="12"' })}${xfld("aId", "מה מספר תעודת הזהות שלך?", "רשמו מספר תעודת זהות/ח.פ כולל ספרת ביקורת, כפי שהוזנו בעת הזמנת ה-SIM", { ltr: 1, val: a.idn || "", attr: 'inputmode="numeric" maxlength="9"' })}${xfld("aCard", "מהן 4 ספרות אחרונות של כרטיס האשראי?", "רשמו את 4 הספרות האחרונות של אמצעי התשלום (כרטיס אשראי או מספר חשבון בנק), כפי שהוזנו בעת הזמנת ה-SIM", { ltr: 1, val: a.card || "", attr: 'inputmode="numeric" maxlength="4"' })}${a.type === "sim" ? xfld("aSim", "מהו מספר ה-SIM?", "רשמו את מספר ה-SIM (19 ספרות, על גב הכרטיס)", { ltr: 1, val: a.iccid || "", attr: 'inputmode="numeric" maxlength="19"' }) : ""}</div>
      <p class="alert" id="act-e" role="alert" hidden></p><div class="row mid" style="margin-top:14px"><button class="btn next full">להמשך</button></div></form></div></div></main>`;
  };

  /* porting hours: Sunday to Thursday 8:00-21:00, Friday 8:00-12:00, closed on Saturday */
  const hoursOf = (d) => { const w = d.getDay(); return w === 6 ? null : w === 5 ? [8, 12] : [8, 21]; };
  const openNow = () => { const n = new Date(), h = hoursOf(n), m = n.getHours() * 60 + n.getMinutes(); return !!h && m >= h[0] * 60 && m < h[1] * 60; };
  function nextOpen() { const d = new Date(), h0 = hoursOf(d), m = d.getHours() * 60 + d.getMinutes(); if (h0 && m < h0[0] * 60) { d.setHours(h0[0], 0, 0, 0); return d; } do { d.setDate(d.getDate() + 1); } while (!hoursOf(d)); d.setHours(8, 0, 0, 0); return d; }
  const dmy = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
  const hm = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  const DAYN = ["א׳", "ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳"];

  const otpBody = (declare) => `<img class="otp-ic" src="${A}otp.png" alt=""><p style="font-weight:600">קוד אימות נשלח אליך</p><h1 class="h1" style="font-size:32px;margin-bottom:18px">איזה קוד קיבלת?</h1><form id="otp" class="x-page" novalidate>${xfld("code", "מה הקוד?", "רשמו את הקוד שהתקבל בהודעה", { ltr: 1, val: "", attr: 'inputmode="numeric" maxlength="6"' })}<p class="sms" dir="rtl">SMS לדוגמה: קוד האימות שלך הוא <b class="num">${ui.code}</b></p><p class="row mid" style="margin:8px 0"><button type="button" class="link" data-a="resend">לא קיבלתי קוד, שלחו לי שוב</button></p>${declare ? xchk("decl", `אני מצהיר/ה כי אני בעל/ת הקו ואני מסכימ/ה <span class="red">לתנאי הניוד</span>`, false) : ""}<p class="alert" id="otp-e" role="alert" hidden></p><div class="row mid" style="margin-top:14px"><button class="btn next">להמשך</button></div></form>`;
  const newCode = () => { ui.code = String(100000 + Math.floor(Math.random() * 900000)); };
  P.verify = () => { if (!ui.code) newCode(); return `${header("act")}<main class="pg side"><div class="wrap">${actSteps("verify")}<div class="narrow center card x-page vcard">${otpBody(true)}</div></div></main>`; };
  P.qr = () => `${header("act")}<main class="pg side"><div class="wrap center">${actSteps("qr")}<div class="card vcard qcard"><h1 class="h1">כמה קליקים ויש לך eSIM</h1><div class="qsteps"><p>הקוד מקושר אך ורק למספר <b>${num(S.act.phone)}</b></p><ol class="num-l"><li>ודאו שהמכשיר מחובר לאינטרנט או ל-WiFi</li><li>סרקו את קוד ה-QR</li><li>עקבו אחר ההוראות במכשיר</li></ol></div><img class="qrbox" src="${A}qr.svg" alt="קוד QR להמחשה"><p class="h3 red">זקוקים לעזרה?</p><p class="fine" style="margin:6px auto">מוקד השירות שלנו זמין 24/7 במספר <span class="num">*5166</span><br>או השתמש <button class="link red" data-a="guideEsim">במדריך להתקנת eSIM</button></p><p class="note-i">${ic("mail", 18)}פרטי ה-eSIM נשלחו גם למייל. מומלץ לשמור אותם לשימוש עתידי.</p><div class="row mid" style="margin-top:20px"><button class="btn next full" data-a="qrNext">לאחר סריקת העמוד לחץ להמשך</button></div></div></div></main>`;
  P.unknown = () => `${header("act")}<main class="pg side"><div class="wrap center" style="padding-top:50px"><h1 class="h1">רק רגע...<br>אנחנו לא מזהים את המספר</h1><p class="h3" style="font-weight:400;margin:44px 0 16px">איך יהיה לך נוח שניצור קשר?</p><button class="wa" data-a="off">ב- WhatsApp<svg width="36" height="36" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#25d366"/><path fill="#fff" d="M12.1 5.2a6.7 6.7 0 0 0-5.8 10.1l-.9 3.3 3.4-.9a6.7 6.7 0 1 0 3.3-12.5Zm3.9 9.5c-.2.5-1 .9-1.4 1-.4 0-.8.2-2.6-.6-2.2-.9-3.6-3.2-3.7-3.3-.1-.2-.9-1.2-.9-2.2s.5-1.6.8-1.8c.2-.2.4-.3.6-.3h.4c.1 0 .3 0 .5.4l.7 1.6c0 .1.1.3 0 .4l-.3.4-.3.4c-.1.1-.2.2-.1.4.1.2.6 1 1.3 1.6.9.8 1.6 1 1.8 1.1.2.1.4.1.5-.1l.7-.8c.2-.2.3-.2.5-.1l1.6.8c.2.1.4.2.4.3.1.1.1.4-.1.8Z"/></svg></button><p style="margin:18px 0 34px;font-weight:500">שיחה עם נציג <span class="num">*5166</span></p><div class="row mid"><button class="btn" data-a="go" data-h="activate">לתיקון הפרטים</button><button class="btn text" data-a="go" data-h="home">חזרה לעמוד הבית</button></div></div></main>`;
  P.live = () => {
    const a = S.act, r = S.acts[a.phone], port = r.port, st = r.start ? new Date(r.start) : null, en = r.end ? new Date(r.end) : null;
    const day = (d) => `<span class="fdl">ביום ${DAYN[d.getDay()]} <strong class="num fday">${dmy(d)}</strong> בשעה <strong class="num fday">${hm(d)}</strong></span>`; /* date and time come from the porting data, only they are bold */
    const left = S.order ? S.lines.filter((l) => !S.acts[l.number]) : [];
    return `${header("act")}<main class="pg side"><div class="wrap center">${actSteps("live")}<div class="sigw"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="w w3" cx="60" cy="60" r="56"/><circle class="w w2" cx="60" cy="60" r="44"/><circle class="core" cx="60" cy="60" r="30"/><path class="tick-p" d="M47 61l9 9 17-19"/></svg></div><h1 class="h1">${r.later ? "הפעלת ה-SIM נקלטה בהצלחה!" : "הפעלת ה-SIM בוצעה בהצלחה!"}</h1><p class="h3 red" style="margin-top:10px">ברוכים הבאים ל-wecom</p><p>מוקד השירות שלנו זמין 24/7 במספר <span class="num">*5166</span></p>
      <h2 class="h2" style="font-weight:400">אז מה קורה עכשיו?</h2>
      <ol class="flow three card">${port ? `<li><div class="o"><img src="${A}act5.svg" alt=""></div><div><b class="fn"><span class="fnum">1</span>תהליך הניוד יחל</b>${day(st)}</div></li><li><div class="o"><svg class="fport" viewBox="0 0 48 48" aria-hidden="true"><rect class="p1" x="8" y="15" width="14" height="25" rx="3"/><path class="p1" d="M13 35.5h4"/><rect class="p2" x="27" y="15" width="14" height="25" rx="3"/><path class="p2" d="M32 35.5h4"/><path class="ar" d="M34 11c-3-4-12-5-17 0"/><path class="ar" d="M17.5 6.5 16.8 11.5l5 .6"/></svg></div><div><b class="fn"><span class="fnum">2</span>תהליך הניוד עתיד להסתיים</b>${day(en)}</div></li>` : `<li><div class="o"><img src="${A}act5.svg" alt=""></div><div><b class="fn"><span class="fnum">1</span>הקו החדש שלך פעיל</b></div></li>`}<li><div class="o"><img src="${A}del1.png" alt=""></div><div><span class="fnum">${port ? 3 : 2}</span>${a.type === "esim" ? "כאשר אין קליטה במכשירך, <br class='mbr'>יש לוודא שפרופיל ה&#8209;eSIM של wecom פעיל ולהפעיל את המכשיר מחדש." : "כאשר אין קליטה במכשירך, <br class='mbr'>יש להכניס את ה&#8209;SIM של wecom ולהפעיל את המכשיר מחדש."}</div></li></ol>
      <p class="lineNo">מספר קו <span class="red">${num(a.phone)}</span></p><p style="font-weight:500">בסיום התהליך יש לעדכן הגדרות גלישה במכשיר.<br>תוכלו להיעזר <span class="red">במדריכים שלנו</span></p><p class="row mid" style="margin-top:8px"><button class="link" data-a="off">מדריך ל-Android</button><button class="link" data-a="off">מדריך ל-iOS</button></p>
      ${port ? `<section class="card know"><img class="clock" src="${A}clock.svg" alt=""><h2 class="h3">חשוב לנו שתדעו</h2><p style="margin:18px 0"><span class="finfo">${ic("info", 18)}ניתן לנייד קו רק בשעות הפעילות:</span><br>ימי חול א-ה בין השעות 8:00-21:00<br>בימי ו׳ וערבי חג בשעות 8:00-12:00</p><p>בקשות ניוד שיתקבלו מחוץ לשעות הפעילות יטופלו ביום העסקים הבא החל מ-08:00 בבוקר.</p></section>` : ""}
      <p class="h3 needhelp">זקוקים לעזרה?</p><p>בכל פנייה מוקדי השירות שלנו עומדים לרשותכם 24/7 ב-<span class="num">*5166</span></p><p class="h3 red thanks">תודה שבחרתם wecom</p>
      <div class="row mid" style="margin-top:22px">${left.length ? `<button class="btn next" data-a="activateNext">להפעלת ${num(left[0].number)}</button>` : `<button class="btn next" data-a="another">להפעלת סים נוסף</button>`}<button class="btn text" data-a="go" data-h="home">לעמוד הבית</button></div></div></main>${footer()}`;
  };

  /* ---------- personal area ---------- */
  P.login = () => `${header("home")}<main class="pg"><div class="wrap narrow center card x-page vcard"><h1 class="h1">כניסה לאזור האישי</h1><p class="vsub">להתחברות לאזור האישי יש להקליד קוד</p><p style="margin-bottom:20px">מייד יישלח אליך הקוד לנייד או לדואר אלקטרוני</p><form id="login" novalidate>${xfld("lPhone", "מה מספר הטלפון שלך?", "הקישו את מספר הטלפון הנייד", { ltr: 1, val: "", attr: 'inputmode="tel" maxlength="12"' })}<div class="x-simt vvia"><span>שלחו לי את הקוד ב:</span>${xseg("via", "אופן שליחה", [["sms", "SMS"], ["mail", "דואר אלקטרוני"]], "sms")}</div><p class="alert" id="login-e" role="alert" hidden></p><div class="row mid" style="margin-top:14px"><button class="btn next">שלחו לי קוד כניסה</button></div></form></div></main>${footer()}`;
  /* ---------- English guide ---------- */
  const GUIDE = {
    home: ["Original design · Plans", "Cards, prices and terms as on we-com.co.il (24 Nov 2026)."],
    number: ["Sale 1/4 · Choose a number", "Keep your number (verified by SMS) or pick a new one. Add up to five lines, each with its own plan."],
    details: ["Sale 2/4 · Your details", "Private or business, SIM type and delivery. Fields check themselves, including the ID check digit."],
    order: ["Sale 3/4 · Confirm the order", "Monthly and one-time charges are separated: first two months and after."],
    pay: ["Sale 4/4 · Payment", "Simulated. Nothing is charged."], done: ["Order complete", "The next step, activating the line, is one tap away."],
    activate: ["Activation · Identify", "eSIM or SIM. Details are matched against the order; unknown numbers get a helpful dead end."],
    when: ["Activation · When to port", "Now, or a future date and time. Only real porting hours can be picked."],
    verify: ["Activation · Verify ownership", "The code is shown on screen because no SMS is sent."], qr: ["Activation · Install eSIM", "The code here is an illustration."],
    live: ["Line activated", "Tells customers exactly what happens next and when."], unknown: ["Number not recognised", "A way forward instead of an error."], login: ["Personal area · Sign in", "Use a number from your order, or the demo customer."],
  };
  function guide(r) {
    const g = GUIDE[r] || ["", ""], fill = ["details", "pay", "activate", "verify", "login"].includes(r) || (r === "number" && ui.choice === "keep");
    document.body.classList.toggle("noguide", ui.hide);
    if (ui.hide) { $("guide").innerHTML = `<button data-a="guide" aria-label="Show the prototype guide">Guide</button>`; return; }
    $("guide").innerHTML = `<p><b>${g[0]}</b><small>${g[1]}</small></p>${r === "activate" ? `<button data-a="errs">Show an error</button>` : ""}${r === "details" && !S.known ? `<button data-a="fillKnown">Existing customer</button>` : ""}${fill ? `<button class="go" data-a="fill">Fill demo data</button>` : ""}<button data-a="reset">Restart</button><button data-a="guide">Hide</button>`;
  }

  /* ---------- routing ---------- */
  const GATE = {
    details: () => ready() || "number", order: () => (ready() && S.f.okd) || "details", pay: () => (ready() && S.f.okd && S.agree) || "order", done: () => !!S.order || "home",
    when: () => !!(S.act && S.act.ok) || "activate", verify: () => !!(S.act && S.act.ok) || "activate", qr: () => !!(S.act && S.act.ok) || "activate", live: () => !!(S.act && S.acts[S.act.phone]) || "activate",
  };
  let last = "";
  function render() {
    let r = location.hash.slice(1) || "home";
    if (["cell", "abroad", "data", "family", "support"].includes(r)) { /* links from the shop menu */ if (["family", "support"].includes(r)) setTimeout(() => toast("העמוד הזה אינו חלק מאב הטיפוס"), 300); else { ui.tab = r; setTimeout(() => { const e = $("plans"); if (e) e.scrollIntoView(); }, 60); } location.replace("#home"); return; }
    if (r === "account") { location.replace(S.user ? AREA : "#login"); return; }
    if (r === "when") { location.replace("#activate"); return; } /* no future porting date on we-com.co.il */ /* the personal area is its own app */
    if (!P[r]) r = "home";
    const g = GATE[r] && GATE[r]();
    if (typeof g === "string") { location.replace("#" + g); return; }
    const same = r === last, car = same ? [...app.querySelectorAll(".plans")].map((x) => x.scrollLeft) : [], y = scrollY, f = document.activeElement && document.activeElement.id;
    if (!same) { ui.drop = null; if (r !== "number") { ui.adding = false; } if (last === "verify") ui.code = null; }
    app.innerHTML = P[r](); guide(r); wire(r); app.querySelectorAll(".tiers").forEach(carousel); app.querySelectorAll(".plans").forEach((x, i) => { if (car[i]) x.scrollTo({ left: car[i], behavior: "instant" }); });
    if (same) { const m = app.querySelector(".pg"); if (m) m.style.animation = "none"; scrollTo({ top: y, behavior: "instant" }); if (f && $(f)) $(f).focus({ preventScroll: true });  const op = app.querySelector(".drop .cal, .drop .times"); if (op) op.closest(".drop").scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    else { scrollTo({ top: 0, behavior: "instant" }); const h = app.querySelector("h1"); if (h && last) { h.tabIndex = -1; h.style.outline = "none"; h.focus({ preventScroll: true }); } closePop(); }
    last = r; save();
  }

  /* ---------- helpers for forms ---------- */
  function mark(id, msg) {
    const w = app.querySelector(`[data-f="${id}"]`) || layer.querySelector(`[data-f="${id}"]`); if (!w) return;
    w.classList.toggle("bad", !!msg); const s = w.querySelector("small"), i = w.querySelector("input");
    s.textContent = msg || s.dataset.help || ""; if (w.classList.contains("x-fld")) s.hidden = !s.textContent; if (i) i.setAttribute("aria-invalid", String(!!msg));
  }
  function check(rules, get) { let first = null; for (const id in rules) { const m = rules[id](get(id)); mark(id, m); if (m && !first) first = id; } if (first && $(first)) { $(first).focus(); $(first).scrollIntoView({ block: "center" }); } return !first; }
  const fail = (id, m) => { const e = $(id); e.textContent = m; e.hidden = !m; };
  let tt; const toast = (m) => { const t = $("toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2800); };
  let opener = null;
  function pop(html, big) {
    opener = document.activeElement;
    layer.innerHTML = `<div class="veil" data-a="veil"><div class="pop ${big === true ? "big" : big || ""}" role="dialog" aria-modal="true"><button class="x" data-a="close" aria-label="סגירה">×</button>${html}</div></div>`;
    const f = layer.querySelector("input") || layer.querySelector("button"); f.focus();
  }
  const busy = (t) => { layer.innerHTML = `<div class="veil"><div class="sig" role="status" aria-label="${t}"><img class="l" src="${A}sig3.svg" alt=""><i class="s0"></i><img class="r" src="${A}sig3.svg" alt=""></div></div>`; };
  const idle = () => { layer.innerHTML = ""; };
  const oops = (m, btn = "לסגירה", act = "close") => pop(`<h2 class="h1" style="font-size:28px;margin-bottom:10px">לתשומת לבכם</h2><p class="red" style="font-weight:500;margin-bottom:22px">${m}</p><button class="btn" data-a="${act}" data-h="home">${btn}</button>`, "gray");
  function closePop() { layer.innerHTML = ""; if (opener && document.contains(opener)) opener.focus(); opener = null; }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && layer.innerHTML) closePop();
    if (e.key === "Tab" && layer.innerHTML) { const f = [...layer.querySelectorAll("button,input,select,a")].filter((x) => !x.disabled); if (!f.length) return; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches("[role=link][data-a]")) { e.preventDefault(); e.target.click(); }
  });

  const DET = () => ({
    first: must("נא למלא שם פרטי"), last: must("נא למלא שם משפחה"),
    idn: (v) => (idOk(v) ? "" : "מספר תעודת הזהות אינו תקין, בדקו את ספרת הביקורת"),
    ...(S.f.kind === "business" ? { biz: (v) => (digits(v).length === 9 ? "" : "מספר ח.פ כולל 9 ספרות") } : {}),
    mail: (v) => (mailOk(v) ? "" : "נא למלא כתובת דואר אלקטרוני תקינה"), tel: (v) => (phoneOk(v) ? "" : "נא למלא מספר נייד תקין, 10 ספרות"),
    city: must("נא למלא יישוב"), street: must("נא למלא רחוב"), house: must("נא למלא מספר בית"), apt: must("נא למלא מספר דירה"),
    ...(S.f.sim === "courier" && S.f.same === false ? { shName: must("נא למלא שם נמען"), shCity: must("נא למלא יישוב"), shAddr: must("נא למלא כתובת") } : {}),
  });

  function addNumber(n, port) {
    const l = S.lines.find((x) => !x.number);
    if (l) Object.assign(l, { number: n, port });
    else S.lines.push({ id: "l" + Date.now(), number: n, port, plan: null });
    if (ui.nextPlan) { const t = S.lines.find((x) => x.number === n); if (!t.plan) t.plan = ui.nextPlan; ui.nextPlan = null; }
    ui.choice = null; ui.number = null; ui.portNum = ""; ui.newNum = ""; ui.shown = 3; ui.adding = false; render(); toast("המספר נבחר בהצלחה!");
  }
  function finishActivation() {
    const a = S.act, l = S.lines.find((x) => x.number === a.phone), port = !!(l && l.port);
    /* porting starts right away during porting hours, otherwise at the next opening (demo times) */
    const st = port ? (openNow() ? new Date(Date.now() + 5 * 60000) : nextOpen()) : null;
    S.acts[a.phone] = { port, later: port && !openNow(), start: st && st.getTime(), end: st && st.getTime() + 24 * 60000 };
    ui.code = null; save(); go("live");
  }
  const afterVerify = () => (S.act.type === "esim" ? go("qr") : finishActivation());
  function startAct(n) { S.act = { type: S.order ? (S.order.sim === "esim" ? "esim" : "sim") : "esim", phone: n || "" }; go("activate"); }

  function takeNew() {
    const n = ui.number; /* numbers come only from our pool */
    if (!n) return toast("בחרו מספר מהרשימה");
    if (mine(n)) return toast("המספר כבר נמצא בהזמנה");
    if (!POOL.includes(n)) return oops("מספר הטלפון המבוקש אינו זמין.<br>נא לבחור מספר נוסף.");
    ui.newNum = ""; addNumber(n, false);
  }
  /* an ID the system already knows: verify by payment digits, then fill in the rest */
  const KNOWN = { idn: "300000007", card: "1121", first: "נועה", last: "כהן", mail: "noa@example.com", tel: "050-000-0001", city: "חיפה", street: "הנביאים", house: "22", apt: "7", floor: "3", ent: "ב" };
  function askKnown() {
    pop(`<h2 class="h1" style="font-size:28px;margin-bottom:8px">רגע, אולי אנחנו כבר מכירים?</h2><p style="font-weight:300;margin-bottom:18px">במידה ואתם לקוחות קיימים של wecom, אנא הזינו את 4 הספרות האחרונות של אמצעי התשלום על מנת לזהות את המנוי.</p><form id="kn" novalidate>${fld("kCard", "4 ספרות אחרונות של אמצעי התשלום", "רשמו את 4 הספרות האחרונות של אמצעי התשלום (כרטיס אשראי או מספר חשבון בנק)", { ltr: 1, val: "", attr: 'inputmode="numeric" maxlength="4"' })}<p class="sms">להדגמה: 1121</p><div class="row mid" style="margin-top:14px"><button class="btn">להשלמת התהליך</button></div></form><button class="link" data-a="notKnown" style="margin-top:8px">אני לקוח חדש</button>`, "gray");
    $("kn").addEventListener("submit", (e) => { e.preventDefault(); if (digits($("kCard").value) !== KNOWN.card) { mark("kCard", "הספרות אינן תואמות לחשבון"); $("kCard").focus(); return; } const { card, ...k } = KNOWN; Object.assign(S.f, k); S.known = true; layer.innerHTML = ""; render(); toast("שלום " + KNOWN.first + ", שמחים שחזרת"); });
  }
  function askAdmin() {
    pop(`<p class="h3">כמעט סיימנו...</p><h2 class="h1" style="font-size:30px;margin-bottom:8px">בחירת מנהל חשבון</h2><p class="admp"><span>מנהל החשבון הינו בעל הקו שבעליו רשאי לערוך את כל פרטי המנויים, לרבות אמצעי התשלום.</span> <span>במקרה של מספר קווי טלפון, <br class='mbr'>יש לבחור מבין הקווים את מנהל החשבון:</span></p><form id="adm" style="display:grid;justify-items:center;gap:2px">${S.lines.map((l, i, all) => tick("adm", l.id, `מספר מנוי <b class="red">${num(l.number)}</b>`, all.some((x) => x.number === digits(S.f.tel)) ? l.number === digits(S.f.tel) : i === 0)).join("")}<button class="btn" style="margin-top:14px">לאישור</button></form>`, "gray");
    $("adm").addEventListener("submit", (e) => { e.preventDefault(); S.admin = e.target.adm.value; layer.innerHTML = ""; go("order"); });
  }
  function otpSubmit(e, ok, declare) {
    e.preventDefault();
    const v = digits($("code").value), box = layer.querySelector("[name=decl]") || app.querySelector("[name=decl]");
    if (v !== ui.code) { mark("code", v ? "הקוד אינו תואם. נסו שוב" : "נא להקליד את הקוד"); $("code").focus(); return; }
    mark("code", "");
    if (declare && !box.checked) { fail("otp-e", "כדי להמשיך יש לאשר את ההצהרה"); box.focus(); return; }
    ok();
  }

  function wire(r) {
    const sub = (id, fn) => { const f = $(id); if (f) f.addEventListener("submit", fn); };
    if (r === "number") {
      app.querySelectorAll('[name="cha"],[name="chb"]').forEach((x) => x.addEventListener("change", () => { ui.choice = x.value; render(); }));
      sub("port-f", (e) => {
        e.preventDefault(); const v = digits($("port").value); ui.portNum = v;
        const m = !phoneOk(v) ? "נא למלא מספר נייד תקין, 10 ספרות" : mine(v) ? "המספר כבר שלך או נמצא בהזמנה" : "";
        mark("port", m); if (m) return $("port").focus();
        newCode(); pop(otpBody(false)); $("otp").addEventListener("submit", (ev) => otpSubmit(ev, () => { layer.innerHTML = ""; ui.code = null; addNumber(v, true); }));
      });
    }
    if (r === "number") sub("new-f", (e) => { e.preventDefault(); takeNew(); });
    if (r === "details") {
      const F = $("det");
      F.addEventListener("input", (e) => { const t = e.target; if (t.type === "text" || t.type === "email" || !t.type) { S.f[t.name] = t.value; save(); } });
      F.addEventListener("change", (e) => { const t = e.target; if (t.type === "radio") { S.f[t.name] = t.value; render(); } else if (t.type === "checkbox") { S.f[t.name] = t.checked; if (t.name === "same") render(); save(); } });
      F.addEventListener("focusout", (e) => { const rule = DET()[e.target.name]; if (rule && e.target.value) mark(e.target.name, rule(e.target.value)); if (e.target.name === "idn" && digits(e.target.value) === KNOWN.idn && !S.known && ui.askKnown && !layer.innerHTML) askKnown(); });
      F.addEventListener("submit", (e) => { e.preventDefault(); F.querySelectorAll("[data-f] input").forEach((i) => { S.f[i.name] = i.value.trim(); }); const ok = check(DET(), (id) => S.f[id]); fail("det-e", ok ? "" : "יש כמה פרטים שצריך להשלים או לתקן"); S.f.okd = ok; if (!ok) return; if (digits(S.f.idn) === KNOWN.idn && !S.known && ui.askKnown) return askKnown(); if (S.lines.length > 1 && !line(S.admin)) return askAdmin(); go("order"); });
    }
    if (r === "order") { wireDd(app.querySelector('[data-dd="intl"]'), (v) => { S.intl = v; save(); }); app.querySelector("[name=agree]").addEventListener("change", (e) => { S.agree = e.target.checked; fail("ord-e", ""); save(); }); }
    if (r === "pay") {
      const c = $("cnum"), x = $("cexp");
      c.addEventListener("input", () => { c.value = digits(c.value).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1  "); });
      x.addEventListener("input", () => { const d = digits(x.value).slice(0, 4); x.value = d.length > 2 ? d.slice(0, 2) + "/" + d.slice(2) : d; });
      sub("pay", (e) => {
        e.preventDefault();
        const ok = check({ cname: must("נא למלא את שם בעל הכרטיס"), cnum: (v) => (digits(v).length >= 14 ? "" : "נא למלא מספר כרטיס תקין"), cexp: (v) => { const [m, y] = v.split("/").map(Number); return !m || m > 12 || !y ? "MM/YY" : new Date(2000 + y, m, 1) <= new Date() ? "תוקף הכרטיס פג" : ""; }, ccvv: (v) => (/^\d{3,4}$/.test(v) ? "" : "3 ספרות") }, (id) => $(id).value);
        if (!ok) return;
        busy("מאשרים את התשלום");
        const last4 = digits(c.value).slice(-4);
        setTimeout(() => { S.order = { no: String(20260000 + Math.floor(Math.random() * 9999)), first: S.f.first, sim: S.f.sim, last4, idn: digits(S.f.idn) }; S.acts = {}; S.act = null; save(); idle(); location.replace("#done"); }, 2200);
      });
    }
    if (r === "activate") sub("act", (e) => {
      e.preventDefault(); const a = S.act;
      Object.assign(a, { phone: digits($("aPhone").value), idn: digits($("aId").value), card: digits($("aCard").value), iccid: $("aSim") ? digits($("aSim").value) : "" });
      const rules = { aPhone: (v) => (phoneOk(v) ? "" : "נא למלא מספר נייד תקין, 10 ספרות"), aId: (v) => (digits(v).length >= 8 ? "" : "נא למלא מספר זהות כולל ספרת ביקורת"), aCard: (v) => (digits(v).length === 4 ? "" : "נא למלא 4 ספרות"), ...(a.type === "sim" ? { aSim: (v) => (digits(v).length === 19 ? "" : "מספר ה-SIM כולל 19 ספרות") } : {}) };
      if (!check(rules, (id) => $(id).value)) return;
      const l = S.order && S.lines.find((x) => x.number === a.phone);
      if (!l) { a.ok = false; save(); return go("unknown"); }
      if (S.acts[a.phone]) return oops("מספר הסים שהוקש כבר פעיל<br>אנא נסו שנית");
      if (a.type === "sim" && /0000$/.test(a.iccid)) return oops("הסים המבוקש לא נמצא במערכת<br>אנא נסו שנית");
      if (+a.idn !== +S.order.idn || a.card !== S.order.last4) { mark("aId", "בדקו את מספר הזהות"); mark("aCard", "בדקו את 4 הספרות האחרונות"); return oops("החשבון לא נמצא במערכת.<br>נא וודאו שוב שהפרטים שהוזנו נכונים."); }
      a.ok = true; a.when = "now"; a.day = a.time = null; if (l.port) go("verify"); else afterVerify(); /* a new number needs no code */ /* porting is immediate, as on we-com.co.il: no future date step */
    });
    if (r === "verify") sub("otp", (e) => otpSubmit(e, afterVerify, true));
    if (r === "login") sub("login", (e) => {
      e.preventDefault(); const v = digits($("lPhone").value), hit = S.order && (S.lines.some((l) => l.number === v) || digits(S.f.tel) === v), guest = { "0540000001": ["נועה כהן", "normal"], "0540000002": ["איתי כהן", "member"] }[v];
      mark("lPhone", phoneOk(v) ? "" : "נא למלא מספר נייד תקין, 10 ספרות"); if (!phoneOk(v)) return;
      if (!hit && !guest) { fail("login-e", "לא מצאנו מנוי עם המספר הזה. השלימו הזמנה ואז התחברו."); return; }
      fail("login-e", ""); newCode(); pop(otpBody(false)); $("otp").addEventListener("submit", (ev) => otpSubmit(ev, () => { layer.innerHTML = ""; ui.code = null; S.user = hit ? `${S.f.first} ${S.f.last}` : guest[0]; S.demo = hit ? null : guest[1]; save(); location.href = AREA; }));
    });
  }

  const DEMO = { first: "מאיה", last: "לוי", idn: "123456782", mail: "maya@example.com", tel: "050-000-0000", city: "תל אביב", street: "הרצל", house: "10", apt: "4", floor: "2", ent: "א" };
  function fill() {
    const r = location.hash.slice(1), put = (id, v) => { if ($(id)) { $(id).value = v; mark(id, ""); } };
    if (r === "number") { ui.portNum = S.lines.some((l) => l.number === "0541234567") ? "0541234568" : "0541234567"; put("port", fmtNum(ui.portNum)); }
    if (r === "details") { S.known = false; Object.assign(S.f, DEMO, S.f.sim === "courier" ? { shName: "מאיה לוי", shCity: "תל אביב", shAddr: "הרצל 10/4" } : {}); render(); }
    if (r === "pay") { put("cname", "Maya Levi"); put("cnum", "1234  5678  9101  1121"); put("cexp", "12/30"); put("ccvv", "123"); }
    if (r === "activate") { const l = S.lines.find((x) => x.number && !S.acts[x.number]) || S.lines[0]; if (!S.order) { toast("אין עדיין הזמנה. אפשר להזין פרטים ולראות את מסך ׳מספר לא מזוהה׳"); put("aPhone", "054-123-4567"); put("aId", DEMO.idn); put("aCard", "1121"); } else { put("aPhone", fmtNum(S.act.phone || l.number)); put("aId", S.order.idn); put("aCard", S.order.last4); } put("aSim", "8997212345678901234"); }
    if (r === "verify") { put("code", ui.code); const d = app.querySelector("[name=decl]"); if (d) d.checked = true; }
    if (r === "login") put("lPhone", S.order && S.lines[0] ? fmtNum(S.lines[0].number) : "054-000-0001");
  }

  /* ---------- clicks ---------- */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-a]"); if (!el) return;
    const d = el.dataset;
    switch (d.a) {
      case "go": ui.planFor = null; go(d.h); break;
      case "back": if (history.length > 1) history.back(); else go("home"); break;
      case "nav": if (+d.i === 4) location.href = "/shop/"; else if (+d.i < 3) { ui.tab = ["cell", "abroad", "data"][+d.i]; render(); $("plans").scrollIntoView(); } else toast("העמוד הזה אינו חלק מאב הטיפוס"); break;
      case "tab": ui.tab = d.k; render(); break;
      case "more": ui.openPlan[d.k] = !ui.openPlan[d.k]; render(); break;
      case "join": if (S.order) { /* a signed-in customer who adds a line keeps the lines they already have */ const o = S; S = fresh(); if (o.user) Object.assign(S, { user: o.user, f: o.f, past: { first: o.f.first, last4: o.order.last4, no: o.order.no, lines: [...((o.past && o.past.lines) || []), ...o.lines], acts: { ...((o.past && o.past.acts) || {}), ...o.acts } } }); } if (ready()) { ui.nextPlan = d.p; ui.adding = true; ui.choice = null; go("number"); break; } S.lines = S.lines.filter((l) => l.number); S.lines.push({ id: "l" + Date.now(), number: null, plan: d.p }); ui.choice = null; go("number"); break;
      case "setplan": { const id = el.closest(".linecard").querySelector("[data-id]").dataset.id; line(id).plan = d.p; ui.planFor = null; S.agree = false; render(); toast("החבילה נבחרה"); { const to = app.querySelector(".lrow.need") || app.querySelector(".addl") || app.querySelector(".after.lnext"); if (to) to.scrollIntoView({ block: "center", behavior: "smooth" }); } break; } /* back to the lines: the next line that needs a plan, otherwise "add a line" */
      case "editplan": if (layer.innerHTML) layer.innerHTML = ""; ui.planFor = d.id; if (d.go) go("number"); else { render(); const k = app.querySelector(".lpick"); if (k) k.scrollIntoView({ block: "start", behavior: "smooth" }); } break;
      case "rm": S.lines = S.lines.filter((l) => l.id !== d.id); if (S.admin === d.id) S.admin = null; ui.planFor = null; S.agree = false; if (!S.lines.length) { S.lines.push({ id: "l" + Date.now(), number: null, plan: "free" }); ui.choice = null; } render(); break;
      case "add": ui.adding = true; ui.choice = null; render(); break;
      case "noadd": ui.adding = false; ui.nextPlan = null; ui.choice = null; render(); break;
      case "num": ui.number = d.n; ui.newNum = ""; render(); break;
      case "morenums": ui.shown += 3; render(); break;
      case "takenum": e.preventDefault(); takeNew(); break;
      case "addplan": ui.nextPlan = d.p; ui.adding = true; ui.choice = null; render(); { const c = app.querySelector(".choose"); if (c) c.scrollIntoView({ block: "center" }); } break;
      case "allroam": ui.allRoam = true; render(); break;
      case "roam": if (S.user) toast("הבקשה נקלטה (להדגמה)"); else { go("login"); toast("חבילות חו״ל מיועדות ללקוחות wecom. התחברו לאזור האישי"); } break;
      case "top": scrollTo({ top: 0 }); break;
      case "cart": cartPop(); break;
      case "cartGo": layer.innerHTML = ""; go(S.f.okd ? (S.agree ? "pay" : "order") : "details"); break;
      case "ship": S.f.same = S.f.same === false; render(); break;
      case "shipSame": S.f.same = true; render(); break;
      case "notKnown": ui.askKnown = false; closePop(); break;
      case "errs": { const E = ["התרחשה תקלה חריגה.<br>אנא נסו שנית", "לא ניתן לבצע פעולה זו בשלב זה<br>אנא נסו שנית", "הסים המבוקש לא נמצא במערכת<br>אנא נסו שנית", "התרחשה תקלה בעת שליחת ההודעה, אנא נסו שנית"]; ui.err = ((ui.err ?? -1) + 1) % E.length; oops(E[ui.err], "לעמוד הבית", "goHome"); break; }
      case "goHome": layer.innerHTML = ""; go("home"); break;
      case "guide": ui.hide = !ui.hide; guide(last); break;
      case "fillKnown": ui.askKnown = true; Object.assign(S.f, { idn: KNOWN.idn }); if ($("idn")) $("idn").value = KNOWN.idn; askKnown(); break;
      case "accLine": ui.accLine = d.id; render(); break;
      case "msgs": ui.msgs = !ui.msgs; render(); break;
      case "abroad": ui.tab = "abroad"; go("home"); break;
      case "plans": ui.tab = "cell"; go("home"); break;
      case "promo": ui.promo = !ui.promo; render(); break;
      case "toPay": if (!S.agree) { fail("ord-e", "כדי להמשיך יש לאשר את עיקרי התכניות והתנאים"); app.querySelector("[name=agree]").focus(); } else go("pay"); break;
      case "activateNext": { const n = S.lines.find((l) => l.number && !S.acts[l.number]); if (n || !S.order) startAct(n && n.number); else { toast("כל הקווים כבר הופעלו"); go(S.user ? "account" : "home"); } break; }
      case "activateLine": startAct(d.n); break;
      case "another": startAct(""); break;
      case "chip": Object.assign(S.act, { type: d.k, phone: digits($("aPhone").value), idn: digits($("aId").value), card: digits($("aCard").value) }); render(); break;
      case "resend": newCode(); { const b = document.querySelector(".sms b"); if (b) b.textContent = ui.code; } toast("שלחנו קוד חדש"); break;
      case "qrNext": finishActivation(); break;
      case "countries": pop(`<h2 class="h3">מדינות נתמכות</h2><ul class="list2">${COUNTRIES.map((c) => `<li>${c}</li>`).join("")}</ul>`, true); break;
      case "devices": pop(`<h2 class="h3">מכשירים נתמכים</h2><ul class="list2">${DEVICES.map((c) => `<li>${c}</li>`).join("")}</ul>`, true); break;
      case "guideEsim": pop(`<h2 class="h3">מדריך להתקנת eSIM</h2><ol style="text-align:right;line-height:1.9"><li>פתחו את הגדרות המכשיר ובחרו ׳סלולר׳</li><li>בחרו ׳הוספת eSIM׳</li><li>סרקו את קוד ה-QR</li><li>אשרו את הוספת הקו והפעילו את המכשיר מחדש</li></ol>`); break;
      case "agent": pop(`<h2 class="h3">שיחה עם נציג</h2><p style="margin:10px 0">מוקד השירות שלנו זמין 24/7</p><p class="lineNo red"><span class="num">*5166</span></p>`); break;
      case "logout": S.user = null; save(); go("home"); break;
      case "off": toast("הקישור הזה אינו חלק מאב הטיפוס"); break;
      case "close": closePop(); break;
      case "veil": if (e.target === el) closePop(); break;
      case "fill": fill(); break;
      case "reset": S = fresh(); Object.assign(ui, { tab: "cell", openPlan: {}, choice: null, number: null, adding: false, planFor: null, code: null, drop: null, nextPlan: null, newNum: "", dDay: null, dTime: null, askKnown: true, msgs: false, accLine: null }); save(); go("home"); break;
    }
  });
  addEventListener("hashchange", render);
  render();
})();
