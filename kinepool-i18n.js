/**
 * Kinepool Zero-DB Localization Engine (kinepool-i18n.js)
 * Specification: KUTS-KINEPOOL-PMT-R3 (Revision 3) & KUTS-MT-R8
 * Master Origin Node: THRINC000 (Pinaleaf Advancements LLP, Kanimangalam, Thrissur, Kerala)
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "kinepool_lang";
  const RTL_LOCALES = new Set(["ar", "ur"]);

  const BASE_EN = {
    portal_title: "Kinepool Zero-DB Subscriber & GRL Portal",
    portal_sub: "Closed-Loop Operational Credits & Global Resource Ledger • Origin Node: THRINC000 (Pinaleaf Advancements LLP)",
    nav_dashboard: "Dashboard",
    nav_grl: "GRL Asset Ledger",
    nav_market: "Marketplace Ads",
    nav_property: "Property Classifieds",
    nav_nodes: "Node Directory",
    nav_master: "Master Bucket Admin",
    bucket_a_label: "Bucket A • Spendable Wallet",
    bucket_b_label: "Bucket B • Vested Asset & Cycle Reserve",
    tariff_label: "Indian Kine Tariff",
    node_label: "Active Node & Subscription Tier",
    sec_topup: "1. Category 12 Bucket A Top-Up (+30% Instant Bucket B Match)",
    sec_cycle: "2. 39-Day Cycle Checkpoint Engine (+2% Bucket A → Bucket B)",
    sec_vault: "3. Subscriber Vault Configuration & Subscription Tier (SUB-01 to SUB-05)",
    sec_backup: "4. Portable Vault Backup & Restore (.kinepool.json)",
    sec_modules: "5. Kinepool Ecosystem Modules (Bucket A Checkout & Master Bucket Routing)",
    btn_topup: "Activate Top-Up & Unlock 30% Bucket B Match",
    btn_cycle: "Execute 39-Day Cycle Checkpoint (+2% to Bucket B)",
    btn_save_vault: "Save & Activate Subscriber Vault",
    btn_demo_vault: "Load Full Demo Journey (Vault + GRL Asset + Top-Up)",
    btn_export_vault: "Export .kinepool.json Vault Backup",
    btn_import_vault: "Restore .kinepool.json Snapshot",
    mod_grl_desc: "Register movable or immovable assets across 16 KUTS categories (0.10 K Bucket A RVE fee → MB-01) and build Bucket B valuation.",
    mod_market_desc: "Advertise GRL-verified goods & B2B services (MKT-STD 0.25 K / MKT-TOP 1.00 K Bucket A • 0% deal commission).",
    mod_prop_desc: "Publish RERA-compliant land & building listings (PROP-BASIC 3.00 K to PROP-PRO 20.00 K Bucket A • 0% brokerage).",
    mod_nodes_desc: "Inspect AA–GG hierarchy, decode 12-Digit Node Indexes & calculate 30% INR commission splits.",
    mod_master_desc: "Origin Node THRINC000 console for MB-01/MB-02/MB-03 pools, Asset Buyouts & SHA-256 chain audit."
  };

  const LOCALES = {
    en: BASE_EN,
    ml: Object.assign({}, BASE_EN, {
      portal_title: "കൈൻപൂൾ സീറോ-ഡിബി സബ്സ്ക്രൈബർ & GRL പോർട്ടൽ",
      portal_sub: "ക്ലോസ്ഡ്-ലൂപ്പ് ഓപ്പറേഷണൽ ക്രെഡിറ്റുകളും ഗ്ലോബൽ റിസോഴ്സ് ലെഡ്ജറും • ഒറിജിൻ നോഡ്: THRINC000 (പിനാലീഫ് അഡ്വാൻസ്‌മെന്റ്സ് LLP)",
      nav_dashboard: "ഡാഷ്‌ബോർഡ്",
      nav_grl: "GRL അസറ്റ് ലെഡ്ജർ",
      nav_market: "മാർക്കറ്റ്പ്ലേസ് പരസ്യങ്ങൾ",
      nav_property: "പ്രോപ്പർട്ടി ക്ലാസിഫൈഡ്സ്",
      nav_nodes: "നോഡ് ഡയറക്ടറി",
      nav_master: "മാസ്റ്റർ ബക്കറ്റ് അഡ്മിൻ",
      bucket_a_label: "ബക്കറ്റ് A • ചെലവഴിക്കാവുന്ന വാലറ്റ്",
      bucket_b_label: "ബക്കറ്റ് B • അസറ്റ് & സൈക്കിൾ റിസർവ്",
      tariff_label: "ഇന്ത്യൻ കൈൻ താരിഫ്",
      node_label: "സജീവ നോഡ് & സബ്സ്ക്രിപ്ഷൻ ടിയർ",
      sec_topup: "1. കാറ്റഗറി 12 ബക്കറ്റ് A ടോപ്പ്-അപ്പ് (+30% ബക്കറ്റ് B അൺലോക്ക്)",
      sec_cycle: "2. 39-ദിവസ സൈക്കിൾ ചെക്ക്പോയിന്റ് (+2% ബക്കറ്റ് A → ബക്കറ്റ് B)",
      sec_vault: "3. സബ്സ്ക്രൈബർ വോൾട്ട് ക്രമീകരണം (SUB-01 മുതൽ SUB-05 വരെ)",
      sec_backup: "4. പോർട്ടബിൾ വോൾട്ട് ബാക്കപ്പ് & റീസ്റ്റോർ (.kinepool.json)",
      sec_modules: "5. കൈൻപൂൾ ഇക്കോസിസ്റ്റം മൊഡ്യൂളുകൾ",
      btn_topup: "ടോപ്പ്-അപ്പ് ആക്ടിവേറ്റ് ചെയ്ത് 30% ബക്കറ്റ് B അൺലോക്ക് ചെയ്യുക",
      btn_cycle: "39-ദിവസ സൈക്കിൾ റിവാർഡ് (+2% ബക്കറ്റ് B) രേഖപ്പെടുത്തുക",
      btn_save_vault: "സബ്സ്ക്രൈബർ വോൾട്ട് സേവ് ചെയ്യുക",
      btn_demo_vault: "ഡെമോ വോൾട്ട് ലോഡ് ചെയ്യുക",
      btn_export_vault: ".kinepool.json ബാക്കപ്പ് ഡൗൺലോഡ് ചെയ്യുക",
      btn_import_vault: ".kinepool.json ബാക്കപ്പ് പുനഃസ്ഥാപിക്കുക"
    }),
    hi: Object.assign({}, BASE_EN, {
      portal_title: "काइनपूल ज़ीरो-डीबी सब्सक्राइबर एवं GRL पोर्टल",
      portal_sub: "क्लोज्ड-लूप ऑपरेशनल क्रेडिट्स एवं ग्लोबल रिसोर्स लेजर • ओरिजिन नोड: THRINC000 (पिनालीफ एडवांसमेंट्स LLP)",
      nav_dashboard: "डैशबोर्ड",
      nav_grl: "GRL एसेट लेजर",
      nav_market: "मार्केटप्लेस विज्ञापन",
      nav_property: "प्रॉपर्टी क्लासिफाइड्स",
      nav_nodes: "नोड डायरेक्टरी",
      nav_master: "मास्टर बकेट एडमिन",
      bucket_a_label: "बकेट A • खर्च योग्य वॉलेट",
      bucket_b_label: "बकेट B • एसेट एवं साइकिल रिज़र्व",
      tariff_label: "भारतीय काइन टैरिफ",
      node_label: "सक्रिय नोड एवं सब्सक्रिप्शन टियर",
      sec_topup: "1. कैटेगरी 12 बकेट A टॉप-अप (+30% बकेट B अनलॉक)",
      sec_cycle: "2. 39-दिवसीय साइकिल चेकपॉइंट (+2% बकेट A → बकेट B)",
      sec_vault: "3. सब्सक्राइबर वॉल्ट कॉन्फ़िगरेशन (SUB-01 से SUB-05)",
      sec_backup: "4. पोर्टेबल वॉल्ट बैकअप एवं रीस्टोर (.kinepool.json)",
      sec_modules: "5. काइनपूल इकोसिस्टम मॉड्यूल",
      btn_topup: "टॉप-अप सक्रिय करें और 30% बकेट B अनलॉक करें",
      btn_cycle: "39-दिवसीय साइकिल रिवॉर्ड (+2% बकेट B) लागू करें",
      btn_save_vault: "सब्सक्राइबर वॉल्ट सहेजें",
      btn_demo_vault: "डेमो वॉल्ट लोड करें",
      btn_export_vault: ".kinepool.json बैकअप एक्सपोर्ट करें",
      btn_import_vault: ".kinepool.json स्नैपशॉट रीस्टोर करें"
    }),
    zh: Object.assign({}, BASE_EN, {
      portal_title: "Kinepool 零数据库订阅者与全球资源账本门户",
      nav_dashboard: "仪表板",
      nav_grl: "GRL 资产账本",
      nav_market: "分类市场",
      nav_property: "房产分类信息",
      nav_nodes: "节点目录",
      nav_master: "主资金池管理",
      bucket_a_label: "Bucket A • 可消费钱包",
      bucket_b_label: "Bucket B • 资产与周期储备"
    }),
    es: Object.assign({}, BASE_EN, {
      portal_title: "Portal de Suscriptores y Libro Mayor GRL Kinepool",
      nav_dashboard: "Panel Principal",
      nav_grl: "Registro de Activos GRL",
      nav_market: "Anuncios de Mercado",
      nav_property: "Clasificados Inmobiliarios",
      nav_nodes: "Directorio de Nodos",
      nav_master: "Administración Master Bucket",
      bucket_a_label: "Bucket A • Billetera Gastable",
      bucket_b_label: "Bucket B • Reserva de Activos y Ciclos"
    }),
    ar: Object.assign({}, BASE_EN, {
      portal_title: "بوابة المشتركين وسجل الموارد العالمي Kinepool",
      nav_dashboard: "لوحة التحكم",
      nav_grl: "سجل الأصول GRL",
      nav_market: "إعلانات السوق",
      nav_property: "إعلانات العقارات",
      nav_nodes: "دليل العقد",
      nav_master: "إدارة Master Bucket",
      bucket_a_label: "Bucket A • المحفظة القابلة للإنفاق",
      bucket_b_label: "Bucket B • احتياطي الأصول والدورات"
    }),
    fr: Object.assign({}, BASE_EN, {
      portal_title: "Portail Abonné Zéro-DB & Grand Livre GRL Kinepool",
      nav_dashboard: "Tableau de Bord",
      nav_grl: "Registre d'Actifs GRL",
      nav_market: "Annonces Marketplace",
      nav_property: "Annonces Immobilières",
      nav_nodes: "Répertoire des Nœuds",
      nav_master: "Admin Master Bucket",
      bucket_a_label: "Bucket A • Portefeuille Dépensable",
      bucket_b_label: "Bucket B • Réserve d'Actifs et de Cycles"
    }),
    bn: Object.assign({}, BASE_EN, {
      portal_title: "কাইনপুল জিরো-ডিবি সাবস্ক্রাইবার ও GRL পোর্টাল",
      nav_dashboard: "ড্যাশবোর্ড",
      nav_grl: "GRL অ্যাসেট লেজার",
      nav_market: "মার্কেটপ্লেস বিজ্ঞাপন",
      nav_property: "প্রপার্টি ক্লাসিফায়েডস",
      nav_nodes: "নোড ডিরেক্টরি",
      nav_master: "মাস্টার বাকেট অ্যাডমিন",
      bucket_a_label: "বাকেট A • ব্যয়যোগ্য ওয়ালেট",
      bucket_b_label: "বাকেট B • অ্যাসেট ও সাইকেল রিজার্ভ"
    }),
    pt: Object.assign({}, BASE_EN, {
      portal_title: "Portal de Assinantes e Livro-Razão GRL Kinepool",
      nav_dashboard: "Painel",
      nav_grl: "Registro de Ativos GRL",
      nav_market: "Anúncios Marketplace",
      nav_property: "Classificados de Imóveis",
      nav_nodes: "Diretório de Nós",
      nav_master: "Admin Master Bucket"
    }),
    id: Object.assign({}, BASE_EN, {
      portal_title: "Portal Pelanggan Zero-DB & Buku Besar GRL Kinepool",
      nav_dashboard: "Dasbor",
      nav_grl: "Buku Besar Aset GRL",
      nav_market: "Iklan Marketplace",
      nav_property: "Iklan Properti",
      nav_nodes: "Direktori Node",
      nav_master: "Admin Master Bucket"
    }),
    ur: Object.assign({}, BASE_EN, {
      portal_title: "کائن پول زیرو ڈی بی سبسکرائبر اور GRL پورٹل",
      nav_dashboard: "ڈیش بورڈ",
      nav_grl: "GRL اثاثہ لیجر",
      nav_market: "مارکیٹ پلیس اشتہارات",
      nav_property: "پراپرٹی کلاسیفائیڈز",
      nav_nodes: "نوڈ ڈائریکٹری",
      nav_master: "ماسٹر بکٹ ایڈمن"
    }),
    ru: Object.assign({}, BASE_EN, {
      portal_title: "Портал подписчиков и реестр GRL Kinepool",
      nav_dashboard: "Панель управления",
      nav_grl: "Реестр активов GRL",
      nav_market: "Объявления маркетплейса",
      nav_property: "Недвижимость",
      nav_nodes: "Каталог узлов",
      nav_master: "Админ Master Bucket"
    }),
    de: Object.assign({}, BASE_EN, {
      portal_title: "Kinepool Zero-DB Abonnenten- & GRL-Portal",
      nav_dashboard: "Dashboard",
      nav_grl: "GRL-Anlagenregister",
      nav_market: "Marktplatz-Anzeigen",
      nav_property: "Immobilienanzeigen",
      nav_nodes: "Knotenverzeichnis",
      nav_master: "Master Bucket Admin"
    }),
    ja: Object.assign({}, BASE_EN, {
      portal_title: "Kinepool ゼロDB サブスクライバー＆GRLポータル",
      nav_dashboard: "ダッシュボード",
      nav_grl: "GRL 資産台帳",
      nav_market: "マーケットプレイス広告",
      nav_property: "不動産クラシファイド",
      nav_nodes: "ノードディレクトリ",
      nav_master: "マスターバケット管理"
    }),
    pcm: Object.assign({}, BASE_EN, {
      portal_title: "Kinepool Zero-DB Subscriber & GRL Portal",
      nav_dashboard: "Dashboard",
      nav_grl: "GRL Asset Ledger",
      nav_market: "Marketplace Ads",
      nav_property: "Property Classifieds",
      nav_nodes: "Node Directory",
      nav_master: "Master Bucket Admin"
    })
  };

  function registerLocale(code, dictionary) {
    if (!code || typeof dictionary !== "object") return;
    LOCALES[code] = Object.assign({}, BASE_EN, LOCALES[code] || {}, dictionary);
  }

  function getActiveLanguage() {
    const saved = localStorage.getItem(STORAGE_KEY) || "en";
    return LOCALES[saved] ? saved : "en";
  }

  function t(key, lang) {
    const active = lang && LOCALES[lang] ? lang : getActiveLanguage();
    const dict = LOCALES[active] || BASE_EN;
    return dict[key] || BASE_EN[key] || key;
  }

  function applyTranslations(lang) {
    const code = lang && LOCALES[lang] ? lang : getActiveLanguage();
    document.documentElement.lang = code;
    document.documentElement.dir = RTL_LOCALES.has(code) ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (el.getAttribute("translate") === "no") return;
      const key = el.getAttribute("data-i18n");
      const translated = t(key, code);
      if (translated) el.textContent = translated;
    });

    const selector = document.getElementById("kinepoolLangSelect");
    if (selector && selector.value !== code) {
      selector.value = code;
    }
  }

  function setLanguage(lang) {
    const code = LOCALES[lang] ? lang : "en";
    localStorage.setItem(STORAGE_KEY, code);
    applyTranslations(code);
    return code;
  }

  const api = {
    LOCALES,
    registerLocale,
    getActiveLanguage,
    t,
    setLanguage,
    applyTranslations,
    applyLanguage: setLanguage
  };

  global.KinepoolI18n = api;
  global.KINEPOOL_I18N = api;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      applyTranslations();
    });
  } else {
    applyTranslations();
  }
})(window);