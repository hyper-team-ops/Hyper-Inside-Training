const assetRoot = new URL("./assets/lab-states/", import.meta.url);

export const pxeImages = {
  link: ["pxe-link.svg", "كبل Ethernet مفصول", "مرحلة الرابط ما بدأت. افحص الكبل والموصلات ولمبات الرابط قبل DHCP."],
  dhcp: ["pxe-dhcp.svg", "ما وصل عنوان DHCP", "الرابط السلكي قائم، بس الجهاز ما أخد عنوان. افحص مسار DHCP من جهاز الطالب إلى الراوتر."],
  serva: ["pxe-server.svg", "معلومات خادم PXE مو متاحة", "عنوان الجهاز وصل. افصل خدمة الإقلاع على اللابتوب عن خدمة العناوين."],
  tftp: ["pxe-tftp.svg", "انتهت مهلة TFTP", "الجهاز عرف مصدر الإقلاع، بس الملف الأولي ما وصل. افحص توفره ومساره."],
  menu: ["pxe-menu.svg", "قائمة إقلاع Serva", "وصل الجهاز لقائمة الإقلاع. اختار بيئة Windows التدريبية لتشوف المرحلة التالية."],
  loading: ["pxe-loading.svg", "مثبّت Windows عم يتحمّل", "نجح نقل معلومات الإقلاع وبدأ تحميل بيئة التثبيت. الأقراص بعدها ما تغيّرت."],
  partition: ["pxe-partition.svg", "اختيار القسم وتحذير الحذف", "تحقّق من القرص والقسم وإذن صاحبه ووجود نسخة مستقلة. حذف القسم ممكن يضيّع بياناته."],
};

export const portalImages = {
  success: ["portal-success.svg", "التنزيل نجح", "المتصفح استلم ملفاً تدريبياً. بالمكتب الملف بيجي من NAS المعني مباشرة عبر LAN."],
  ethernet: ["portal-ethernet.svg", "كبل Ethernet مفصول", "الجهاز المتأثّر ما بيقدر يوصل للابتوب ولا لخوادم NAS. افحص الرابط السلكي أولاً."],
  courses: ["portal-courses.svg", "NAS الكورسات مو متاح", "البحث بعده من اللابتوب، بس تنزيل الكورسات من 192.168.0.91 واقف. تنزيل البرامج مستقل."],
  programs: ["portal-programs.svg", "NAS البرامج مو متاح", "البحث بعده من اللابتوب، بس تنزيل البرامج من 192.168.0.92 واقف. تنزيل الكورسات مستقل."],
  missing: ["portal-missing.png", "الملف مو موجود", "الفهرس بعده بيعرض اسم الملف. قارن بملف تاني من نفس NAS لتميّز غياب ملف عن عطل الخادم.", true],
  interrupted: ["portal-interrupted.svg", "التنزيل انقطع", "الطلب بدأ بس الملف ما اكتمل. افحص الرابط واستأنف فقط إذا الملف ما تغيّر والخدمة بتدعم Range."],
  internet: ["portal-internet.svg", "الإنترنت مقطوع وLAN شغّالة", "المسار المحلي بعده متاح. جرّب البحث أو تنزيل ملف من NAS من دون الإنترنت."],
};

export function showStateImage(container, example) {
  container.replaceChildren();
  container.hidden = !example;
  if (!example) return;
  const [file, title, explanation, captured] = example;
  const src = new URL(file, assetRoot).href;
  const label = captured ? "لقطة من واجهة التدريب، ببيانات وهمية" : "مثال مُحاكى";
  container.innerHTML = `<figure class="state-image"><button type="button" class="state-enlarge" aria-label="كبّر الصورة">
    <img src="${src}" alt="${title}" width="960" height="540">
  </button><figcaption><strong>${title}</strong> · ${label}<br>${explanation}</figcaption></figure>
  <dialog class="state-dialog" aria-label="${title}">
    <button type="button" class="state-close">سكّر الصورة</button>
    <img src="${src}" alt="${title}">
  </dialog>`;
  const dialog = container.querySelector("dialog");
  dialog.querySelector(".state-close").addEventListener("click", () => dialog.close());
  container.querySelector(".state-enlarge").addEventListener("click", () => dialog.showModal());
}
