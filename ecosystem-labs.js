export const ecosystemLabs = [
  ["ecosystem","خريطة الخدمات الرقمية","تتبّع الطلبات والفهارس وقنوات تسليم الملفات."],
  ["orders","محاكي Daily Orders","غيّر حالات طلبات وهمية وجرّب المزامنة والتصدير والأرشفة."],
  ["backup","مختبر النسخ والاستعادة","جرّب عطل قرص أو حذف أو فدية وقارن خيارات الاستعادة."],
  ["troubleshooting","تحدّي تشخيص الأعطال","اختَر أول خطوة آمنة في 12 حالة من شغل الفريق."],
];

const get=(root,id)=>root.querySelector(`#${id}`);
const select=(id,label,items)=>`<label>${label}<select id="${id}">${items.map(([value,text])=>`<option value="${value}">${text}</option>`).join("")}</select></label>`;

const projects = {
  operations:["Operations","مرجع داخلي للإجراءات والتوثيق.","موثّق"],
  entry:["Data Entry","إدخال طلبات وحالات في المسار الموثّق لـDaily Orders.","موثّق سابقاً"],
  orders:["Daily Orders","حفظ محلي ومزامنة مع Sheets حسب المسار الموثّق سابقاً.","تشغيل سابق؛ الجسر الحالي غير مؤكد"],
  sheets:["Google Sheets","النسخة المشتركة للطلبات في مسار Daily Orders؛ للفهرس جدول منفصل.","موثّق سابقاً"],
  statistics:["Statistics","مسار تقارير وتصدير يتضمن Excel حسب الإفادة السابقة.","تاريخي"],
  directories:["Hyper Directories","جدول لفهرسة الكورسات والبرامج ومساراتها.","موثّق سابقاً"],
  crawler:["HyperTeam Crawler","يقرأ CSV منشوراً من Sheets للبحث. ظهر ربط Telegram لصفوف مؤهلة في الفحص السابق.","تاريخي؛ التحديث الحالي غير مؤكد"],
  bot:["HyperBot","واجهة لطلبات الطلاب والتسليم الخاص من Telegram.","شغّال حالياً بتأكيد المالك"],
  vault:["Hyper Vault","مساحة محتوى Telegram لمسار تسليم مستقل عن NAS.","اختبار تسليم تاريخي بالإفادة"],
  portal:["Local File Portal","واجهة وفهرس بحث على لابتوب المكتب. رابط الملف يوجّه المتصفح إلى NAS.","دور موثّق؛ حالة التشغيل الحية خارج التمرين"],
  nas:["NAS الأرشيف","يخدّم الملف مباشرةً للمتصفح من مستمع HTTP للقراءة فقط.","دور موثّق"],
  student:["متصفح الطالب","يطلب الواجهة والبحث من اللابتوب، والملف من NAS عبر السويتش.","مسار موثّق"],
  telegram:["طالب عبر Telegram","ممكن يتسلّم المحتوى إذا نسخة Telegram ومسار الطلب متاحين.","اختبار تاريخي بالإفادة"],
  links:["HyperTeam Links","صفحة استقبال وروابط الفريق منشورة تاريخياً عبر GitHub Pages.","تاريخي"],
  registry:["SQLite registry","سجل خاص للمراجعة والاعتماد ومطابقة محتوى Telegram. يحتاج تخزين دائم.","معمارية موثّقة"],
  dashboard:["Hyperdash","واجهة إدارية للمراجعة وإدارة الكتالوج وعرض المناوبات.","معمارية موثّقة؛ نشر الواجهة الحالي غير مؤكد"],
  api:["FastAPI","واجهة إدارية مصادق عليها تتعامل مع SQLite وSheets.","معمارية موثّقة؛ المضيف الحالي غير مؤكد"],
  shifts:["Hyper Shifts","جدول مؤرخ مرجعي عند تهيئته؛ التذكير الافتراضي 18:00 دمشق في اليوم السابق.","قدرة موثّقة؛ الإعداد الحالي غير مؤكد"],
  reminders:["موضوع تذكيرات Telegram","وجهة قابلة للضبط للتذكيرات. توجيه طلبات التنزيل قابل للضبط بشكل مستقل.","قابل للتهيئة"],
};
const connections = [
  ["entry","orders","طلب وحالة"],["orders","sheets","مزامنة السجل"],
  ["sheets","statistics","تصدير Excel حسب الإجراء الموثّق"],
  ["directories","crawler","CSV منشور للفهرسة"],["crawler","bot","مسار طلب أو تسليم عند توفر الربط"],
  ["telegram","bot","طلب ملف"],["vault","bot","محتوى Telegram إذا متاح"],["bot","telegram","تسليم وفق المسار المهيّأ"],
  ["vault","registry","وسائط مؤهلة للاكتشاف والمطابقة"],["registry","directories","حالة التوفر والرابط بعد الاعتماد"],
  ["dashboard","api","مراجعة مصادق عليها وإدارة الكتالوج"],["api","registry","عمليات الربط والتسوية"],
  ["api","directories","مراجعة أو تحديث الصف عند الحاجة"],["shifts","bot","تعيينات مؤرخة عند تهيئة المصدر"],
  ["bot","reminders","تذكير إلى الموضوع المهيأ"],["shifts","api","قراءة لعرض المناوبات إذا مهيأ"],
  ["student","portal","طلب الواجهة والبحث"],["portal","student","نتيجة ورابط الملف"],
  ["student","nas","طلب الملف مباشرة عبر LAN"],["nas","student","بايتات الملف عبر HTTP"],
];
function ecosystem(root) {
  root.innerHTML=`<p class="note">اختر خدمة. المسارات بتوضح التدفق الموثّق. بطاقة كل خدمة بتوضح حالة تشغيلها أو حدود المعلومات.</p>
  ${select("eco-project","المشروع أو الطرف",Object.entries(projects).map(([id,[name]])=>[id,name]))}
  <div id="eco-detail" class="lab-result" aria-live="polite"></div>
  <h2>جرّب حالات توفر المادة</h2><fieldset class="panel"><legend>حالة المادة الافتراضية</legend>
    <div class="controls"><label><input type="checkbox" id="eco-listing" checked> صف الفهرس موجود</label>
    <label><input type="checkbox" id="eco-nas"> تنزيل NAS متاح محلياً</label>
    <label><input type="checkbox" id="eco-vault" checked> نسخة Telegram ومسار التسليم متاحان</label></div>
    <p id="eco-availability" role="status"></p>
  </fieldset>`;
  const project=get(root,"eco-project");
  project.value="portal";
  function update() {
    const [name,description,evidence]=projects[project.value];
    const edges=connections.filter(([from,to])=>[from,to].includes(project.value));
    get(root,"eco-detail").innerHTML=`<section class="callout"><h2>${name}</h2><p>${description}</p><p class="note">${evidence}</p></section>
    ${edges.length?`<ul class="flow-list">${edges.map(([from,to,meaning])=>`<li><strong>${projects[from][0]}</strong><span>يرسل ${meaning} إلى</span><strong>${projects[to][0]}</strong></li>`).join("")}</ul>`:"<p>ما في تدفق بيانات مؤكد مرسوم لهالخدمة.</p>"}`;
    get(root,"eco-availability").textContent=[
      ["listing","ظاهر بالكتالوج","غير ظاهر بالكتالوج"],
      ["nas","تنزيل محلي متاح","تنزيل NAS غير متاح"],
      ["vault","تسليم Telegram متاح","تسليم Telegram غير متاح"],
    ].map(([id,yes,no])=>get(root,`eco-${id}`).checked?yes:no).join(" · ");
  }
  root.addEventListener("change",update);
  update();
}

function orders(root) {
  root.innerHTML = `<p class="note">نسخة من واجهة Daily Orders للتدريب فقط. اختار «مناوبتك الأولى» لتتابع مهامك ببيانات وهمية.</p>
  <div class="orders-workspace">
    <div class="actions orders-controls">
      <button class="primary" type="button" id="orders-expand" aria-pressed="false">ملء مساحة التبويب</button>
      <a class="button" href="./daily-orders/" target="_blank" rel="noopener">افتح التدريب بصفحة مستقلة</a>
    </div>
    <iframe class="orders-frame" title="واجهة Daily Orders للتدريب" src="./daily-orders/"
      sandbox="allow-scripts allow-same-origin allow-downloads allow-forms" allowfullscreen></iframe>
  </div>`;
  const workspace=root.querySelector(".orders-workspace");
  const button=get(root,"orders-expand");
  const frame=root.querySelector("iframe");
  function expand(next) {
    workspace.classList.toggle("orders-expanded",next);
    button.setAttribute("aria-pressed",String(next));
    button.textContent=next?"إنهاء ملء التبويب":"ملء مساحة التبويب";
    button.focus();
  }
  const escape=event=>{
    if(event.key==="Escape"&&workspace.classList.contains("orders-expanded")&&
       !frame.contentDocument?.querySelector('[role="dialog"]')) expand(false);
  };
  button.addEventListener("click",()=>expand(!workspace.classList.contains("orders-expanded")));
  workspace.addEventListener("keydown",escape);
  frame.addEventListener("load",()=>frame.contentWindow.addEventListener("keydown",escape));
}

const incidents={
  disk:["تعطّل قرص في RAID 0","المصفوفة خرجت من الخدمة. النسخ خارجها إلها وضع مستقل."],
  deletion:["حذف بالخطأ","الملف اختفى من التخزين؛ المزامنة اللاحقة ممكن تعكس الحذف."],
  ransomware:["حادثة برمجية فدية","ملفات العمل والنسخ المتصلة في هذا المثال تأثرت. صعّد واعزل المسار المصاب وفق الإجراء المعتمد."],
};
const copies={
  none:"بلا نسخة مستقلة",
  mirror:"نسخة مزامنة متصلة بعد الحادث",
  latest:"نسخة مستقلة سليمة قبل الحادث · يوم 2",
  old:"نسخة مستقلة أقدم · يوم 1",
};
function backup(root) {
  root.innerHTML=`<p class="note">ملف التدريب موجود من يوم 1؛ آخر تعديل صار بيوم 2. الحادث يوم 3. جرّب استعادة بوجهة اختبار منفصلة عن مساحة العمل.</p>
    <div class="controls">${select("backup-incident","الحادث",Object.entries(incidents).map(([id,[label]])=>[id,label]))}
    ${select("backup-copy","نسخة الاستعادة",Object.entries(copies))}</div>
    <div class="actions"><button id="restore" type="button" class="primary">استعد لوجهة اختبار</button>
      <button id="verify-restore" type="button" disabled>افحص الملف المستعاد</button></div>
    <div id="restore-status" class="callout" role="status"></div>`;
  let restored=null;
  const status=get(root,"restore-status");
  const verify=get(root,"verify-restore");
  const incident=()=>get(root,"backup-incident").value;
  function reset() {
    restored=null;
    verify.disabled=true;
    status.textContent=incidents[incident()][1];
  }
  root.addEventListener("change",reset);
  get(root,"restore").addEventListener("click",()=>{
    const selected=get(root,"backup-copy").value;
    if(selected==="none"||selected==="mirror") {
      const detail=incident()==="disk"&&selected==="mirror"
        ?"هاي مزامنة صارت بعد العطل في النموذج، والملف ما كان متاح من المصدر وقتها."
        : selected==="mirror"?"المزامنة المتصلة بعد الحادث ما فيها نسخة سليمة حسب السيناريو.":"ما في مصدر مستقل لاستعادة الملف.";
      status.textContent=`تعذّرت الاستعادة. ${detail}`;
      return;
    }
    restored=selected;
    verify.disabled=false;
    status.textContent=selected==="latest"?"استعدت نسخة يوم 2 بوجهة الاختبار. بقي فحص الملف.":"استعدت نسخة يوم 1 بوجهة الاختبار. تعديل يوم 2 غير موجود بهالنسخة.";
  });
  verify.addEventListener("click",()=>{
    if(!restored) return;
    status.textContent=`نجح فحص النسخة التدريبية ومطابقة إصدار ${restored==="latest"?"يوم 2":"يوم 1"}. ${restored==="old"?"تعديل يوم 2 مفقود من هالإصدار.":""}`;
  });
  reset();
}

const challenges=[
  ["البحث بيعرض نتائج؛ الكورسات ما بتنزل والبرامج بتنزل.","افحص مسار ومستمع NAS الكورسات","أعد تشغيل كل المكتب","غيّر إعداد NAT","توفّر البحث والبرامج بيضيّق النطاق لقناة الكورسات."],
  ["الإنترنت خارج الخدمة، بس الأجهزة المحلية سليمة.","جرّب ملفاً تدريبياً عبر LAN","أوقف سويتش المكتب","أعد تهيئة NAS","التنزيل المباشر من NAS بيمر عبر السويتش داخل المكتب."],
  ["طلاب جدد بلا عنوان، وأجهزة بعقد ساري تعمل.","افحص رابط السويتش ووصول DHCP","استبدل قناع شبكة الشبكة الخارجية","أعد تنزيل الكورسات","المشكلة مرتبطة بإعداد الأجهزة الجديدة، وعناوين الأجهزة الحالية ما يلزم تنقطع فوراً."],
  ["جهاز PXE عنده عنوان بس المثبّت ما فتح.","تحقّق من معلومات الإقلاع وخدمة الملف الأولي","هيّئ القرص","غيّر كلمة مرور الطالب","حصول الجهاز على عنوان يثبت مرحلة DHCP فقط."],
  ["الطلب ظاهر محلياً وفي فشل بالمزامنة.","حافظ على السجل وافحص الخطأ قبل الإفراغ","افرغ كل الطلبات","اعتبر تقرير Excel محدثاً","النسخة المحلية دليل على الحفظ هون، ما بتثبت نجاح الكتابة البعيدة."],
  ["تقرير Excel أقدم من حالة الطلبات.","قارن زمن المزامنة والتصدير","احذف آخر طلب","غيّر موضوع الصفحة","التصدير لقطة زمنية، والتغييرات اللاحقة بدها تحقق من المزامنة والتصدير."],
  ["Crawler بيعرض مادة، بس تنزيلها المحلي يفشل.","تحقق من الوجود على NAS ومسار التنزيل","افترض إن CSV فيه الملف","غيّر اسم المادة الأصلي","صف CSV وصفي، ومحتوى الملف يأتي من قناته الخاصة."],
  ["المادة على NAS، وTelegram ما سلّمها.","تحقق من نسخة Vault ومسار Bot بشكل مستقل","استبدل السويتش","امسح سجل المتصفح","توفر الملف محلياً لا يثبت وجود نسخة Telegram."],
  ["بصمة الملف المستلم مختلفة عن المرجع الموثوق.","أوقف النشر وتحقق من المصدر والنقل","انشره بعد تعديل اسمه","اعتبر المرجع فحص Malware","عدم التطابق يعني أن البايتات مختلفة عن المرجع أو أن المرجع غير الصحيح استُخدم."],
  ["ظهر طلب مفتاح SSH خاص في رسالة مفاجئة.","تحقّق بقناة مستقلة وبلّغ","انسخ المفتاح برسالة","ارفعه في README","لا تشارك المفتاح الخاص؛ تحقق من هوية صاحب الطلب عبر قناة موثوقة."],
  ["ملفات الأرشيف صارت مشفرة بشكل مفاجئ.","صعّد وفق الإجراء واحفظ الأدلة وافحص نسخة مستقلة","أعد تشغيل المزامنة فوراً","فرغ النسخ السابقة","المزامنة قد تنشر الأثر؛ الاستعادة تبدأ من نسخة سليمة في وجهة نظيفة بعد الاحتواء."],
  ["جهاز واحد يفشل بفتح البوابة بينما زميله يتصفح.","حدد العرض على الجهاز وقارن الرابط وإعداد LAN","غيّر إعدادات كل الطلاب","أوقف تشغيل خادم البرامج","مقارنة جهاز ناجح بآخر متأثر تعزل نطاق المشكلة قبل أي تغيير."],
];
function troubleshooting(root) {
  root.innerHTML=`<p>اختار التصرف الأول الآمن. بعد كل اختيار، بيظهر السبب.</p>${challenges.map(([question,correct,wrong1,wrong2],i)=>{
    const choices=[correct,wrong1,wrong2];
    return `<fieldset class="panel question"><legend>${i+1}. ${question}</legend>
    ${choices.map((_,j)=>{
      const index=(j+i)%choices.length;
      return `<label><input type="radio" name="case-${i}" data-case="${i}" value="${index}"> ${choices[index]}</label>`;
    }).join("")}<p class="feedback" id="case-feedback-${i}" role="status"></p></fieldset>`;
  }).join("")}`;
  root.addEventListener("change",event=>{
    const index=event.target.dataset.case;
    if(index===undefined) return;
    const good=event.target.value==="0";
    get(root,`case-feedback-${index}`).textContent=`${good?"صحيح.":"راجع النطاق قبل أي تغيير. الأفضل: "+challenges[index][1]+"."} ${challenges[index][4]}`;
  });
}

export const renderEcosystemLab={ecosystem,orders,backup,troubleshooting};
