import {officeNetwork as office} from "./office-network.js";

const photoBase = new URL("./assets/office/", import.meta.url);
export const photoURL = file => new URL(file + ".webp", photoBase).href;
const supplied = "صورة الجهاز المرفقة";
const product = "صورة مرجعية للطراز";
const nas = "الملف المرفق للخادمين واحد، والصورة مرجع للشكل.";
const student = (number, area) => ({
  en:"Student Devices", ar:"أجهزة الطلاب", number, ip:"عبر DHCP",
  role:"وصلة Ethernet مستقلة من سويتش المكتب. عنوان جهاز الطالب بيتعيّن تلقائياً.",
  photo:area, credit:"صورة من مكان وصلات الطلاب بالمكتب",
});
export const officeDevices = {
  laptop:{en:"Office Laptop", ar:"لابتوب المكتب", ip:office.laptop, photo:"laptop", credit:supplied,
    role:"بيستضيف واجهة بوابة الملفات وفهرسها. واستُخدم لتقديم الإقلاع الشبكي عبر Serva حسب التوثيق."},
  courses:{en:"Courses NAS", ar:"خادم الكورسات", ip:office.courses, photo:"nas-reference", credit:nas,
    role:"بيقدّم ملفات الكورسات مباشرة عبر HTTP للقراءة فقط."},
  programs:{en:"Programs NAS", ar:"خادم البرامج", ip:office.programs, photo:"nas-reference", credit:nas,
    role:"بيقدّم ملفات البرامج مباشرة عبر HTTP للقراءة فقط."},
  router:{en:"D-Link Router", ar:"راوتر المكتب", ip:office.gateway, ipLabel:"عنوان LAN",
    photo:"router", credit:product, role:"بوابة المكتب إلى شبكة الجامعة. بيعطي إعدادات DHCP لأجهزة الطلاب."},
  switch:{en:"TP-Link Gigabit Switch", ar:"سويتش المكتب", ip:"غير مؤكّد", photo:"switch", credit:product,
    role:"بيجمع وصلات Ethernet للابتوب والخادمين ومخارج الطلاب الأربعة. مكانه مخفي بالصورة."},
  ap:{en:"Netgear Access Point", ar:"نقطة الوصول", ip:"غير مؤكّد", photo:"access-point", credit:product,
    role:"على المسار الصاعد بين راوتر الجامعة وراوتر المكتب. الوصلتان سلكيتان، ووضع تشغيله التفصيلي غير مؤكّد."},
  student1: student(1,"student-west"), student2: student(2,"student-east"),
  student3: student(3,"student-east"), student4: student(4,"student-east"),
};

function displayIP(ip,language) {
  if (language!=="en") return ip;
  return {"غير مؤكّد":"Unconfirmed","عبر DHCP":"DHCP"}[ip]??ip;
}
export function officeReferences(keys, language="ar") {
  return `<div class="office-references">${keys.map(key=>{
    const d=officeDevices[key];
    return `<figure data-office-role="${key}">
      <img src="${photoURL(d.photo)}" alt="" loading="lazy">
      <figcaption><bdi lang="en" dir="ltr">${d.en}</bdi>
      ${language==="ar"?`<span>${d.ar}</span>`:""}
      <span class="office-address">${language==="en"?"IP":d.ipLabel??"العنوان"} <bdi dir="auto">${displayIP(d.ip,language)}</bdi></span>
      ${key==="courses"||key==="programs"?`<small>${language==="en"?"Shared reference image":"صورة مرجعية مشتركة"}</small>`:""}
      ${["switch","router","ap"].includes(key)?`<small>${language==="en"?"Model reference":"صورة مرجعية للطراز"}</small>`:""}
      </figcaption>
    </figure>`;
  }).join("")}</div>`;
}
