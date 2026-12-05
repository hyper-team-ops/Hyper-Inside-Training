import {officeNetwork as office} from "./office-network.js";
import {officeDevices, photoURL} from "./office-photos.js";

export const labs = [
  ["network", "شبكة المكتب", "تتبّع الطلَب بين الأجهزة وجرّب الأعطال."],
  ["raid", "محاكي RAID", "وزّع البيانات وشوف أثر تعطل الأقراص والحذف."],
  ["speed", "حاسبة النقل", "حوّل من Mbps إلى MB/s وقدّر وقت التنزيل."],
  ["remote", "الوصول والصلاحيات", "اختبر المسار والهوية والإذن لكل دور."],
];

const options = (items) => items.map(([value, label]) => `<option value="${value}">${label}</option>`).join("");

const students = ["student1", "student2", "student3", "student4"];
const devices = {
  university: {ar:"راوتر الجامعة", en:"University Router", ip:office.university,
    ipLabel:"نطاق الجامعة", role:"منه بيجي المسار الصاعد للمكتب."},
  ...officeDevices,
  internet: {ar:"الإنترنت", en:"Internet", role:"الخدمات الخارجية فوق شبكة الجامعة."},
  zt: {ar:"ZeroTier", en:"ZeroTier", role:"مسار افتراضي للإدارة عن بعد ضمن نموذج المحاكاة."},
};
const links = [
  ["university", "ap"], ["ap", "router"], ["router", "switch"],
  ...["laptop","courses","programs",...students].map(device=>["switch",device]),
  ["university", "internet", "external"], ["internet", "zt", "external"],
];
const coordinates = {
  zt:[91,50], internet:[283,50], university:[475,50], ap:[665,50],
  router:[665,145], switch:[379,150],
  laptop:[91,266], courses:[281,266], programs:[471,266],
  student1:[665,266], student2:[665,392], student3:[471,392], student4:[281,392],
};
// Coordinates are percentages in the cropped clean photo, with leader lines to each location.
const spots = {
  laptop:[9,59,12,76], courses:[23,44,24,63], programs:[35,53,27,66],
  switch:[44,26,52,43], router:[59,30,57,49], ap:[69,42,61,46],
  student1:[47,83,48,62], student2:[66,77,65,57],
  student3:[79,67,70,56], student4:[91,58,77,59],
};
const affectedDevices = {
  internet:{internet:"fault",router:"affected"},
  uplink:{ap:"fault",router:"affected",internet:"affected"},
  nas:{courses:"fault"}, switch:{switch:"fault", ...Object.fromEntries(students.map(id=>[id,"affected"])),
    laptop:"affected",courses:"affected",programs:"affected"},
  dhcp:{router:"fault"}, conflict:{}, zt:{zt:"fault"}, normal:{},
};
const label = id => devices[id].ar + (devices[id].number ? ` ${devices[id].number}` : "");
function physicalView() {
  return `<figure class="office-map" aria-label="صورة تفاعلية لمكتب HyperTeam">
    <img src="${photoURL("overview")}" width="906" height="625" alt="مكتب HyperTeam ومواقع الأجهزة ووصلات الطلاب">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${Object.entries(spots).map(([id,[x,y,tx,ty]])=>
      `<line data-leader="${id}" x1="${x}" y1="${y}" x2="${tx}" y2="${ty}"/><circle cx="${tx}" cy="${ty}" r=".65"/>`).join("")}</svg>
    ${Object.entries(spots).map(([id,[x,y]],i)=>`<button type="button" class="office-spot" data-device="${id}"
      aria-label="${label(id)}" title="${label(id)}" style="--x:${x}%;--y:${y}%">${i+1}</button>`).join("")}
  </figure>
  <div class="office-key" aria-label="مفتاح صورة المكتب">${Object.keys(spots).map((id,i)=>
    `<button type="button" data-device="${id}"><span>${i+1}</span> ${label(id)}</button>`).join("")}</div>
  <p class="note">مكان السويتش تقريبي لأنه مخفي. في وصلة طالب عند الطاولة الأولى وثلاث وصلات عند الطاولة التانية.</p>`;
}
function deviceInfo(d) {
  return `${d.photo?`<img src="${photoURL(d.photo)}" alt="" class="office-device-photo">`:""}
    <div><h3>${d.ar}${d.number?` <span>${d.number}</span>`:""} <bdi dir="ltr" lang="en">${d.en}</bdi></h3>
    ${d.ip?`<p><strong>${d.ipLabel??"العنوان"}</strong> <bdi dir="auto">${d.ip}</bdi></p>`:""}
    <p>${d.role}</p>${d.credit?`<small>${d.credit}</small>`:""}</div>`;
}
const flows = {
  search: ["student","switch","laptop"],
  course: ["student","switch","courses"],
  program: ["student","switch","programs"],
  web: ["student","switch","router","ap","university","internet"],
  remote: ["zt","internet","university","ap","router","switch","courses"],
  lease: ["student","switch","router"],
};
const services = [
  ["search","البحث بالبوابة"], ["course","تنزيل كورس"],
  ["program","تنزيل برنامج"], ["web","موقع خارجي"], ["remote","إدارة بعيدة لخادم الكورسات"],
];
const scenarios = {
  normal: ["الوضع السليم", [], "الطالب موصول سلكياً وكل الأجهزة والخدمات المفترضة متاحة."],
  internet: ["انقطاع الإنترنت", ["web","remote"], "المسارات المحلية بتضل متاحة ضمن نفس الشبكة."],
  uplink: ["انقطاع وصلة Netgear الصاعدة", ["web","remote"], "المسار نحو الجامعة انقطع. السويتش وDHCP المحلي ممكن يضلّوا شغّالين."],
  nas: ["تعطّل NAS الكورسات", ["course","remote"], "البحث على اللابتوب وأرشيف البرامج ممكن يضلوا متاحين."],
  switch: ["تعطّل السويتش", services.map(([id])=>id), "السويتش بيوصل كل المسارات المعروضة. خدمة الإنترنت الخارجية نفسها ممكن تضل شغّالة خارج المكتب."],
  dhcp: ["تعطّل DHCP", [], "العقد الساري أو العنوان الثابت الصحيح ممكن يضل شغّال، والعميل الجديد بلا إعداد صالح بيتأثر."],
  conflict: ["تعارض IP عند الطالب", [], "الاتصال من جهاز الطالب بيتذبذب؛ أجهزة ثانية والإدارة البعيدة ممكن تضل شغّالة."],
  zt: ["تعطّل مسار ZeroTier", ["remote"], "المسار البعيد بيتأثر، وخدمات LAN والإنترنت العام بيضلوا متاحين بالنموذج."],
};

function network(root) {
  const linkSvg = links.map(([a,b,type]) => {
    const [x1,y1] = coordinates[a];
    const [x2,y2] = coordinates[b];
    return `<line class="${type??""}" data-link="${a}:${b}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join("");
  root.innerHTML = `
    <div class="controls">
      <label>الحالة <select id="outage">${options(Object.entries(scenarios).map(([key,[label]]) => [key,label]))}</select></label>
      <label>مسار البيانات <select id="flow">${options([...services,["lease","طلب إعداد DHCP"]])}</select></label>
      <label id="lease-field" hidden>إعداد جهاز الطالب <select id="lease"><option value="new">جهاز جديد بدون عقد</option><option value="valid">عقد ساري أو عنوان ثابت صحيح</option></select></label>
    </div>
    <div class="office-view-toggle" role="group" aria-label="طريقة عرض الشبكة">
      <button type="button" data-view="physical" aria-pressed="true">العرض الفيزيائي <bdi dir="ltr" lang="en">Physical View</bdi></button>
      <button type="button" data-view="logical" aria-pressed="false">العرض المنطقي <bdi dir="ltr" lang="en">Logical View</bdi></button>
    </div>
    <div data-office-view="physical">${physicalView()}</div>
    <div data-office-view="logical" hidden>
      <figure class="network-map office-logical" aria-label="رسم توضيحي تفاعلي لشبكة المكتب">
        <svg viewBox="0 0 760 448" aria-hidden="true" preserveAspectRatio="none">${linkSvg}</svg>
        ${Object.entries(coordinates).map(([id,[x,y]])=>`<button type="button" data-device="${id}" style="--x:${x/760*100}%;--y:${y/448*100}%">${label(id)}</button>`).join("")}
      </figure>
      <p class="note">الخطوط المتصلة بين أجهزة المكتب والجامعة هي Ethernet. الخطوط المتقطّعة بتوضح الاتصال الخارجي وZeroTier.</p>
    </div>
    <p class="note office-status-key"><span class="fault-key">عطل</span><span class="affected-key">متأثّر</span><span class="path-key">مسار البيانات</span></p>
    <section id="device-info" class="callout office-device-info" aria-live="polite"></section>
    <div id="network-result" aria-live="polite"></div>`;
  const controls = root.querySelector(".controls");
  let selected = "student1", studentDevice = selected;
  const info = root.querySelector("#device-info");
  info.innerHTML = deviceInfo(devices[selected]);
  function update() {
    const outage = controls.querySelector("#outage").value;
    const flow = controls.querySelector("#flow").value;
    const lease = controls.querySelector("#lease").value;
    const [, unavailable, summary] = scenarios[outage];
    controls.querySelector("#lease-field").hidden = outage !== "dhcp";
    const studentFlows = ["search","course","program","web"];
    const blocked = outage === "dhcp" && lease === "new" ? studentFlows : unavailable;
    const intermittent = outage === "conflict" ? studentFlows : [];
    const path = flows[flow].map(device=>device==="student"?studentDevice:device);
    const conditions = {...affectedDevices[outage]};
    if (outage==="conflict" || (outage==="dhcp" && lease==="new")) conditions[studentDevice]="affected";
    const affected = flow === "lease"
      ? ["dhcp","switch"].includes(outage)
      : blocked.includes(flow) || intermittent.includes(flow);
    for (const line of root.querySelectorAll("[data-link]")) {
      const [a,b] = line.dataset.link.split(":");
      const active = path.includes(a) && path.includes(b) && Math.abs(path.indexOf(a) - path.indexOf(b)) === 1;
      const ordered = active && path.indexOf(b) < path.indexOf(a) ? [b,a] : [a,b];
      ordered.forEach((device,i)=>{
        const [x,y] = coordinates[device];
        line.setAttribute(`x${i+1}`,x);
        line.setAttribute(`y${i+1}`,y);
      });
      line.classList.toggle("flowing", active && !affected);
      line.classList.toggle("blocked", active && affected);
    }
    for (const button of root.querySelectorAll("[data-device]")) {
      button.setAttribute("aria-pressed", String(button.dataset.device === selected));
      const id = button.dataset.device;
      button.classList.toggle("on-path", path.includes(id));
      button.dataset.condition = conditions[id] ?? "";
      const status = conditions[id]==="fault"?"، فيه عطل":conditions[id]==="affected"?"، متأثّر":"";
      button.setAttribute("aria-label", label(id)+status);
    }
    for (const leader of root.querySelectorAll("[data-leader]")) {
      leader.classList.toggle("on-path", path.includes(leader.dataset.leader));
    }
    const leaseResult = flow === "lease"
      ? (affected ? "طلب العنوان ما وصل أو ما إله ردّ." : "طلب العنوان بيوصل لراوتر المكتب عبر السويتش.")
      : "";
    root.querySelector("#network-result").innerHTML = `<p>${summary} ${leaseResult}</p><ul class="service-grid">${services.map(([id,label]) => {
      const state = blocked.includes(id) ? ["off","غير متاح"] : intermittent.includes(id) ? ["warn","متقطّع"] : ["ok","متاح"];
      return `<li>${label}<strong class="${state[0]}">${state[1]}</strong></li>`;
    }).join("")}</ul>`;
  }
  root.addEventListener("click", (event) => {
    const view = event.target.closest("[data-view]")?.dataset.view;
    if (view) {
      for (const panel of root.querySelectorAll("[data-office-view]")) panel.hidden = panel.dataset.officeView !== view;
      for (const button of root.querySelectorAll("[data-view]")) button.setAttribute("aria-pressed", String(button.dataset.view === view));
    }
    const id = event.target.closest("[data-device]")?.dataset.device;
    if (!id) return;
    selected = id;
    if (students.includes(id)) studentDevice = id;
    info.innerHTML = deviceInfo(devices[id]);
    update();
  });
  controls.addEventListener("change", update);
  update();
}

export const raidLevels = {
  "0": {min:2, capacity:n=>n, survives:failed=>failed.length === 0, label:"توزيع فقط؛ فشل أي قرص بيوقف قراءة المصفوفة."},
  "1": {min:2, capacity:()=>1, survives:(failed,n)=>failed.length < n, label:"مرآة كاملة على كل قرص؛ تكفي نسخة سليمة واحدة في هذا النموذج."},
  "5": {min:3, capacity:n=>n-1, survives:failed=>failed.length <= 1, label:"تكافؤ واحد موزّع، ويتحمّل غياب قرص واحد."},
  "6": {min:4, capacity:n=>n-2, survives:failed=>failed.length <= 2, label:"تكافؤ مزدوج موزّع، ويتحمّل غياب قرصين."},
  "10": {min:4, capacity:n=>n/2, survives:failed=>failed.every(i=>!failed.includes(i ^ 1)), label:"توزيع بين أزواج مرايا؛ غياب قرصي الزوج نفسه يوقف المصفوفة."},
};

function stripes(level, n) {
  return Array.from({length: 3}, (_, row) => {
    const parity = level === "5" ? 1 : level === "6" ? 2 : 0;
    const start = (n - 1 - row) % n;
    const positions = Array.from({length:parity}, (_, i)=>(start+n-i)%n);
    let data = 0;
    return Array.from({length:n}, (_, col) => {
      if (level === "1") return `D${row+1}`;
      if (level === "10") return `D${row*(n/2)+Math.floor(col/2)+1}`;
      if (positions.includes(col)) return positions[0] === col ? `P${row+1}` : `Q${row+1}`;
      return `D${row*(n-parity)+ ++data}`;
    });
  });
}

function raid(root) {
  root.innerHTML = `<div class="controls">
    <label>المستوى <select id="level">${options(Object.keys(raidLevels).map(level=>[level,`RAID ${level}`]))}</select></label>
    <label>عدد الأقراص <select id="count">${options([2,3,4,5,6,7,8].map(n=>[n,n]))}</select></label>
    <label>سعة كل قرص (TB) <select id="size">${options([1,2,4,8].map(n=>[n,n]))}</select></label>
    </div><p class="note">رسم توضيحي لشرائط افتراضية. D بيانات، وP وQ تكافؤ. اضغط على أي قرص لتبدّل حالة تعطله في المحاكاة.</p>
    <div id="drives" class="drives"></div>
    <div class="actions">
      <button id="delete-file" type="button">حذف الملف في المحاكاة</button>
      <label><input type="checkbox" id="backup"> نسخة مستقلة سابقة فيها الملف</label>
      <button id="reset-raid" type="button">إعادة التجربة</button>
    </div><div class="callout" id="raid-result" aria-live="polite"></div>`;
  const level = root.querySelector("#level");
  const count = root.querySelector("#count");
  const size = root.querySelector("#size");
  const backup = root.querySelector("#backup");
  level.value = "5";
  count.value = "4";
  size.value = "2";
  let failed = [];
  let deleted = false;
  function update() {
    const rule = raidLevels[level.value];
    for (const option of count.options) {
      const n = Number(option.value);
      option.disabled = n < rule.min || (level.value === "10" && n % 2 !== 0);
    }
    if (count.selectedOptions[0].disabled) count.value = level.value === "10" ? 4 : rule.min;
    const n = Number(count.value);
    const available = rule.survives(failed,n);
    const map = stripes(level.value,n);
    const drives = root.querySelector("#drives");
    const focused = drives.contains(document.activeElement) ? document.activeElement.dataset.disk : undefined;
    drives.innerHTML = Array.from({length:n},(_,i) => {
      const lost = failed.includes(i);
      const pair = level.value === "10" ? ` · زوج ${Math.floor(i/2)+1}` : "";
      return `<button type="button" data-disk="${i}" aria-pressed="${lost}" aria-label="القرص ${i+1}${pair}، ${lost ? "متعطل" : "سليم"}">
        <strong>قرص ${i+1}${pair}</strong>${map.map(row=>`<bdi class="block ${row[i][0] === "D" ? "" : "parity"}">${row[i]}</bdi>`).join("")}
      </button>`;
    }).join("");
    if (focused !== undefined) drives.querySelector(`[data-disk="${focused}"]`)?.focus();
    root.querySelector("#delete-file").disabled = deleted || !available;
    const arrayStatus = !available ? "المصفوفة غير قابلة للقراءة." : failed.length ? "المصفوفة قابلة للقراءة بحالة متدهورة." : "المصفوفة سليمة.";
    const fileStatus = !available || deleted
      ? (backup.checked ? "بتقدر تستعيد الملف من النسخة المستقلة على مساحة سليمة." : "الملف غير متاح، وما في نسخة مستقلة مختارة للاستعادة.")
      : "الملف قابل للقراءة من المصفوفة.";
    root.querySelector("#raid-result").innerHTML = `<strong>السعة الاسمية القابلة للاستخدام <bdi>${rule.capacity(n)*Number(size.value)} TB</bdi></strong><p>${rule.label}</p><p>${arrayStatus} ${deleted ? "الملف محذوف من المصفوفة. " : ""}${fileStatus}</p><small>السعة قبل نظام الملفات والتنسيق.</small>`;
  }
  root.addEventListener("change",(event)=>{
    if ([level,count,size].includes(event.target)) {failed=[];deleted=false;}
    update();
  });
  root.addEventListener("click",(event)=>{
    const disk = event.target.closest("[data-disk]");
    if (disk) {
      const id=Number(disk.dataset.disk);
      failed = failed.includes(id) ? failed.filter(i=>i!==id) : [...failed,id];
    } else if (event.target.id === "delete-file") {
      deleted=true;
    } else if (event.target.id === "reset-raid") {
      failed=[];deleted=false;backup.checked=false;
    } else return;
    update();
  });
  update();
}

export function transfer(size, unit, mbps, percent) {
  const units = {MB:1, GB:1000, MiB:2**20 / 1e6, GiB:2**30 / 1e6};
  const theoreticalRate = mbps / 8;
  const effectiveRate = theoreticalRate * percent / 100;
  return {theoreticalRate, effectiveRate, ideal: size*units[unit]/theoreticalRate, actual:size*units[unit]/effectiveRate};
}

function speed(root) {
  root.innerHTML = `<div class="controls speed-inputs">
    <label>حجم الملف <input id="file-size" type="number" min="0.01" max="1000000000" step="any" value="1" required></label>
    <label>وحدة الحجم <select id="file-unit">${options(["MB","GB","MiB","GiB"].map(x=>[x,x]))}</select></label>
    <label>سرعة الرابط (Mbps) <input id="link-speed" type="number" min="0.01" max="1000000000" step="any" value="100" required></label>
    <label>الكفاءة <input id="efficiency" type="range" min="1" max="100" value="80"><output id="percent" for="efficiency"></output></label></div>
    <div class="callout" id="speed-result" aria-live="polite"></div>
    <p class="note">كل Byte فيه 8 bits. ‏GB عشري، وGiB ثنائي. الكفاءة بتختصر أثر الترويسات والتزاحم؛ الوقت الفعلي تقديري.</p>`;
  const get = (id)=>root.querySelector(`#${id}`);
  get("file-unit").value = "GB";
  const format = (n)=>new Intl.NumberFormat("en",{maximumFractionDigits:3}).format(n);
  const rate = n => n < 0.001 ? n.toExponential(2) : format(n);
  const time = (seconds)=>{
    if (seconds < 0.001) return `<bdi>${seconds.toExponential(2)} s</bdi>`;
    return seconds < 60 ? `<bdi>${format(seconds)} s</bdi>` : `<bdi>${format(seconds)} s</bdi> (${format(seconds/60)} دقيقة)`;
  };
  function update() {
    const percent = Number(get("efficiency").value);
    get("percent").textContent = `${percent}%`;
    if (!get("file-size").checkValidity() || !get("link-speed").checkValidity()) {
      get("speed-result").textContent = "أدخل حجم وسرعة ضمن المجال 0.01 إلى 1,000,000,000.";
      return;
    }
    const t=transfer(get("file-size").value,get("file-unit").value,get("link-speed").value,percent);
    get("speed-result").innerHTML = `<dl class="metrics"><div><dt>المعدل النظري</dt><dd><bdi>${rate(t.theoreticalRate)} MB/s</bdi></dd></div>
      <div><dt>مع الكفاءة</dt><dd><bdi>${rate(t.effectiveRate)} MB/s</bdi></dd></div>
      <div><dt>الوقت المثالي</dt><dd>${time(t.ideal)}</dd></div><div><dt>الوقت المقدّر</dt><dd>${time(t.actual)}</dd></div></dl>`;
  }
  root.addEventListener("input",update);
  root.addEventListener("change",update);
  update();
}

function remote(root) {
  root.innerHTML = `<div class="controls">
    <label>الموقع <select id="location"><option value="local">داخل LAN</option><option value="remote">من خارج المكتب</option></select></label>
    <label>الدور <select id="role"><option value="student">طالب</option><option value="archive">مسؤول أرشفة</option><option value="admin">مدير نظام</option></select></label>
    <label>العملية <select id="operation"><option value="read">تنزيل ملف</option><option value="write">رفع للأرشيف</option><option value="admin">إدارة الخادم</option></select></label>
    <label><input id="zt-enabled" type="checkbox"> اتصال ZeroTier مخوّل</label>
    <label><input id="identity" type="checkbox" checked> هوية مقبولة لخدمة محمية</label>
    </div><p class="note">سياسة تدريبية افتراضية. التنزيل بلا حساب على LAN يحاكي الاستخدام التاريخي للبوابة. وصول البوابة الحقيقي من ZeroTier غير مؤكد.</p>
    <div id="remote-result" aria-live="polite"></div>`;
  const get = id=>root.querySelector(`#${id}`);
  function update() {
    const local = get("location").value === "local";
    const route = local || get("zt-enabled").checked;
    const operation = get("operation").value;
    const role = get("role").value;
    const identity = (operation === "read" && local) || get("identity").checked;
    const permission = operation === "read" || (operation === "write" && role !== "student") || (operation === "admin" && role === "admin");
    const allowed = route && identity && permission;
    const steps = [
      ["مسار الشبكة",route,local?"وصلت عبر LAN بالنموذج.":route?"وصلت بمسار ZeroTier افتراضي.":"المسار البعيد يحتاج اتصال ZeroTier بالمختبر."],
      ["إثبات الهوية",identity,operation==="read"&&local?"التنزيل المحلي متاح للضيف بالنموذج.":identity?"الخدمة قبلت الهوية.":"الخدمة تحتاج هوية مقبولة."],
      ["الإذن",permission,permission?"الدور عنده الإذن المطلوب.":"الدور ما عنده هالإذن."],
    ];
    get("remote-result").innerHTML = `<ol class="steps">${steps.map(([label,ok,detail],i) => {
      const reachable=steps.slice(0,i).every(row=>row[1]);
      return `<li><strong>${label}</strong><p>${reachable ? detail : "بانتظار نجاح الخطوة السابقة."}</p><b class="${reachable ? ok ? "ok" : "off" : ""}">${reachable ? ok ? "ناجحة" : "مرفوضة" : "لم تُختبر"}</b></li>`;
    }).join("")}</ol><p class="callout"><strong>${allowed ? "العملية مسموحة في المختبر." : "العملية غير مسموحة في هالحالة."}</strong></p>`;
  }
  root.addEventListener("change",update);
  update();
}

export const renderLab = {network, raid, speed, remote};
