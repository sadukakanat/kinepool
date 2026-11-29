/**
 * Kinepool Zero-DB Shared Core Engine (kinepool-engine.js)
 * Master Origin Node: THRINC000 (Pinaleaf Advancements LLP, Kanimangalam, Thrissur, Kerala)
 * Architecture: Static Client Vaults (localStorage) + SHA-256 Hash-Chained Master Bucket + Google Sheets Relay
 */
(function (global) {
  "use strict";

  const MASTER_NODE_ID = "THRINC000";
  const GAS_RELAY_URL = "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL"; // Replace with deployed Apps Script Web App URL

  const STORAGE_KEYS = {
    PROFILE: "kinepool_user_profile",
    ASSETS: "kinepool_grl_assets",
    MARKET_ADS: "kinepool_marketplace_ads",
    PROP_ADS: "kinepool_property_ads",
    MASTER_LOG: "kinepool_master_bucket_log",
    MESSAGES: "kinepool_node_messages",
    ECDSA_KEYS: "kinepool_thrinc000_ecdsa_jwk"
  };

  // === ECONOMIC & CYCLE CONSTANTS ===
  const BASE_KINE_USD = 2.00;
  const BASE_RATE_INR = 170.00;       // FY 2026-27 Base Peg
  const ANNUAL_ESCALATION = 0.06;     // 6% Annual Tariff Revision (April 1)
  const BASE_FY_START = 2026;
  const RVE_FEE_KINE = 0.10;          // 10 Flux per GRL asset registration
  const TOPUP_MATCH_RATIO = 0.30;     // 30% instant Bucket B unlock on Category 12 top-ups
  const CYCLE_REWARD_RATIO = 0.02;    // 2% of Bucket A closing balance per 39-day cycle
  const CYCLE_DAYS = 39;
  const SUBSCRIPTION_YEAR_DAYS = 386.6;

  // === SUBSCRIPTION TIERS (SUB-01 TO SUB-05) ===
  const TIER_SPECS = {
    "SUB-01": { code: "SUB-01", label: "Basic Individual", maxSlots: 20, maxBucketBKine: 200, rveFeeKine: 0.10 },
    "SUB-02": { code: "SUB-02", label: "Individual Pro / Micro-Merchant", maxSlots: 100, maxBucketBKine: 1000, rveFeeKine: 0.10 },
    "SUB-03": { code: "SUB-03", label: "Small Enterprise / MSME", maxSlots: 250, maxBucketBKine: 2500, rveFeeKine: 0.10 },
    "SUB-04": { code: "SUB-04", label: "Growth Enterprise / Institution", maxSlots: 600, maxBucketBKine: 6000, rveFeeKine: 0.10 },
    "SUB-05": { code: "SUB-05", label: "Corporate / Regional Anchor", maxSlots: 1300, maxBucketBKine: 13000, rveFeeKine: 0.10 }
  };

  // === ADVERTISEMENT & SERVICE TARIFFS (BUCKET A ONLY -> MB-01) ===
  const SERVICE_TARIFFS = {
    "RVE-REG": { code: "RVE-REG", label: "GRL Asset Registration (RVE)", feeKine: 0.10, days: 386.6, sac: "998311" },
    "MKT-STD": { code: "MKT-STD", label: "Marketplace Standard Listing", feeKine: 0.25, days: 30, sac: "998361" },
    "MKT-TOP": { code: "MKT-TOP", label: "Marketplace District Spotlight", feeKine: 1.00, days: 60, sac: "998361" },
    "PROP-BASIC": { code: "PROP-BASIC", label: "Property Standard Classified", feeKine: 3.00, days: 30, sac: "998361" },
    "PROP-PLUS": { code: "PROP-PLUS", label: "Property District Highlight", feeKine: 8.00, days: 60, sac: "998361" },
    "PROP-PRO": { code: "PROP-PRO", label: "Property RERA Project Spotlight", feeKine: 20.00, days: 90, sac: "998361" }
  };

  // === 30% PARTNER COMMISSION SPLIT (ON PAID INR BASE VALUE ONLY) ===
  const COMMISSION_SPLIT = {
    AA: 0.15,   // 15.0% Associate Node
    RR: 0.05,   //  5.0% Regional Node
    RR_PLUS: 0.035, // 3.5% Senior Regional Node
    SS: 0.025,  //  2.5% State Node
    PP: 0.02,   //  2.0% Primary Production Node
    GG: 0.02    //  2.0% National / Global Node (Total = 30.0%)
  };

  function round2(num) {
    return +(Number(num) || 0).toFixed(2);
  }

  // === 1. INDIAN FINANCIAL YEAR TARIFF CALCULATOR (₹170 + 6% APRIL 1) ===
  function getCurrentKineRateINR(dateObj = new Date()) {
    const year = dateObj.getUTCFullYear();
    const month = dateObj.getUTCMonth(); // 0 = Jan, 3 = Apr
    const currentFYStart = month >= 3 ? year : year - 1;
    const elapsedFY = Math.max(0, currentFYStart - BASE_FY_START);
    const rateINR = round2(BASE_RATE_INR * Math.pow(1 + ANNUAL_ESCALATION, elapsedFY));
    const fyLabel = `FY${String(currentFYStart).slice(-2)}-${String(currentFYStart + 1).slice(-2)}`;
    return {
      fyLabel,
      rateINR,
      fluxRateINR: +(rateINR / 100).toFixed(4),
      usdRate: BASE_KINE_USD
    };
  }

  function calculateCommissionBreakdownINR(paidBaseINR) {
    const base = round2(paidBaseINR);
    return {
      paidBaseINR: base,
      AA: round2(base * COMMISSION_SPLIT.AA),
      RR: round2(base * COMMISSION_SPLIT.RR),
      RR_PLUS: round2(base * COMMISSION_SPLIT.RR_PLUS),
      SS: round2(base * COMMISSION_SPLIT.SS),
      PP: round2(base * COMMISSION_SPLIT.PP),
      GG: round2(base * COMMISSION_SPLIT.GG),
      totalPartnerPoolINR: round2(base * 0.30)
    };
  }

  // === 2. CRYPTOGRAPHY: SHA-256 HASHING & WEB CRYPTO ECDSA P-256 ===
  async function sha256Hex(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
    return Array.from(new Uint8Array(hashBuffer))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
  }

  async function getOrCreateMasterECDSAKeyPair() {
    const stored = localStorage.getItem(STORAGE_KEYS.ECDSA_KEYS);
    if (stored) {
      const parsed = JSON.parse(stored);
      const privateKey = await crypto.subtle.importKey(
        "jwk",
        parsed.privateJwk,
        { name: "ECDSA", namedCurve: "P-256" },
        true,
        ["sign"]
      );
      const publicKey = await crypto.subtle.importKey(
        "jwk",
        parsed.publicJwk,
        { name: "ECDSA", namedCurve: "P-256" },
        true,
        ["verify"]
      );
      return { privateKey, publicKey, publicJwk: parsed.publicJwk };
    }

    const keyPair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"]
    );
    const privateJwk = await crypto.subtle.exportKey("jwk", keyPair.privateKey);
    const publicJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
    localStorage.setItem(STORAGE_KEYS.ECDSA_KEYS, JSON.stringify({ privateJwk, publicJwk }));
    return { privateKey: keyPair.privateKey, publicKey: keyPair.publicKey, publicJwk };
  }

  async function signPayloadECDSA(payloadString) {
    const { privateKey } = await getOrCreateMasterECDSAKeyPair();
    const encoded = new TextEncoder().encode(payloadString);
    const sigBuffer = await crypto.subtle.sign(
      { name: "ECDSA", hash: { name: "SHA-256" } },
      privateKey,
      encoded
    );
    return Array.from(new Uint8Array(sigBuffer))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
  }

  async function verifySignatureECDSA(payloadString, sigHex, publicJwk) {
    const publicKey = await crypto.subtle.importKey(
      "jwk",
      publicJwk,
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["verify"]
    );
    const sigBytes = new Uint8Array(sigHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
    return crypto.subtle.verify(
      { name: "ECDSA", hash: { name: "SHA-256" } },
      publicKey,
      sigBytes,
      new TextEncoder().encode(payloadString)
    );
  }

  // === 3. STORAGE ACCESSORS ===
  function getProfile() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILE) || "null");
  }

  function saveProfile(profile) {
    profile.bucketA = round2(profile.bucketA);
    profile.bucketB = round2(profile.bucketB);
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    return profile;
  }

  function getGrlAssets() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.ASSETS) || "[]");
  }

  function saveGrlAssets(assets) {
    localStorage.setItem(STORAGE_KEYS.ASSETS, JSON.stringify(assets));
    return assets;
  }

  function getMasterBucketLog() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MASTER_LOG) || "[]");
  }

  // === 4. PINALEAF MASTER BUCKET (MB-01, MB-02, MB-03) ===
  function computeMasterBucketBalances(log = getMasterBucketLog()) {
    const bal = { "MB-01": 0, "MB-02": 0, "MB-03": 0 };
    log.forEach(entry => {
      if (Object.prototype.hasOwnProperty.call(bal, entry.subAccount)) {
        const amt = Number(entry.kineAmount) || 0;
        bal[entry.subAccount] += entry.direction === "INFLOW" ? amt : -amt;
      }
    });
    return {
      mb01: round2(bal["MB-01"]),
      mb02: round2(bal["MB-02"]),
      mb03: round2(bal["MB-03"]),
      total: round2(bal["MB-01"] + bal["MB-02"] + bal["MB-03"])
    };
  }

  async function appendMasterBucketEntry({
    subAccount,      // "MB-01" | "MB-02" | "MB-03"
    direction,       // "INFLOW" | "OUTFLOW"
    eventType,       // "RVE_FEE" | "MKT_AD_FEE" | "PROP_AD_FEE" | "B2B_SERVICE_FEE" | "ASSET_BUYOUT_TRANSFER" | "PROMO_GRANT_BUCKET_A" | "ALLOCATE_TO_MB03" | "ALLOCATED_FROM_MB01"
    counterpartyNode,
    referenceId,
    kineAmount,
    extraMeta = {}
  }) {
    const log = getMasterBucketLog();
    const prevHash = log.length ? log[log.length - 1].txHash : "0".repeat(64);
    const { fyLabel, rateINR } = getCurrentKineRateINR();
    const timestampUTC = new Date().toISOString();
    const cleanAmount = round2(kineAmount);

    const canonicalPayload = JSON.stringify({
      timestampUTC,
      masterNode: MASTER_NODE_ID,
      subAccount,
      direction,
      eventType,
      counterpartyNode,
      referenceId,
      kineAmount: cleanAmount,
      fyLabel,
      rateINR,
      prevHash
    });

    const txHash = await sha256Hex(canonicalPayload);

    const entry = {
      timestampUTC,
      masterNode: MASTER_NODE_ID,
      subAccount,
      direction,
      eventType,
      counterpartyNode,
      referenceId,
      kineAmount: cleanAmount,
      fyLabel,
      fyRateINR: rateINR,
      prevHash,
      txHash,
      ...extraMeta
    };

    log.push(entry);
    localStorage.setItem(STORAGE_KEYS.MASTER_LOG, JSON.stringify(log));
    return entry;
  }

  async function verifyMasterHashChain(log = getMasterBucketLog()) {
    let expectedPrev = "0".repeat(64);
    for (let i = 0; i < log.length; i++) {
      const e = log[i];
      if (e.prevHash !== expectedPrev) {
        return { valid: false, failedIndex: i, reason: `prevHash mismatch at row ${i + 1}` };
      }
      const recomputed = await sha256Hex(JSON.stringify({
        timestampUTC: e.timestampUTC,
        masterNode: e.masterNode,
        subAccount: e.subAccount,
        direction: e.direction,
        eventType: e.eventType,
        counterpartyNode: e.counterpartyNode,
        referenceId: e.referenceId,
        kineAmount: round2(e.kineAmount),
        fyLabel: e.fyLabel,
        rateINR: round2(e.fyRateINR),
        prevHash: e.prevHash
      }));
      if (recomputed !== e.txHash) {
        return { valid: false, failedIndex: i, reason: `SHA-256 digest mismatch at row ${i + 1}` };
      }
      expectedPrev = e.txHash;
    }
    return { valid: true, totalEntries: log.length };
  }

  // === 5. SUBSCRIBER WALLET OPERATIONS (BUCKET A & BUCKET B) ===

  /**
   * Bucket A-Only Spend -> Credits Pinaleaf Master Bucket MB-01
   */
  async function spendFromBucketA({ feeKine, eventType, referenceId, sacCode = "998361" }) {
    const profile = getProfile();
    if (!profile) throw new Error("No active subscriber profile found.");
    const cost = round2(feeKine);
    if (profile.bucketA < cost) {
      throw new Error(`Insufficient Bucket A balance (${profile.bucketA.toFixed(2)} K). Required: ${cost.toFixed(2)} K.`);
    }

    profile.bucketA = round2(profile.bucketA - cost);
    saveProfile(profile);

    const mb01Entry = await appendMasterBucketEntry({
      subAccount: "MB-01",
      direction: "INFLOW",
      eventType,
      counterpartyNode: profile.nodeIndex,
      referenceId,
      kineAmount: cost,
      extraMeta: { sacCode }
    });

    return { profile, mb01Entry };
  }

  /**
   * Category 12 Top-Up Voucher -> 100% Paid Kine + 30% Instant Unlock from Bucket B into Bucket A
   */
  async function applyBucketATopUp({ purchasedKine, voucherId, paymentRefINR }) {
    const profile = getProfile();
    if (!profile) throw new Error("No active subscriber profile found.");
    const paidK = round2(purchasedKine);
    if (paidK <= 0) throw new Error("Purchased Kine must be greater than 0.");

    const { fyLabel, rateINR } = getCurrentKineRateINR();
    const paidBaseINR = round2(paidK * rateINR);
    const gstINR = round2(paidBaseINR * 0.18);
    const totalPayableINR = round2(paidBaseINR + gstINR);

    // 30% instant unlock from subscriber's existing Bucket B
    const instantMatchFromB = Math.min(round2(paidK * TOPUP_MATCH_RATIO), round2(profile.bucketB));

    profile.bucketA = round2(profile.bucketA + paidK + instantMatchFromB);
    profile.bucketB = round2(profile.bucketB - instantMatchFromB);
    saveProfile(profile);

    // Reduce remainingBucketBKine proportionally across active assets
    if (instantMatchFromB > 0) {
      let remainingToDeduct = instantMatchFromB;
      const assets = getGrlAssets();
      for (const asset of assets) {
        if (asset.status === "ACQUIRED_BY_PINALEAF" || remainingToDeduct <= 0) continue;
        const avail = round2(asset.remainingBucketBKine ?? asset.allocatedKine);
        const deduct = Math.min(avail, remainingToDeduct);
        asset.remainingBucketBKine = round2(avail - deduct);
        remainingToDeduct = round2(remainingToDeduct - deduct);
      }
      saveGrlAssets(assets);
    }

    const commissions = calculateCommissionBreakdownINR(paidBaseINR);

    await relayToGoogleSheets("VOUCHER_TOPUP_ACTIVATED", {
      nodeIndex: profile.nodeIndex,
      voucherId,
      paymentRefINR,
      paidKine: paidK,
      unlockedFromBucketB: instantMatchFromB,
      totalCreditedToBucketA: round2(paidK + instantMatchFromB),
      fyLabel,
      rateINR,
      paidBaseINR,
      gstINR,
      totalPayableINR,
      commissions,
      newBucketA: profile.bucketA,
      newBucketB: profile.bucketB
    });

    return {
      profile,
      paidKine: paidK,
      unlockedFromBucketB: instantMatchFromB,
      totalCreditedToBucketA: round2(paidK + instantMatchFromB),
      paidBaseINR,
      gstINR,
      totalPayableINR,
      commissions
    };
  }

  /**
   * 39-Day Cycle Checkpoint -> Credits 2% of Bucket A Closing Balance into Bucket B (Capped at Tier Limit)
   */
  async function apply39DayCycleReward(cycleNumber = 1) {
    const profile = getProfile();
    if (!profile) throw new Error("No active subscriber profile found.");
    const tierSpec = TIER_SPECS[profile.tier] || TIER_SPECS["SUB-01"];

    const rawBonus = round2(profile.bucketA * CYCLE_REWARD_RATIO);
    const headroom = Math.max(0, round2(tierSpec.maxBucketBKine - profile.bucketB));
    const creditedBonus = Math.min(rawBonus, headroom);

    profile.bucketB = round2(profile.bucketB + creditedBonus);
    profile.lastCycleRewardAtUTC = new Date().toISOString();
    profile.completedCycles = cycleNumber;
    saveProfile(profile);

    await relayToGoogleSheets("CYCLE_39DAY_REWARD", {
      nodeIndex: profile.nodeIndex,
      cycleNumber,
      bucketASnapshot: profile.bucketA,
      creditedToBucketB: creditedBonus,
      newBucketB: profile.bucketB,
      tierCapKine: tierSpec.maxBucketBKine
    });

    return {
      cycleNumber,
      bucketASnapshot: profile.bucketA,
      creditedToBucketB: creditedBonus,
      newBucketB: profile.bucketB
    };
  }

  /**
   * Pinaleaf Asset Buyout -> Transfers GRL Ownership to THRINC000 & Moves Linked Bucket B -> MB-02
   */
  async function executePinaleafAssetBuyout({ assetId, sellerNodeIndex, buyoutPriceINR, paymentRefINR }) {
    const assets = getGrlAssets();
    const asset = assets.find(a => a.assetId === assetId && a.status !== "ACQUIRED_BY_PINALEAF");
    if (!asset) throw new Error(`Eligible GRL asset ${assetId} not found.`);

    const profile = getProfile();
    let transferableBucketB = round2(asset.remainingBucketBKine ?? asset.allocatedKine);

    if (profile && profile.nodeIndex === sellerNodeIndex) {
      transferableBucketB = Math.min(transferableBucketB, round2(profile.bucketB));
      profile.bucketB = round2(profile.bucketB - transferableBucketB);
      saveProfile(profile);
    }

    const nowUTC = new Date().toISOString();
    asset.ownerNodeIndex = MASTER_NODE_ID;
    asset.status = "ACQUIRED_BY_PINALEAF";
    asset.buyoutPriceINR = round2(buyoutPriceINR);
    asset.buyoutPaymentRef = paymentRefINR;
    asset.transferredBucketBKine = transferableBucketB;
    asset.buyoutTimestampUTC = nowUTC;
    saveGrlAssets(assets);

    const mb02Entry = await appendMasterBucketEntry({
      subAccount: "MB-02",
      direction: "INFLOW",
      eventType: "ASSET_BUYOUT_TRANSFER",
      counterpartyNode: sellerNodeIndex,
      referenceId: `${assetId} | INR ₹${round2(buyoutPriceINR)} (${paymentRefINR})`,
      kineAmount: transferableBucketB,
      extraMeta: { buyoutPriceINR: round2(buyoutPriceINR), paymentRefINR }
    });

    await relayToGoogleSheets("PINALEAF_ASSET_BUYOUT", {
      asset,
      masterBucketEntry: mb02Entry
    });

    return {
      assetId,
      newOwner: MASTER_NODE_ID,
      buyoutPriceINR: round2(buyoutPriceINR),
      transferredToMB02: transferableBucketB,
      mb02Entry
    };
  }

  // === 6. NON-BLOCKING GOOGLE SHEETS RELAY ===
  async function relayToGoogleSheets(action, payload) {
    if (!GAS_RELAY_URL || !GAS_RELAY_URL.startsWith("https://")) return false;
    try {
      await fetch(GAS_RELAY_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          masterNode: MASTER_NODE_ID,
          timestampUTC: new Date().toISOString(),
          ...payload
        })
      });
      return true;
    } catch (_err) {
      return false;
    }
  }

  // Expose Public API
  global.KinepoolEngine = {
    MASTER_NODE_ID,
    STORAGE_KEYS,
    TIER_SPECS,
    SERVICE_TARIFFS,
    COMMISSION_SPLIT,
    RVE_FEE_KINE,
    TOPUP_MATCH_RATIO,
    CYCLE_REWARD_RATIO,
    CYCLE_DAYS,
    SUBSCRIPTION_YEAR_DAYS,
    getCurrentKineRateINR,
    calculateCommissionBreakdownINR,
    sha256Hex,
    getOrCreateMasterECDSAKeyPair,
    signPayloadECDSA,
    verifySignatureECDSA,
    getProfile,
    saveProfile,
    getGrlAssets,
    saveGrlAssets,
    getMasterBucketLog,
    computeMasterBucketBalances,
    appendMasterBucketEntry,
    verifyMasterHashChain,
    spendFromBucketA,
    applyBucketATopUp,
    apply39DayCycleReward,
    executePinaleafAssetBuyout,
    relayToGoogleSheets
  };
})(window);