import { supabase } from "../auth/Database.js";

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
const textRecords = new Map();
const attributeRecords = new Map();
const translationCache = new Map();
const pendingTranslations = new Map();

function detectSourceLanguage(value) {
  if (/[\u0600-\u06FF]/.test(value)) return "ar";
  if (/[\u0980-\u09FF]/.test(value)) return "bn";
  return "en";
}
function languageCode(language) {
  return language === "Bengali" ? "bn" : language === "Arabic" ? "ar" : "en";
}
function preserveSpace(source, translated) {
  const leading = source.match(/^\s*/)?.[0] || "";
  const trailing = source.match(/\s*$/)?.[0] || "";
  return leading + translated + trailing;
}
async function liveTranslate(source, sourceLanguage, targetLanguage) {
  const key = sourceLanguage + "|" + targetLanguage + "|" + source;
  if (translationCache.has(key)) return translationCache.get(key);
  if (pendingTranslations.has(key)) return pendingTranslations.get(key);
  const request = (async () => {
    try {
      const { data, error } = await supabase.functions.invoke("live-translate", {
        body: { sourceText: source, sourceLanguage, targetLanguage },
      });
      if (error || !data?.translatedText || typeof data.translatedText !== "string") return null;
      const translated = data.translatedText.trim();
      if (!translated || translated.toLowerCase() === source.trim().toLowerCase()) return null;
      translationCache.set(key, translated);
      return translated;
    } catch (error) {
      console.warn("Live translation unavailable:", error);
      return null;
    } finally {
      pendingTranslations.delete(key);
    }
  })();
  pendingTranslations.set(key, request);
  return request;
}
async function translateValue(sourceValue, targetLanguage) {
  const source = sourceValue.trim();
  if (!source || targetLanguage === "English") return sourceValue;
  const dictionary = translations[targetLanguage];
  if (dictionary && Object.prototype.hasOwnProperty.call(dictionary, source)) {
    return preserveSpace(sourceValue, dictionary[source]);
  }
  const sourceLanguage = detectSourceLanguage(source);
  if (sourceLanguage === languageCode(targetLanguage)) return sourceValue;
  const translated = await liveTranslate(source, sourceLanguage, languageCode(targetLanguage));
  return translated ? preserveSpace(sourceValue, translated) : sourceValue;
}
function renderText(node, original, rendered) {
  if (!node.isConnected || (node.nodeValue || "") !== original) return;
  const previous = textRecords.get(node);
  textRecords.set(node, { original, rendered });
  if (rendered !== original) node.nodeValue = rendered;
  else if (previous) textRecords.set(node, { original, rendered: original });
}
async function processTextNode(node) {
  if (activeLanguage === "English" || !node || node.nodeType !== Node.TEXT_NODE) return;
  const current = node.nodeValue || "";
  const existing = textRecords.get(node);
  if (existing && current === existing.rendered) return;
  const original = current;
  if (!original.trim()) return;
  const target = activeLanguage;
  const translated = await translateValue(original, target);
  if (target !== activeLanguage) return;
  renderText(node, original, translated);
}
async function processAttribute(element, attribute) {
  if (activeLanguage === "English" || !(element instanceof Element) || !element.hasAttribute(attribute)) return;
  let records = attributeRecords.get(element);
  if (!records) { records = new Map(); attributeRecords.set(element, records); }
  const current = element.getAttribute(attribute) || "";
  const existing = records.get(attribute);
  if (existing && current === existing.rendered) return;
  const original = current;
  if (!original.trim()) return;
  const target = activeLanguage;
  const translated = await translateValue(original, target);
  if (target !== activeLanguage || !element.isConnected ||
      (element.getAttribute(attribute) || "") !== original) return;
  records.set(attribute, { original, rendered: translated });
  if (translated !== original) element.setAttribute(attribute, translated);
}
function processElement(element) {
  if (!(element instanceof Element)) return;
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => { void processTextNode(node); });
  const elements = [element, ...element.querySelectorAll("*")];
  for (const current of elements) {
    for (const attribute of ["placeholder", "title", "aria-label", "alt"]) {
      void processAttribute(current, attribute);
    }
  }
}
function restoreOriginalContent() {
  for (const [node, record] of textRecords) {
    if (node.isConnected && node.nodeValue === record.rendered) node.nodeValue = record.original;
  }
  textRecords.clear();
  for (const [element, records] of attributeRecords) {
    if (!element.isConnected) continue;
    for (const [attribute, record] of records) {
      if (element.getAttribute(attribute) === record.rendered) element.setAttribute(attribute, record.original);
    }
  }
  attributeRecords.clear();
}
export function applyLanguage(language) {
  if (observer) observer.disconnect();
  restoreOriginalContent();
  activeLanguage = ["Bengali", "Arabic"].includes(language) ? language : "English";
  document.documentElement.lang = languageCode(activeLanguage);
  document.documentElement.dir = activeLanguage === "Arabic" ? "rtl" : "ltr";
  document.documentElement.dataset.language = activeLanguage.toLowerCase();
  localStorage.setItem(LANGUAGE_KEY, activeLanguage);
  window.dispatchEvent(new CustomEvent("3btechhub:localization-change", {
    detail: { language: activeLanguage },
  }));
  if (activeLanguage !== "English") processElement(document.body);
  observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === "characterData") void processTextNode(mutation.target);
      if (mutation.type === "attributes") void processAttribute(mutation.target, mutation.attributeName);
      mutation.addedNodes?.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) void processTextNode(node);
        else if (node.nodeType === Node.ELEMENT_NODE) processElement(node);
      });
    }
  });
  observer.observe(document.body, {
    subtree: true, childList: true, characterData: true, attributes: true,
    attributeFilter: ["placeholder", "title", "aria-label", "alt"],
  });
}
export function getActiveLanguage() { return activeLanguage; }
export function defaultLanguageForRegion(region) {
  if (region === "Bangladesh") return "Bengali";
  if (region === "Saudi Arabia") return "Arabic";
  return "English";
}
export function applySavedLocalization() {
  const language = localStorage.getItem(LANGUAGE_KEY) ||
    defaultLanguageForRegion(localStorage.getItem(REGION_KEY) || "Global");
  applyLanguage(language);
}
