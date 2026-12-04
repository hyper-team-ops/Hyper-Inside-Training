import {networkPractice} from "./network-practice.js";
import {modules, practice} from "./content.js";
import {labs as networkingLabs, renderLab} from "./labs.js";
import {networkingNotes} from "./networking-notes.js";
import {deploymentModules, deploymentPractice} from "./deployment.js?v=20261204-state-images";
import {deploymentLabs, renderDeploymentLab} from "./deployment-labs.js?v=20261204-state-images";
import {officeNetwork as office, portalAddress} from "./office-network.js";
import {ecosystemModules, ecosystemPractice, finalPractice} from "./ecosystem.js";
import {ecosystemLabs, renderEcosystemLab} from "./ecosystem-labs.js";
import {assessmentUrl, sessionAssessmentUrls, finalAssessmentUrl} from "./config.js?v=20261204";

const main = document.querySelector("#main");
const navigation = document.querySelector("#navigation");
const theme = document.querySelector("#theme");
const keys = { theme:"hyper-inside-training:v1:theme" };
const sections = [
  ["home","الرئيسية"], ["session-01","الجلسة 01"], ["session-02","الجلسة 02"], ["session-03","الجلسة 03"],
  ["labs","المختبرات"], ["glossary","المصطلحات"], ["downloads","التنزيلات"], ["assessments","التقييمات"],
];
const sessions = [
  ["session-01","البنية التحتية والشبكات","Infrastructure & Networking","سبع وحدات، أربعة مختبرات وأسئلة تدريبية."],
  ["session-02","التجهيز والأرشفة","Deployment & Archiving","ثماني وحدات، خمسة مختبرات وأسئلة تدريبية."],
  ["session-03","الخدمات الرقمية والأتمتة والأمان","Digital Ecosystem, Automation & Security","تسع وحدات، أربعة مختبرات وتقييم شامل."],
];

const portalUrl = "./portal-training/";
const session02Labs = [...deploymentLabs, [
  "portal", "محاكي بوابة الملفات المحلية", "جرّب البحث وتصفح المجلدات والتنزيل وتشخيص الأعطال.", portalUrl,
]];
const labs = [...networkingLabs, ...session02Labs, ...ecosystemLabs];
const labHref = ([key, , , href]) => href ?? `#labs/${key}`;
const labRenderers = {...renderLab, ...renderDeploymentLab, ...renderEcosystemLab};
const courses = [
  {id:"session-01", label:"الجلسة الأولى", number:"01",
    lessons:modules.map((module,i)=>({...module,...networkingNotes[i]})),
    practice, labs:networkingLabs,
    // Keep reading the existing key and the existing module indices.
    progressKey:"hyper-inside-training:v1:progress"},
  {id:"session-02", label:"الجلسة الثانية", number:"02",
    lessons:deploymentModules, practice:deploymentPractice, labs:session02Labs,
    progressKey:"hyper-inside-training:v1:progress:session-02"},
  {id:"session-03", label:"الجلسة الثالثة", number:"03",
    lessons:ecosystemModules, practice:ecosystemPractice, labs:ecosystemLabs,
    progressKey:"hyper-inside-training:v1:progress:session-03"},
];

const finalReview={id:"final",label:"التقييم الشامل",practice:finalPractice};
const reviews=[...courses,finalReview];

function read(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key,value); return true; } catch { return false; }
}
function storedProgress(course) {
  try {
    const value=JSON.parse(read(course.progressKey));
    return new Set(Array.isArray(value) ? value.filter(i=>Number.isInteger(i)&&i>=0&&i<course.lessons.length) : []);
  } catch { return new Set(); }
}
const progressByCourse=new Map(courses.map(course=>[course.id,storedProgress(course)]));
let storageWorks=true;

const prefersDark = matchMedia("(prefers-color-scheme: dark)");
let themeChoice = read(keys.theme);
function applyTheme() {
  const dark=themeChoice === "dark" || (themeChoice !== "light" && prefersDark.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.querySelector("#theme-icon").textContent=dark ? "☀" : "☾";
  document.querySelector("#theme-label").textContent=dark ? "مظهر فاتح" : "مظهر داكن";
  theme.setAttribute("aria-pressed",String(dark));
}
theme.addEventListener("click",()=>{
  themeChoice=document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  write(keys.theme,themeChoice);
  applyTheme();
});
prefersDark.addEventListener("change",applyTheme);
applyTheme();

const en = (value) => `<bdi lang="en" dir="ltr">${value}</bdi>`;
const heading = (title, text="", english="") => `<header class="page-head">
  ${english ? `<p class="eyebrow">${en(english)}</p>` : ""}
  <h1>${title}</h1>${text ? `<p>${text}</p>` : ""}</header>`;
const link = (route,text,primary=false)=>`<a class="button ${primary ? "primary" : ""}" href="#${route}">${text}</a>`;
const escape = (text) => text.replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);

function progress(course) {
  const done=progressByCourse.get(course.id).size;
  const total=course.lessons.length;
  const label=`تقدّم ${course.label}`;
  return `<div class="progress-display">
    <div><strong>${label}</strong><bdi class="progress-count">${done} / ${total}</bdi></div>
    <progress aria-label="${label}" value="${done}" max="${total}"></progress>
    <small>${storageWorks ? "الحفظ بهالمتصفح فقط." : "التخزين المحلي معطّل. تقدّمك متاح بهالزيارة فقط."}</small>
  </div>`;
}

function portalDiagram() {
  return `<figure class="portal-diagram">
    <div class="diagram-label">كيف بيوصل الملف؟</div>
    <div class="diagram-source"><strong>متصفح الطالب</strong><span lang="en" dir="ltr">Client</span></div>
    <div class="diagram-switch">TP-Link · سويتش LAN</div>
    <div class="diagram-branches">
      <div><span>طلب البحث</span><strong>لابتوب المكتب</strong><small>الواجهة وفهرس البحث<br><bdi>${office.laptop}</bdi></small></div>
      <div><span>تنزيل مباشر · HTTP</span><strong>NAS الكورسات · <bdi>${office.courses}</bdi></strong><small>NAS البرامج · <bdi>${office.programs}</bdi></small></div>
    </div>
    <figcaption>البحث والتنزيل هون ضمن LAN. ظهور نتيجة البحث ما بيضمن توفر الملف.</figcaption>
  </figure>`;
}
function home() {
  const course=courses.find(item=>progressByCourse.get(item.id).size<item.lessons.length)??courses.at(-1);
  const completed=progressByCourse.get(course.id);
  const next=course.lessons.findIndex((_,i)=>!completed.has(i));
  const resume=completed.size>0 && next>=0;
  const start=resume ? `${course.id}/module-${next+1}` : course.id;
  return `<section class="hero"><div>
      <p class="eyebrow" lang="en" dir="ltr">Hyper Inside Training</p>
      <h1>كيف بتشتغل<br>تقنيات <span>HyperTeam</span>؟</h1>
      <p>تتبّع تنزيلاً من المتصفح للأرشيف، وافهم شو بيصير بالشبكة والتخزين وقت شي يعطّل.</p>
      <div class="actions">${link(start,`${resume ? "كمّل" : "افتح"} ${course.label}`,true)}${link("labs","جرّب المختبرات")}</div>
    </div>${portalDiagram()}</section>
    <div class="progress-grid">${courses.map(progress).join("")}</div>
    <section aria-labelledby="session-title"><h2 id="session-title">جلسات التدريب</h2>
    <div class="cards">${sessions.map(([route,title,english,text],i)=>`<a class="card" href="#${route}">
      <span class="tag">الجلسة 0${i+1}</span><h3>${title}</h3><p class="english">${en(english)}</p><p>${text}</p>
    </a>`).join("")}</div></section>`;
}

function session(course) {
  const [,title,english]=sessions.find(([id])=>id===course.id);
  const completed=progressByCourse.get(course.id);
  return `${heading(title,"اقرأ الوحدات بالترتيب أو اختار الموضوع اللي بدك تراجعه. علّم كل وحدة كمكتملة بعد ما تخلصها.",`Session ${course.number} · ${english}`)}
  ${progress(course)}<div class="session-layout"><section><h2>وحدات الجلسة</h2><div class="module-list">${course.lessons.map((module,i)=>`
    <a class="module-link" href="#${course.id}/module-${i+1}"><bdi class="module-number">${String(i+1).padStart(2,"0")}</bdi><span><strong>${module.title}</strong><small>${en(module.english)}</small></span>${completed.has(i)?'<span class="tag">مكتملة</span>':""}</a>`).join("")}</div></section>
    <aside>${course.id==="session-03" ? "" : portalDiagram()}<p class="note">الرسم وعناوين الشبكة أمثلة تدريبية افتراضية.</p>
    ${labLinks(course.labs.map(([id])=>id))}
    ${link(`assessments/${course.id}`,"الأسئلة التدريبية")} ${course.id==="session-03" ? link("assessments/final","التقييم الشامل") : ""}
    ${officialAssessment(course)}</aside></div>`;
}

function labLinks(ids) {
  if(!ids.length) return "";
  return `<div class="lesson-labs"><strong>جرّب بالمختبر</strong><ul>${ids.map(id=>{
    const lab=labs.find(([key])=>key===id);
    return `<li><a href="${labHref(lab)}">${lab[1]}</a></li>`;
  }).join("")}</ul></div>`;
}

function lessonVisual(module) {
  if(!module.visual) return portalDiagram();
  if(Array.isArray(module.visual) && !module.visual.length) return "";
  if(module.visual==="office") return `<figure class="sequence">
    <ol><li>راوتر الجامعة <bdi>${office.university}</bdi> <span aria-hidden="true">←</span></li>
      <li>Netgear Access Point <span aria-hidden="true">←</span></li>
      <li>D-Link <span aria-hidden="true">←</span></li>
      <li>سويتش TP-Link Gigabit</li></ol>
    <div class="comparison office-devices"><dl>
      <div><dt>لابتوب المكتب</dt><dd><bdi>${office.laptop}</bdi></dd></div>
      <div><dt>NAS الكورسات</dt><dd><bdi>${office.courses}</bdi></dd></div>
      <div><dt>NAS البرامج</dt><dd><bdi>${office.programs}</bdi></dd></div>
      <div><dt>أجهزة الطلاب</dt><dd><bdi>DHCP</bdi></dd></div>
    </dl></div><figcaption>كل الوصلات Ethernet. أجهزة المكتب والطلاب موصولة بالسويتش ضمن <bdi>${office.lan}</bdi>. بوابة LAN على D-Link هي <bdi>${office.gateway}</bdi>.</figcaption>
  </figure>`;
  if(module.visual==="raid") return `<figure class="sequence raid-figure">
    <svg viewBox="0 0 600 110" role="img" aria-labelledby="raid-figure-label">
      <title id="raid-figure-label">الملف A في قرصي المرآة، ونسخة أمس على وسيط مستقل خارج المصفوفة</title>
      <rect class="array-group" x="286" y="5" width="308" height="100" rx="14"/>
      <rect class="current" x="300" y="17" width="128" height="76" rx="10"/>
      <rect class="current" x="452" y="17" width="128" height="76" rx="10"/>
      <rect class="snapshot" x="11" y="17" width="213" height="76" rx="10"/>
      <text x="516" y="47">A</text><text x="516" y="73">قرص ١</text>
      <text x="364" y="47">A</text><text x="364" y="73">قرص ٢</text>
      <text x="118" y="47">A</text><text x="118" y="73">نسخة أمس</text>
    </svg><figcaption>رسم توضيحي. القرصان داخل مرآة RAID 1. نسخة أمس على وسيط مستقل خارج المصفوفة.</figcaption>
  </figure>`;
  return `<figure class="sequence"><ol>${module.visual.map((step,i)=>`<li>${step}${i<module.visual.length-1?'<span aria-hidden="true"> ←</span>':""}</li>`).join("")}</ol>
    <figcaption>رسم توضيحي · ${module.title}</figcaption></figure>`;
}

function comparison(items) {
  if(!items) return "";
  const [title,examples]=items;
  return `<figure class="comparison"><h2>${title}</h2><dl>${examples.map(([name,description])=>
    `<div><dt>${name}</dt><dd>${description}</dd></div>`).join("")}</dl></figure>`;
}

function concept(c) {
  const core=c.how ? `<dl class="concept-copy"><div><dt>شو هو؟</dt><dd>${c.what}.</dd></div>
    <div><dt>ليش مهم؟</dt><dd>${c.why}.</dd></div>
    <div><dt>كيف بيشتغل؟</dt><dd>${c.how}.</dd></div>
    <div><dt>بـHyperTeam</dt><dd>${c.team}.</dd></div></dl>
    <details><summary>تعلّم ذاتي · عطل ومثال</summary><p><strong>لما يتعطل</strong> ${c.failure}.</p><p><strong>مثال</strong> ${c.example}.</p></details>`
    : `<p>${c.what}</p><p class="note"><strong>مثال</strong> ${c.example}</p>`;
  return `<section class="concept"><h3>${c.title}</h3><p class="english">${en(c.term)}</p>
    ${core}<details class="check"><summary>اختبر فهمك · ${c.question}</summary><p>${c.answer}</p></details></section>`;
}

function troubleshootingDiscussion() {
  return `<section class="lesson-outline" aria-labelledby="discussion-title">
    <h2 id="discussion-title">نقاش عملي · 7 دقايق قبل الاستراحة</h2>
    <p>كبل Ethernet موصول باللابتوب، بس الشبكة ما عم تشتغل. شو أول فحص؟ اختاروا فحص واحد بكل مرة وسجّلوا شو تغيّر. خلّوا إعادة التشغيل وتغيير الإعدادات للفحص المخوّل عند الحاجة.</p>
    <ol>${networkPractice.map(([title,reason])=>`<li><details class="check"><summary>${title}</summary><p>${reason}</p></details></li>`).join("")}</ol>
    <details class="check"><summary>اللمبة شغّالة بس الجهاز ما أخد عنوان. شو بتفحص تالي؟</summary><p>افحص IP وDHCP قبل الإنترنت وDNS. إذا جهاز تاني موصول بنفس السويتش أخد عنوان، قارن وضع البطاقة والكبل والمنفذ بالجهاز المتأثر.</p></details>
    <details class="check"><summary>واجهة البوابة فتحت والموقع الخارجي ما فتح. وين ضاق نطاق العطل؟</summary><p>المسار إلى اللابتوب شغّال. بعدها افصل فحص البوابة والاتصال الخارجي عن فحص DNS لمعرفة وين وقف الطلب.</p></details>
  </section>`;
}
function portalExercise() {
  return `<section class="lesson-outline" aria-labelledby="portal-exercise-title">
    <h2 id="portal-exercise-title">جرّب بوابة الملفات</h2><p>ابحث عن <bdi>Python</bdi> واتبع اقتراحاً. بدّل لغة الواجهة وافتح المجلد نفسه. جرّب تنزيل ملف من كل أرشيف، وبعدين بدّل حالة الإنترنت، وNAS الكورسات، والملف المفقود.</p>
    <p><a class="button" href="${portalUrl}" target="_blank" rel="noopener">افتح المحاكي بتبويب مستقل</a></p>
    <iframe title="محاكي بوابة الملفات المحلية" src="${portalUrl}" loading="lazy"
      sandbox="allow-scripts allow-same-origin allow-downloads" referrerpolicy="no-referrer" class="portal-training-frame"></iframe>
  </section>`;
}

function lesson(course,i) {
  const module=course.lessons[i];
  const done=progressByCourse.get(course.id).has(i);
  return `<div class="lesson-layout"><aside class="lesson-nav" aria-label="وحدات ${course.label}">
    <a href="#${course.id}">نظرة عامة على الجلسة</a>
    ${course.lessons.map((m,j)=>`<a href="#${course.id}/module-${j+1}" ${i===j?'aria-current="page"':""}>${j+1}. ${m.title}</a>`).join("")}
    </aside><article>
    ${heading(module.title,module.intro,module.english)}
    ${lessonVisual(module)}
    ${comparison(module.comparison)}
    ${labLinks(module.labs)}
    <h2>أساسي للقاء</h2>
    <div class="concept-list">${module.concepts.map(concept).join("")}</div>
    ${course.id==="session-01"&&i===2?troubleshootingDiscussion():""}
    ${course.id==="session-02"&&i===7?portalExercise():""}
    <section class="callout lesson-outline"><h2>خُلاصة الوحدة</h2><p>${module.takeaway}</p></section>
    <div class="actions lesson-end"><button type="button" class="primary" id="complete" aria-pressed="${done}">${done?"إلغاء علامة الإكمال":"علّم الوحدة كمكتملة"}</button>
    ${i+1<course.lessons.length ? link(`${course.id}/module-${i+2}`,"الوحدة التالية"):link(`assessments/${course.id}`,"ابدأ الأسئلة التدريبية")}</div>
    <div id="lesson-progress" aria-live="polite">${progress(course)}</div>
    </article></div>`;
}
function labPage(id) {
  const selected=labs.find(([key, , , href])=>key===id&&!href);
  return `${heading(selected?.[1] ?? "المختبرات التفاعلية",selected?.[2] ?? `${labs.length} مختبر تفاعلي. جرّب على نموذج افتراضي وراقب أثر كل تغيير.`,"Interactive Labs")}
    ${selected ? `<p><a href="#labs">كل المختبرات</a></p><section class="panel lab" id="lab" aria-label="${selected[1]}"></section>`
      : courses.map(course=>`<section class="lab-group"><h2>${course.label}</h2><div class="cards lab-cards">
        ${course.labs.map(lab=>`<a href="${labHref(lab)}" class="card"><h3>${lab[1]}</h3><p>${lab[2]}</p></a>`).join("")}</div></section>`).join("")}`;
}
function glossary() {
  return `${heading("المصطلحات","ابحث بالعربي أو بالإنكليزي. كل مصطلح بيرجعك للوحدة اللي بتشرحه.","Glossary")}
    <label class="search-label">ابحث عن مصطلح <input type="search" id="glossary-search" placeholder="مثلاً DHCP" autocomplete="off"></label>
    <p id="glossary-empty" hidden>ما في مصطلح مطابق لهالبحث.</p>
    <div id="terms" class="cards glossary">${courses.flatMap(course=>course.lessons.flatMap((module,i)=>module.concepts.map(c=>`
      <article class="panel term" data-search="${escape(`${c.title} ${c.term} ${c.what}`)}">
      <h2>${c.title}</h2><p class="english">${en(c.term)}</p><p>${c.what.replace(/\.$/,"")}.</p><a href="#${course.id}/module-${i+1}">${course.label} · ${module.title}</a></article>`))).join("")}</div>`;
}
function downloads() {
  return `${heading("التنزيلات","ملفات مرافقة للجلسات للاستخدام بدون شبكة المكتب.","Downloads")}
    <section aria-labelledby="handbook-title">
      <h2 id="handbook-title">كتيّبات المتعلّمين</h2>
      <ul>
        <li><a href="./handbooks/01-Infrastructure-Networking-Storage.pdf" download>الجلسة الأولى — البنية التحتية والشبكات والتخزين (PDF)</a></li>
        <li><a href="./handbooks/02-Deployment-Archiving.pdf" download>الجلسة الثانية — التجهيز والأرشفة (PDF)</a></li>
        <li><a href="./handbooks/03-Digital-Ecosystem-Automation-Security.pdf" download>الجلسة الثالثة — الخدمات الرقمية والأتمتة والأمان (PDF)</a></li>
      </ul>
    </section>
    <div class="cards"><article class="panel"><h2>ملخص الجلسة الأولى</h2><p>ملف نصي فيه أهم الأفكار والوحدات.</p>
    <a class="button" download href="./session-01-summary.txt">نزّل الملخص TXT</a></article>
    <article class="panel"><h2>ملخص الجلسة الثانية</h2><p>ملف نصي عن الإقلاع والتثبيت والأرشفة.</p>
    <a class="button" download href="./session-02-summary.txt">نزّل الملخص TXT</a></article>
    <article class="panel"><h2>ملخص الجلسة الثالثة</h2><p>ملف نصي عن الخدمات الرقمية والأتمتة والأمان.</p>
    <a class="button" download href="./session-03-summary.txt">نزّل الملخص TXT</a></article>
    <article class="panel"><h2>معاينة بوابة الملفات</h2><p>لقطة معاينة عربية تاريخية من المشروع.</p>
    <a class="button" download href="./assets/local-file-portal-preview-ar.png">نزّل المعاينة PNG</a></article></div>`;
}
function approvedAssessmentUrl(configuredUrl) {
  try {
    const url=new URL(configuredUrl);
    return url.protocol==="https:" && !url.port && !url.username && !url.password && !url.search && !url.hash && (
      (url.hostname==="forms.gle" && /^\/[\w-]+\/?$/.test(url.pathname)) ||
      (url.hostname==="docs.google.com" && /^\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[\w-]+\/viewform\/?$/.test(url.pathname))
    ) ? escape(url.href) : null;
  } catch { return null; }
}
function officialAssessment(course) {
  const configuredUrl=course===finalReview ? finalAssessmentUrl
    : sessionAssessmentUrls[course.id] || (course.id==="session-01" ? assessmentUrl : "");
  const url=approvedAssessmentUrl(configuredUrl);
  return `<section class="callout" aria-label="التقييم الرسمي">
    <strong>${course===finalReview ? "التقييم الرسمي الشامل" : `التقييم الرسمي · ${course.label}`}</strong>
    <p>التقدّم بالوحدات بينحفظ بهالمتصفح. نتائج النموذج الرسمي بتنحفظ عند الإدارة.</p>
    <p>اكتب اسمك الثلاثي واستخدم نفس البريد الإلكتروني بالتقييمات الأربعة. فيك تجاوب بدون تسجيل دخول إلى Google.</p>
    ${url ? `<p><a href="${url}" rel="noopener noreferrer" target="_blank">افتح نموذج التقييم الرسمي (نافذة جديدة)</a></p>`
      : "<p>الرابط بيظهر بعد موافقة الإدارة.</p>"}</section>`;
}
function assessments(course) {
  return `${heading("التقييمات","اختار الجلسة أو التقييم الشامل. بالأسئلة التدريبية بيظهر تفسير بعد كل إجابة، والنتيجة بهالزيارة.","Assessments")}
  <nav class="practice-nav" aria-label="اختيار التقييم">${reviews.map(item=>
    `<a href="#assessments/${item.id}" ${item===course?'aria-current="page"':""}>${item.label}</a>`).join("")}</nav>
  ${officialAssessment(course)}
  <h2>${course===finalReview ? "تقييم تدريبي شامل للجلسات الثلاث" : `تدريب ${course.label}`}</h2><form id="practice">
  ${course.practice.map(([question,answers],i)=>`<fieldset class="panel question"><legend>${i+1}. ${question}</legend>
    ${answers.map((answer,j)=>`<label><input type="radio" name="q${i}" value="${j}" required> ${answer}</label>`).join("")}
    <p class="feedback" id="feedback-${i}" aria-live="polite" hidden></p></fieldset>`).join("")}
  <div class="actions"><button type="submit" class="primary">احسب النتيجة</button><button type="reset">ابدأ من جديد</button></div>
  <p id="score" aria-live="polite" tabindex="-1"></p></form>`;
}
function bindPractice(practice) {
  const form=document.querySelector("#practice");
  const score=form.querySelector("#score");
  function explain(i,value) {
    const [, ,correct, explanation]=practice[i];
    const output=form.querySelector(`#feedback-${i}`);
    const right=Number(value)===correct;
    output.hidden=false;
    output.textContent=`${right ? "صحيح." : "جرّب تفكّر فيها مرة تانية."} ${explanation}`;
  }
  form.addEventListener("change",e=>{
    explain(Number(e.target.name.slice(1)),e.target.value);
    score.textContent="";
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    const data=new FormData(form);
    const correct=practice.filter((row,i)=>Number(data.get(`q${i}`))===row[2]).length;
    score.textContent=`نتيجتك بهالمحاولة ${correct} من ${practice.length}.`;
    score.focus();
  });
  form.addEventListener("reset",()=>{
    form.querySelectorAll(".feedback").forEach(p=>{p.hidden=true;p.textContent="";});
    score.textContent="";
  });
}

function render(moveFocus) {
  const [section,child]=location.hash.slice(1).split("/");
  const page=sections.some(([id])=>id===section)?section:"home";
  const course=courses.find(item=>item.id===page);
  const label=sections.find(([id])=>id===page)[1];
  document.title=`${label} · Hyper Inside Training`;
  navigation.innerHTML=sections.map(([id,title])=>`<a href="#${id}" ${id===page?'aria-current="page"':""}>${title}</a>`).join("");
  if(page==="home") main.innerHTML=home();
  if(course) {
    const index=course.lessons.findIndex((_,i)=>child===`module-${i+1}`);
    const completed=progressByCourse.get(course.id);
    main.innerHTML=index<0 ? session(course) : lesson(course,index);
    if(index>=0) main.querySelector("#complete").addEventListener("click",e=>{
      if(completed.has(index)) completed.delete(index); else completed.add(index);
      storageWorks=write(course.progressKey,JSON.stringify([...completed]));
      e.currentTarget.setAttribute("aria-pressed",String(completed.has(index)));
      e.currentTarget.textContent=completed.has(index)?"إلغاء علامة الإكمال":"علّم الوحدة كمكتملة";
      main.querySelector("#lesson-progress").innerHTML=progress(course);
    });
  }
  if(page==="labs") {
    main.innerHTML=labPage(child);
    if(Object.hasOwn(labRenderers,child)) labRenderers[child](main.querySelector("#lab"));
  }
  if(page==="glossary") {
    main.innerHTML=glossary();
    const terms=[...main.querySelectorAll(".term")];
    main.querySelector("#glossary-search").addEventListener("input",e=>{
      const query=e.target.value.trim().toLowerCase();
      terms.forEach(term=>{term.hidden=!term.dataset.search.toLowerCase().includes(query);});
      main.querySelector("#glossary-empty").hidden=terms.some(term=>!term.hidden);
    });
  }
  if(page==="downloads") main.innerHTML=downloads();
  if(page==="assessments") {
    const selected=reviews.find(item=>item.id===child)??courses[0];
    main.innerHTML=assessments(selected);
    bindPractice(selected.practice);
  }
  if(moveFocus) {window.scrollTo(0,0);main.focus({preventScroll:true});}
}
document.querySelector(".skip").addEventListener("click", e=>{e.preventDefault();main.focus();main.scrollIntoView();});
window.addEventListener("hashchange",()=>render(true));
render(false);
