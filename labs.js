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
// Badge position and its anchor on the clean photograph, both in percentages.
const spots = {
  laptop:[14,69,12,76], courses:[15,43,24,63], programs:[37,54,27,66],
  switch:[40,27,52,43], router:[63,30,57,49], ap:[84,43,61,46],
  student1:[33,91,48,62], student2:[61,85,65,57],
  student3:[86,68,70,56], student4:[86,95,77,59],
};
const labLabels = {
  switch:"السويتش", router:"الراوتر",
  ...Object.fromEntries(students.map((id,i)=>[id,`جهاز الطالب ${i+1}`])),
};
const label = id => labLabels[id] ?? devices[id].ar;
const photoCoordinates = {
  university:[830,73], internet:[500,73], zt:[165,73],
  ...Object.fromEntries(Object.entries(spots).map(([id,[,,x,y]])=>[id,[x*10,y*6.9]])),
};
const maps = {
  physical:{points:photoCoordinates, size:"1000 690"},
  logical:{points:coordinates, size:"760 448"},
};
const edgeID = (a,b) => [a,b].sort().join(":");
function edgePoints(map,a,b) {
  const from = map.points[a], to = map.points[b];
  if (map === maps.logical || a !== "switch" && b !== "switch") return [from,to];
  const endpoint = a==="switch"?to:from;
  const bend = [photoCoordinates.switch[0],endpoint[1]];
  return [from,bend,to];
}
const svgPoints = points=>points.map(pair=>pair.join(",")).join(" ");
function linkDrawing(map) {
  return `<svg class="office-wires" viewBox="0 0 ${map.size}" aria-hidden="true" preserveAspectRatio="none">
    ${links.map(([a,b,type])=>`<polyline class="office-wire ${type??""}" data-wire="${edgeID(a,b)}"
      points="${svgPoints(edgePoints(map,a,b))}"/>`).join("")}
    <g class="office-packets"></g>
  </svg>`;
}
function physicalView() {
  const entries = Object.entries(spots);
  return `<figure class="office-map" aria-label="صورة تفاعلية لمكتب HyperTeam">
    <img src="${photoURL("overview")}" width="906" height="625" alt="مكتب HyperTeam ومواقع الأجهزة ووصلات الطلاب">
    ${linkDrawing(maps.physical)}
    <svg class="office-leaders" viewBox="0 0 1000 690" preserveAspectRatio="none" aria-hidden="true">${entries.map(([id,[x,y,tx,ty]])=>
      `<line data-leader="${id}" x1="${x*10}" y1="${y*6.9}" x2="${tx*10}" y2="${ty*6.9}"/><circle cx="${tx*10}" cy="${ty*6.9}" r="5"/>`).join("")}</svg>
    ${entries.map(([id,[x,y]],i)=>`<button type="button" class="office-spot" data-device="${id}" style="--x:${x}%;--y:${y}%">
      <span class="spot-label">${label(id)}</span><span class="spot-number" aria-hidden="true">${i+1}</span></button>`).join("")}
    ${["zt","internet","university"].map(id=>`<button type="button" class="office-external" data-device="${id}"
      style="--x:${photoCoordinates[id][0]/10}%;--y:10.6%" hidden>${label(id)}</button>`).join("")}
  </figure>
  <div class="office-key" aria-label="اختيار جهاز من الصورة">${entries.map(([id],i)=>
    `<button type="button" data-device="${id}"><span>${i+1}</span> ${label(id)}</button>`).join("")}</div>
  <p class="note">الخطوط بتبيّن حركة البيانات على الرسم، مو وين مارق الكبل فعلياً. موضع السويتش تقريبي لأنه مخفي.</p>`;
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
const studentFlows = ["search","course","program","web"];
const flowCopy = {
  search:["عم نبحث بالبوابة","الطالب بيبعت طلب البحث عبر السويتش للابتوب. اللابتوب بيرجّع النتائج بنفس الطريق."],
  course:["عم ننزّل كورس","الطلب بيطلع من جهاز الطالب عبر السويتش لخادم الكورسات. الخادم بيرجّع الملف مباشرةً."],
  program:["عم ننزّل برنامج","الطلب بيطلع من جهاز الطالب عبر السويتش لخادم البرامج. الخادم بيرجّع الملف مباشرةً."],
  web:["عم نفتح موقع خارجي","الطلب بيمر بالسويتش والراوتر ونقطة الوصول لشبكة الجامعة، ومن هنيك للإنترنت. الرد بيرجع بالعكس."],
  remote:["عم نجرّب الإدارة عن بعد","الطلب بيجي من ZeroTier عبر الإنترنت لشبكة الجامعة، ومن نقطة الوصول والراوتر والسويتش لخادم الكورسات."],
  lease:["عم نطلب إعداد الشبكة من DHCP","جهاز الطالب بيبعت الطلب عبر السويتش. ردّ الراوتر فيه إعدادات الشبكة اللي بتسمح للجهاز يتواصل."],
};
const scenarios = {
  normal:{label:"الوضع السليم"},
  internet:{label:"انقطاع الإنترنت", blocked:["web","remote"], edge:["university","internet"], fault:"internet",
    why:"الاتصال الخارجي واقف. البحث والتنزيل جوّا الشبكة المحلية بيضلّوا شغّالين."},
  uplink:{label:"انقطاع وصلة Netgear الصاعدة", blocked:["web","remote"], edge:["ap","university"],
    why:"الوصلة بين نقطة الوصول وشبكة الجامعة انقطعت. الشبكة المحلية وDHCP بعدها متاحة."},
  ethernet:{label:"كبل جهاز الطالب مفصول", blocked:[...studentFlows,"lease"], edge:["student","switch"],
    why:"ما في اتصال بين هالجهاز والسويتش. أجهزة الطلاب التانية وخدمات المكتب ما تأثرت."},
  nas:{label:"تعطّل NAS الكورسات", blocked:["course","remote"], fault:"courses",
    why:"خادم الكورسات ما عم يرد. البحث ممكن يظهر نتيجة، والبرامج بتنزل من خادم تاني."},
  programs:{label:"تعطّل NAS البرامج", blocked:["program"], fault:"programs",
    why:"خادم البرامج ما عم يرد. البحث وتنزيل الكورسات بعدها شغّالة."},
  switch:{label:"تعطّل السويتش", blocked:[...services.map(([id])=>id),"lease"], fault:"switch",
    why:"السويتش واقف. اللابتوب والخادمين ومخارج الطلاب فقدوا طريقهم ضمن المكتب."},
  dhcp:{label:"تعطّل DHCP", fault:"router",
    why:"الراوتر ما عم يرجّع إعدادات DHCP. الجهاز اللي معه عقد ساري أو إعداد ثابت صحيح ممكن يكمّل."},
  conflict:{label:"تعارض IP عند الطالب", fault:"student",
    why:"جهاز تاني عم يستخدم نفس العنوان. اتصال الطالب بيتقطّع، والخدمات نفسها ممكن تضل شغّالة لغيره."},
  zt:{label:"تعطّل مسار ZeroTier", blocked:["remote"], edge:["zt","internet"], fault:"zt",
    why:"مسار الإدارة عن بعد واقف. الشبكة المحلية والإنترنت العادي بعدها شغّالة."},
};

function simulate(outage,flow,lease,student) {
  const scenario = scenarios[outage];
  const resolve = id=>id==="student"?student:id;
  const path = flows[flow].map(resolve);
  const blocked = outage==="dhcp" ? ["lease",...(lease==="new"?studentFlows:[])] : scenario.blocked??[];
  const intermittent = outage==="conflict"?studentFlows:[];
  const stops = blocked.includes(flow)||intermittent.includes(flow);
  const edges = new Map(links.map(([a,b])=>[edgeID(a,b),"idle"]));
  const conditions = {};
  const fault = resolve(scenario.fault);
  const failedEdge = scenario.edge ? edgeID(...scenario.edge.map(resolve)) : null;
  if (failedEdge) edges.set(failedEdge,"failed");
  if (fault) conditions[fault]="fault";
  if (outage==="ethernet" || outage==="dhcp"&&lease==="new") conditions[student]="affected";
  if (outage==="switch") {
    for (const id of ["laptop","courses","programs",...students]) conditions[id]="affected";
  }
  const reached = [path[0]];
  const waiting = stops && outage==="dhcp" && flow==="lease";
  let cut = waiting || !stops ? -1 : path.slice(1).findIndex((id,i)=>
    edgeID(path[i],id)===failedEdge || id===fault || i===0&&path[0]===fault);
  if (stops && !waiting && cut===-1) cut=0;
  let stopPoint = waiting ? "router" : null;
  for (let i=0;i<path.length-1;i++) {
    const [a,b]=[path[i],path[i+1]], edge=edgeID(a,b);
    if (i===cut) {
      edges.set(edge,"failed");
      stopPoint = !failedEdge && (a===fault || b===fault) ? fault : [a,b];
      break;
    }
    edges.set(edge,"working");
    reached.push(b);
  }
  return {scenario,outage,flow,blocked,intermittent,edges,conditions,path,reached,stopPoint,stops,waiting,failedEdge};
}

function drawSimulation(panel,map,state) {
  const packets = panel.querySelector(".office-packets");
  const wires = [...panel.querySelectorAll("[data-wire]")];
  const drawOrder = {idle:0, working:1, failed:2};
  for (const wire of wires) wire.dataset.signal = state.edges.get(wire.dataset.wire) ?? "idle";
  packets.before(...wires.sort((a,b)=>drawOrder[a.dataset.signal]-drawOrder[b.dataset.signal]));
  const route=state.reached.flatMap((id,i)=>i===0?[map.points[id]]:edgePoints(map,state.reached[i-1],id).slice(1));
  function packet(points,kind,delay) {
    const d = "M"+points.map(point=>point.join(" ")).join(" L");
    return `<circle class="office-packet ${kind}" r="7"><animateMotion path="${d}" dur="3.8s"
      keyPoints="0;0;1;1" keyTimes="0;${delay};${delay+0.34};1" calcMode="linear" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;${delay};${delay+0.31};${delay+0.39};1" dur="3.8s" repeatCount="indefinite"/>
    </circle>`;
  }
  const failures = [];
  if (state.failedEdge) failures.push(state.failedEdge.split(":"));
  if (state.stopPoint && !state.failedEdge) failures.push(state.stopPoint);
  for (const id of Object.keys(state.conditions)) {
    if (state.conditions[id]==="fault" && !failures.includes(id) && !(state.failedEdge&&id==="internet")) failures.push(id);
  }
  const marks = failures.map(location=>{
    const point = Array.isArray(location) ? edgePoints(map,...location) : [map.points[location]];
    const [a,b=a]=point.slice(-2);
    const [x,y]=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    return `<g class="office-cut" transform="translate(${x} ${y})"><circle r="11"/><path d="M-4 -4L4 4M4 -4L-4 4"/></g>`;
  }).join("");
  packets.innerHTML = (route.length>1 ? packet(route,"request",0.08)
    + (state.stops?"":packet([...route].reverse(),"reply",0.56)):"")+marks;
}

function network(root) {
  root.innerHTML = `
    <div class="controls">
      <label>الحالة <select id="outage">${options(Object.entries(scenarios).map(([key,scenario]) => [key,scenario.label]))}</select></label>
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
        ${linkDrawing(maps.logical)}
        ${Object.entries(coordinates).map(([id,[x,y]])=>`<button type="button" data-device="${id}" style="--x:${x/760*100}%;--y:${y/448*100}%">${label(id)}</button>`).join("")}
      </figure>
      <p class="note">الخطوط المتصلة بين أجهزة المكتب والجامعة هي Ethernet. الخطوط المتقطّعة بتوضح الاتصال الخارجي وZeroTier.</p>
    </div>
    <p class="note office-status-key"><span class="working-key">مسار شغّال</span><span class="fault-key">عطل</span>
      <span class="path-key"><i class="request-dot"></i> طلب <i class="reply-dot"></i> ردّ</span><span class="idle-key">مسار خامل</span></p>
    <div id="office-explanation" class="office-explanation" aria-live="polite"></div>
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
    controls.querySelector("#lease-field").hidden = outage !== "dhcp";
    const state = simulate(outage,flow,lease,studentDevice);
    for (const [view,map] of Object.entries(maps)) {
      drawSimulation(root.querySelector(`[data-office-view="${view}"]`),map,state);
    }
    for (const button of root.querySelectorAll("[data-device]")) {
      const id = button.dataset.device;
      const condition = state.conditions[id] ?? "";
      const active = state.path.includes(id);
      button.setAttribute("aria-pressed", String(id === selected));
      button.classList.toggle("on-path", active);
      button.dataset.condition = condition;
      const status = condition==="fault"?"، فيه عطل":condition==="affected"?"، متأثّر":"";
      button.setAttribute("aria-label", label(id)+status);
      if (button.classList.contains("office-external")) button.hidden = !(active || condition || id===selected
        || state.failedEdge?.split(":").includes(id));
    }
    for (const leader of root.querySelectorAll("[data-leader]")) {
      const id=leader.dataset.leader;
      leader.dataset.signal=state.conditions[id]==="fault"?"failed":state.reached.includes(id)?"working":"idle";
    }
    const [action,direction] = flowCopy[flow];
    const available = services.filter(([id])=>!state.blocked.includes(id)&&!state.intermittent.includes(id)).map(([,name])=>name);
    const check = state.stops ? state.waiting?"الطلب وصل للراوتر، بس ما طلع ردّ.":state.reached.length>1
      ? `الطلب وقف بعد ${label(state.reached.at(-1))}.` : "الطلب ما قدر يكمل أول خطوة."
      : "الطلب وصل والرد رجع.";
    root.querySelector("#office-explanation").innerHTML = `
      <div><strong>شو عم يصير؟</strong><span>${action}${flow==="remote"?"":` من ${label(studentDevice)}`}.</span></div>
      <div><strong>كيف عم تمشي البيانات؟</strong><span>${direction}</span></div>
      <div><strong>وين المشكلة وليش؟</strong><span>${state.scenario.why??"ما في عطل."} ${check}</span></div>
      <div><strong>شو بعدها شغّالة؟</strong><span>${available.length?available.join("، ")+".":"ما في خدمة متاحة لهالجهاز بهالحالة."}</span></div>`;
    root.querySelector("#network-result").innerHTML = `<ul class="service-grid">${services.map(([id,name])=>{
      const result = state.blocked.includes(id)?["off","غير متاح"]:state.intermittent.includes(id)?["warn","متقطّع"]:["ok","متاح"];
      return `<li>${name}<strong class="${result[0]}">${result[1]}</strong></li>`;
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
