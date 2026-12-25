const LANGUAGE_KEY = "3btechhub:active-language";
const REGION_KEY = "3btechhub:active-region";

const translations = {
  Bengali: {
    "Dashboard":"ড্যাশবোর্ড","Overview":"সারসংক্ষেপ","List":"তালিকা","Detail":"বিস্তারিত",
    "Pages":"পেজসমূহ","Views":"ভিউসমূহ","Reference":"রেফারেন্স","Region":"অঞ্চল",
    "Language":"ভাষা","Theme":"থিম","Color":"রং","Settings":"সেটিংস",
    "Home":"হোম","Account":"অ্যাকাউন্ট","Content":"কনটেন্ট","Media":"মিডিয়া",
    "Preferences":"পছন্দসমূহ","Customization":"কাস্টমাইজেশন","Administration":"প্রশাসন",
    "Notifications":"নোটিফিকেশন","No notification":"কোনো নোটিফিকেশন নেই",
    "Active Region":"সক্রিয় অঞ্চল","Active Language":"সক্রিয় ভাষা",
    "Default Region":"ডিফল্ট অঞ্চল","Default Language":"ডিফল্ট ভাষা",
    "Global":"বিশ্বব্যাপী","Bangladesh":"বাংলাদেশ","Saudi Arabia":"সৌদি আরব",
    "English":"ইংরেজি","Bengali":"বাংলা","Arabic":"আরবি",
    "Classic":"ক্লাসিক","Modern":"মডার্ন","Future":"ফিউচার",
    "Day":"দিন","Night":"রাত","Save":"সংরক্ষণ","Cancel":"বাতিল",
    "Edit":"সম্পাদনা","Delete":"মুছুন","Add":"যোগ করুন","Create":"তৈরি করুন",
    "Search":"খুঁজুন","Filter":"ফিল্টার","Name":"নাম","Description":"বিবরণ",
    "Status":"অবস্থা","Actions":"কার্যক্রম","Loading...":"লোড হচ্ছে...",
    "Loading access...":"প্রবেশাধিকার যাচাই হচ্ছে...",
    "Redirecting to sign in...":"সাইন ইন পেজে পাঠানো হচ্ছে...",
    "Access denied. Your account role cannot open this page.":"প্রবেশাধিকার নেই। আপনার অ্যাকাউন্টের ভূমিকা এই পেজ খুলতে পারবে না।",
    "Sign-In":"সাইন ইন","Sign-Up":"নিবন্ধন","Profile":"প্রোফাইল",
    "Service":"সেবা","Services":"সেবাসমূহ","Product":"পণ্য","Products":"পণ্যসমূহ",
    "Technician":"টেকনিশিয়ান","Workshop":"ওয়ার্কশপ","Buy":"কিনুন","Sell":"বিক্রি",
    "Repair":"মেরামত","Home Delivery":"হোম ডেলিভারি","Close":"বন্ধ করুন",
    "Reference settings updated.":"রেফারেন্স সেটিংস আপডেট হয়েছে।",
    "Region updated.":"অঞ্চল আপডেট হয়েছে।","Language updated.":"ভাষা আপডেট হয়েছে।"
  },
  Arabic: {
    "Dashboard":"لوحة التحكم","Overview":"نظرة عامة","List":"القائمة","Detail":"التفاصيل",
    "Pages":"الصفحات","Views":"العروض","Reference":"الإعدادات المرجعية","Region":"المنطقة",
    "Language":"اللغة","Theme":"السمة","Color":"اللون","Settings":"الإعدادات",
    "Home":"الرئيسية","Account":"الحساب","Content":"المحتوى","Media":"الوسائط",
    "Preferences":"التفضيلات","Customization":"التخصيص","Administration":"الإدارة",
    "Notifications":"الإشعارات","No notification":"لا توجد إشعارات",
    "Active Region":"المنطقة النشطة","Active Language":"اللغة النشطة",
    "Default Region":"المنطقة الافتراضية","Default Language":"اللغة الافتراضية",
    "Global":"عالمي","Bangladesh":"بنغلاديش","Saudi Arabia":"المملكة العربية السعودية",
    "English":"الإنجليزية","Bengali":"البنغالية","Arabic":"العربية",
    "Classic":"كلاسيكي","Modern":"حديث","Future":"مستقبلي",
    "Day":"نهاري","Night":"ليلي","Save":"حفظ","Cancel":"إلغاء",
    "Edit":"تعديل","Delete":"حذف","Add":"إضافة","Create":"إنشاء",
    "Search":"بحث","Filter":"تصفية","Name":"الاسم","Description":"الوصف",
    "Status":"الحالة","Actions":"الإجراءات","Loading...":"جارٍ التحميل...",
    "Loading access...":"جارٍ التحقق من صلاحية الوصول...",
    "Redirecting to sign in...":"جارٍ التوجيه إلى تسجيل الدخول...",
    "Access denied. Your account role cannot open this page.":"تم رفض الوصول. لا يسمح دور حسابك بفتح هذه الصفحة.",
    "Sign-In":"تسجيل الدخول","Sign-Up":"إنشاء حساب","Profile":"الملف الشخصي",
    "Service":"الخدمة","Services":"الخدمات","Product":"المنتج","Products":"المنتجات",
    "Technician":"الفني","Workshop":"ورشة العمل","Buy":"شراء","Sell":"بيع",
    "Repair":"إصلاح","Home Delivery":"توصيل إلى المنزل","Close":"إغلاق",
    "Reference settings updated.":"تم تحديث الإعدادات المرجعية.",
    "Region updated.":"تم تحديث المنطقة.","Language updated.":"تم تحديث اللغة."
  }
};

let activeLanguage = "English";
let observer;

function translateText(value) {
  const dictionary = translations[activeLanguage];
  if (!dictionary || !value.trim()) return value;
  const leading = value.match(/^\s*/)?.[0] || "";
  const trailing = value.match(/\s*$/)?.[0] || "";
  const key = value.trim();
  return Object.prototype.hasOwnProperty.call(dictionary, key)
    ? leading + dictionary[key] + trailing
    : value;
}

function translateElement(element) {
  if (!(element instanceof Element)) return;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const translated = translateText(node.nodeValue || "");
    if (translated !== node.nodeValue) node.nodeValue = translated;
  }
  const elements = [element, ...element.querySelectorAll("*")];
  for (const currentElement of elements) {
    for (const attribute of ["placeholder", "title", "aria-label", "alt"]) {
      if (currentElement.hasAttribute(attribute)) {
        const value = currentElement.getAttribute(attribute);
        const translated = translateText(value);
        if (translated !== value) currentElement.setAttribute(attribute, translated);
      }
    }
  }
}

function restoreEnglish(element) {
  const previous = translations[activeLanguage];
  if (!previous || !(element instanceof Element)) return;
  const reverse = new Map(Object.entries(previous).map(([english, translated]) => [translated, english]));
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const value = node.nodeValue || "";
    const leading = value.match(/^\\s*/)?.[0] || "";
    const trailing = value.match(/\\s*$/)?.[0] || "";
    const restored = reverse.get(value.trim());
    if (restored) node.nodeValue = leading + restored + trailing;
  }
  const elements = [element, ...element.querySelectorAll("*")];
  for (const currentElement of elements) {
    for (const attribute of ["placeholder", "title", "aria-label", "alt"]) {
      if (currentElement.hasAttribute(attribute)) {
        const value = currentElement.getAttribute(attribute);
        if (reverse.has(value)) currentElement.setAttribute(attribute, reverse.get(value));
      }
    }
  }
}

export function applyLanguage(language) {
  if (observer) observer.disconnect();
  restoreEnglish(document.body);
  activeLanguage = ["Bengali", "Arabic"].includes(language) ? language : "English";
  document.documentElement.lang = activeLanguage === "Bengali" ? "bn" : activeLanguage === "Arabic" ? "ar" : "en";
  document.documentElement.dir = activeLanguage === "Arabic" ? "rtl" : "ltr";
  document.documentElement.dataset.language = activeLanguage.toLowerCase();
  window.dispatchEvent(new CustomEvent("3btechhub:localization-change", { detail: { language: activeLanguage } }));
  if (observer) observer.disconnect();
  translateElement(document.body);
  observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === "characterData") {
        const translated = translateText(mutation.target.nodeValue || "");
        if (translated !== mutation.target.nodeValue) mutation.target.nodeValue = translated;
      }
      mutation.addedNodes?.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const translated = translateText(node.nodeValue || "");
          if (translated !== node.nodeValue) node.nodeValue = translated;
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          translateElement(node);
        }
      });
      if (mutation.type === "attributes") translateElement(mutation.target);
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "title", "aria-label", "alt"] });
  localStorage.setItem(LANGUAGE_KEY, activeLanguage);
}

export function getActiveLanguage() {
  return activeLanguage;
}

export function defaultLanguageForRegion(region) {
  if (region === "Bangladesh") return "Bengali";
  if (region === "Saudi Arabia") return "Arabic";
  return "English";
}

export function applySavedLocalization() {
  const language = localStorage.getItem(LANGUAGE_KEY) || defaultLanguageForRegion(localStorage.getItem(REGION_KEY) || "Global");
  applyLanguage(language);
}
