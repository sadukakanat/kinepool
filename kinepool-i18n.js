(function (global) {
  'use strict';

  const RTL_LOCALES = new Set(['ar', 'ur']);

  const BASE_EN = {
    'sandbox.bannerTitle': 'SANDBOX PREVIEW MODE',
    'sandbox.bannerDesc': 'Simulated SUB-01 session for exploration. Official ledger export is disabled until a real THRINC000 voucher is activated.',
    'sandbox.exitBtn': 'Exit Sandbox & Activate Real Voucher',
    'sandbox.advanceCycleBtn': '+ Simulate 39-Day Cycle',
    'header.subtitle': 'Global Resource Ledger',
    'header.backupVault': 'Backup Vault',
    'nav.dashboard': 'Dashboard & Wallet',
    'nav.assetLedger': 'Asset Ledger',
    'nav.nodeDirectory': 'Node & Minter',
    'telemetry.parityLabel': 'Unit Parity Anchor',
    'telemetry.paritySub': '100 Flux = 1.00 Kine ($0.02/Flux)',
    'telemetry.epochLabel': 'Vesting Unlock Cycle',
    'telemetry.epochSub': '1 Expanse-Epoch • 100% in 1,546d',
    'telemetry.clockLabel': 'Live KUTS Chronometry',
    'telemetry.issuerLabel': 'Principal Closed-Loop Issuer',
    'telemetry.issuerSub': 'Zero-DB Static & IPFS Verified',
    'gate.badge': 'Closed-Loop Subscriber & Asset Ledger',
    'gate.title': 'Activate Your Kinepool Subscriber Vault',
    'gate.subtitle': 'Register real-world and digital assets, unlock 2.5% Asset-Backed Kine every 39-day cycle, and settle Pinaleaf Advancements LLP business, publishing, and compliance services 100% inside your closed-loop wallet.',
    'gate.voucherHeading': '1. Redeem THRINC000 Activation Voucher (Category 12)',
    'gate.holderLabel': 'Subscriber / Enterprise Name',
    'gate.nodeIndexLabel': '12-Digit Node Index (GG-PP-SS-RR-AA-UU)',
    'gate.voucherCodeLabel': 'Signed Category 12 Voucher Payload / Serial',
    'gate.activateBtn': 'Verify & Activate Subscriber Vault',
    'gate.restoreBtn': 'Restore .kinepool.json Backup',
    'gate.sandboxBadge': 'NO VOUCHER YET?',
    'gate.sandboxHeading': '2. Try Live Sandbox Preview',
    'gate.sandboxDesc': 'Explore a pre-loaded SUB-01 Basic Subscription vault (209 Flux Bucket A + sample registered asset). Test the 39-day vesting gauge and 50–50 Kine service checkout before purchasing a ₹472 voucher.',
    'gate.sandboxBtn': 'Launch Interactive Sandbox',
    'gate.sandboxNote': 'Isolated browser preview • Zero ledger commitment',
    'tiers.heading': 'Official Subscription Tiers & Total Portfolio Caps (Annual Cycle = 386 Days)',
    'tiers.contactNote': 'To obtain an Activation Voucher: +91 62385 12583 • pinaleaf@outlook.com',
    'tiers.colTier': 'Tier',
    'tiers.colFee': 'Annual Fee (incl. 18% GST)',
    'tiers.colCredit': 'Bucket A Net Credit (97%)',
    'tiers.colAssets': 'Max Assets (@10 Flux)',
    'tiers.colCap': 'Total Portfolio Cap',
    'tiers.colYr1': 'Year-1 Unlocked (25%)',
    'dash.fxRateLabel': 'Locked Epoch Floor:',
    'dash.cycleProgress': 'Subscription Cycle Day:',
    'dash.epochsElapsed': 'Completed 39-Day Unlock Cycles:',
    'dash.portfolioCapLabel': 'Total Asset Portfolio Cap Used',
    'dash.redeemTopupLink': '+ Redeem Top-Up / Upgrade Voucher',
    'dash.switchVaultBtn': 'Switch Vault',
    'wallet.bucketABadge': 'BUCKET A • 100% IMMEDIATELY SPENDABLE',
    'wallet.zeroWait': '0 Vesting Wait',
    'wallet.bucketATitle': 'Purchased Operational Wallet',
    'wallet.bucketADesc': 'Funded by your subscription & top-up vouchers. Pays up to 100% of any Pinaleaf service fee or 10 Flux (0.10 K) asset verification fee.',
    'wallet.registerAssetCta': 'Register New Asset (10 Flux RVE Fee) →',
    'wallet.bucketBBadge': 'BUCKET B • OPTION C SMOOTH VESTING',
    'wallet.vestingRateTag': '2.5% / 39 Days',
    'wallet.bucketBTitle': 'Asset-Backed Kine Reserve',
    'wallet.bucketBDesc': 'Minted from verified assets (Categories 01–16). Unlocked balance pays up to 50% of any Pinaleaf service fee alongside 50% from Bucket A.',
    'wallet.unlockedSpendable': 'Unlocked & Spendable',
    'wallet.lockedVesting': 'Scheduled Vesting',
    'wallet.vestingScheduleLabel': '4-Year Linear Unlock (25% / Year • Zero Permanent Lock)',
    'services.title': 'Pinaleaf Advancements LLP • Closed-Loop Service Redemption',
    'services.subtitle': 'Settle service fees 100% via Bucket A, or up to 50% via unlocked Bucket B + 50% via Bucket A. Applicable GST & government statutory challans are paid 100% in INR.',
    'sku.aiSopTitle': 'AI Prompt & Office SOP Pack',
    'sku.aiSopDesc': 'Custom multilingual workflow & AI prompt toolkit • GST ₹36',
    'sku.udyamTitle': 'MSME Udyam Registration Assist',
    'sku.udyamDesc': 'End-to-end Udyam certificate filing & NIC classification • GST ₹54',
    'sku.fssaiTitle': 'FSSAI Basic Food Registration',
    'sku.fssaiDesc': 'Service ₹400 + GST ₹72 + ₹100 Govt Challan (100% INR)',
    'sku.fsrTitle': 'Future Self Report (FSR)',
    'sku.fsrDesc': 'Personalized strategic life & milestone blueprint • GST ₹90',
    'sku.dprTitle': 'MSME Bank Project Report (DPR) & Financial Projection',
    'sku.dprDesc': 'Complete CMA/DPR dossier for Mudra/MSME credit • Service ₹2,000 + GST ₹360',
    'checkout.summaryTitle': 'Settlement Breakdown',
    'checkout.modeLabel': 'Wallet Settlement Split',
    'checkout.modeSplit': 'Up to 50% Bucket B + Remaining Bucket A',
    'checkout.modeFullA': '100% Bucket A (Purchased Wallet)',
    'checkout.serviceFee': 'Pinaleaf Service Fee (100% Kine):',
    'checkout.fromBucketB': 'From Unlocked Bucket B (max 50%):',
    'checkout.fromBucketA': 'From Bucket A Purchased Wallet:',
    'checkout.inrTaxChallan': 'GST (18%) + Govt Challan (100% INR):',
    'checkout.confirmBtn': 'Confirm Kine Service Order',
    'compliance.line1': '1. Closed-Loop Utility: Kine/Flux is non-transferable and redeemable solely for Pinaleaf Advancements LLP services.',
    'compliance.line2': '2. Pure Wallet Rule: Service fees are settled 100% in Kine (Bucket A + up to 50% Bucket B); GST & statutory fees are paid 100% in INR.',
    'compliance.line3': '3. Top-Up Rule: If Bucket A is short, purchase a Kine/Flux Top-Up Voucher from THRINC000 before confirming.',
    'ledger.recentTitle': 'Hash-Chained Vault Transaction Log',
    'ledger.viewFullLink': 'Open Full Asset & Block Explorer →',
    'ledger.colBlock': 'Block #',
    'ledger.colType': 'Event Type',
    'ledger.colDetails': 'Details',
    'ledger.colDelta': 'Kine / Flux Delta',
    'ledger.colHash': 'SHA-256 Digest',
    'ledger.emptyMsg': 'No blocks recorded in this vault yet.',
    'topup.title': 'Redeem Bucket A Top-Up or Tier Upgrade Voucher',
    'topup.desc': 'Paste a signed THRINC000 Top-Up Voucher to load Bucket A (100% immediately spendable) or upgrade your tier cap (SUB-01 → SUB-05) without resetting existing asset vesting timers.',
    'topup.cancelBtn': 'Cancel',
    'topup.applyBtn': 'Credit Bucket A Now',
    'asset.pageTitle': 'Asset Registration & Hash-Chained Explorer',
    'asset.pageSub': 'Register productive, digital, IP, and community assets across KUTS Categories 01–16 with automated depreciation & verification weighting.',
    'node.pageTitle': 'Node Directory, Agreement Generator & THRINC000 Minter',
    'node.pageSub': 'Construct 12-Digit Node Indexes, generate Service Partnership Agreements (min. 2 active subscribers), and mint signed Category 12 Vouchers.'
  };

  const LOCALES = {
    en: BASE_EN,
    ml: Object.assign({}, BASE_EN, {
      'sandbox.bannerTitle': 'സാൻഡ്‌ബോക്സ് പ്രിവ്യൂ മോഡ്',
      'sandbox.exitBtn': 'സാൻഡ്‌ബോക്സ് മാറ്റി യഥാർത്ഥ വൗച്ചർ നൽകുക',
      'header.subtitle': 'ഗ്ലോബൽ റിസോഴ്സ് ലെഡ്ജർ',
      'header.backupVault': 'വോൾട്ട് ബാക്കപ്പ്',
      'nav.dashboard': 'ഡാഷ്‌ബോർഡും വാലറ്റും',
      'nav.assetLedger': 'അസറ്റ് ലെഡ്ജർ',
      'nav.nodeDirectory': 'നോഡ് & മിന്റർ',
      'gate.title': 'നിങ്ങളുടെ കൈൻപൂൾ സബ്സ്ക്രൈബർ വോൾട്ട് ആക്ടിവേറ്റ് ചെയ്യുക',
      'gate.holderLabel': 'സബ്സ്ക്രൈബർ / സ്ഥാപനത്തിന്റെ പേര്',
      'gate.activateBtn': 'വോൾട്ട് ആക്ടിവേറ്റ് ചെയ്യുക',
      'gate.restoreBtn': '.kinepool.json ബാക്കപ്പ് പുനഃസ്ഥാപിക്കുക',
      'gate.sandboxBtn': 'ഇന്ററാക്ടീവ് സാൻഡ്‌ബോക്സ് തുറക്കുക',
      'wallet.bucketATitle': 'പർച്ചേസ്ഡ് ഓപ്പറേഷണൽ വാലറ്റ് (Bucket A)',
      'wallet.bucketBTitle': 'അസറ്റ്-ബാക്ക്ഡ് കൈൻ റിസർവ് (Bucket B)',
      'services.title': 'പിനാലീഫ് അഡ്വാൻസ്‌മെന്റ്സ് LLP • സേവന വിനിമയം',
      'checkout.confirmBtn': 'കൈൻ സേവന ഓർഡർ സ്ഥിരീകരിക്കുക'
    }),
    hi: Object.assign({}, BASE_EN, {
      'sandbox.bannerTitle': 'सैंडबॉक्स पूर्वावलोकन मोड',
      'sandbox.exitBtn': 'सैंडबॉक्स बंद करें और वाउचर सक्रिय करें',
      'header.subtitle': 'ग्लोबल रिसोर्स लेजर',
      'header.backupVault': 'वॉल्ट बैकअप',
      'nav.dashboard': 'डैशबोर्ड और वॉलेट',
      'nav.assetLedger': 'एसेट लेजर',
      'nav.nodeDirectory': 'नोड और मिंटर',
      'gate.title': 'अपना काइनपूल सब्सक्राइबर वॉल्ट सक्रिय करें',
      'gate.holderLabel': 'सब्सक्राइबर / संस्था का नाम',
      'gate.activateBtn': 'सब्सक्राइबर वॉल्ट सक्रिय करें',
      'gate.restoreBtn': '.kinepool.json बैकअप पुनर्स्थापित करें',
      'gate.sandboxBtn': 'इंटरैक्टिव सैंडबॉक्स खोलें',
      'wallet.bucketATitle': 'क्रय परिचालन वॉलेट (Bucket A)',
      'wallet.bucketBTitle': 'संपत्ति-समर्थित काइन रिज़र्व (Bucket B)',
      'services.title': 'पिनालीफ एडवांसमेंट्स LLP • सेवा मोचन',
      'checkout.confirmBtn': 'काइन सेवा ऑर्डर की पुष्टि करें'
    }),
    zh: Object.assign({}, BASE_EN, {
      'header.subtitle': '全球资源账本',
      'header.backupVault': '备份金库',
      'nav.dashboard': '仪表板与钱包',
      'nav.assetLedger': '资产账本',
      'nav.nodeDirectory': '节点与铸造器',
      'gate.title': '激活您的 Kinepool 订阅者金库',
      'gate.activateBtn': '验证并激活金库',
      'gate.sandboxBtn': '启动交互式沙盒',
      'wallet.bucketATitle': '已购运营钱包 (Bucket A)',
      'wallet.bucketBTitle': '资产支持 Kine 储备金 (Bucket B)',
      'checkout.confirmBtn': '确认 Kine 服务订单'
    }),
    es: Object.assign({}, BASE_EN, {
      'header.subtitle': 'Libro Mayor Global de Recursos',
      'header.backupVault': 'Respaldar Bóveda',
      'nav.dashboard': 'Panel y Billetera',
      'nav.assetLedger': 'Registro de Activos',
      'nav.nodeDirectory': 'Nodos y Emisor',
      'gate.title': 'Active su Bóveda de Suscriptor Kinepool',
      'gate.activateBtn': 'Verificar y Activar Bóveda',
      'gate.sandboxBtn': 'Iniciar Modo Sandbox',
      'checkout.confirmBtn': 'Confirmar Pedido de Servicio Kine'
    }),
    ar: Object.assign({}, BASE_EN, {
      'header.subtitle': 'سجل الموارد العالمي',
      'header.backupVault': 'نسخ الخزنة احتياطياً',
      'nav.dashboard': 'لوحة التحكم والمحفظة',
      'nav.assetLedger': 'سجل الأصول',
      'nav.nodeDirectory': 'العقد والإصدار',
      'gate.title': 'تفعيل خزنة مشترك Kinepool الخاصة بك',
      'gate.activateBtn': 'التحقق وتفعيل الخزنة',
      'gate.sandboxBtn': 'تشغيل وضع التجربة التفاعلي',
      'checkout.confirmBtn': 'تأكيد طلب الخدمة بعملة Kine'
    }),
    fr: Object.assign({}, BASE_EN, {
      'header.subtitle': 'Grand Livre Mondial des Ressources',
      'header.backupVault': 'Sauvegarder le Coffre',
      'nav.dashboard': 'Tableau de Bord & Portefeuille',
      'nav.assetLedger': 'Registre des Actifs',
      'nav.nodeDirectory': 'Nœuds & Émetteur',
      'gate.title': 'Activez Votre Coffre Abonné Kinepool',
      'gate.activateBtn': 'Vérifier et Activer le Coffre',
      'gate.sandboxBtn': 'Lancer le Mode Bac à Sable',
      'checkout.confirmBtn': 'Confirmer la Commande en Kine'
    }),
    bn: Object.assign({}, BASE_EN, {
      'header.subtitle': 'গ্লোবাল রিসোর্স লেজার',
      'header.backupVault': 'ভল্ট ব্যাকআপ',
      'nav.dashboard': 'ড্যাশবোর্ড ও ওয়ালেট',
      'nav.assetLedger': 'অ্যাসেট লেজার',
      'nav.nodeDirectory': 'নোড ও মিন্টার',
      'gate.title': 'আপনার কাইনপুল সাবস্ক্রাইবার ভল্ট সক্রিয় করুন',
      'gate.activateBtn': 'ভল্ট যাচাই ও সক্রিয় করুন',
      'checkout.confirmBtn': 'কাইন পরিষেবা অর্ডার নিশ্চিত করুন'
    }),
    pt: Object.assign({}, BASE_EN, {
      'header.subtitle': 'Livro-Razão Global de Recursos',
      'header.backupVault': 'Backup do Cofre',
      'nav.dashboard': 'Painel e Carteira',
      'nav.assetLedger': 'Registro de Ativos',
      'nav.nodeDirectory': 'Nós e Emissor',
      'gate.title': 'Ative seu Cofre de Assinante Kinepool',
      'checkout.confirmBtn': 'Confirmar Pedido de Serviço Kine'
    }),
    id: Object.assign({}, BASE_EN, {
      'header.subtitle': 'Buku Besar Sumber Daya Global',
      'header.backupVault': 'Cadangkan Brankas',
      'nav.dashboard': 'Dasbor & Dompet',
      'nav.assetLedger': 'Buku Besar Aset',
      'nav.nodeDirectory': 'Node & Pencetak',
      'gate.title': 'Aktifkan Brankas Pelanggan Kinepool Anda',
      'checkout.confirmBtn': 'Konfirmasi Pesanan Layanan Kine'
    }),
    ur: Object.assign({}, BASE_EN, {
      'header.subtitle': 'گلوبل ریسورس لیجر',
      'header.backupVault': 'والٹ بیک اپ',
      'nav.dashboard': 'ڈیش بورڈ اور والیٹ',
      'nav.assetLedger': 'اثاثہ لیجر',
      'nav.nodeDirectory': 'نوڈ اور منٹر',
      'gate.title': 'اپنا کائن پول سبسکرائبر والٹ فعال کریں',
      'checkout.confirmBtn': 'کائن سروس آرڈر کی تصدیق کریں'
    }),
    ru: Object.assign({}, BASE_EN, {
      'header.subtitle': 'Глобальный реестр ресурсов',
      'header.backupVault': 'Резервная копия',
      'nav.dashboard': 'Панель и кошелек',
      'nav.assetLedger': 'Реестр активов',
      'nav.nodeDirectory': 'Узлы и выпуск',
      'gate.title': 'Активируйте хранилище подписчика Kinepool',
      'checkout.confirmBtn': 'Подтвердить заказ в Kine'
    }),
    de: Object.assign({}, BASE_EN, {
      'header.subtitle': 'Globales Ressourcen-Hauptbuch',
      'header.backupVault': 'Tresor Sichern',
      'nav.dashboard': 'Dashboard & Wallet',
      'nav.assetLedger': 'Anlagenregister',
      'nav.nodeDirectory': 'Knoten & Minter',
      'gate.title': 'Aktivieren Sie Ihren Kinepool-Abonnententresor',
      'checkout.confirmBtn': 'Kine-Serviceauftrag Bestätigen'
    }),
    ja: Object.assign({}, BASE_EN, {
      'header.subtitle': 'グローバル・リソース台帳',
      'header.backupVault': 'ボールトをバックアップ',
      'nav.dashboard': 'ダッシュボードとウォレット',
      'nav.assetLedger': '資産台帳',
      'nav.nodeDirectory': 'ノードと発行',
      'gate.title': 'Kinepool サブスクライバーボールトを有効化',
      'checkout.confirmBtn': 'Kine サービス注文を確定'
    }),
    pcm: Object.assign({}, BASE_EN, {
      'header.subtitle': 'Global Resource Ledger',
      'header.backupVault': 'Save Vault Backup',
      'nav.dashboard': 'Dashboard & Wallet',
      'nav.assetLedger': 'Asset Ledger',
      'nav.nodeDirectory': 'Node & Minter',
      'gate.title': 'Activate Your Kinepool Subscriber Vault',
      'checkout.confirmBtn': 'Confirm Kine Service Order'
    })
  };

  function registerLocale(code, dictionary) {
    if (!code || typeof dictionary !== 'object') return;
    LOCALES[code] = Object.assign({}, BASE_EN, LOCALES[code] || {}, dictionary);
  }

  function t(key, lang) {
    const active = lang || localStorage.getItem('kinepool_lang') || 'en';
    const dict = LOCALES[active] || BASE_EN;
    return dict[key] || BASE_EN[key] || key;
  }

  function applyLanguage(lang) {
    const code = LOCALES[lang] ? lang : 'en';
    document.documentElement.lang = code;
    document.documentElement.dir = RTL_LOCALES.has(code) ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      const translated = t(key, code);
      if (translated) el.textContent = translated;
    });
  }

  global.KINEPOOL_I18N = {
    LOCALES: LOCALES,
    registerLocale: registerLocale,
    t: t,
    applyLanguage: applyLanguage
  };
})(window);
