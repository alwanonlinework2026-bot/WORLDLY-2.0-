(function(){
"use strict";

var CONSENT_KEY="worldly_analytics_consent_v2";
var LEGACY_CONSENT_KEY="worldly_analytics_consent_v1";
// Increment this when the disclosure or material data handling changes.
var CONSENT_VERSION="2";
var CONSENT_MONTHS=6;
var MEASUREMENT_ID="G-FLLVK6VK5H";
var disableKey="ga-disable-"+MEASUREMENT_ID;
var choice=null;
var persistentChoice=true;
var analyticsScript=null;
var analyticsScriptLoaded=false;
var analyticsScriptRequested=false;
var analyticsScriptGeneration=0;

function expiresAt(timestamp){
 var date=new Date(timestamp),day=date.getUTCDate();
 date.setUTCDate(1);
 date.setUTCMonth(date.getUTCMonth()+CONSENT_MONTHS);
 var lastDay=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();
 date.setUTCDate(Math.min(day,lastDay));
 return date.getTime();
}
function removeStoredKey(key){try{localStorage.removeItem(key);return true}catch(e){return false}}
function readConsent(){
 // The pre-versioned value was a bare string and had no timestamp. It cannot
 // be safely migrated, so discard it and require a new explicit choice.
 removeStoredKey(LEGACY_CONSENT_KEY);
 var raw;
 try{raw=localStorage.getItem(CONSENT_KEY)}catch(e){persistentChoice=false;return null}
 if(raw===null)return null;
 var record;
 try{record=JSON.parse(raw)}catch(e){removeStoredKey(CONSENT_KEY);return null}
 var valid=record&&typeof record==="object"&&
  (record.status==="accepted"||record.status==="declined"||record.status==="withdrawn")&&
  Number.isSafeInteger(record.timestamp)&&record.timestamp>0&&record.timestamp<=Date.now()&&
  record.version===CONSENT_VERSION;
 if(!valid){removeStoredKey(CONSENT_KEY);return null}
 if(record.status==="accepted"&&Date.now()>=expiresAt(record.timestamp)){
  removeStoredKey(CONSENT_KEY);
  return null;
 }
 return record;
}
var storedConsent=readConsent();
if(storedConsent)choice=storedConsent.status;
window[disableKey]=true;

var style=document.createElement("style");
style.textContent=".worldly-privacy{position:fixed;z-index:1000;left:16px;right:16px;bottom:16px;max-width:760px;margin:auto;padding:16px;border:1px solid #52617e;border-radius:14px;background:#101a35;color:#e8eefc;box-shadow:0 12px 38px #0008;font:14px/1.5 system-ui,sans-serif}.worldly-privacy p{margin:0 0 10px}.worldly-privacy-status{font-weight:700}.worldly-privacy-actions{display:flex;gap:8px;flex-wrap:wrap}.worldly-privacy button{border:1px solid #52617e;border-radius:9px;padding:8px 12px;background:#17264a;color:#e8eefc;font:inherit;cursor:pointer}.worldly-privacy button:first-child{background:#22d3ee;color:#06222b;border-color:#22d3ee}.worldly-privacy-settings{position:fixed;z-index:999;right:12px;bottom:12px;border:1px solid #52617e;border-radius:9px;padding:7px 10px;background:#101a35;color:#e8eefc;font:12px system-ui,sans-serif;cursor:pointer}";
document.head.appendChild(style);

function recordFor(status){return JSON.stringify({status:status,timestamp:Date.now(),version:CONSENT_VERSION})}
function saveChoice(value){
 choice=value;
 try{
  localStorage.setItem(CONSENT_KEY,recordFor(value));
  persistentChoice=true;
  removeStoredKey(LEGACY_CONSENT_KEY);
 }catch(e){
  persistentChoice=false;
  // Do not leave an older acceptance in place after a failed decision write.
  removeStoredKey(CONSENT_KEY);
  removeStoredKey(LEGACY_CONSENT_KEY);
 }
}
function copyForLanguage(){
 var language=document.documentElement.lang||"en";
 try{language=localStorage.getItem("worldly_lang")||language}catch(e){}
 var copy={
  en:{disclosure:"Analytics is optional. If you accept, Google Analytics receives visit and device measurement information, including the page path. WORLDLY does not send your prompts, journal entries, or Coach messages to Analytics. Acceptance expires after six months; you can reject or withdraw at any time.",accept:"Accept analytics",decline:"Reject analytics",withdraw:"Withdraw consent",done:"Done",settings:"Privacy settings",status:{accepted:"Analytics status: accepted",declined:"Analytics status: rejected",withdrawn:"Analytics status: withdrawn",unset:"Analytics status: no choice"},temporary:" This choice applies only to this page session because browser storage is unavailable."},
  fa:{disclosure:"تحلیل بازدید اختیاری است. با پذیرش، Google Analytics اطلاعات اندازه‌گیری بازدید و دستگاه، از جمله مسیر صفحه را دریافت می‌کند. WORLDLY پرامپت‌ها، یادداشت‌های ژورنال یا پیام‌های مربی را به Analytics نمی‌فرستد. پذیرش پس از شش ماه منقضی می‌شود و هر زمان می‌توانید رد یا لغو کنید.",accept:"پذیرش تحلیل بازدید",decline:"رد تحلیل بازدید",withdraw:"لغو رضایت",done:"تمام",settings:"تنظیمات حریم خصوصی",status:{accepted:"وضعیت تحلیل بازدید: پذیرفته شده",declined:"وضعیت تحلیل بازدید: رد شده",withdrawn:"وضعیت تحلیل بازدید: لغو شده",unset:"وضعیت تحلیل بازدید: انتخاب نشده"},temporary:" این انتخاب فقط برای نشست همین صفحه است، چون فضای ذخیره‌سازی مرورگر در دسترس نیست."},
  ar:{disclosure:"التحليلات اختيارية. عند الموافقة، يتلقى Google Analytics معلومات قياس الزيارة والجهاز، بما فيها مسار الصفحة. لا يرسل WORLDLY المطالبات أو اليوميات أو رسائل المدرب إلى Analytics. تنتهي الموافقة بعد ستة أشهر ويمكنك الرفض أو السحب في أي وقت.",accept:"قبول التحليلات",decline:"رفض التحليلات",withdraw:"سحب الموافقة",done:"تم",settings:"إعدادات الخصوصية",status:{accepted:"حالة التحليلات: مقبولة",declined:"حالة التحليلات: مرفوضة",withdrawn:"حالة التحليلات: مسحوبة",unset:"حالة التحليلات: لم يتم الاختيار"},temporary:" ينطبق هذا الاختيار على جلسة الصفحة الحالية فقط لأن تخزين المتصفح غير متاح."},
  ru:{disclosure:"Аналитика необязательна. При согласии Google Analytics получает сведения об измерении посещений и устройства, включая путь страницы. WORLDLY не отправляет в Analytics ваши запросы, записи дневника или сообщения Coach. Согласие истекает через шесть месяцев; вы можете отказать или отозвать его в любое время.",accept:"Разрешить аналитику",decline:"Отклонить аналитику",withdraw:"Отозвать согласие",done:"Готово",settings:"Настройки приватности",status:{accepted:"Статус аналитики: разрешена",declined:"Статус аналитики: отклонена",withdrawn:"Статус аналитики: согласие отозвано",unset:"Статус аналитики: выбор не сделан"},temporary:" Выбор действует только в текущем сеансе страницы, так как хранилище браузера недоступно."},
  hi:{disclosure:"एनालिटिक्स वैकल्पिक है। सहमति देने पर Google Analytics को विज़िट और डिवाइस की मापन जानकारी, जिसमें पेज पथ शामिल है, मिलेगी। WORLDLY आपके प्रॉम्प्ट, जर्नल प्रविष्टियाँ या Coach संदेश Analytics को नहीं भेजता। सहमति छह महीने बाद समाप्त होती है; आप कभी भी अस्वीकार या वापस ले सकते हैं।",accept:"एनालिटिक्स स्वीकारें",decline:"एनालिटिक्स अस्वीकारें",withdraw:"सहमति वापस लें",done:"हो गया",settings:"गोपनीयता सेटिंग्स",status:{accepted:"एनालिटिक्स स्थिति: स्वीकार",declined:"एनालिटिक्स स्थिति: अस्वीकार",withdrawn:"एनालिटिक्स स्थिति: सहमति वापस ली गई",unset:"एनालिटिक्स स्थिति: चयन नहीं"},temporary:" ब्राउज़र स्टोरेज उपलब्ध न होने के कारण यह विकल्प केवल इस पेज सत्र में लागू है।"},
  tr:{disclosure:"Analitik isteğe bağlıdır. Kabul ederseniz Google Analytics sayfa yolu dahil ziyaret ve cihaz ölçüm bilgilerini alır. WORLDLY istemlerinizi, günlük notlarınızı veya Coach mesajlarınızı Analytics'e göndermez. Onay altı ay sonra sona erer; istediğiniz zaman reddedebilir veya geri çekebilirsiniz.",accept:"Analitiği kabul et",decline:"Analitiği reddet",withdraw:"Onayı geri çek",done:"Bitti",settings:"Gizlilik ayarları",status:{accepted:"Analitik durumu: kabul edildi",declined:"Analitik durumu: reddedildi",withdrawn:"Analitik durumu: onay geri çekildi",unset:"Analitik durumu: henüz seçilmedi"},temporary:" Tarayıcı depolaması kullanılamadığı için bu seçim yalnızca geçerli sayfa oturumunda uygulanır."},
  zh:{disclosure:"分析为可选项。如果您同意，Google Analytics 会收到包括页面路径在内的访问和设备测量信息。WORLDLY 不会将您的提示词、日记或 Coach 消息发送给 Analytics。该同意将在六个月后失效，您可随时拒绝或撤回。",accept:"接受分析",decline:"拒绝分析",withdraw:"撤回同意",done:"完成",settings:"隐私设置",status:{accepted:"分析状态：已接受",declined:"分析状态：已拒绝",withdrawn:"分析状态：已撤回同意",unset:"分析状态：尚未选择"},temporary:" 由于浏览器存储不可用，此选择仅适用于当前页面会话。"}
 };
 return copy[language]||copy.en;
}
function currentStatusText(){
 var labels=copyForLanguage();
 var status=choice==="accepted"?"accepted":choice==="declined"?"declined":choice==="withdrawn"?"withdrawn":"unset";
 return labels.status[status]+(persistentChoice?"":labels.temporary);
}
function updateSettingsButton(){
 var button=document.getElementById("worldly-privacy-settings");
 if(!button){
  button=document.createElement("button");
  button.id="worldly-privacy-settings";
  button.className="worldly-privacy-settings";
  button.type="button";
  button.addEventListener("click",showSettings);
  document.body.appendChild(button);
 }
 var labels=copyForLanguage();
 var status=choice==="accepted"?labels.status.accepted:choice==="declined"?labels.status.declined:choice==="withdrawn"?labels.status.withdrawn:labels.status.unset;
 button.textContent=labels.settings+" · "+status;
 button.setAttribute("aria-label",button.textContent);
}
function removeAnalyticsCookies(){
 try{
  var names=document.cookie.split(";").map(function(part){return part.trim().split("=")[0]}).filter(function(name){
   return /^(_ga(?:_|$)|_gid$|_gat(?:_|$)|_gac_|__utm)/.test(name);
  });
  var paths={"/":true};
  var path=window.location.pathname||"/";
  paths[path]=true;
  paths[path.slice(0,path.lastIndexOf("/")+1)||"/"]=true;
  names.forEach(function(name){Object.keys(paths).forEach(function(cookiePath){
   document.cookie=name+"=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path="+cookiePath;
   var host=window.location.hostname;
   if(host&&host.indexOf(".")!==-1)document.cookie=name+"=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path="+cookiePath+"; domain="+host;
  })});
 }catch(e){}
}
function initializeGtagQueue(){
 window.dataLayer=window.dataLayer||[];
 window.gtag=function(){if(choice==="accepted")window.dataLayer.push(arguments)};
}
function loadAnalytics(){
 if(choice!=="accepted")return;
 window[disableKey]=false;
 if(analyticsScriptLoaded){
  window.gtag("consent","update",{analytics_storage:"granted"});
  window.gtag("event","page_view",{page_location:window.location.origin+window.location.pathname});
  return;
 }
 if(analyticsScriptRequested)return;
 initializeGtagQueue();
 window.gtag("js",new Date());
 window.gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
 window.gtag("consent","update",{analytics_storage:"granted"});
 window.gtag("config",MEASUREMENT_ID,{
  anonymize_ip:true,
  allow_google_signals:false,
  allow_ad_personalization_signals:false,
  page_location:window.location.origin+window.location.pathname
 });
 analyticsScriptRequested=true;
 analyticsScript=document.createElement("script");
 var requestedScript=analyticsScript;
 var generation=++analyticsScriptGeneration;
 analyticsScript.async=true;
 analyticsScript.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(MEASUREMENT_ID);
 analyticsScript.onload=function(){if(generation===analyticsScriptGeneration&&analyticsScript===requestedScript)analyticsScriptLoaded=true};
 analyticsScript.onerror=function(){if(generation===analyticsScriptGeneration&&analyticsScript===requestedScript){analyticsScriptRequested=false;analyticsScript=null}};
 document.head.appendChild(analyticsScript);
}
function stopAnalytics(){
 // Set Google's supported opt-out before clearing queued commands or cookies.
 window[disableKey]=true;
 analyticsScriptGeneration++;
 if(window.dataLayer&&typeof window.dataLayer.length==="number")window.dataLayer.length=0;
 if(analyticsScript&&analyticsScript.parentNode)analyticsScript.parentNode.removeChild(analyticsScript);
 analyticsScript=null;
 analyticsScriptRequested=false;
 removeAnalyticsCookies();
}
function persistWithdrawal(){
 // Persist the explicit withdrawn state so it remains visible after reload.
 // Remove first: if the write fails, an older accepted value must not survive.
 removeStoredKey(CONSENT_KEY);
 removeStoredKey(LEGACY_CONSENT_KEY);
 try{
  localStorage.setItem(CONSENT_KEY,recordFor("withdrawn"));
  persistentChoice=true;
 }catch(e){
  // If possible, leave no stale acceptance behind. The in-memory choice and
  // tracking opt-out remain active for this page even if storage is blocked.
  removeStoredKey(CONSENT_KEY);
  persistentChoice=false;
 }
}
function updatePanel(){
 var panel=document.getElementById("worldly-privacy-panel");
 if(!panel)return;
 var labels=copyForLanguage();
 var copy=document.getElementById("worldly-privacy-copy");
 var status=document.getElementById("worldly-privacy-status");
 if(copy)copy.textContent=labels.disclosure;
 if(status)status.textContent=currentStatusText();
 var buttons=panel.querySelectorAll("button");
 if(buttons[0])buttons[0].textContent=labels.accept;
 if(buttons[1])buttons[1].textContent=labels.decline;
 if(buttons[2])buttons[2].textContent=labels.withdraw;
 if(buttons[3])buttons[3].textContent=labels.done;
 panel.setAttribute("aria-label",labels.settings);
}
function choose(value){
 if(value==="accepted"){
  saveChoice("accepted");
  loadAnalytics();
 }else if(value==="declined"){
  saveChoice("declined");
  stopAnalytics();
 }else if(value==="withdrawn"){
  choice="withdrawn";
  stopAnalytics();
  persistWithdrawal();
 }
 updateSettingsButton();
 updatePanel();
}
function closeSettings(){
 var panel=document.getElementById("worldly-privacy-panel");
 if(panel)panel.remove();
}
function showSettings(){
 var old=document.getElementById("worldly-privacy-panel");
 if(old)old.remove();
 var panel=document.createElement("aside");
 panel.id="worldly-privacy-panel";
 panel.className="worldly-privacy";
 panel.setAttribute("role","dialog");
 panel.setAttribute("aria-label",copyForLanguage().settings);
 var copy=document.createElement("p");copy.id="worldly-privacy-copy";
 var status=document.createElement("p");status.id="worldly-privacy-status";status.className="worldly-privacy-status";
 status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 var actions=document.createElement("div");actions.className="worldly-privacy-actions";
 function addButton(label,action){
  var button=document.createElement("button");button.type="button";button.textContent=label;
  button.addEventListener("click",action);actions.appendChild(button);
 }
 var labels=copyForLanguage();
 addButton(labels.accept,function(){choose("accepted")});
 addButton(labels.decline,function(){choose("declined")});
 addButton(labels.withdraw,function(){choose("withdrawn")});
 addButton(labels.done,closeSettings);
 panel.appendChild(copy);panel.appendChild(status);panel.appendChild(actions);
 document.body.appendChild(panel);
 updatePanel();
}
function updatePrivacyLanguage(){updateSettingsButton();updatePanel()}
window.addEventListener("worldly-language-change",updatePrivacyLanguage);

document.addEventListener("DOMContentLoaded",function(){
 if(choice==="accepted")loadAnalytics();
 updateSettingsButton();
 if(choice===null)showSettings();
});
})();
