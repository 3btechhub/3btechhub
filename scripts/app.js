import { supabase } from './supabase.js';
import { APP_CONFIG } from './config.js';

const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const page = $('#page');
const state = {
  ready:false, session:null, user:null, profile:null, role:'Visitor', permissions:[],
  modules:[], content:[], media:[], relations:[], regions:[], configurations:[], settings:{}, roles:[], permissionRows:[],
  route:{section:'home',layout:'overview',params:new URLSearchParams()},
  region:localStorage.getItem('3b-region') || APP_CONFIG.defaultRegion,
  language:localStorage.getItem('3b-language') || APP_CONFIG.defaultLanguage,
  theme:localStorage.getItem('3b-theme') || APP_CONFIG.defaultTheme,
  color:localStorage.getItem('3b-color') || APP_CONFIG.defaultColor,
  specialStyle:'', logoIndex:0
};

const uiTranslations = {"bn":{"You are signed in.":"আপনি সাইন ইন করেছেন।","You are browsing as a visitor.":"আপনি ভিজিটর হিসেবে ব্রাউজ করছেন।","Website Health Status":"ওয়েবসাইটের স্বাস্থ্য অবস্থা","Connected":"সংযুক্ত","Online":"অনলাইন","Checking":"যাচাই হচ্ছে","Partial":"আংশিক","Supabase connection":"Supabase সংযোগ","Authentication":"অথেনটিকেশন","Database access":"ডেটাবেস অ্যাক্সেস","Ready":"প্রস্তুত","Signed in":"সাইন ইন করা","Visitor":"ভিজিটর","Recent Activities":"সাম্প্রতিক কার্যক্রম","No recent activities.":"সাম্প্রতিক কোনো কার্যক্রম নেই.","Module Creator":"মডিউল তৈরি","Module List":"মডিউল তালিকা","Content List":"কনটেন্ট তালিকা","Photo Uploader":"ছবি আপলোড","Video Uploader":"ভিডিও আপলোড","Photo List":"ছবির তালিকা","Video List":"ভিডিও তালিকা","Attach to Content":"কনটেন্টের সঙ্গে যুক্ত করুন","Relation Creator":"রিলেশন তৈরি","Relation List":"রিলেশন তালিকা","Relation Type":"রিলেশনের ধরন","Module to Content":"মডিউল থেকে কনটেন্ট","Content to Content":"কনটেন্ট থেকে কনটেন্ট","Source Module":"উৎস মডিউল","Source Content":"উৎস কনটেন্ট","Target Content":"লক্ষ্য কনটেন্ট","Save Relation":"রিলেশন সংরক্ষণ","Users":"ব্যবহারকারী","Roles":"রোল","Permissions":"অনুমতি","User Creator":"ব্যবহারকারী তৈরি","User List":"ব্যবহারকারী তালিকা","Role Creator":"রোল তৈরি","Role List":"রোল তালিকা","Permission Creator":"অনুমতি তৈরি","Permission List":"অনুমতি তালিকা","Assign Permissions":"অনুমতি বরাদ্দ","Select a role and assign the permissions it needs.":"একটি রোল নির্বাচন করে প্রয়োজনীয় অনুমতি বরাদ্দ করুন।","Create User":"ব্যবহারকারী তৈরি","Save Role":"রোল সংরক্ষণ","Create Permission":"অনুমতি তৈরি","Role Name":"রোলের নাম","Permission Name":"অনুমতির নাম","Permission Key":"অনুমতির কী","Assign":"বরাদ্দ","Protected":"সুরক্ষিত","Permanent":"স্থায়ী","Custom":"কাস্টম","Icons":"আইকন","Styles":"স্টাইল","Icon Uploader":"আইকন আপলোড","Icon List":"আইকন তালিকা","SVG File":"SVG ফাইল","Assign to Module":"মডিউলে বরাদ্দ","Assign Icon":"আইকন বরাদ্দ","Assigned Icons":"বরাদ্দকৃত আইকন","Unassign":"বরাদ্দ বাতিল","Style Management":"স্টাইল ব্যবস্থাপনা","Style properties":"স্টাইলের বৈশিষ্ট্য","Special Style":"বিশেষ স্টাইল","Regions":"অঞ্চল","Languages":"ভাষা","Themes":"থিম","Region Creator":"অঞ্চল তৈরি","Region List":"অঞ্চল তালিকা","Language Creator":"ভাষা তৈরি","Language List":"ভাষার তালিকা","Theme Creator":"থিম তৈরি","Theme List":"থিম তালিকা","Region Name":"অঞ্চলের নাম","Code":"কোড","Name":"নাম","Value":"মান","Website identity and navigation":"ওয়েবসাইট পরিচিতি ও নেভিগেশন","Website Title":"ওয়েবসাইটের শিরোনাম","Website Intro":"ওয়েবসাইট পরিচিতি","Page Title":"পেজের শিরোনাম","Website Logo":"ওয়েবসাইট লোগো","Save Settings":"সেটিংস সংরক্ষণ","Navigation Management":"নেভিগেশন ব্যবস্থাপনা","The floating footer keeps all three items visible. Change their order here.":"ভাসমান ফুটারে তিনটি আইটেম সবসময় দৃশ্যমান থাকে। এখানে তাদের ক্রম পরিবর্তন করুন।","Up":"উপরে","Down":"নিচে","Related Content":"সম্পর্কিত কনটেন্ট","No records found.":"কোনো তথ্য পাওয়া যায়নি।","No permissions.":"কোনো অনুমতি নেই।","No registered users.":"কোনো নিবন্ধিত ব্যবহারকারী নেই।","Access denied.":"প্রবেশাধিকার নেই।","Unknown layout.":"অজানা লেআউট।","New accounts are assigned the Member role by default.":"নতুন অ্যাকাউন্টে ডিফল্টভাবে Member রোল দেওয়া হয়।","Loading users…":"ব্যবহারকারীদের তথ্য লোড হচ্ছে…","Loading permissions…":"অনুমতির তথ্য লোড হচ্ছে…","Loading relations…":"রিলেশনের তথ্য লোড হচ্ছে…","Loading activities…":"কার্যক্রম লোড হচ্ছে…","Skill":"দক্ষতা","Location":"অবস্থান","Map":"মানচিত্র","Phone Number":"ফোন নম্বর","WhatsApp Link":"WhatsApp লিংক","Public":"সবার জন্য","Private":"ব্যক্তিগত","Draft":"খসড়া","Upload":"আপলোড","Delete":"মুছুন","Edit":"সম্পাদনা","Cancel":"বাতিল","Save":"সংরক্ষণ","Search":"খুঁজুন","None":"কিছুই নয়","Select module":"মডিউল নির্বাচন","Select source content":"উৎস কনটেন্ট নির্বাচন","Select target content":"লক্ষ্য কনটেন্ট নির্বাচন","Account created. Check your email if verification is required.":"অ্যাকাউন্ট তৈরি হয়েছে। ইমেইল যাচাই প্রয়োজন হলে ইনবক্স দেখুন।","Action failed.":"কাজটি সম্পন্ন হয়নি।","Content Creator":"কনটেন্ট তৈরি","Content saved.":"কনটেন্ট সংরক্ষণ হয়েছে।","Delete this content?":"এই কনটেন্ট মুছে ফেলবেন?","Delete this media file?":"এই মিডিয়া ফাইল মুছে ফেলবেন?","Delete this module and its content?":"এই মডিউল ও এর কনটেন্ট মুছে ফেলবেন?","Delete this permission?":"এই অনুমতি মুছে ফেলবেন?","Delete this role?":"এই রোল মুছে ফেলবেন?","Edit Content":"কনটেন্ট সম্পাদনা","File deleted.":"ফাইল মুছে ফেলা হয়েছে।","Flat Design":"ফ্ল্যাট ডিজাইন","Icons and visual styles":"আইকন ও ভিজ্যুয়াল স্টাইল","Icons must be SVG files only.":"আইকন শুধুমাত্র SVG ফাইল হতে হবে।","Manage modules, content, media and relations":"মডিউল, কনটেন্ট, মিডিয়া ও রিলেশন ব্যবস্থাপনা","Material Design":"ম্যাটেরিয়াল ডিজাইন","Module saved.":"মডিউল সংরক্ষণ হয়েছে।","Navigation saved.":"নেভিগেশন সংরক্ষণ হয়েছে।","Permission created.":"অনুমতি তৈরি হয়েছে।","Permissions saved.":"অনুমতি সংরক্ষণ হয়েছে।","Preference saved.":"পছন্দ সংরক্ষণ হয়েছে।","Profile saved.":"প্রোফাইল সংরক্ষণ হয়েছে।","Region saved.":"অঞ্চল সংরক্ষণ হয়েছে।","Region, language and theme management":"অঞ্চল, ভাষা ও থিম ব্যবস্থাপনা","Relation saved.":"রিলেশন সংরক্ষণ হয়েছে।","Role assigned.":"রোল বরাদ্দ হয়েছে।","Select a source module and target content.":"উৎস মডিউল ও লক্ষ্য কনটেন্ট নির্বাচন করুন।","Select a valid relation type.":"সঠিক রিলেশনের ধরন নির্বাচন করুন।","Select an icon and module.":"একটি আইকন ও মডিউল নির্বাচন করুন।","Select source and target content.":"উৎস ও লক্ষ্য কনটেন্ট নির্বাচন করুন।","Signed in.":"সাইন ইন সম্পন্ন হয়েছে।","Signed out.":"সাইন আউট সম্পন্ন হয়েছে।","Source and target content must be different.":"উৎস ও লক্ষ্য কনটেন্ট আলাদা হতে হবে।","Style updated.":"স্টাইল হালনাগাদ হয়েছে।","Upload complete.":"আপলোড সম্পন্ন হয়েছে।","User created with the Member role.":"ব্যবহারকারী Member রোলসহ তৈরি হয়েছে।","Users, roles and permissions":"ব্যবহারকারী, রোল ও অনুমতি","Website settings saved.":"ওয়েবসাইট সেটিংস সংরক্ষণ হয়েছে।","Navigation":"নেভিগেশন","Dashboard":"ড্যাশবোর্ড","Content":"কনটেন্ট","Administration":"প্রশাসন","Customization":"কাস্টমাইজেশন","Preference":"পছন্দসমূহ","Setting":"সেটিংস","Home":"হোম","List":"তালিকা","Detail":"বিস্তারিত","Icon assigned.":"আইকন বরাদ্দ হয়েছে।","Icon unassigned.":"আইকনের বরাদ্দ বাতিল হয়েছে।","Visible to Roles":"যেসব রোল দেখতে পারবে","Page Visibility":"পেজের দৃশ্যমানতা","Choose which roles and regions can open each page. Global region keeps all regions visible.":"কোন রোল ও অঞ্চল প্রতিটি পেজ খুলতে পারবে তা নির্ধারণ করুন। Global অঞ্চল সব অঞ্চল দেখায়।","Save Page Visibility":"পেজের দৃশ্যমানতা সংরক্ষণ","Each page must have at least one role and one region.":"প্রতিটি পেজে অন্তত একটি রোল ও একটি অঞ্চল নির্বাচন করুন।","Select at least one visible role.":"অন্তত একটি দৃশ্যমান রোল নির্বাচন করুন।","Page visibility saved.":"পেজের দৃশ্যমানতা সংরক্ষিত হয়েছে।"},"ar":{"You are signed in.":"تم تسجيل دخولك.","You are browsing as a visitor.":"أنت تتصفح كزائر.","Website Health Status":"حالة الموقع","Connected":"متصل","Online":"متصل","Checking":"جارٍ التحقق","Partial":"جزئي","Supabase connection":"اتصال Supabase","Authentication":"المصادقة","Database access":"الوصول إلى قاعدة البيانات","Ready":"جاهز","Signed in":"تم تسجيل الدخول","Visitor":"زائر","Recent Activities":"الأنشطة الأخيرة","No recent activities.":"لا توجد أنشطة حديثة.","Module Creator":"إنشاء وحدة","Module List":"قائمة الوحدات","Content List":"قائمة المحتوى","Photo Uploader":"رفع الصور","Video Uploader":"رفع الفيديو","Photo List":"قائمة الصور","Video List":"قائمة الفيديو","Attach to Content":"إرفاق بالمحتوى","Relation Creator":"إنشاء علاقة","Relation List":"قائمة العلاقات","Relation Type":"نوع العلاقة","Module to Content":"من الوحدة إلى المحتوى","Content to Content":"من محتوى إلى محتوى","Source Module":"الوحدة المصدر","Source Content":"المحتوى المصدر","Target Content":"المحتوى الهدف","Save Relation":"حفظ العلاقة","Users":"المستخدمون","Roles":"الأدوار","Permissions":"الأذونات","User Creator":"إنشاء مستخدم","User List":"قائمة المستخدمين","Role Creator":"إنشاء دور","Role List":"قائمة الأدوار","Permission Creator":"إنشاء إذن","Permission List":"قائمة الأذونات","Assign Permissions":"تعيين الأذونات","Select a role and assign the permissions it needs.":"اختر دوراً وعيّن الأذونات المطلوبة له.","Create User":"إنشاء مستخدم","Save Role":"حفظ الدور","Create Permission":"إنشاء إذن","Role Name":"اسم الدور","Permission Name":"اسم الإذن","Permission Key":"مفتاح الإذن","Assign":"تعيين","Protected":"محمي","Permanent":"دائم","Custom":"مخصص","Icons":"الأيقونات","Styles":"الأنماط","Icon Uploader":"رفع أيقونة","Icon List":"قائمة الأيقونات","SVG File":"ملف SVG","Assign to Module":"تعيين للوحدة","Assign Icon":"تعيين الأيقونة","Assigned Icons":"الأيقونات المعيّنة","Unassign":"إلغاء التعيين","Style Management":"إدارة الأنماط","Style properties":"خصائص النمط","Special Style":"نمط خاص","Regions":"المناطق","Languages":"اللغات","Themes":"السمات","Region Creator":"إنشاء منطقة","Region List":"قائمة المناطق","Language Creator":"إنشاء لغة","Language List":"قائمة اللغات","Theme Creator":"إنشاء سمة","Theme List":"قائمة السمات","Region Name":"اسم المنطقة","Code":"الرمز","Name":"الاسم","Value":"القيمة","Website identity and navigation":"هوية الموقع والتنقل","Website Title":"عنوان الموقع","Website Intro":"مقدمة الموقع","Page Title":"عنوان الصفحة","Website Logo":"شعار الموقع","Save Settings":"حفظ الإعدادات","Navigation Management":"إدارة التنقل","The floating footer keeps all three items visible. Change their order here.":"يحافظ التذييل العائم على ظهور العناصر الثلاثة. غيّر ترتيبها هنا.","Up":"أعلى","Down":"أسفل","Related Content":"محتوى ذو صلة","No records found.":"لم يتم العثور على سجلات.","No permissions.":"لا توجد أذونات.","No registered users.":"لا يوجد مستخدمون مسجلون.","Access denied.":"تم رفض الوصول.","Unknown layout.":"تخطيط غير معروف.","New accounts are assigned the Member role by default.":"تُمنح الحسابات الجديدة دور Member افتراضياً.","Loading users…":"جارٍ تحميل المستخدمين…","Loading permissions…":"جارٍ تحميل الأذونات…","Loading relations…":"جارٍ تحميل العلاقات…","Loading activities…":"جارٍ تحميل الأنشطة…","Skill":"المهارة","Location":"الموقع","Map":"الخريطة","Phone Number":"رقم الهاتف","WhatsApp Link":"رابط واتساب","Public":"عام","Private":"خاص","Draft":"مسودة","Upload":"رفع","Delete":"حذف","Edit":"تعديل","Cancel":"إلغاء","Save":"حفظ","Search":"بحث","None":"لا شيء","Select module":"اختر وحدة","Select source content":"اختر المحتوى المصدر","Select target content":"اختر المحتوى الهدف","Account created. Check your email if verification is required.":"تم إنشاء الحساب. تحقق من بريدك الإلكتروني إذا كان التحقق مطلوباً.","Action failed.":"تعذر إكمال العملية.","Content Creator":"إنشاء محتوى","Content saved.":"تم حفظ المحتوى.","Delete this content?":"هل تريد حذف هذا المحتوى؟","Delete this media file?":"هل تريد حذف ملف الوسائط هذا؟","Delete this module and its content?":"هل تريد حذف هذه الوحدة ومحتواها؟","Delete this permission?":"هل تريد حذف هذا الإذن؟","Delete this role?":"هل تريد حذف هذا الدور؟","Edit Content":"تعديل المحتوى","File deleted.":"تم حذف الملف.","Flat Design":"تصميم مسطح","Icons and visual styles":"الأيقونات والأنماط المرئية","Icons must be SVG files only.":"يجب أن تكون الأيقونات بصيغة SVG فقط.","Manage modules, content, media and relations":"إدارة الوحدات والمحتوى والوسائط والعلاقات","Material Design":"تصميم ماتيريال","Module saved.":"تم حفظ الوحدة.","Navigation saved.":"تم حفظ إعدادات التنقل.","Permission created.":"تم إنشاء الإذن.","Permissions saved.":"تم حفظ الأذونات.","Preference saved.":"تم حفظ التفضيل.","Profile saved.":"تم حفظ الملف الشخصي.","Region saved.":"تم حفظ المنطقة.","Region, language and theme management":"إدارة المنطقة واللغة والسمة","Relation saved.":"تم حفظ العلاقة.","Role assigned.":"تم تعيين الدور.","Select a source module and target content.":"اختر وحدة المصدر والمحتوى الهدف.","Select a valid relation type.":"اختر نوع علاقة صالحاً.","Select an icon and module.":"اختر أيقونة ووحدة.","Select source and target content.":"اختر محتوى المصدر والهدف.","Signed in.":"تم تسجيل الدخول.","Signed out.":"تم تسجيل الخروج.","Source and target content must be different.":"يجب أن يختلف محتوى المصدر عن المحتوى الهدف.","Style updated.":"تم تحديث النمط.","Upload complete.":"اكتمل الرفع.","User created with the Member role.":"تم إنشاء المستخدم بدور Member.","Users, roles and permissions":"المستخدمون والأدوار والأذونات","Website settings saved.":"تم حفظ إعدادات الموقع.","Navigation":"التنقل","Dashboard":"لوحة التحكم","Content":"المحتوى","Administration":"الإدارة","Customization":"التخصيص","Preference":"التفضيلات","Setting":"الإعدادات","Home":"الرئيسية","List":"القائمة","Detail":"التفاصيل","Icon assigned.":"تم تعيين الأيقونة.","Icon unassigned.":"تم إلغاء تعيين الأيقونة.","Visible to Roles":"الأدوار المسموح لها بالعرض","Page Visibility":"إمكانية ظهور الصفحة","Choose which roles and regions can open each page. Global region keeps all regions visible.":"حدد الأدوار والمناطق التي يمكنها فتح كل صفحة. تعرض منطقة Global جميع المناطق.","Save Page Visibility":"حفظ إعدادات ظهور الصفحة","Each page must have at least one role and one region.":"يجب تحديد دور واحد ومنطقة واحدة على الأقل لكل صفحة.","Select at least one visible role.":"حدد دوراً واحداً على الأقل للعرض.","Page visibility saved.":"تم حفظ إعدادات ظهور الصفحة."}};
function translateUi(root){
 if(!root||state.language==='en')return;
 const dictionary=uiTranslations[state.language]||{};const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
 while((node=walker.nextNode())){const value=node.nodeValue;const trimmed=value.trim();if(dictionary[trimmed])node.nodeValue=value.replace(trimmed,dictionary[trimmed]);}
 root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(element=>{for(const attribute of ['placeholder','aria-label','title']){const value=element.getAttribute(attribute);if(value&&dictionary[value])element.setAttribute(attribute,dictionary[value]);}});
}
const words = {
  en:{home:'Home',account:'Account',maintenance:'Maintenance',navigation:'Navigation',overview:'Overview',list:'List',detail:'Detail',signIn:'Sign In',signUp:'Sign Up',profile:'Profile',dashboard:'Dashboard',content:'Content',administration:'Administration',customization:'Customization',preference:'Preference',setting:'Setting',save:'Save',edit:'Edit',cancel:'Cancel',delete:'Delete',name:'Name',email:'Email',password:'Password',title:'Title',slug:'Slug',description:'Description',visibility:'Visibility',public:'Public',private:'Private',draft:'Draft',region:'Region',language:'Language',theme:'Theme',color:'Color',signOut:'Sign Out',loading:'Loading…',noRecords:'No records found.',accessDenied:'Access denied.',create:'Create',all:'All',search:'Search',actionFailed:'Action failed.'},
  bn:{home:'হোম',account:'অ্যাকাউন্ট',maintenance:'মেইনটেন্যান্স',navigation:'নেভিগেশন',overview:'ওভারভিউ',list:'তালিকা',detail:'বিস্তারিত',signIn:'সাইন ইন',signUp:'সাইন আপ',profile:'প্রোফাইল',dashboard:'ড্যাশবোর্ড',content:'কনটেন্ট',administration:'প্রশাসন',customization:'কাস্টমাইজেশন',preference:'পছন্দসমূহ',setting:'সেটিংস',save:'সংরক্ষণ',edit:'সম্পাদনা',cancel:'বাতিল',delete:'মুছুন',name:'নাম',email:'ইমেইল',password:'পাসওয়ার্ড',title:'শিরোনাম',slug:'স্লাগ',description:'বিবরণ',visibility:'দৃশ্যমানতা',public:'সবার জন্য',private:'ব্যক্তিগত',draft:'খসড়া',region:'অঞ্চল',language:'ভাষা',theme:'থিম',color:'রং',signOut:'সাইন আউট',loading:'লোড হচ্ছে…',noRecords:'কোনো তথ্য পাওয়া যায়নি।',accessDenied:'প্রবেশের অনুমতি নেই।',create:'তৈরি',all:'সব',search:'খুঁজুন',actionFailed:'কাজটি সম্পন্ন করা যায়নি।'},
  ar:{home:'الرئيسية',account:'الحساب',maintenance:'الإدارة',navigation:'التنقل',overview:'نظرة عامة',list:'القائمة',detail:'التفاصيل',signIn:'تسجيل الدخول',signUp:'إنشاء حساب',profile:'الملف الشخصي',dashboard:'لوحة التحكم',content:'المحتوى',administration:'الإدارة',customization:'التخصيص',preference:'التفضيلات',setting:'الإعدادات',save:'حفظ',edit:'تعديل',cancel:'إلغاء',delete:'حذف',name:'الاسم',email:'البريد الإلكتروني',password:'كلمة المرور',title:'العنوان',slug:'المعرّف',description:'الوصف',visibility:'الظهور',public:'عام',private:'خاص',draft:'مسودة',region:'المنطقة',language:'اللغة',theme:'السمة',color:'اللون',signOut:'تسجيل الخروج',loading:'جارٍ التحميل…',noRecords:'لا توجد سجلات.',accessDenied:'تم رفض الوصول.',create:'إنشاء',all:'الكل',search:'بحث',actionFailed:'تعذر إكمال العملية.'}
};
const t = key => (words[state.language] && words[state.language][key]) || words.en[key] || key;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slugify = value => String(value || '').normalize('NFKD').toLowerCase().trim().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function uniqueSlug(table,value,excludeId){
  if(!['modules','content'].includes(table))throw new Error('Invalid slug table.');
  const base=slugify(value)||'item';let candidate=base;let suffix=2;
  while(true){let query=supabase.from(table).select('id').eq('slug',candidate).limit(1);if(excludeId)query=query.neq('id',excludeId);const result=await query;if(result.error)throw result.error;if(!result.data?.length)return candidate;candidate=base+'-'+suffix++;}
}
const iconPaths = {
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  grid:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  sliders:'<path d="M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M2 14h4m4-6h4m4 8h4"/>',
  arrow:'<path d="M5 12h14m-7-7 7 7-7 7"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  edit:'<path d="m4 16-.8 4.8L8 20l11-11-4-4z"/><path d="m13.5 6.5 4 4"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/>',
  photo:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m21 15-5-5L5 20"/>',
  video:'<rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>',
  link:'<path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.6-1.4-2.4L5.5 15a8 8 0 0 1 0-1.9l-1.4-1.2 1.4-2.4 1.7.6a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.6 1.4 2.4-1.4 1.2a8 8 0 0 1-.1 1.9z"/>'
};
function svg(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(iconPaths[name]||iconPaths.grid)+'</svg>';}
function translateText(value){return (uiTranslations[state.language]||{})[value]||value;}
function notify(message,type='success'){const node=document.createElement('div');node.className='toast '+type;const translated=translateText(message);node.textContent=type==='error'&&translated===message?t('actionFailed'):translated;$('#toast-region').append(node);setTimeout(()=>node.remove(),3600);}
function go(path){location.hash='#'+path;}
function routeFromHash(){
  const raw=location.hash.replace(/^#/,'')||'/home/overview';
  const [path,query='']=raw.split('?');
  const bits=path.split('/').filter(Boolean);
  return {section:bits[0]||'home',layout:bits[1]||'overview',params:new URLSearchParams(query)};
}
function can(key){return state.role==='Owner'||state.permissions.includes(key);}
function roleVisible(item){return !Array.isArray(item.allowed_roles)||item.allowed_roles.includes(state.role);}
function activeContent(){return state.content.filter(item=>(state.region==='GLOBAL'||item.region_code==='GLOBAL'||item.region_code===state.region)&&roleVisible(item));}
function activeModules(){return state.modules.filter(item=>(state.region==='GLOBAL'||item.region_code==='GLOBAL'||item.region_code===state.region)&&roleVisible(item));}
function pageVisibility(){try{return JSON.parse(state.settings.page_visibility||'{}')||{};}catch{return {};}}
function pageAllowed(key){if(state.role==='Owner')return true;const rule=pageVisibility()[key];if(!rule)return true;const roles=Array.isArray(rule.roles)?rule.roles:['Owner','Admin','Member','Visitor'];const regions=Array.isArray(rule.regions)?rule.regions:['GLOBAL','BD','SA'];return roles.includes(state.role)&&(state.region==='GLOBAL'||regions.includes('GLOBAL')||regions.includes(state.region));}
function roleChecks(selected=['Owner','Admin','Member','Visitor']){return '<div class="field full"><label>Visible to Roles</label><div class="permission-grid">'+['Owner','Admin','Member','Visitor'].map(role=>'<label class="permission-item"><input type="checkbox" name="allowed_role" value="'+role+'" '+(selected.includes(role)?'checked':'')+'><span>'+role+'</span></label>').join('')+'</div></div>';}
function selectedRoles(form){const values=$('input[name="allowed_role"]:checked',form).map(x=>x.value);if(!values.length)throw new Error('Select at least one visible role.');return values;}
function pageVisibilityControls(){const routes=['home/overview','home/list','home/detail','account/overview','account/sign-in','account/sign-up','account/profile','maintenance/overview','maintenance/dashboard','maintenance/content','maintenance/administration','maintenance/customization','maintenance/preference','maintenance/setting'];const current=pageVisibility();return '<form class="card section" data-form="save-page-visibility"><h3>Page Visibility</h3><p class="muted">Choose which roles and regions can open each page. Global region keeps all regions visible.</p>'+routes.map(route=>{const rule=current[route]||{roles:['Owner','Admin','Member','Visitor'],regions:['GLOBAL','BD','SA']};return '<details class="section"><summary>'+route+'</summary><div class="section"><strong>Roles</strong><div class="permission-grid">'+['Owner','Admin','Member','Visitor'].map(role=>'<label class="permission-item"><input type="checkbox" data-page-role data-route="'+route+'" value="'+role+'" '+(rule.roles.includes(role)?'checked':'')+'><span>'+role+'</span></label>').join('')+'</div><strong>Regions</strong><div class="permission-grid">'+['GLOBAL','BD','SA'].map(region=>'<label class="permission-item"><input type="checkbox" data-page-region data-route="'+route+'" value="'+region+'" '+(rule.regions.includes(region)?'checked':'')+'><span>'+region+'</span></label>').join('')+'</div></div></details>';}).join('')+'<div class="actions"><button class="button primary" type="submit">Save Page Visibility</button></div></form>;}
function applyPreferences(){
  document.body.dataset.theme=state.theme;
  document.body.dataset.color=state.color;
  document.body.className=state.specialStyle?'special-'+state.specialStyle:'';
  document.documentElement.lang=state.language;
  document.documentElement.dir=state.language==='ar'?'rtl':'ltr';
  document.title=state.settings.page_title||APP_CONFIG.name;
  $$('.bottom-navigation [data-nav]').forEach(a=>a.classList.toggle('active',a.dataset.nav===state.route.section));
  const accountLink=$('.bottom-navigation [data-nav="account"]');
  if(accountLink) accountLink.href=state.session&&state.role!=='Visitor'?'#/account/profile':'#/account/sign-in';
  const logoPath=state.settings.website_logo;
  const logoItem=state.media.find(m=>m.file_path===logoPath);
  const logo=$('#brand-logo');
  if(logoItem?.signed_url){logo.src=logoItem.signed_url;logo.dataset.custom='true';}
  else if(logo.dataset.custom!=='true'&&!logo.dataset.animated){logo.src='./assets/logo/3.svg';}
  const route=state.route;
  let currentPageTitle=t('home');
  if(route.section==='account'){
    currentPageTitle=route.layout==='sign-up'?t('signUp'):route.layout==='profile'?t('profile'):t('signIn');
  }else if(route.section==='maintenance'){
    currentPageTitle=t(['dashboard','content','administration','customization','preference','setting'].includes(route.layout)?route.layout:'maintenance');
  }else if(route.section==='home'){
    currentPageTitle=route.layout==='list'?t('list'):route.layout==='detail'?t('detail'):t('home');
  }
  $('#page-title').textContent=currentPageTitle;
  $('#website-title').textContent=state.settings.website_title||APP_CONFIG.name;
  const navOrder=(state.settings.navigation||'home,account,navigation').split(',').filter(Boolean);
  const navDefaults=['home','account','navigation'];
  const ordered=[...navOrder.filter(x=>navDefaults.includes(x)),...navDefaults.filter(x=>!navOrder.includes(x))];
  const navRoot=$('.bottom-navigation');
  ordered.forEach(key=>{const item=key==='navigation'? $('[data-action="toggle-navigation"]',navRoot):$('[data-nav="'+key+'"]',navRoot);if(item)navRoot.appendChild(item);});
  $('#navigation-title').textContent=t('navigation');
}
async function refreshData(){
  let contentQuery=supabase.from('content').select('*').order('created_at',{ascending:false});
  let mediaQuery=supabase.from('media').select('*').order('created_at',{ascending:false});
  if(state.region!=='GLOBAL'){
    contentQuery=contentQuery.or('region_code.eq.GLOBAL,region_code.eq.'+state.region);
    mediaQuery=mediaQuery.or('region_code.eq.GLOBAL,region_code.eq.'+state.region);
  }
  const [mods,items,regions,configs,settings,media,roles,relations] = await Promise.all([
    supabase.from('modules').select('*').order('sort_order').order('name'),
    contentQuery,
    supabase.from('regions').select('*').order('name'),
    supabase.from('configurations').select('*').order('category').order('label'),
    supabase.from('site_settings').select('*'),
    mediaQuery,
    supabase.from('roles').select('*').order('name'),
    supabase.from('relations').select('*').order('created_at',{ascending:false})
  ]);
  state.health={connection:'Online',database:[mods,items,regions,configs,settings,media,roles,relations].some(result=>result.error)?'Partial':'Ready'};
  if(!mods.error) state.modules=mods.data||[];
  if(!items.error) state.content=items.data||[];
  if(!regions.error) state.regions=regions.data||[];
  if(!configs.error) state.configurations=configs.data||[];
  if(!media.error) state.media=await Promise.all((media.data||[]).map(async item=>{
    const bucket=item.kind==='icon'?'icons':'media';
    const signed=await supabase.storage.from(bucket).createSignedUrl(item.file_path,3600);
    return {...item,signed_url:signed.data?.signedUrl||''};
  }));
  if(!roles.error) state.roles=roles.data||[];
  if(!relations.error) state.relations=relations.data||[];
  if(!settings.error) state.settings=Object.fromEntries((settings.data||[]).map(x=>[x.setting_key,x.setting_value||'']));
  state.specialStyle=state.settings.special_style||'';
  applyPreferences();
}
async function refreshIdentity(sessionOverride){
  const session=sessionOverride===undefined?(await supabase.auth.getSession()).data.session:sessionOverride;
  state.session=session;state.user=session?.user||null;state.role='Visitor';state.permissions=[];state.profile=null;
  if(state.user){
    const [profile,roles]=await Promise.all([
      supabase.from('profiles').select('*').eq('id',state.user.id).maybeSingle(),
      supabase.from('user_roles').select('role_id, roles(name)').eq('user_id',state.user.id)
    ]);
    state.profile=profile.data||null;
    const roleRows=roles.data||[];
    state.role=roleRows.map(x=>x.roles?.name).find(Boolean)||'Visitor';
    if(roleRows.length){
      const ids=roleRows.map(x=>x.role_id);
      const perms=await supabase.from('role_permissions').select('permissions(permission_key)').in('role_id',ids);
      state.permissions=[...new Set((perms.data||[]).map(x=>x.permissions?.permission_key).filter(Boolean))];
    }
  }
  applyPreferences();
}
function field(label,name,value='',type='text',required=false,extra=''){
  return '<div class="field"><label for="'+esc(name)+'">'+esc(label)+'</label><input id="'+esc(name)+'" name="'+esc(name)+'" type="'+type+'" value="'+esc(value)+'" '+(required?'required':'')+' '+extra+'></div>';
}
function selectField(label,name,options,value=''){
  return '<div class="field"><label for="'+esc(name)+'">'+esc(label)+'</label><select id="'+esc(name)+'" name="'+esc(name)+'">'+options.map(o=>'<option value="'+esc(o.value)+'" '+(o.value===value?'selected':'')+'>'+esc(o.label)+'</option>').join('')+'</select></div>';
}
function textareaField(label,name,value=''){
  return '<div class="field full"><label for="'+esc(name)+'">'+esc(label)+'</label><textarea id="'+esc(name)+'" name="'+esc(name)+'">'+esc(value)+'</textarea></div>';
}
function button(label,action,kind=''){
  return '<button class="button '+kind+'" type="button" data-action="'+esc(action)+'">'+esc(label)+'</button>';
}
function pageHeading(title,description='',right=''){
  return right||'';
}
function tabs(items,active){
  return '<div class="tabs">'+items.map(x=>'<button type="button" class="tab '+(x.id===active?'active':'')+'" data-action="tab" data-tab="'+esc(x.id)+'">'+esc(x.label)+'</button>').join('')+'</div>';
}
function moduleName(id){return state.modules.find(x=>x.id===id)?.name||'Module';}
function moduleSlug(id){return state.modules.find(x=>x.id===id)?.slug||'';}
function contentCard(item){
  const cover=state.media.find(m=>m.content_id===item.id&&m.kind==='photo'&&m.visibility==='public');
  const iconPath=state.settings['icon:'+moduleSlug(item.module_id)];
  const moduleIcon=state.media.find(m=>m.file_path===iconPath);
  return '<button type="button" class="card card-link" data-action="open-detail" data-id="'+item.id+'">'+(cover?'<img class="content-cover" src="'+esc(fileUrl(cover))+'" alt="">':'')+'<div class="row">'+(moduleIcon?'<img class="module-icon" src="'+esc(fileUrl(moduleIcon))+'" alt="">':'')+'<h3>'+esc(item.title||item.name)+'</h3></div><p>'+esc(item.description||moduleName(item.module_id))+'</p></button>';
}
function fileUrl(media){return media?.signed_url||'';}
function filteredForModule(moduleId){const module=state.modules.find(x=>x.id===moduleId);return !!module&&roleVisible(module)?activeContent().filter(x=>x.module_id===moduleId&&x.visibility==='public'):[];}
function renderOverview(){
  const title=state.settings.website_title||APP_CONFIG.name;
  return '<section class="card"><h1>'+esc(title)+'</h1></section>';
}
function renderAccount(){
  const signedIn=!!state.session&&state.role!=='Visitor';
  const actions=signedIn?'<a class="button primary" href="#/account/profile">'+t('profile')+'</a><button class="button" type="button" data-action="sign-out">'+t('signOut')+'</button>':'<a class="button primary" href="#/account/sign-in">'+t('signIn')+'</a><a class="button" href="#/account/sign-up">'+t('signUp')+'</a>';
  return '<section class="card"><h1>'+t('account')+'</h1><p class="muted">'+(signedIn?'You are signed in.':'You are browsing as a visitor.')+'</p><div class="actions">'+actions+'</div></section>';
}
function renderMaintenanceOverview(){
  const links=[['dashboard','dashboard'],['content','content'],['administration','administration'],['customization','customization'],['preference','preference'],['setting','setting']].filter(([key])=>key==='dashboard'?(state.role==='Owner'||state.permissions.length>0):key==='content'?['content.read','content.create','content.update','module.manage','media.upload','media.manage','relation.manage'].some(can):key==='administration'?['user.manage','role.manage','permission.manage'].some(can):key==='customization'?can('customization.manage'):key==='preference'?can('config.manage'):can('setting.manage'));
  if(!links.length)return '<div class="empty-state">'+t('accessDenied')+'</div>';
  return '<section class="card"><h1>'+t('maintenance')+'</h1><div class="card-grid section">'+links.map(([key,label])=>'<a class="card card-link" href="#/maintenance/'+key+'"><h3>'+t(label)+'</h3></a>').join('')+'</div></section>';
}
function renderList(params){
  const slug=params.get('module');
  const mod=activeModules().find(x=>x.slug===slug&&x.visibility==='public');
  if(!mod)return renderOverview();
  const items=state.relations
    .filter(relation=>relation.from_module_id===mod.id)
    .map(relation=>activeContent().find(item=>item.id===relation.to_content_id))
    .filter(item=>item&&item.visibility==='public');
  const profile='<section class="card"><h1>'+esc(mod.name)+'</h1>'+(mod.description?'<p>'+esc(mod.description)+'</p>':'')+'</section>';
  const related=items.length?'<section class="card section"><h2>Related Content</h2><div class="card-grid section">'+items.map(contentCard).join('')+'</div></section>':'';
  return profile+related;
}
async function renderDetail(params){
  const item=activeContent().find(x=>x.id===params.get('id')&&x.visibility==='public');
  if(!item)return pageHeading('Detail',t('noRecords'))+'<div class="empty-state">'+t('noRecords')+'</div>';
  const relatedIds=state.relations.filter(relation=>relation.from_content_id===item.id).map(relation=>relation.to_content_id);
  const related=relatedIds.map(id=>activeContent().find(x=>x.id===id)).filter(x=>x&&x.visibility==='public');
  const media=state.media.filter(m=>m.content_id===item.id&&m.visibility==='public');
  const detailFields=[['Skill',item.skill],['Location',item.location],['Map',item.map],['Phone Number',item.phone_number],['WhatsApp Link',item.whatsapp_link],['Email',item.email]].filter(([,value])=>value);
  const detailRows=detailFields.map(([label,value])=>'<div class="list-row"><strong>'+esc(label)+'</strong><span>'+(['Map','WhatsApp Link'].includes(label)?'<a href="'+esc(value)+'" target="_blank" rel="noopener noreferrer">'+esc(value)+'</a>':esc(value))+'</span></div>').join('');
  return pageHeading(moduleName(item.module_id), '')+
    '<article class="card"><h1>'+esc(item.title||item.name)+'</h1><p>'+esc(item.description||'')+'</p><div class="row" style="margin-top:12px"><span class="badge">'+esc(moduleName(item.module_id))+'</span><span class="badge">'+esc(item.visibility)+'</span><span class="badge">'+esc(item.region_code)+'</span></div>'+
    (detailRows?'<div class="section">'+detailRows+'</div>':'')+
    (media.length?'<div class="card-grid section">'+media.map(m=>m.kind==='photo'?'<img class="media-preview" src="'+esc(fileUrl(m))+'" alt="'+esc(m.name)+'">':'<video class="media-preview" controls src="'+esc(fileUrl(m))+'"></video>').join('')+'</div>':'')+'</article>'+
    (related.length?'<section class="card section"><h2>Related Content</h2><div class="card-grid section">'+related.map(contentCard).join('')+'</div></section>':'');
}
function renderSignIn(){
  return pageHeading(t('signIn'),'')+'<form class="card form-card" data-form="sign-in"><div class="form-grid">'+field(t('email'),'email','','email',true)+field(t('password'),'password','','password',true)+'</div><div class="actions"><button class="button primary" type="submit">'+t('signIn')+'</button><button class="button" type="button" data-action="go-sign-up">'+t('signUp')+'</button></div></form>';
}
function renderSignUp(){
  return pageHeading(t('signUp'),'')+'<form class="card form-card" data-form="sign-up"><div class="form-grid">'+field(t('name'),'name','', 'text',true)+field(t('email'),'email','','email',true)+field(t('password'),'password','','password',true,'minlength="8"')+'</div><p class="inline-note">New accounts are assigned the Member role by default.</p><div class="actions"><button class="button primary" type="submit">'+t('signUp')+'</button><button class="button" type="button" data-action="go-sign-in">'+t('signIn')+'</button></div></form>';
}
function renderProfile(){
  if(state.role==='Visitor')return pageHeading(t('profile'))+'<div class="empty-state">'+t('accessDenied')+'</div>';
  const p=state.profile||{};
  return pageHeading(t('profile'),'')+'<section class="card form-card"><div class="profile-head"><div class="avatar">'+esc((p.name||state.user.email||'U').slice(0,1).toUpperCase())+'</div><div><strong>'+esc(p.name||'')+'</strong><div class="muted">'+esc(state.user.email)+'</div><span class="badge">'+esc(state.role)+'</span></div></div><form data-form="save-profile" class="section"><div class="form-grid">'+field(t('name'),'name',p.name||'')+field(t('email'),'email',state.user.email,'email',false,'disabled')+'</div><div class="actions"><button class="button primary" type="submit">'+t('save')+'</button><button class="button" type="button" data-action="sign-out">'+t('signOut')+'</button></div></form></section>';
}
function renderDashboard(){
  const health=state.health||{connection:'Checking',database:'Checking'};
  return '<section class="section"><div class="section-heading"><h2>Website Health Status</h2><span class="badge">'+esc(health.connection)+'</span></div><div class="card"><div class="list-row"><span>Supabase connection</span><span class="badge">'+esc(health.connection)+'</span></div><div class="list-row"><span>Authentication</span><span class="badge">'+(state.session?'Signed in':'Visitor')+'</span></div><div class="list-row"><span>Database access</span><span class="badge">'+esc(health.database)+'</span></div></div></section>'+
  '<section class="section"><div class="section-heading"><h2>Recent Activities</h2></div><div id="recent-activities" class="card"><div class="muted">Loading activities…</div></div></section>';
}
function contentModuleFields(moduleId,item={}){
  const name=state.modules.find(m=>m.id===moduleId)?.name;
  if(name==='Workshop')return field('Location','location',item.location||'')+field('Map','map',item.map||'','url');
  if(name==='Technician')return field('Skill','skill',item.skill||'')+field('Phone Number','phone_number',item.phone_number||'','tel')+field('WhatsApp Link','whatsapp_link',item.whatsapp_link||'','url')+field(t('email'),'email',item.email||'','email');
  return '';
}
function renderContentForm(item={}){
  const isEdit=!!item.id;
  const moduleOpts=activeModules().map(m=>({value:m.id,label:m.name}));
  const regionOpts=state.regions.map(r=>({value:r.code,label:r.name}));
  const visibility=[{value:'public',label:'Public'},{value:'private',label:'Private'},{value:'draft',label:'Draft'}];
  const selectedModule=item.module_id||state.modules[0]?.id||'';
  return '<form class="card section" data-form="save-content" data-id="'+esc(item.id||'')+'"><h3>'+(isEdit?'Edit Content':'Content Creator')+'</h3><div class="form-grid">'+selectField('Module','module_id',moduleOpts,selectedModule)+field(t('name'),'name',item.name||'','text',true,'data-slug-source="true"')+field(t('title'),'title',item.title||'')+field(t('slug'),'slug',item.slug||'','text',true,'data-slug-target="true"')+selectField(t('visibility'),'visibility',visibility,item.visibility||'public')+selectField(t('region'),'region_code',regionOpts,item.region_code||state.region||'GLOBAL')+textareaField(t('description'),'description',item.description||'')+roleChecks(item.allowed_roles||['Owner','Admin','Member','Visitor'])+'</div><div class="form-grid" data-module-fields>'+contentModuleFields(selectedModule,item)+'</div><div class="actions"><button class="button primary" type="submit">'+t('save')+'</button>'+(isEdit?'<button class="button" type="button" data-action="cancel-edit">Cancel</button>':'')+'</div></form>';
}
function renderContentManager(params){
  let tab=params.get('tab')||'content';
  const tabsList=[{id:'modules',label:'Modules'},{id:'content',label:'Content'},{id:'photos',label:'Photos'},{id:'videos',label:'Videos'},{id:'relations',label:'Relations'}].filter(x=>(x.id!=='modules'||can('module.manage'))&&((x.id!=='photos'&&x.id!=='videos')||can('media.upload')||can('media.manage'))&&(x.id!=='relations'||can('relation.manage')));
  if(!tabsList.some(x=>x.id===tab))tab=tabsList[0]?.id||'content';
  let body='';
  if(tab==='modules'){
    const editing=state.editModule||{};
    body='<form class="card section" data-form="save-module" data-id="'+esc(editing.id||'')+'"><h3>Module Creator</h3><div class="form-grid">'+field(t('name'),'name',editing.name||'','text',true,'data-slug-source="true"')+field(t('slug'),'slug',editing.slug||'','text',true,'data-slug-target="true"')+selectField(t('visibility'),'visibility',[{value:'public',label:'Public'},{value:'private',label:'Private'},{value:'draft',label:'Draft'}],editing.visibility||'public')+selectField(t('region'),'region_code',state.regions.map(r=>({value:r.code,label:r.name})),editing.region_code||'GLOBAL')+textareaField(t('description'),'description',editing.description||'')+roleChecks(editing.allowed_roles||['Owner','Admin','Member','Visitor'])+'</div><div class="actions"><button class="button primary" type="submit">'+t('save')+'</button></div></form>'+(state.modules.length?'<section class="card"><h3>Module List</h3>'+state.modules.map(m=>'<div class="list-row"><div class="list-row-main"><strong>'+esc(m.name)+'</strong><small>'+esc(m.slug)+(m.is_system?' · System':'')+'</small></div><div class="row">'+(m.is_system?'':button('Edit','edit-module:'+m.id)+button('Delete','delete-module:'+m.id,'danger'))+'</div></div>').join('')+'</section>':'<p class="empty-state">'+t('noRecords')+'</p>');
  }else if(tab==='content'){
    const editing=state.editContent||{};
    body=((can('content.create')||can('content.update'))?renderContentForm(editing):'')+(state.content.length?'<section class="card"><h3>Content List</h3>'+state.content.map(x=>'<div class="list-row"><div class="list-row-main"><strong>'+esc(x.title||x.name)+'</strong><small>'+esc(moduleName(x.module_id))+' · '+esc(x.visibility)+' · '+esc(x.region_code)+'</small></div><div class="row">'+(can('content.update')?button('Edit','edit-content:'+x.id):'')+(can('content.delete')?button('Delete','delete-content:'+x.id,'danger'):'')+'</div></div>').join('')+'</section>':'<p class="empty-state">'+t('noRecords')+'</p>');
  }else if(tab==='photos'||tab==='videos'){
    const kind=tab==='photos'?'photo':'video';
    const mediaItems=state.media.filter(m=>m.kind===kind);body='<form class="card section" data-form="upload-media" data-kind="'+kind+'"><h3>'+(kind==='photo'?'Photo Uploader':'Video Uploader')+'</h3><div class="form-grid">'+field('Name','name','','text',true)+'<div class="field"><label>File</label><input type="file" name="file" accept="'+(kind==='photo'?'image/*':'video/mp4,video/webm')+'" required></div>'+selectField('Attach to Content','content_id',[{value:'',label:'None'},...state.content.map(x=>({value:x.id,label:x.name}))],'')+selectField(t('visibility'),'visibility',[{value:'public',label:'Public'},{value:'private',label:'Private'},{value:'draft',label:'Draft'}],'public')+'</div><div class="actions"><button class="button primary" type="submit">Upload</button></div></form>'+(mediaItems.length?'<section class="card"><h3>'+(kind==='photo'?'Photo List':'Video List')+'</h3><div class="card-grid">'+mediaItems.map(m=>'<div class="card">'+(kind==='photo'?'<img class="media-preview" src="'+esc(fileUrl(m))+'" alt="">':'<video class="media-preview" controls src="'+esc(fileUrl(m))+'"></video>')+'<p>'+esc(m.name)+'</p>'+button('Delete','delete-media:'+m.id,'danger')+'</div>').join('')+'</div></section>':'<p class="empty-state">'+t('noRecords')+'</p>');
  }else{
    body='<form class="card section" data-form="save-relation"><h3>Relation Creator</h3><div class="form-grid"><div class="field"><label for="relation_type">Relation Type</label><select id="relation_type" name="relation_type" data-relation-type><option value="module_to_content">Module to Content</option><option value="content_to_content">Content to Content</option></select></div><div data-relation-source="module">'+selectField('Source Module','from_module_id',[{value:'',label:'Select module'},...state.modules.map(x=>({value:x.id,label:x.name}))],'')+'</div><div data-relation-source="content" hidden>'+selectField('Source Content','from_content_id',[{value:'',label:'Select source content'},...state.content.map(x=>({value:x.id,label:x.title||x.name}))],'')+'</div>'+selectField('Target Content','to_content_id',[{value:'',label:'Select target content'},...state.content.map(x=>({value:x.id,label:x.title||x.name}))],'')+'</div><div class="actions"><button class="button primary" type="submit">Save Relation</button></div></form><section class="card"><h3>Relation List</h3><div id="relation-list">Loading relations…</div></section>';
  }
  return pageHeading(t('content'),'Manage modules, content, media and relations')+tabs(tabsList,tab)+body;
}
function renderAdministration(params){
  let tab=params.get('tab')||'users';
  const list=[{id:'users',label:'Users'},{id:'roles',label:'Roles'},{id:'permissions',label:'Permissions'}].filter(x=>(x.id!=='users'||can('user.manage'))&&(x.id!=='roles'||can('role.manage'))&&(x.id!=='permissions'||can('permission.manage')));
  if(!list.some(x=>x.id===tab))tab=list[0]?.id||'users';
  let body='';
  if(tab==='users'){
    body='<form class="card section" data-form="admin-create-user"><h3>User Creator</h3><div class="form-grid">'+field(t('name'),'name','','text',true)+field(t('email'),'email','','email',true)+field(t('password'),'password','','password',true,'minlength="8"')+'</div><div class="actions"><button class="button primary" type="submit">Create User</button></div></form><section class="card"><h3>User List</h3><div id="user-list">Loading users…</div></section>';
  }else if(tab==='roles'){
    body='<form class="card section" data-form="save-role"><h3>Role Creator</h3><div class="form-grid">'+field('Role Name','name','')+'</div><div class="actions"><button class="button primary" type="submit">Save Role</button></div></form>'+(state.roles.length?'<section class="card"><h3>Role List</h3>'+state.roles.map(r=>'<div class="list-row"><div class="list-row-main"><strong>'+esc(r.name)+'</strong><small>'+(r.is_permanent?'Permanent':'Custom')+'</small></div>'+(!r.is_permanent?button('Delete','delete-role:'+r.id,'danger'):'<span class="badge">Protected</span>')+'</div>').join('')+'</section>':'<p class="empty-state">'+t('noRecords')+'</p>');
  }else{
    body='<form class="card section" data-form="save-permission"><h3>Permission Creator</h3><div class="form-grid">'+field('Permission Name','name')+field('Permission Key','permission_key')+'</div><div class="actions"><button class="button primary" type="submit">Create Permission</button></div></form><section class="card section"><h3>Permission List</h3><div id="permission-list">Loading permissions…</div></section><section class="card"><h3>Assign Permissions</h3><p class="muted">Select a role and assign the permissions it needs.</p><form data-form="assign-permissions"><div class="form-grid">'+selectField('Role','role_id',state.roles.filter(r=>r.name!=='Owner').map(r=>({value:r.id,label:r.name})),state.roles.find(r=>r.name==='Admin')?.id||'')+'</div><div id="permission-checklist" class="permission-grid section">Loading permissions…</div><div class="actions"><button class="button primary" type="submit">Save Permissions</button></div></form></section>';
  }
  return pageHeading(t('administration'),'Users, roles and permissions')+tabs(list,tab)+body;
}
function renderCustomization(params){
  const tab=params.get('tab')||'icons';
  const list=[{id:'icons',label:'Icons'},{id:'styles',label:'Styles'}];
  let body='';
  if(tab==='icons'){
    const iconAssignments=state.modules.filter(m=>state.settings['icon:'+m.slug]);body='<form class="card section" data-form="upload-icon"><h3>Icon Uploader</h3><div class="form-grid">'+field('Name','name','', 'text',true)+'<div class="field"><label>SVG File</label><input name="file" type="file" accept=".svg,image/svg+xml" required></div></div><div class="actions"><button class="button primary" type="submit">Upload Icon</button></div></form><section class="card"><h3>Icon List</h3>'+state.media.filter(m=>m.kind==='icon').map(m=>'<div class="list-row"><div class="list-row-main"><strong>'+esc(m.name)+'</strong><small>'+esc(m.file_path)+'</small></div>'+button('Delete','delete-media:'+m.id,'danger')+'</div>').join('')+'<form data-form="assign-icon" class="section"><div class="form-grid">'+selectField('Icon','media_id',state.media.filter(m=>m.kind==='icon').map(m=>({value:m.id,label:m.name})),'')+selectField('Assign to Module','module_id',state.modules.map(m=>({value:m.id,label:m.name})), '')+'</div><div class="actions"><button class="button primary" type="submit">Assign Icon</button></div></form>'+(iconAssignments.length?'<div class="section"><h3>Assigned Icons</h3>'+iconAssignments.map(m=>'<div class="list-row"><strong>'+esc(m.name)+'</strong>'+button('Unassign','unassign-icon:'+m.id)+'</div>').join('')+'</div>':'')+'</section>';
  }else{
    const styles=['Background','Font','Icon','Shadow','Float','Radius','Width','Height','Size','Position','Display','Alignment','Direction','Overflow','Opacity','Visibility','Animation','Transition','Transform','Hover','Active','Responsive','Cursor','Z-Index','Filter','Gradient','Pattern','Decoration'];
    const specials=['Neumorphism','Skeuomorphism','Flat Design','Material Design','Minimalism','Outline','Filled','Solid','Dashed','Dotted'];
    body='<section class="card"><h3>Style Management</h3><p class="muted">Style properties</p><div class="permission-grid">'+styles.map(s=>'<span class="badge">'+s+'</span>').join('')+'</div><div class="section"><h3>Special Style</h3><div class="permission-grid">'+specials.map(s=>'<button type="button" class="tab '+(state.specialStyle===slugify(s)?'active':'')+'" data-action="set-special-style" data-style="'+slugify(s)+'">'+s+'</button>').join('')+'</div></div></section>';
  }
  return pageHeading(t('customization'),'Icons and visual styles')+tabs(list,tab)+body;
}
function renderPreference(params){
  const tab=params.get('tab')||'regions';
  const list=[{id:'regions',label:'Regions'},{id:'languages',label:'Languages'},{id:'themes',label:'Themes'}];
  let body='';
  if(tab==='regions'){
    body='<form class="card section" data-form="save-region"><h3>Region Creator</h3><div class="form-grid">'+field('Region Name','name')+field('Code','code','','text',true)+'</div><div class="actions"><button class="button primary" type="submit">Save Region</button></div></form>'+(state.regions.length?'<section class="card"><h3>Region List</h3>'+state.regions.map(r=>'<div class="list-row"><strong>'+esc(r.name)+' <span class="badge">'+esc(r.code)+'</span></strong>'+(r.is_permanent?'<span class="badge">Permanent</span>':button('Delete','delete-region:'+r.code,'danger'))+'</div>').join('')+'</section>':'<p class="empty-state">'+t('noRecords')+'</p>');
  }else{
    const category=tab==='languages'?'language':'theme';
    const rows=state.configurations.filter(c=>c.category===category);
    body='<form class="card section" data-form="save-config" data-category="'+category+'"><h3>'+(category==='language'?'Language Creator':'Theme Creator')+'</h3><div class="form-grid">'+field('Name','label')+field('Value','value')+'</div><div class="actions"><button class="button primary" type="submit">Save</button></div></form>'+(rows.length?'<section class="card"><h3>'+(category==='language'?'Language List':'Theme List')+'</h3>'+rows.map(c=>'<div class="list-row"><strong>'+esc(c.label)+'</strong><div class="row">'+(c.is_permanent?'<span class="badge">Permanent</span>':button('Delete','delete-config:'+c.id,'danger'))+'</div></div>').join('')+'</section>':'<p class="empty-state">'+t('noRecords')+'</p>');
  }
  return pageHeading(t('preference'),'Region, language and theme management')+tabs(list,tab)+body;
}
function renderSetting(){
  const nav=(state.settings.navigation||'home,account,navigation').split(',').filter(Boolean);
  const defaults=['home','account','navigation'];
  const ordered=[...nav.filter(x=>defaults.includes(x)),...defaults.filter(x=>!nav.includes(x))];
  return pageHeading(t('setting'),'Website identity and navigation')+
  '<form class="card form-card" data-form="save-settings"><div class="form-grid">'+field('Website Title','website_title',state.settings.website_title||APP_CONFIG.name)+textareaField('Website Intro','website_intro',state.settings.website_intro||'Welcome')+field('Page Title','page_title',state.settings.page_title||state.settings.website_title||APP_CONFIG.name)+'</div><div class="field section"><label>Website Logo</label><input type="file" name="logo" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,.svg"></div><div class="actions"><button class="button primary" type="submit">Save Settings</button></div></form>'+
  '<section class="card section"><h3>Navigation Management</h3><p class="muted">The floating footer keeps all three items visible. Change their order here.</p>'+ordered.map((n,i)=>'<div class="list-row"><strong>'+n[0].toUpperCase()+n.slice(1)+'</strong><div class="row"><button type="button" class="button" data-action="move-navigation" data-name="'+n+'" data-direction="up" '+(i===0?'disabled':'')+'>Up</button><button type="button" class="button" data-action="move-navigation" data-name="'+n+'" data-direction="down" '+(i===ordered.length-1?'disabled':'')+'>Down</button></div></div>').join('')+'</section>'+pageVisibilityControls();
}
function renderMaintenance(params){
  const layout=state.route.layout;
  const allowed=['dashboard','content','administration','customization','preference','setting'];
  if(layout==='overview')return renderMaintenanceOverview();
  if(!allowed.includes(layout))return pageHeading(t('maintenance'))+'<div class="empty-state">Unknown layout.</div>';
  const links=allowed.map(x=>({id:x,label:t(x)}));
  const tabsHtml='<div class="tabs">'+links.map(x=>'<a class="tab '+(x.id===layout?'active':'')+'" href="#/maintenance/'+x.id+'">'+esc(x.label)+'</a>').join('')+'</div>';
  let body='';
  if(layout==='dashboard')body=renderDashboard();
  if(layout==='content')body=renderContentManager(params);
  if(layout==='administration')body=renderAdministration(params);
  if(layout==='customization')body=renderCustomization(params);
  if(layout==='preference')body=renderPreference(params);
  if(layout==='setting')body=renderSetting();
  return pageHeading(t('maintenance'),'')+tabsHtml+body;
}
function startLogoRotation(){
  const logo=$('#brand-logo');
  const pageTitle=$('#page-title');
  const websiteTitle=$('#website-title');
  if(!logo||logo.dataset.rotationStarted==='true')return;
  logo.dataset.rotationStarted='true';
  const variants=['./assets/logo/3.svg','./assets/logo/b.svg'];
  const effects=['logo-fade','logo-flip','logo-zoom','logo-slide'];
  let showWebsiteTitle=false;
  logo.dataset.animated='true';
  logo.src=variants[state.logoIndex];
  if(pageTitle)pageTitle.hidden=false;
  if(websiteTitle)websiteTitle.hidden=true;
  setInterval(()=>{
    if(logo.dataset.custom!=='true'){
      state.logoIndex=state.logoIndex===0?1:0;
      logo.classList.remove(...effects);
      void logo.offsetWidth;
      logo.src=variants[state.logoIndex];
      logo.classList.add(effects[Math.floor(Math.random()*effects.length)]);
    }
    showWebsiteTitle=!showWebsiteTitle;
    const visible=showWebsiteTitle?websiteTitle:pageTitle;
    const hidden=showWebsiteTitle?pageTitle:websiteTitle;
    if(visible&&hidden){
      hidden.hidden=true;
      visible.hidden=false;
      visible.classList.remove(...effects);
      void visible.offsetWidth;
      visible.classList.add(effects[Math.floor(Math.random()*effects.length)]);
    }
  },5000);
}
function renderNavigationPanel(){
  const make=(label,name,values,current)=>'<div class="field"><label for="pref-'+name+'">'+label+'</label><select id="pref-'+name+'" data-pref="'+name+'">'+values.map(v=>'<option value="'+esc(v.value)+'" '+(v.value===current?'selected':'')+'>'+esc(v.label)+'</option>').join('')+'</select></div>';
  const link=(label,href)=>'<a class="list-row navigation-link" href="'+esc(href)+'">'+esc(label)+'</a>';
  const pageLinks=[
    [t('home'),'#/home/overview'],
    [t('signIn'),'#/account/sign-in'],
    [t('signUp'),'#/account/sign-up'],
    [t('profile'),'#/account/profile'],
    [t('dashboard'),'#/maintenance/dashboard'],
    [t('content'),'#/maintenance/content'],
    [t('administration'),'#/maintenance/administration'],
    [t('customization'),'#/maintenance/customization'],
    [t('preference'),'#/maintenance/preference'],
    [t('setting'),'#/maintenance/setting'],
    [t('account'),'#/account/overview'],
    [t('maintenance'),'#/maintenance/overview']
  ];
  const canSeeLinks=!!state.session&&(state.role==='Owner'||state.role==='Admin');
  const moduleLinks=activeModules().map(m=>link(m.name,'#/home/list?module='+encodeURIComponent(m.slug))).join('');
  const detailLinks=activeContent().filter(x=>x.visibility==='public').map(x=>link(x.title||x.name,'#/home/detail?id='+encodeURIComponent(x.id))).join('');
  const linkSection=canSeeLinks
    ? '<section class="navigation-section"><h3>Link Section</h3>'+pageLinks.map(([label,href])=>link(label,href)).join('')+'<div class="navigation-group"><strong>'+t('list')+'</strong>'+(moduleLinks||'<p class="muted">'+t('noRecords')+'</p>')+'</div><div class="navigation-group"><strong>'+t('detail')+'</strong>'+(detailLinks||'<p class="muted">'+t('noRecords')+'</p>')+'</div></section>'
    : '';
  const preferenceSection='<section class="navigation-section"><h3>Preference Section</h3><div class="navigation-settings">'+
    make(t('region'),'region',state.regions.map(r=>({value:r.code,label:r.name})),state.region)+
    make(t('language'),'language',[{value:'en',label:'English'},{value:'bn',label:'Bengali'},{value:'ar',label:'Arabic'}],state.language)+
    make(t('theme'),'theme',[{value:'classic',label:'Classic'},{value:'modern',label:'Modern'},{value:'future',label:'Future'}],state.theme)+
    make(t('color'),'color',[{value:'system',label:'System'},{value:'light',label:'Light'},{value:'dark',label:'Dark'}],state.color)+'</div></section>';
  $('#navigation-settings').innerHTML=linkSection+preferenceSection;
  translateUi($('#navigation-panel'));
}
async function render(){
  state.route=routeFromHash();
  applyPreferences();
  const r=state.route;
  if(!pageAllowed(r.section+'/'+r.layout)){page.innerHTML='<div class="empty-state">'+t('accessDenied')+'</div>';return;}
  if(r.section==='maintenance'){
    if(!state.session){go('/account/sign-in?next='+encodeURIComponent(location.hash.slice(1)));return;}
    if(state.role==='Visitor'){page.innerHTML=pageHeading(t('maintenance'))+'<div class="empty-state">'+t('accessDenied')+'</div>';return;}
    if(r.layout==='administration'&&!can('user.manage')&&!can('role.manage')&&!can('permission.manage')){page.innerHTML='<div class="empty-state">'+t('accessDenied')+'</div>';return;}
    if(r.layout==='content'&&!can('content.read')&&!can('content.create')&&!can('content.update')&&!can('module.manage')&&!can('media.upload')&&!can('media.manage')&&!can('relation.manage')){page.innerHTML='<div class="empty-state">'+t('accessDenied')+'</div>';return;}
    if(r.layout==='customization'&&!can('customization.manage')){page.innerHTML='<div class="empty-state">'+t('accessDenied')+'</div>';return;}
    if(r.layout==='preference'&&!can('config.manage')){page.innerHTML='<div class="empty-state">'+t('accessDenied')+'</div>';return;}
    if(r.layout==='setting'&&!can('setting.manage')){page.innerHTML='<div class="empty-state">'+t('accessDenied')+'</div>';return;}
    if(r.layout==='dashboard'&&!state.permissions.length&&state.role!=='Owner'){page.innerHTML='<div class="empty-state">'+t('accessDenied')+'</div>';return;}
    page.innerHTML=renderMaintenance(r.params);
    await hydrateMaintenance(r.layout,r.params);
  }else if(r.section==='account'){
    if(r.layout==='overview')page.innerHTML=renderAccount();
    else if(r.layout==='profile'){
      if(!state.session){go('/account/sign-in');return;}
      page.innerHTML=renderProfile();
    }else if(r.layout==='sign-up')page.innerHTML=renderSignUp();
    else page.innerHTML=renderSignIn();
  }else{
    if(r.layout==='list')page.innerHTML=renderList(r.params);
    else if(r.layout==='detail')page.innerHTML=await renderDetail(r.params);
    else page.innerHTML=renderOverview();
  }
  applyPreferences();
  translateUi(page);
}
async function hydrateMaintenance(layout,params){
  if(layout==='dashboard'){
    const q=await supabase.from('activity_logs').select('*').order('created_at',{ascending:false}).limit(8);
    const target=$('#recent-activities');
    if(target)target.innerHTML=(q.data||[]).map(a=>'<div class="list-row"><div class="list-row-main"><strong>'+esc(a.summary)+'</strong><small>'+new Date(a.created_at).toLocaleString()+'</small></div></div>').join('')||'<p class="muted">No recent activities.</p>';
    if(target)translateUi(target);
  }
  if(layout==='content'&&(params.get('tab')||'content')==='relations'){
    const target=$('#relation-list');
    const moduleRelations=state.relations.filter(relation=>relation.from_module_id).map(relation=>{
      const source=state.modules.find(item=>item.id===relation.from_module_id);
      const destination=state.content.find(item=>item.id===relation.to_content_id);
      if(!source||!destination)return '';
      return '<div class="list-row"><span>Module to Content · '+esc(source.name)+' → '+esc(destination.title||destination.name)+'</span>'+button('Delete','delete-relation:'+relation.id,'danger')+'</div>';
    }).filter(Boolean);
    const contentRelations=state.relations.filter(relation=>relation.from_content_id).map(relation=>{
      const source=state.content.find(item=>item.id===relation.from_content_id);
      const destination=state.content.find(item=>item.id===relation.to_content_id);
      if(!source||!destination)return '';
      return '<div class="list-row"><span>Content to Content · '+esc(source.title||source.name)+' → '+esc(destination.title||destination.name)+'</span>'+button('Delete','delete-relation:'+relation.id,'danger')+'</div>';
    }).filter(Boolean);
    if(target)target.innerHTML=[...moduleRelations,...contentRelations].join('')||'<p class="muted">'+t('noRecords')+'</p>';
  }
  if(layout==='administration'){
    const tab=params.get('tab')||'users';
    if(tab==='users'){
      const [users,roles]=await Promise.all([
        supabase.from('profiles').select('*').order('created_at',{ascending:false}),
        supabase.from('user_roles').select('user_id,role_id,roles(name)')
      ]);
      state.roles=state.roles||[];
      const target=$('#user-list');
      if(target)target.innerHTML=(users.data||[]).map(u=>{
        const assigned=(roles.data||[]).find(x=>x.user_id===u.id);
        const roleName=assigned?.roles?.name||'Member'; const roleControl=roleName==='Owner'?'<span class="badge">Permanent Owner</span>':'<form class="row" data-form="assign-role" data-user="'+u.id+'"><select name="role_id" aria-label="Role">'+state.roles.filter(ro=>ro.name!=='Owner').map(ro=>'<option value="'+ro.id+'" '+(ro.id===assigned?.role_id?'selected':'')+'>'+esc(ro.name)+'</option>').join('')+'</select><button class="button" type="submit">Assign</button></form>'; return '<div class="list-row"><div class="list-row-main"><strong>'+esc(u.name||u.email)+'</strong><small>'+esc(u.email)+' · '+esc(roleName)+'</small></div>'+roleControl+'</div>';
      }).join('')||'<p class="muted">No registered users.</p>';
    }
    if(tab==='permissions'){
      const [perms,assigned]=await Promise.all([
        supabase.from('permissions').select('*').order('permission_key'),
        supabase.from('role_permissions').select('permission_id').eq('role_id',params.get('role')||state.roles.find(x=>x.name==='Admin')?.id||'')
      ]);
      state.permissionRows=perms.data||[];
      const listTarget=$('#permission-list');if(listTarget)listTarget.innerHTML=state.permissionRows.map(p=>'<div class="list-row"><div class="list-row-main"><strong>'+esc(p.name)+'</strong><small>'+esc(p.permission_key)+'</small></div>'+button('Delete','delete-permission:'+p.id,'danger')+'</div>').join('')||'<p class="muted">No permissions.</p>';
      const target=$('#permission-checklist');
      if(target)target.innerHTML=state.permissionRows.map(p=>'<label class="permission-item"><input type="checkbox" name="permission" value="'+p.id+'" '+((assigned.data||[]).some(x=>x.permission_id===p.id)?'checked':'')+'><span>'+esc(p.name)+'</span></label>').join('');
    }
  }
}
async function start(){
  try{
    $$('[data-icon]').forEach(el=>{el.innerHTML=svg(el.dataset.icon);});
    const {data:{session}}=await supabase.auth.getSession();
    state.session=session;state.user=session?.user||null;
    await Promise.all([refreshData(),refreshIdentity(session)]);
    state.ready=true;renderNavigationPanel();startLogoRotation();await render();
  }catch(error){console.error(error);page.innerHTML='<div class="empty-state">Unable to connect. Check the Supabase project configuration and network.</div>';}
  supabase.auth.onAuthStateChange(async(_event,session)=>{
    state.session=session;state.user=session?.user||null;
    await refreshIdentity(session);await refreshData();await render();
  });
}
document.addEventListener('click',async event=>{
  const actionEl=event.target.closest('[data-action]');
  if(!actionEl)return;
  const action=actionEl.dataset.action;
  if(action==='toggle-navigation'){const panel=$('#navigation-panel');panel.hidden=!panel.hidden;actionEl.setAttribute('aria-expanded',String(!panel.hidden));return;}
  if(action==='close-navigation'){$('#navigation-panel').hidden=true;return;}
  if(action==='go-sign-up'){go('/account/sign-up');return;}
  if(action==='go-sign-in'){go('/account/sign-in');return;}
  if(action.startsWith('unassign-icon:')){const module=state.modules.find(m=>m.id===action.split(':')[1]);if(!module)return;const removed=await supabase.from('site_settings').delete().eq('setting_key','icon:'+module.slug);if(removed.error)notify(removed.error.message,'error');else{await refreshData();notify('Icon unassigned.');await render();}return;}
  if(action==='sign-out'){await supabase.auth.signOut();go('/home/overview');notify('Signed out.');return;}
  if(action==='open-module'){go('/home/list?module='+encodeURIComponent(actionEl.dataset.slug));return;}
  if(action==='open-detail'){go('/home/detail?id='+encodeURIComponent(actionEl.dataset.id));return;}
  if(action==='tab'){const tab=actionEl.dataset.tab;const params=new URLSearchParams(location.hash.split('?')[1]||'');params.set('tab',tab);go('/maintenance/'+state.route.layout+'?'+params.toString());return;}
  if(action==='cancel-edit'){state.editContent=null;state.editModule=null;await render();return;}
  if(action.startsWith('edit-content:')){state.editContent=state.content.find(x=>x.id===action.split(':')[1])||{};await render();return;}
  if(action.startsWith('edit-module:')){state.editModule=state.modules.find(x=>x.id===action.split(':')[1])||{};await render();return;}
  if(action.startsWith('delete-content:')){if(!confirm(translateText('Delete this content?')))return;const id=action.split(':')[1];const r=await supabase.from('content').delete().eq('id',id);if(r.error)notify(r.error.message,'error');else{notify('Content deleted.');await refreshData();await render();}return;}
  if(action.startsWith('delete-module:')){if(!confirm(translateText('Delete this module and its content?')))return;const id=action.split(':')[1];const r=await supabase.from('modules').delete().eq('id',id);if(r.error)notify(r.error.message,'error');else{notify('Module deleted.');await refreshData();await render();}return;}
  if(action.startsWith('delete-media:')){if(!confirm(translateText('Delete this media file?')))return;const id=action.split(':')[1];const item=state.media.find(x=>x.id===id);if(item){const bucket=item.kind==='icon'?'icons':'media';await supabase.storage.from(bucket).remove([item.file_path]);if(state.settings.website_logo===item.file_path){await supabase.from('site_settings').upsert({setting_key:'website_logo',setting_value:'',updated_by:state.user.id});}
      const r=await supabase.from('media').delete().eq('id',id);if(r.error)notify(r.error.message,'error');else{notify('File deleted.');await refreshData();await render();}}return;}
  if(action.startsWith('delete-relation:')){const r=await supabase.from('relations').delete().eq('id',action.split(':')[1]);if(r.error)notify(r.error.message,'error');else{notify('Relation deleted.');await refreshData();await render();}return;}
  if(action.startsWith('delete-permission:')){if(!confirm(translateText('Delete this permission?')))return;const r=await supabase.from('permissions').delete().eq('id',action.split(':')[1]);if(r.error)notify(r.error.message,'error');else{notify('Permission deleted.');await render();}return;}
  if(action.startsWith('delete-role:')){if(!confirm(translateText('Delete this role?')))return;const r=await supabase.from('roles').delete().eq('id',action.split(':')[1]);if(r.error)notify(r.error.message,'error');else{notify('Role deleted.');await render();}return;}
  if(action.startsWith('delete-region:')){const r=await supabase.from('regions').delete().eq('code',action.split(':')[1]);if(r.error)notify(r.error.message,'error');else{notify('Region deleted.');await refreshData();await render();}return;}
  if(action.startsWith('delete-config:')){const r=await supabase.from('configurations').delete().eq('id',action.split(':')[1]);if(r.error)notify(r.error.message,'error');else{notify('Configuration deleted.');await refreshData();await render();}return;}
  if(action==='move-navigation'){
    const items=(state.settings.navigation||'home,account,navigation').split(',').filter(Boolean);
    const index=items.indexOf(actionEl.dataset.name);const next=index+(actionEl.dataset.direction==='up'?-1:1);
    if(index>=0&&next>=0&&next<items.length){[items[index],items[next]]=[items[next],items[index]];const saved=await supabase.from('site_settings').upsert({setting_key:'navigation',setting_value:items.join(','),updated_by:state.user.id});if(saved.error)notify(saved.error.message,'error');else{await refreshData();await render();}}
    return;
  }
  if(action==='set-special-style'){const style=actionEl.dataset.style;const r=await supabase.from('site_settings').upsert({setting_key:'special_style',setting_value:style,updated_by:state.user.id});if(r.error)notify(r.error.message,'error');else{state.specialStyle=style;state.settings.special_style=style;applyPreferences();notify('Style updated.');await render();}return;}
});
document.addEventListener('click',event=>{
  const panel=$('#navigation-panel');
  const toggle=event.target.closest('[data-action="toggle-navigation"]');
  const navigationLink=event.target.closest('#navigation-panel a');
  if(panel&&!panel.hidden&&(navigationLink||(!panel.contains(event.target)&&!toggle))){
    panel.hidden=true;
    const button=$('[data-action="toggle-navigation"]');
    if(button)button.setAttribute('aria-expanded','false');
  }
});
document.addEventListener('change',event=>{
  if(event.target.name==='module_id'&&event.target.closest('[data-form="save-content"]')){
    const form=event.target.closest('[data-form="save-content"]');
    const target=$('[data-module-fields]',form);
    const current=state.content.find(x=>x.id===form.dataset.id)||{};
    if(target)target.innerHTML=contentModuleFields(event.target.value,current);
    return;
  }
  if(event.target.matches('[data-relation-type]')){
    const isModule=event.target.value==='module_to_content';
    const moduleSource=$('[data-relation-source="module"]');
    const contentSource=$('[data-relation-source="content"]');
    if(moduleSource)moduleSource.hidden=!isModule;
    if(contentSource)contentSource.hidden=isModule;
    return;
  }
  const pref=event.target.dataset.pref;
  if(!pref){if(event.target.name==='role_id'&&event.target.closest('[data-form="assign-permissions"]')){(async()=>{const [perms,assigned]=await Promise.all([supabase.from('permissions').select('*').order('permission_key'),supabase.from('role_permissions').select('permission_id').eq('role_id',event.target.value)]);state.permissionRows=perms.data||[];const target=$('#permission-checklist');if(target)target.innerHTML=state.permissionRows.map(p=>'<label class="permission-item"><input type="checkbox" name="permission" value="'+p.id+'" '+((assigned.data||[]).some(x=>x.permission_id===p.id)?'checked':'')+'><span>'+esc(p.name)+'</span></label>').join('');})();}return;}
  state[pref]=event.target.value;
  if(pref==='region'){
    const regionalLanguage={GLOBAL:'en',BD:'bn',SA:'ar'};
    state.language=regionalLanguage[state.region]||'en';
    localStorage.setItem('3b-language',state.language);
  }
  localStorage.setItem('3b-'+pref,state[pref]);
  applyPreferences();renderNavigationPanel();
  if(pref==='region')refreshData().then(render);else render();
});
document.addEventListener('input',event=>{
  if(event.target.matches('[data-slug-source]')){
    const form=event.target.closest('form');const target=$('[data-slug-target]',form);
    if(target&&!target.dataset.manual)target.value=slugify(event.target.value);
  }
  if(event.target.matches('[data-slug-target]')){event.target.dataset.manual='true';event.target.value=slugify(event.target.value);}
});
document.addEventListener('submit',async event=>{
  const form=event.target.closest('form[data-form]');
  if(!form)return;
  event.preventDefault();
  const action=form.dataset.form;
  const data=Object.fromEntries(new FormData(form).entries());
  const submit=$('button[type="submit"]',form);if(submit)submit.disabled=true;
  try{
    let result;
    if(action==='sign-in'){
      result=await supabase.auth.signInWithPassword({email:data.email,password:data.password});
      if(result.error)throw result.error;
      notify('Signed in.');const next=routeFromHash().params.get('next');go(next||'/account/profile');
    }else if(action==='sign-up'){
      result=await supabase.auth.signUp({email:data.email,password:data.password,options:{data:{name:data.name}}});
      if(result.error)throw result.error;
      notify('Account created. Check your email if verification is required.');go('/account/sign-in');
    }else if(action==='save-profile'){
      result=await supabase.from('profiles').update({name:data.name}).eq('id',state.user.id);
      if(result.error)throw result.error;await refreshIdentity();notify('Profile saved.');await render();
    }else if(action==='save-module'){
      const payload={name:data.name,slug:await uniqueSlug('modules',data.slug||data.name,form.dataset.id),description:data.description||'',visibility:data.visibility||'public',region_code:data.region_code||'GLOBAL',allowed_roles:selectedRoles(form),created_by:state.user.id};
      result=form.dataset.id?await supabase.from('modules').update(payload).eq('id',form.dataset.id):await supabase.from('modules').insert(payload);
      if(result.error)throw result.error;state.editModule=null;await refreshData();notify('Module saved.');await render();
    }else if(action==='save-content'){
      const payload={module_id:data.module_id,name:data.name,email:data.email||null,title:data.title||data.name,slug:await uniqueSlug('content',data.slug||data.name,form.dataset.id),description:data.description||'',skill:data.skill||null,location:data.location||null,map:data.map||null,phone_number:data.phone_number||null,whatsapp_link:data.whatsapp_link||null,visibility:data.visibility,region_code:data.region_code,allowed_roles:selectedRoles(form)};
      result=form.dataset.id?await supabase.from('content').update(payload).eq('id',form.dataset.id):await supabase.from('content').insert({...payload,created_by:state.user.id});
      if(result.error)throw result.error;state.editContent=null;await refreshData();notify('Content saved.');await render();
    }else if(action==='save-relation'){
      if(data.relation_type==='module_to_content'){
        if(!data.from_module_id||!data.to_content_id)throw new Error('Select a source module and target content.');
        result=await supabase.from('relations').insert({from_module_id:data.from_module_id,to_content_id:data.to_content_id,created_by:state.user.id});
      }else if(data.relation_type==='content_to_content'){
        if(!data.from_content_id||!data.to_content_id)throw new Error('Select source and target content.');
        if(data.from_content_id===data.to_content_id)throw new Error('Source and target content must be different.');
        result=await supabase.from('relations').insert({from_content_id:data.from_content_id,to_content_id:data.to_content_id,created_by:state.user.id});
      }else{
        throw new Error('Select a valid relation type.');
      }
      if(result.error)throw result.error;await refreshData();notify('Relation saved.');await render();
    }else if(action==='upload-media'||action==='upload-icon'){
      const file=$('input[type="file"]',form).files[0];if(!file)throw new Error('Choose a file first.');
      const kind=action==='upload-icon'?'icon':form.dataset.kind;
      if(kind==='icon'&&(!file.name.toLowerCase().endsWith('.svg')||file.type!=='image/svg+xml'))throw new Error('Icons must be SVG files only.');
      const bucket=kind==='icon'?'icons':'media';
      const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'-');
      const path=state.user.id+'/'+Date.now()+'-'+safeName;
      const up=await supabase.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});
      if(up.error)throw up.error;
      const meta=await supabase.from('media').insert({kind,name:data.name||file.name,file_path:up.data.path,mime_type:file.type,content_id:data.content_id||null,created_by:state.user.id,visibility:data.visibility||'public',region_code:state.region});
      if(meta.error){await supabase.storage.from(bucket).remove([up.data.path]);throw meta.error;}
      await refreshData();notify('Upload complete.');await render();
    }else if(action==='admin-create-user'){
      result=await supabase.functions.invoke('admin-create-user',{body:{name:data.name,email:data.email,password:data.password}});
      if(result.error)throw result.error;notify('User created with the Member role.');await refreshData();await render();
    }else if(action==='save-permission'){
      result=await supabase.from('permissions').insert({name:data.name.trim(),permission_key:data.permission_key.trim().toLowerCase()});
      if(result.error)throw result.error;notify('Permission created.');await render();
    }else if(action==='save-role'){
      result=await supabase.from('roles').insert({name:data.name.trim()});
      if(result.error)throw result.error;const roles=await supabase.from('roles').select('*').order('name');state.roles=roles.data||[];notify('Role created.');await render();
    }else if(action==='assign-role'){
      const userId=form.dataset.user;
      const old=await supabase.from('user_roles').select('role_id').eq('user_id',userId);
      if(old.data?.length){const removed=await supabase.from('user_roles').delete().eq('user_id',userId);if(removed.error)throw removed.error;}
      result=await supabase.from('user_roles').insert({user_id:userId,role_id:data.role_id});
      if(result.error)throw result.error;notify('Role assigned.');await render();
    }else if(action==='assign-permissions'){
      const roleId=data.role_id;
      const selected=$$('input[name="permission"]:checked',form).map(x=>x.value);
      const cleared=await supabase.from('role_permissions').delete().eq('role_id',roleId);if(cleared.error)throw cleared.error;
      result=selected.length?await supabase.from('role_permissions').insert(selected.map(permission_id=>({role_id:roleId,permission_id}))):{error:null};
      if(result.error)throw result.error;notify('Permissions saved.');await render();
    }else if(action==='save-region'){
      result=await supabase.from('regions').insert({name:data.name.trim(),code:data.code.trim().toUpperCase()});
      if(result.error)throw result.error;await refreshData();notify('Region saved.');await render();
    }else if(action==='save-config'){
      result=await supabase.from('configurations').insert({category:form.dataset.category,label:data.label.trim(),value:data.value.trim().toLowerCase()});
      if(result.error)throw result.error;await refreshData();notify('Preference saved.');await render();
    }else if(action==='save-page-visibility'){
      const routes=['home/overview','home/list','home/detail','account/overview','account/sign-in','account/sign-up','account/profile','maintenance/overview','maintenance/dashboard','maintenance/content','maintenance/administration','maintenance/customization','maintenance/preference','maintenance/setting'];
      const rules={};
      for(const route of routes){const roles=$('input[data-page-role][data-route="'+route+'"]:checked',form).map(x=>x.value);const regions=$('input[data-page-region][data-route="'+route+'"]:checked',form).map(x=>x.value);if(!roles.length||!regions.length)throw new Error('Each page must have at least one role and one region.');rules[route]={roles,regions};}
      result=await supabase.from('site_settings').upsert({setting_key:'page_visibility',setting_value:JSON.stringify(rules),updated_by:state.user.id});
      if(result.error)throw result.error;await refreshData();notify('Page visibility saved.');await render();
    }else if(action==='save-settings'){
      const logo=$('input[name="logo"]',form).files[0];
      const updates=[['website_title',data.website_title],['website_intro',data.website_intro],['page_title',data.page_title]];
      for(const [key,value] of updates){const r=await supabase.from('site_settings').upsert({setting_key:key,setting_value:value,updated_by:state.user.id});if(r.error)throw r.error;}
      if(logo){
        const path=state.user.id+'/logo-'+Date.now()+'-'+logo.name.replace(/[^a-zA-Z0-9._-]/g,'-');
        const up=await supabase.storage.from('media').upload(path,logo,{contentType:logo.type,upsert:false});if(up.error)throw up.error;
        const meta=await supabase.from('media').insert({kind:'photo',name:'Website Logo',file_path:up.data.path,mime_type:logo.type,visibility:'public',region_code:'GLOBAL',created_by:state.user.id});
        if(meta.error){await supabase.storage.from('media').remove([up.data.path]);throw meta.error;}
        const r=await supabase.from('site_settings').upsert({setting_key:'website_logo',setting_value:up.data.path,updated_by:state.user.id});if(r.error)throw r.error;
      }
      await refreshData();notify('Website settings saved.');await render();
    }else if(action==='save-navigation'){
      const nav=$$('input[name="nav"]:checked',form).map(x=>x.value).join(',');
      result=await supabase.from('site_settings').upsert({setting_key:'navigation',setting_value:nav,updated_by:state.user.id});
      if(result.error)throw result.error;await refreshData();notify('Navigation saved.');await render();
    }else if(action==='assign-icon'){
      const media=state.media.find(x=>x.id===data.media_id);const mod=state.modules.find(x=>x.id===data.module_id);
      if(!media||!mod)throw new Error('Select an icon and module.');
      result=await supabase.from('site_settings').upsert({setting_key:'icon:'+mod.slug,setting_value:media.file_path,updated_by:state.user.id});
      if(result.error)throw result.error;await refreshData();notify('Icon assigned.');await render();
    }
  }catch(error){console.error(error);notify(error.message||'Action failed.','error');}
  finally{if(submit)submit.disabled=false;}
});
window.addEventListener('hashchange',()=>render());
start();