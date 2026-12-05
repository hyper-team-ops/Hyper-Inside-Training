import { officeReferences } from "./office-photos.js";
import { pxeImages, showStateImage } from "./lab-state-images.js";
export const deploymentLabs = [
  ["boot","محاكي BIOS وUEFI","جرّب ترتيب الإقلاع وخيار الإقلاع لمرة واحدة."],
  ["pxe","محاكي PXE وتثبيت Windows","تتبّع الإقلاع الشبكي واختار القسم بأمان."],
  ["archive","محاكي دورة حياة الأرشيف","رتّب الخطوات وحل مشاكل الملف والفهرس."],
  ["sha256","مختبر SHA-256","احسب البصمة وقارنها محلياً."],
];

const options = (items) => items.map(([id,text])=>`<option value="${id}">${text}</option>`).join("");
const select = (id,label,items) => `<label>${label}<select id="${id}">${options(items)}</select></label>`;
const byId = (root,id) => root.querySelector(`#${id}`);
const deviceNames = {disk:"القرص الداخلي",usb:"USB",net:"الشبكة PXE"};
const sources = Object.entries(deviceNames);

function boot(root) {
  root.innerHTML=`<div class="controls">
    ${select("firmware","وضع Firmware",[["uefi","UEFI"],["bios","BIOS قديم"]])}
    ${select("boot-order","ترتيب Boot order",[
      ["disk usb net","قرص ثم USB ثم شبكة"],["usb disk net","USB ثم قرص ثم شبكة"],["net usb disk","شبكة ثم USB ثم قرص"]])}
    ${select("one-time","اختيار Boot menu لمرة واحدة",[["auto","اتبع الترتيب"],...sources])}
    ${select("usb-state","وسيط USB",[["signed","موصول ومتوافق وموقّع"],["unsigned","موصول لكنه غير موقّع"],["missing","مفصول"],["legacy","وسيط Legacy فقط"]])}
    ${select("boot-fault","حالة الجهاز",[["ready","العتاد والقرص والشبكة سليمين"],["post","فشل POST"],["disk","القرص بلا نظام قابل للإقلاع"],["net","ملف PXE غير متاح"]])}
    <label><input id="secure-boot" type="checkbox" checked> Secure Boot في وضع UEFI</label>
  </div><button type="button" class="primary" id="run-boot">شغّل الجهاز الافتراضي</button>
  <div id="boot-result" class="callout lab-result" role="status"></div>`;
  const value=id=>byId(root,id).value;
  const secure=byId(root,"secure-boot");
  byId(root,"firmware").addEventListener("change",()=>{secure.disabled=value("firmware")==="bios";});
  byId(root,"run-boot").addEventListener("click",()=>{
    const result=byId(root,"boot-result");
    const fault=value("boot-fault");
    if(fault==="post") {result.textContent="فشل POST قبل اختيار أي وسيط. راجع العتاد؛ تغيير ترتيب الإقلاع هون ما بيفيد.";return;}
    const uefi=value("firmware")==="uefi";
    const usb=value("usb-state");
    const one=value("one-time");
    const order=one==="auto"?value("boot-order").split(" "):[one];
    const failures={
      disk:fault==="disk"?"ما لقى نظام قابل للإقلاع":null,
      net:fault==="net"?"ملف الإقلاع الشبكي غير متاح":null,
      usb:usb==="missing"?"الوسيط مفصول":uefi&&usb==="legacy"?"الوسيط متوافق مع Legacy فقط":uefi&&secure.checked&&usb==="unsigned"?"رفض Secure Boot المحمّل غير الموقّع":null,
    };
    const steps=[];
    let success=false;
    for(const source of order) {
      const failure=failures[source];
      steps.push(`${deviceNames[source]} · ${failure??"نجح الإقلاع"}`);
      if(!failure) {success=true;break;}
    }
    result.innerHTML=`<strong>نجح POST</strong><ol>${steps.map(step=>`<li>${step}</li>`).join("")}</ol>
      <p>${success?"تم الإقلاع في المحاكاة.":"ما في مصدر صالح ضمن الخيارات المجرّبة."} ${one!=="auto"?"كان هاد اختيار لمرة واحدة. المحاولة التالية بتعود للترتيب الافتراضي.":""}</p>`;
    byId(root,"one-time").value="auto";
  });
}

const pxeStages = [
  ["link","رابط Ethernet إلى TP-Link","افحص كابل جهاز الطالب والرابط مع سويتش المكتب قبل الإقلاع."],
  ["dhcp","عنوان DHCP من D-Link","ما وصل عنوان على LAN المكتب. افحص الوصول من الطالب عبر السويتش إلى راوتر D-Link."],
  ["serva","معلومات Serva على اللابتوب","العنوان وصل، بس معلومات الإقلاع من لابتوب المكتب عبر السويتش مو متاحة."],
  ["tftp","ملف أولي عبر TFTP","المصدر معروف بس الملف الأولي ما وصل. راجع توفره ومسار الوصول إله."],
  ["setup","فتح مثبّت Windows","فتح المثبّت. راجع القرص والنسخة قبل أي تعديل."],
];

function pxe(root) {
  root.innerHTML=`<div class="controls">${select("pxe-fault","عطل تجريبي",[["ready","المسار سليم"],...pxeStages.slice(0,-1).map(([id,label])=>[id,label])])}</div>
    <p class="note">محاكاة لـLAN السلكية. DHCP على D-Link، وServa على لابتوب المكتب في الإعداد الموثّق سابقاً. المسار المحلي عبر TP-Link.</p>
    <details class="office-pxe"><summary>شوف الأجهزة على مسار PXE</summary>
      ${officeReferences(["student1","switch","router","laptop"])}
    </details>
    <button type="button" class="primary" id="run-pxe">ابدأ PXE</button>
    <div id="pxe-result" class="callout lab-result" role="status"></div>
    <div id="pxe-image" aria-live="polite" hidden></div>
    <div class="actions">
      <button type="button" id="pxe-select-boot" hidden>اختار تثبيت Windows من قائمة Serva</button>
      <button type="button" id="pxe-show-partitions" hidden>كمّل لاختيار القسم بعد التحميل</button>
    </div>
    <fieldset class="panel" id="installation" hidden><legend>قرار التثبيت على جهاز افتراضي</legend>
      <p class="note">التهيئة بتمحي إمكانية الوصول للملفات بالقسم الهدف. بالمكتب لازم تحدد القرص والقسم وتتحقق من نسخة مستقلة بإذن صاحب الجهاز.</p>
      <div class="controls">${select("target","القسم الافتراضي",[
        ["none","حدّد الهدف"],["empty","قرص اختبار فارغ"],["system","قسم نظام محدد على قرص مشترك"],["data","قسم ملفات المستخدم"],["unknown","قرص غير معروف"]])}
      <label><input id="verified-copy" type="checkbox"> تحققت من نسخة مستقلة للبيانات</label></div>
      <button type="button" id="run-install">جرّب قرار التثبيت</button>
      <p id="install-result" role="status"></p>
    </fieldset>`;
  const installation=byId(root,"installation");
  const decision=byId(root,"install-result");
  const bootChoice=byId(root,"pxe-select-boot");
  const partitions=byId(root,"pxe-show-partitions");
  const image=stage=>{
    showStateImage(byId(root,"pxe-image"),pxeImages[stage]);
    const affected={link:"student1",dhcp:"router",server:"laptop",tftp:"laptop"}[stage];
    for (const figure of root.querySelectorAll("[data-office-role]")) {
      figure.classList.toggle("office-fault",figure.dataset.officeRole===affected);
    }
  };
  const resetStage=()=>{
    bootChoice.hidden=true;
    partitions.hidden=true;
    installation.hidden=true;
  };
  byId(root,"pxe-fault").addEventListener("change",event=>{
    resetStage();
    image(event.target.value);
    byId(root,"pxe-result").textContent="ابدأ محاولة جديدة لتطبيق الحالة المختارة.";
  });
  byId(root,"run-pxe").addEventListener("click",()=>{
    const fault=byId(root,"pxe-fault").value;
    const failed=pxeStages.findIndex(([id])=>id===fault);
    byId(root,"pxe-result").innerHTML=`<ol class="ordered-diagram">${pxeStages.map(([,label,explanation],i)=>{
      const state=failed===i?["off","توقف",explanation]:failed>=0&&i>failed?["","لم تُختبر",""]:i===4?["","بانتظار الاختيار","تابع من قائمة Serva حتى توصل للمثبّت."]:["ok","نجحت",""];
      return `<li><strong>${label}</strong> <b class="${state[0]}">${state[1]}</b> ${state[2]}</li>`;
    }).join("")}</ol>`;
    decision.textContent="";
    byId(root,"target").value="none";
    byId(root,"verified-copy").checked=false;
    resetStage();
    bootChoice.hidden=failed>=0;
    image(failed>=0?fault:"menu");
  });
  bootChoice.addEventListener("click",()=>{
    bootChoice.hidden=true;
    partitions.hidden=false;
    byId(root,"pxe-result").querySelector("li:last-child b").textContent="عم يتحمّل";
    image("loading");
  });
  partitions.addEventListener("click",()=>{
    partitions.hidden=true;
    installation.hidden=false;
    byId(root,"pxe-result").querySelector("li:last-child b").textContent="فتح المثبّت";
    image("partition");
  });
  byId(root,"run-install").addEventListener("click",()=>{
    const target=byId(root,"target").value;
    const backup=byId(root,"verified-copy").checked;
    const outcomes={
      none:"توقف. لازم تحدد القرص والقسم بوضوح.",
      unknown:"توقف. قرص غير معروف ممكن يحتوي ملفات لازم نحافظ عليها.",
      data:"توقف. اختيار قسم بيانات المستخدم ممكن يمحي ملفاته؛ هاد مو قسم النظام المطلوب.",
      system:backup?"المحاكاة سمحت بالمتابعة لقسم النظام المحدد. أكمل التثبيت، أقلع من القرص، وجرّب التعاريف والتحديثات.":"توقف. على قرص فيه بيانات، تحقق من نسخة مستقلة قبل التهيئة.",
      empty:"نجح التثبيت الافتراضي على قرص اختبار فارغ. أقلع من القرص وراجع التعاريف والتحديثات.",
    };
    decision.textContent=outcomes[target];
  });
}

const archiveSteps = [
  ["download","تنزيل المصدر"],["verify","التحقق من الملف"],["classify","التصنيف والضغط عند الحاجة"],
  ["transfer","النقل إلى NAS"],["integrity","التحقق من سلامة النسخة"],["index","تحديث الفهرس والتوفر"],
];
const archiveFaults = {
  partial:["تنزيل وقف بالنص","download","استأنف من مصدر صالح أو أعد التنزيل","الملف الجزئي بيضل خارج الأرشيف لحد اكتماله."],
  invalid:["ملف تالف أو غير صالح","verify","اعزل الملف وراجع المصدر وأعد التحقق","الامتداد لوحده ما بيضمن إن المحتوى صالح."],
  index:["مسار غير صحيح في الفهرس","index","صحّح المسار وتحقق من التوفر","حافظ على اسم الأرشيف الأصلي بعد التأكد من الوجهة."],
};

function archive(root) {
  root.innerHTML=`<p>الأرشيف الافتراضي <bdi>شبكات ١.zip</bdi>. ضيف الخطوات بالترتيب.</p>
    <div class="actions" id="step-pool">${[3,0,5,2,4,1].map(i=>`<button type="button" data-step="${archiveSteps[i][0]}">${archiveSteps[i][1]}</button>`).join("")}</div>
    <ol id="chosen-steps" aria-label="الخطوات المختارة" aria-live="polite"></ol>
    <div class="actions"><button type="button" id="undo-step" disabled>تراجع عن آخر خطوة</button><button type="button" id="verify-order" disabled>تحقّق من الترتيب</button></div>
    <p id="order-result" role="status"></p>
    <div class="controls">
      ${select("archive-fault","جرّب مشكلة",Object.entries(archiveFaults).map(([id,[label]])=>[id,label]))}
      ${select("archive-fix","كيف بتحلّها؟",Object.entries(archiveFaults).map(([id,[,,solution]])=>[id,solution]))}
    </div><button type="button" id="check-fix">تحقّق من الحل</button><p id="fix-result" role="status"></p>`;
  const selected=[];
  const names=Object.fromEntries(archiveSteps);
  function update() {
    for(const button of root.querySelectorAll("[data-step]")) button.disabled=selected.includes(button.dataset.step);
    byId(root,"chosen-steps").innerHTML=selected.map(id=>`<li>${names[id]}</li>`).join("");
    byId(root,"undo-step").disabled=!selected.length;
    byId(root,"verify-order").disabled=selected.length!==archiveSteps.length;
    byId(root,"order-result").textContent="";
  }
  byId(root,"step-pool").addEventListener("click",event=>{
    const step=event.target.closest("[data-step]")?.dataset.step;
    if(!step) return;
    selected.push(step);
    update();
    (root.querySelector("[data-step]:not(:disabled)")??byId(root,"verify-order")).focus();
  });
  byId(root,"undo-step").addEventListener("click",()=>{
    const removed=selected.pop();
    update();
    root.querySelector(`[data-step="${removed}"]`)?.focus();
  });
  byId(root,"verify-order").addEventListener("click",()=>{
    const wrong=archiveSteps.findIndex(([id],i)=>id!==selected[i]);
    byId(root,"order-result").textContent=wrong<0?"الترتيب صحيح. بعد التحقق من النسخة، صار فيك تحدّث التوفر.":`راجع الخطوة رقم ${wrong+1}. شو الشرط اللي لازم يتحقق قبل ${names[selected[wrong]]}؟`;
  });
  byId(root,"check-fix").addEventListener("click",()=>{
    const fault=byId(root,"archive-fault").value;
    const [,step,,feedback]=archiveFaults[fault];
    byId(root,"fix-result").textContent=byId(root,"archive-fix").value===fault?`صحيح. ${feedback}`:`ارجع لمرحلة ${names[step]}. ${feedback}`;
  });
}

const maxFileSize=64*1024*1024;
function sha256(root) {
  root.innerHTML=`<div class="controls">
    <label>نص تجريبي <textarea id="hash-text" rows="3" maxlength="12000">abc</textarea></label>
    <label>ملف محلي اختياري <input id="hash-file" type="file"><small>اختار ملفاً تدريبياً بحجم 64 MiB أو أقل. الملف إله الأولوية على النص.</small></label>
    <label>بصمة مرجعية اختيارية <input id="hash-reference" dir="ltr" autocomplete="off" spellcheck="false" maxlength="64"></label>
  </div><button id="hash-calculate" type="button" class="primary">احسب البصمة</button>
  <div class="callout lab-result" role="status"><p id="hash-status">الحساب ضمن المتصفح فقط.</p><output id="hash-output" dir="ltr" class="digest"></output></div>
  <p class="note">التطابق مع بصمة موثوقة بيختبر سلامة المحتوى. فحص البرمجيات الضارة إله أدوات منفصلة. النص يُحسب بترميز UTF-8، والمسافات والأسطر بتغيّر البصمة.</p>`;
  const button=byId(root,"hash-calculate");
  const status=byId(root,"hash-status");
  const output=byId(root,"hash-output");
  if(!globalThis.crypto?.subtle) {
    button.disabled=true;
    status.textContent="حساب البصمة يحتاج فتح الصفحة عبر HTTPS أو localhost.";
    return;
  }
  let revision=0;
  root.addEventListener("input",()=>{
    revision++;
    output.textContent="";
    status.textContent="احسب البصمة بعد تعديل المدخلات.";
  });
  button.addEventListener("click",async()=>{
    const started=revision;
    const file=byId(root,"hash-file").files[0];
    const reference=byId(root,"hash-reference").value.trim().toLowerCase();
    output.textContent="";
    if(reference&&!/^[0-9a-f]{64}$/.test(reference)) {status.textContent="البصمة المرجعية لازم تكون 64 رمزاً سداسياً عشرياً.";return;}
    if(file&&file.size>maxFileSize) {status.textContent="اختار ملفاً بحجم 64 MiB أو أقل.";return;}
    button.disabled=true;
    status.textContent="عم تنحسب البصمة محلياً…";
    try {
      const bytes=file?await file.arrayBuffer():new TextEncoder().encode(byId(root,"hash-text").value);
      const digest=await crypto.subtle.digest("SHA-256",bytes);
      if(started!==revision) return;
      const hex=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");
      output.textContent=hex;
      status.textContent=reference?(hex===reference?"البصمة مطابقة للمرجع.":"البصمة مختلفة عن المرجع."):"بصمة SHA-256 المحسوبة محلياً.";
    } catch {
      if(started===revision) status.textContent="تعذّرت قراءة الملف أو حساب البصمة. جرّب مرة ثانية.";
    } finally {button.disabled=false;}
  });
}

export const renderDeploymentLab = {boot,pxe,archive,sha256};
