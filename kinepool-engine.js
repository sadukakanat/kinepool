(function (global) {
  'use strict';

  const STORAGE_KEY = 'kinepool_vault_v82';
  const SANDBOX_KEY = 'kinepool_sandbox_v82';
  const SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbx1pnquUKj6qvvCooXgx-Ys_qt7XFpHixdSvfz1OHX_xOAfzRSRbmF7YFnYCHz5r3Tx/exec';

  function syncToGoogleSheet(tab, row) {
    if (!SHEETS_WEBHOOK_URL) return;
    try {
      fetch(SHEETS_WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ tab: tab, row: row })
      });
    } catch (e) {
      // Silent non-blocking fallback for offline / local Kubo IPFS operation
    }
  }

  const TIERS = {
    'SUB-01': { code: 'SUB-01', name: 'Basic (Individual)', feeInr: 472, baseInr: 400, gstInr: 72, bucketAFlux: 209, maxAssets: 20, capKine: 200.0 },
    'SUB-02': { code: 'SUB-02', name: 'Micro Corporate', feeInr: 2360, baseInr: 2000, gstInr: 360, bucketAFlux: 1045, maxAssets: 100, capKine: 1000.0 },
    'SUB-03': { code: 'SUB-03', name: 'Small Corporate', feeInr: 5900, baseInr: 5000, gstInr: 900, bucketAFlux: 2612, maxAssets: 250, capKine: 2500.0 },
    'SUB-04': { code: 'SUB-04', name: 'Medium Corporate', feeInr: 14160, baseInr: 12000, gstInr: 2160, bucketAFlux: 6268, maxAssets: 600, capKine: 6000.0 },
    'SUB-05': { code: 'SUB-05', name: 'Big Corporate', feeInr: 29500, baseInr: 25000, gstInr: 4500, bucketAFlux: 13059, maxAssets: 1300, capKine: 13000.0 }
  };

  // KUTS 16 Functional Categories + Depreciation Class Mapping (DC-A to DC-E)
  const CATEGORIES = {
    '01': { code: '01', name: 'Land, Real Estate & Physical Infrastructure', depClass: 'DC-A', annualDep: 0.00, floor: 1.00 },
    '02': { code: '02', name: 'Agricultural, Forestry & Ecological Assets', depClass: 'DC-B', annualDep: 0.05, floor: 0.50 },
    '03': { code: '03', name: 'Energy Generation & Renewable Power Systems', depClass: 'DC-C', annualDep: 0.10, floor: 0.25 },
    '04': { code: '04', name: 'Neural, AI Models & Compute Infrastructure', depClass: 'DC-E', annualDep: 0.25, floor: 0.10 },
    '05': { code: '05', name: 'Industrial Machinery, Tools & Manufacturing', depClass: 'DC-C', annualDep: 0.10, floor: 0.20 },
    '06': { code: '06', name: 'Transport, Fleet & Logistics Equipment', depClass: 'DC-D', annualDep: 0.15, floor: 0.15 },
    '07': { code: '07', name: 'Water, Sanitation & Environmental Utilities', depClass: 'DC-B', annualDep: 0.05, floor: 0.40 },
    '08': { code: '08', name: 'Commercial Inventory & Trade Stock', depClass: 'DC-E', annualDep: 0.25, floor: 0.10 },
    '09': { code: '09', name: 'Software Platforms, Databases & Digital Code', depClass: 'DC-D', annualDep: 0.15, floor: 0.15 },
    '10': { code: '10', name: 'Intellectual Property, Patents, Books & Copyrights', depClass: 'DC-B', annualDep: 0.05, floor: 0.50 },
    '11': { code: '11', name: 'Educational, Training & Knowledge Curricula', depClass: 'DC-C', annualDep: 0.10, floor: 0.30 },
    '12': { code: '12', name: 'Closed-Loop Vouchers, Credits & Ledger Instruments', depClass: 'DC-A', annualDep: 0.00, floor: 1.00 },
    '13': { code: '13', name: 'Healthcare, Medical & Wellness Equipment', depClass: 'DC-D', annualDep: 0.15, floor: 0.20 },
    '14': { code: '14', name: 'Cultural Heritage, Art & Archival Collections', depClass: 'DC-A', annualDep: 0.00, floor: 1.00 },
    '15': { code: '15', name: 'Community Cooperatives & Shared MSME Hubs', depClass: 'DC-B', annualDep: 0.05, floor: 0.50 },
    '16': { code: '16', name: 'Human Skill Credentials & Verified Service Capacity', depClass: 'DC-C', annualDep: 0.10, floor: 0.30 }
  };

  const VERIFICATION_WEIGHTS = {
    'SELF-DECLARED': 0.50,
    'DOCUMENT-HASHED': 0.85,
    'RNO-ATTESTED': 1.00
  };

  const CONDITION_FACTORS = {
    'NEW': 1.00,
    'GOOD': 0.85,
    'FAIR': 0.65,
    'AGED': 0.45
  };

  async function sha256Hex(input) {
    const str = typeof input === 'string' ? input : JSON.stringify(input);
    if (global.crypto && global.crypto.subtle) {
      const buf = new TextEncoder().encode(str);
      const digest = await global.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
    const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
    return (part1 + part2).repeat(4);
  }

  function computeKutsTimestamp(dateObj, nodeCode, subTick) {
    const dt = dateObj instanceof Date ? dateObj : new Date();
    const year = dt.getUTCFullYear();
    const month = dt.getUTCMonth() + 1;
    const day = dt.getUTCDate();
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    const jdnInt = day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
    const dayFrac = (dt.getUTCHours() * 3600 + dt.getUTCMinutes() * 60 + dt.getUTCSeconds() + dt.getUTCMilliseconds() / 1000) / 86400;
    const jdnEvent = jdnInt + dayFrac - 0.5;
    const jdnT0 = -1931076.5;
    const elapsedSeconds = (jdnEvent - jdnT0) * 86400;
    let ticks = BigInt(Math.round(elapsedSeconds / 3.34e-7));
    const fields = new Array(11).fill('00');
    for (let i = 10; i >= 0; i--) {
      const rem = Number(ticks % 100n);
      fields[i] = String(rem).padStart(2, '0');
      ticks = ticks / 100n;
    }
    const node = (nodeCode || 'THR').toUpperCase().slice(0, 3);
    const sub = String(subTick || 0).padStart(2, '0');
    return fields.join('.') + '-' + node + '.' + sub;
  }

  function computeVestingMetrics(state) {
    const nowMs = Date.now();
    const createdMs = new Date(state.activatedAtUtc).getTime();
    const elapsedDays = Math.max(1, Math.floor((nowMs - createdMs) / 86400000) + 1 + (state.simulatedExtraDays || 0));
    const cycleDay = ((elapsedDays - 1) % 386) + 1;
    const completedEpochs = Math.min(40, Math.floor(elapsedDays / 39));

    let totalMinted = 0;
    let totalUnlocked = 0;

    (state.assets || []).forEach(function (asset) {
      if (asset.status === 'DEREGISTERED') {
        totalUnlocked += asset.vestedAtDeregistration || 0;
        return;
      }
      totalMinted += asset.netKineMinted;
      const assetCreatedMs = new Date(asset.registeredAtUtc).getTime();
      const assetDays = Math.max(0, Math.floor((nowMs - assetCreatedMs) / 86400000) + (state.simulatedExtraDays || 0));
      const assetEpochs = Math.min(40, Math.floor(assetDays / 39));
      const unlockRatio = Math.min(1.0, assetEpochs * 0.025);
      const unlockedForAsset = +(asset.netKineMinted * unlockRatio).toFixed(4);
      asset.unlockedKine = unlockedForAsset;
      totalUnlocked += unlockedForAsset;
    });

    const spentB = state.bucketBSpentKine || 0;
    const availableUnlockedB = Math.max(0, +(totalUnlocked - spentB).toFixed(4));
    const lockedB = Math.max(0, +(totalMinted - totalUnlocked).toFixed(4));

    state.cycleDay = cycleDay;
    state.completedEpochs = completedEpochs;
    state.bucketBTotalKine = +totalMinted.toFixed(4);
    state.bucketBUnlockedKine = availableUnlockedB;
    state.bucketBLockedKine = lockedB;
    state.portfolioUsedKine = +totalMinted.toFixed(4);
    return state;
  }

  function getActiveState() {
    const sandboxRaw = sessionStorage.getItem(SANDBOX_KEY);
    if (sandboxRaw) {
      try {
        return computeVestingMetrics(JSON.parse(sandboxRaw));
      } catch (e) {
        sessionStorage.removeItem(SANDBOX_KEY);
      }
    }
    const vaultRaw = localStorage.getItem(STORAGE_KEY);
    if (vaultRaw) {
      try {
        return computeVestingMetrics(JSON.parse(vaultRaw));
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  function saveState(state) {
    computeVestingMetrics(state);
    if (state.isSandbox) {
      sessionStorage.setItem(SANDBOX_KEY, JSON.stringify(state));
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
    return state;
  }

  async function appendBlock(state, type, summary, deltaDisplay, payload) {
    const prevHash = state.blocks.length > 0
      ? state.blocks[state.blocks.length - 1].hash
      : '0000000000000000000000000000000000000000000000000000000000000000';
    const index = state.blocks.length + 1;
    const utc = new Date().toISOString();
    const kutsTs = computeKutsTimestamp(new Date(), 'THR', index % 100);
    const blockBody = { index, utc, kutsTs, type, summary, deltaDisplay, payload, prevHash };
    const hash = await sha256Hex(blockBody);
    const block = Object.assign({}, blockBody, { hash });
    state.blocks.push(block);
    return block;
  }

  function parseVoucherPayload(rawToken) {
    const trimmed = (rawToken || '').trim();
    if (!trimmed) throw new Error('Please paste a valid THRINC000 Category 12 Voucher payload.');

    if (trimmed.startsWith('{')) {
      let obj;
      try {
        obj = JSON.parse(trimmed);
      } catch (e) {
        throw new Error('Malformed JSON voucher token.');
      }
      if (!obj.issuer || obj.issuer !== 'THRINC000') {
        throw new Error('Invalid voucher issuer. Only THRINC000 vouchers are accepted.');
      }
      if (!obj.voucherId || !obj.kind) {
        throw new Error('Incomplete voucher fields.');
      }
      return obj;
    }

    const parts = trimmed.toUpperCase().split('-');
    if (parts.length >= 5 && parts[0] === 'KUTS12') {
      const kind = parts[1];
      if (kind === 'SUB') {
        const tierKey = parts[2].replace(/^SUB(\d{2})$/, 'SUB-$1');
        if (!TIERS[tierKey]) throw new Error('Unknown subscription tier in voucher serial.');
        return {
          issuer: 'THRINC000',
          voucherId: trimmed.toUpperCase(),
          kind: 'SUBSCRIPTION',
          tierCode: tierKey,
          fxFloorRate: 173.40
        };
      }
      if (kind === 'TOPUP') {
        const flux = parseInt(parts[2], 10);
        if (isNaN(flux) || flux <= 0) throw new Error('Invalid Flux amount in Top-Up serial.');
        return {
          issuer: 'THRINC000',
          voucherId: trimmed.toUpperCase(),
          kind: 'TOPUP',
          fluxCredit: flux
        };
      }
    }

    throw new Error('Unrecognized Category 12 Voucher format. Mint a voucher via Node & Minter (THRINC000) or use Sandbox Mode.');
  }

  async function activateSubscriptionVoucher({ holderName, nodeIndex, voucherCode }) {
    if (!holderName || holderName.length < 2) throw new Error('Please enter subscriber or enterprise name.');
    if (!/^\d{2}-\d{2}-\d{2}-\d{2}-\d{2}-\d{2}$/.test(nodeIndex)) {
      throw new Error('Node Index must follow exact 12-digit format: GG-PP-SS-RR-AA-UU.');
    }

    const voucher = parseVoucherPayload(voucherCode);
    if (voucher.kind !== 'SUBSCRIPTION') {
      throw new Error('This token is a Top-Up voucher. Activate a Subscription Voucher (SUB-01 to SUB-05) first.');
    }

    const tier = TIERS[voucher.tierCode];
    if (!tier) throw new Error('Invalid subscription tier.');

    sessionStorage.removeItem(SANDBOX_KEY);

    const state = {
      version: 'KUTS-REV-8.2',
      isSandbox: false,
      holderName: holderName,
      nodeIndex: nodeIndex,
      tierCode: tier.code,
      tierName: tier.name,
      fxFloorRate: voucher.fxFloorRate || 173.40,
      activatedAtUtc: new Date().toISOString(),
      simulatedExtraDays: 0,
      bucketAFlux: tier.bucketAFlux,
      bucketBSpentKine: 0,
      maxAssets: tier.maxAssets,
      portfolioCapKine: tier.capKine,
      redeemedVouchers: [voucher.voucherId],
      boundSubscribers: [],
      assets: [],
      blocks: []
    };

    const block = await appendBlock(
      state,
      'SUBSCRIPTION_ACTIVATED',
      'Activated ' + tier.code + ' (' + tier.name + ') via ' + voucher.voucherId,
      '+' + tier.bucketAFlux + ' Flux (Bucket A)',
      { tierCode: tier.code, nodeIndex: nodeIndex, voucherId: voucher.voucherId }
    );

    // Sync to Google Sheet -> Subscribers tab
    syncToGoogleSheet('Subscribers', [
      block.utc,
      block.kutsTs,
      nodeIndex,
      holderName,
      tier.code,
      voucher.voucherId,
      tier.bucketAFlux,
      block.hash
    ]);

    return saveState(state);
  }

  async function redeemTopupOrUpgradeVoucher(voucherCode) {
    const state = getActiveState();
    if (!state) throw new Error('No active subscriber vault found.');

    const voucher = parseVoucherPayload(voucherCode);
    if (state.redeemedVouchers && state.redeemedVouchers.includes(voucher.voucherId)) {
      throw new Error('Double-spend blocked: This voucher (' + voucher.voucherId + ') has already been redeemed.');
    }

    state.redeemedVouchers = state.redeemedVouchers || [];
    state.redeemedVouchers.push(voucher.voucherId);

    if (voucher.kind === 'TOPUP') {
      const credit = Number(voucher.fluxCredit || 0);
      if (credit <= 0) throw new Error('Voucher has zero Flux credit.');
      state.bucketAFlux += credit;
      const block = await appendBlock(
        state,
        'BUCKET_A_TOPUP',
        'Redeemed Top-Up Voucher ' + voucher.voucherId,
        '+' + credit + ' Flux (Bucket A)',
        { voucherId: voucher.voucherId, fluxCredit: credit }
      );
      if (!state.isSandbox) {
        syncToGoogleSheet('Subscribers', [
          block.utc,
          block.kutsTs,
          state.nodeIndex,
          state.holderName,
          state.tierCode + ' (TOPUP)',
          voucher.voucherId,
          state.bucketAFlux,
          block.hash
        ]);
      }
      return saveState(state);
    }

    if (voucher.kind === 'SUBSCRIPTION') {
      const newTier = TIERS[voucher.tierCode];
      if (!newTier) throw new Error('Invalid upgrade tier.');
      state.tierCode = newTier.code;
      state.tierName = newTier.name;
      state.maxAssets = Math.max(state.maxAssets, newTier.maxAssets);
      state.portfolioCapKine = Math.max(state.portfolioCapKine, newTier.capKine);
      state.bucketAFlux += newTier.bucketAFlux;
      const block = await appendBlock(
        state,
        'TIER_UPGRADE',
        'Upgraded to ' + newTier.code + ' (' + newTier.name + ') • Preserved existing vesting timers',
        '+' + newTier.bucketAFlux + ' Flux (Bucket A)',
        { tierCode: newTier.code, voucherId: voucher.voucherId }
      );
      if (!state.isSandbox) {
        syncToGoogleSheet('Subscribers', [
          block.utc,
          block.kutsTs,
          state.nodeIndex,
          state.holderName,
          newTier.code + ' (UPGRADE)',
          voucher.voucherId,
          state.bucketAFlux,
          block.hash
        ]);
      }
      return saveState(state);
    }

    throw new Error('Unsupported voucher type.');
  }

  function calculateAssetValuation({ categoryCode, grossInr, purchaseYear, condition, verificationTier, fxFloorRate }) {
    const cat = CATEGORIES[categoryCode];
    if (!cat) throw new Error('Invalid KUTS Functional Category (01–16).');
    const gross = Number(grossInr);
    if (isNaN(gross) || gross <= 0) throw new Error('Gross asset value in INR must be greater than zero.');

    const currentYear = new Date().getUTCFullYear();
    const yr = parseInt(purchaseYear, 10) || currentYear;
    if (yr < 1900 || yr > currentYear) throw new Error('Acquisition year must be between 1900 and ' + currentYear + '.');

    const ageYears = Math.max(0, currentYear - yr);
    const depFactor = Math.max(cat.floor, +(1 - ageYears * cat.annualDep).toFixed(4));
    const condFactor = CONDITION_FACTORS[condition] || 0.85;
    const verifWeight = VERIFICATION_WEIGHTS[verificationTier] || 0.50;
    const fx = fxFloorRate || 173.40;

    const netInr = +(gross * depFactor * condFactor * verifWeight).toFixed(2);
    const grossKine = +(netInr / fx).toFixed(4);
    const governanceSplitKine = +(grossKine * 0.03).toFixed(4);
    const netKineMinted = +(grossKine - governanceSplitKine).toFixed(4);

    if (netKineMinted < 1.0) {
      throw new Error('Minimum net asset valuation is 1.00 Kine (computed: ' + netKineMinted.toFixed(2) + ' K).');
    }

    return {
      categoryCode: cat.code,
      categoryName: cat.name,
      depClass: cat.depClass,
      ageYears,
      depFactor,
      condFactor,
      verifWeight,
      grossInr: gross,
      netInr,
      grossKine,
      governanceSplitKine,
      netKineMinted
    };
  }

  async function registerAsset(params) {
    const state = getActiveState();
    if (!state) throw new Error('Activate a subscriber vault or launch Sandbox first.');

    if (state.bucketAFlux < 10) {
      throw new Error('Insufficient Bucket A balance. Each asset registration requires a 10 Flux (0.10 K) RVE verification fee.');
    }

    const activeAssets = (state.assets || []).filter(a => a.status !== 'DEREGISTERED');
    if (activeAssets.length >= state.maxAssets) {
      throw new Error('Tier asset count limit reached (' + state.maxAssets + ' assets). Upgrade tier to register more.');
    }

    const val = calculateAssetValuation(Object.assign({}, params, { fxFloorRate: state.fxFloorRate }));
    if (state.portfolioUsedKine + val.netKineMinted > state.portfolioCapKine) {
      throw new Error(
        'Portfolio cap exceeded: Adding ' + val.netKineMinted.toFixed(2) + ' K would exceed your ' +
        state.tierCode + ' limit of ' + state.portfolioCapKine.toFixed(2) + ' K.'
      );
    }

    const fingerprintInput = [
      state.nodeIndex,
      params.categoryCode,
      (params.title || '').trim().toLowerCase(),
      (params.serialOrDocRef || '').trim().toLowerCase(),
      params.documentHash || 'NO_DOC'
    ].join('|');
    const assetFingerprint = await sha256Hex(fingerprintInput);

    if (activeAssets.some(a => a.fingerprint === assetFingerprint)) {
      throw new Error('Duplicate Asset Blocked: An active asset with this exact fingerprint already exists in your vault.');
    }

    const subTick = (state.assets.length + 1) % 100;
    const kutsTs = computeKutsTimestamp(new Date(), 'THR', subTick);
    const kutsAssetId = params.categoryCode + ':' + kutsTs;

    state.bucketAFlux = +(state.bucketAFlux - 10).toFixed(2);

    const assetRecord = {
      kutsAssetId: kutsAssetId,
      title: (params.title || '').trim(),
      serialOrDocRef: (params.serialOrDocRef || '').trim(),
      categoryCode: val.categoryCode,
      categoryName: val.categoryName,
      depClass: val.depClass,
      grossInr: val.grossInr,
      netInr: val.netInr,
      purchaseYear: params.purchaseYear,
      condition: params.condition,
      verificationTier: params.verificationTier,
      documentHash: params.documentHash || null,
      grossKine: val.grossKine,
      governanceSplitKine: val.governanceSplitKine,
      netKineMinted: val.netKineMinted,
      unlockedKine: 0,
      registeredAtUtc: new Date().toISOString(),
      status: 'ACTIVE',
      fingerprint: assetFingerprint
    };

    state.assets.push(assetRecord);

    const block = await appendBlock(
      state,
      'ASSET_MINTED',
      'Registered [' + val.categoryCode + '] ' + assetRecord.title + ' (' + params.verificationTier + ')',
      '+' + val.netKineMinted.toFixed(2) + ' K (Bucket B) | -10 Flux (Bucket A)',
      { kutsAssetId: kutsAssetId, fingerprint: assetFingerprint, netKineMinted: val.netKineMinted }
    );

    // Sync to Google Sheet -> Assets tab (real vaults only)
    if (!state.isSandbox) {
      syncToGoogleSheet('Assets', [
        block.utc,
        kutsTs,
        state.nodeIndex,
        kutsAssetId,
        val.categoryCode + ' - ' + val.categoryName,
        assetRecord.title,
        params.verificationTier,
        val.netInr,
        val.netKineMinted,
        assetFingerprint
      ]);
    }

    saveState(state);
    return assetRecord;
  }

  async function deregisterAsset(kutsAssetId) {
    const state = getActiveState();
    if (!state) throw new Error('No active vault.');
    const asset = (state.assets || []).find(a => a.kutsAssetId === kutsAssetId && a.status === 'ACTIVE');
    if (!asset) throw new Error('Active asset not found.');

    computeVestingMetrics(state);
    const vestedAmount = asset.unlockedKine || 0;
    const retiredAmount = +(asset.netKineMinted - vestedAmount).toFixed(4);

    asset.status = 'DEREGISTERED';
    asset.vestedAtDeregistration = vestedAmount;
    asset.deregisteredAtUtc = new Date().toISOString();

    await appendBlock(
      state,
      'ASSET_DEREGISTERED',
      'De-registered ' + asset.title + ' (Retained ' + vestedAmount.toFixed(2) + ' K vested; retired ' + retiredAmount.toFixed(2) + ' K unvested)',
      '-' + retiredAmount.toFixed(2) + ' K Unvested Retired',
      { kutsAssetId: kutsAssetId, vestedRetained: vestedAmount, unvestedRetired: retiredAmount }
    );

    return saveState(state);
  }

  async function redeemPinaleafService({ skuCode, serviceFeeInr, gstInr, govtInr, settlementMode }) {
    const state = getActiveState();
    if (!state) throw new Error('Activate a subscriber vault or launch Sandbox first.');
    computeVestingMetrics(state);

    const fx = state.fxFloorRate || 173.40;
    const totalServiceKine = +(serviceFeeInr / fx).toFixed(4);
    let bucketBUsed = 0;

    if (settlementMode === 'SPLIT_50_50') {
      bucketBUsed = +Math.min(totalServiceKine * 0.5, state.bucketBUnlockedKine).toFixed(4);
    }

    const bucketAUsedKine = +(totalServiceKine - bucketBUsed).toFixed(4);
    const bucketAUsedFlux = +(bucketAUsedKine * 100).toFixed(2);

    if (state.bucketAFlux < bucketAUsedFlux) {
      const shortfallFlux = Math.ceil(bucketAUsedFlux - state.bucketAFlux);
      throw new Error(
        'Insufficient Bucket A balance: Need ' + bucketAUsedFlux.toFixed(0) + ' Flux (' + bucketAUsedKine.toFixed(2) +
        ' K), available ' + Math.floor(state.bucketAFlux) + ' Flux. Please redeem a Top-Up Voucher for at least ' + shortfallFlux + ' Flux.'
      );
    }

    state.bucketAFlux = +(state.bucketAFlux - bucketAUsedFlux).toFixed(2);
    state.bucketBSpentKine = +((state.bucketBSpentKine || 0) + bucketBUsed).toFixed(4);

    const orderId = 'ORD-' + Date.now().toString(36).toUpperCase();
    const inrDue = +(Number(gstInr || 0) + Number(govtInr || 0)).toFixed(2);

    const block = await appendBlock(
      state,
      'SERVICE_REDEEMED',
      'Pinaleaf Service ' + skuCode + ' (' + orderId + ') • Pure Closed-Loop Kine Settlement',
      '-' + bucketBUsed.toFixed(2) + ' K (B) | -' + bucketAUsedKine.toFixed(2) + ' K (A)',
      { orderId, skuCode, bucketBUsed, bucketAUsedKine, inrDue }
    );

    // Sync to Google Sheet -> Service_Orders tab (real vaults only)
    if (!state.isSandbox) {
      syncToGoogleSheet('Service_Orders', [
        block.utc,
        orderId,
        state.nodeIndex,
        skuCode,
        bucketBUsed,
        bucketAUsedKine,
        inrDue,
        block.hash
      ]);
    }

    saveState(state);
    return { orderId, skuCode, bucketBUsed, bucketAUsed: bucketAUsedKine, inrDue };
  }

  async function startSandboxSession() {
    const sampleState = {
      version: 'KUTS-REV-8.2',
      isSandbox: true,
      holderName: 'Demo Subscriber (KUTS Preview)',
      nodeIndex: '01-01-01-01-01-99',
      tierCode: 'SUB-01',
      tierName: 'Basic (Individual)',
      fxFloorRate: 173.40,
      activatedAtUtc: new Date().toISOString(),
      simulatedExtraDays: 39,
      bucketAFlux: 199,
      bucketBSpentKine: 0,
      maxAssets: 20,
      portfolioCapKine: 200.0,
      redeemedVouchers: ['SANDBOX-SUB01-DEMO'],
      boundSubscribers: ['01-01-01-01-01-11', '01-01-01-01-01-12'],
      assets: [
        {
          kutsAssetId: '05:' + computeKutsTimestamp(new Date(), 'THR', 1),
          title: 'Commercial Solar Dehydrator Unit (Sample)',
          serialOrDocRef: 'INV-THR-2025-884',
          categoryCode: '05',
          categoryName: 'Industrial Machinery, Tools & Manufacturing',
          depClass: 'DC-C',
          grossInr: 25000,
          netInr: 19125,
          purchaseYear: 2025,
          condition: 'GOOD',
          verificationTier: 'DOCUMENT-HASHED',
          documentHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          grossKine: 110.2941,
          governanceSplitKine: 3.3088,
          netKineMinted: 106.9853,
          unlockedKine: 2.6746,
          registeredAtUtc: new Date().toISOString(),
          status: 'ACTIVE',
          fingerprint: 'sample-sandbox-asset-001'
        }
      ],
      blocks: []
    };

    await appendBlock(
      sampleState,
      'SANDBOX_INITIALIZED',
      'Loaded SUB-01 Sandbox Preview with 1 sample asset & 1 completed 39-day epoch (2.5% unlocked)',
      '+199 Flux (A) | +106.99 K (B)',
      { mode: 'SANDBOX' }
    );

    syncToGoogleSheet('Visitor_Minter_Log', [
      new Date().toISOString(),
      'SANDBOX_STARTED',
      'index.html',
      '01-01-01-01-01-99',
      'Visitor launched interactive SUB-01 sandbox preview',
      localStorage.getItem('kinepool_lang') || 'en'
    ]);

    return saveState(sampleState);
  }

  function exitSandboxSession() {
    sessionStorage.removeItem(SANDBOX_KEY);
  }

  async function advanceSandboxEpoch() {
    const state = getActiveState();
    if (!state || !state.isSandbox) return null;
    state.simulatedExtraDays = (state.simulatedExtraDays || 0) + 39;
    computeVestingMetrics(state);
    await appendBlock(
      state,
      'EPOCH_SIMULATED',
      'Simulated +39 Days (1 Expanse-Epoch) • Unlocked additional 2.5% Bucket B Kine',
      'Unlocked: ' + state.bucketBUnlockedKine.toFixed(2) + ' K',
      { completedEpochs: state.completedEpochs }
    );
    return saveState(state);
  }

  function exportVaultSnapshot() {
    const state = getActiveState();
    if (!state) {
      alert('No active subscriber vault to export.');
      return;
    }
    if (state.isSandbox) {
      alert('Official .kinepool.json ledger export is disabled in Sandbox Preview Mode. Activate a real THRINC000 voucher first.');
      return;
    }
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kinepool-vault-' + state.nodeIndex + '.kinepool.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function importVaultSnapshot(jsonText) {
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (e) {
      throw new Error('Invalid JSON file. Please select a valid .kinepool.json vault backup.');
    }
    if (!parsed || parsed.version !== 'KUTS-REV-8.2' || !parsed.nodeIndex || !Array.isArray(parsed.blocks)) {
      throw new Error('Unrecognized vault schema. Only KUTS-REV-8.2 snapshots are supported.');
    }
    for (let i = 0; i < parsed.blocks.length; i++) {
      const blk = parsed.blocks[i];
      const expectedPrev = i === 0
        ? '0000000000000000000000000000000000000000000000000000000000000000'
        : parsed.blocks[i - 1].hash;
      if (blk.prevHash !== expectedPrev) {
        throw new Error('Ledger Integrity Alert: Hash chain broken at Block #' + blk.index + '.');
      }
      const verifyObj = {
        index: blk.index,
        utc: blk.utc,
        kutsTs: blk.kutsTs,
        type: blk.type,
        summary: blk.summary,
        deltaDisplay: blk.deltaDisplay,
        payload: blk.payload,
        prevHash: blk.prevHash
      };
      const recomputed = await sha256Hex(verifyObj);
      if (recomputed !== blk.hash) {
        throw new Error('Ledger Integrity Alert: Tampered block digest detected at Block #' + blk.index + '.');
      }
    }
    parsed.isSandbox = false;
    sessionStorage.removeItem(SANDBOX_KEY);
    return saveState(parsed);
  }

  function clearActiveSession() {
    sessionStorage.removeItem(SANDBOX_KEY);
    localStorage.removeItem(STORAGE_KEY);
  }

  async function mintAdminVoucher({ passphrase, kind, tierCode, fluxCredit, fxFloorRate, recipientNote }) {
    if (!passphrase || passphrase.length < 4) {
      throw new Error('Enter your THRINC000 Admin Passphrase (minimum 4 characters).');
    }
    const salt = Math.random().toString(36).substring(2, 8).toUpperCase();
    const rawSig = await sha256Hex(passphrase + '|' + kind + '|' + (tierCode || fluxCredit) + '|' + salt);
    const sigShort = rawSig.slice(0, 12).toUpperCase();

    if (kind === 'SUBSCRIPTION') {
      const tier = TIERS[tierCode];
      if (!tier) throw new Error('Invalid tier selected.');
      const voucherId = 'KUTS12-SUB-' + tierCode.replace('-', '') + '-' + salt + '-' + sigShort.slice(0, 8);
      const issuedAtUtc = new Date().toISOString();

      syncToGoogleSheet('Visitor_Minter_Log', [
        issuedAtUtc,
        'VOUCHER_MINTED',
        'SUBSCRIPTION (' + tier.code + ')',
        voucherId,
        'Fee: ₹' + tier.feeInr + ' | Bucket A: ' + tier.bucketAFlux + ' Flux | Ref: ' + (recipientNote || 'N/A'),
        localStorage.getItem('kinepool_lang') || 'en'
      ]);

      return {
        issuer: 'THRINC000',
        category: '12',
        kind: 'SUBSCRIPTION',
        voucherId: voucherId,
        tierCode: tier.code,
        tierName: tier.name,
        feeInr: tier.feeInr,
        bucketAFlux: tier.bucketAFlux,
        fxFloorRate: Number(fxFloorRate) || 173.40,
        recipientNote: recipientNote || '',
        issuedAtUtc: issuedAtUtc,
        signature: sigShort
      };
    }

    const flux = parseInt(fluxCredit, 10);
    if (isNaN(flux) || flux <= 0) throw new Error('Enter a valid positive Flux credit amount.');
    const voucherId = 'KUTS12-TOPUP-' + flux + '-' + salt + '-' + sigShort.slice(0, 8);
    const issuedAtUtc = new Date().toISOString();

    syncToGoogleSheet('Visitor_Minter_Log', [
      issuedAtUtc,
      'VOUCHER_MINTED',
      'TOPUP (' + flux + ' Flux)',
      voucherId,
      'Bucket A Credit: ' + flux + ' Flux | Ref: ' + (recipientNote || 'N/A'),
      localStorage.getItem('kinepool_lang') || 'en'
    ]);

    return {
      issuer: 'THRINC000',
      category: '12',
      kind: 'TOPUP',
      voucherId: voucherId,
      fluxCredit: flux,
      recipientNote: recipientNote || '',
      issuedAtUtc: issuedAtUtc,
      signature: sigShort
    };
  }

  // Log unique page visits once per browser session
  function logPageVisit() {
    try {
      const page = (window.location.pathname.split('/').pop() || 'index.html');
      const visitKey = 'kinepool_visited_' + page;
      if (sessionStorage.getItem(visitKey)) return;
      sessionStorage.setItem(visitKey, '1');
      const state = getActiveState();
      syncToGoogleSheet('Visitor_Minter_Log', [
        new Date().toISOString(),
        'PAGE_VISIT',
        page,
        state ? state.nodeIndex : 'GUEST',
        document.referrer ? 'Ref: ' + document.referrer.slice(0, 120) : 'Direct / Bookmark',
        localStorage.getItem('kinepool_lang') || 'en'
      ]);
    } catch (e) {}
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', logPageVisit);
    } else {
      logPageVisit();
    }
  }

  global.KinepoolEngine = {
    TIERS,
    CATEGORIES,
    VERIFICATION_WEIGHTS,
    CONDITION_FACTORS,
    sha256Hex,
    computeKutsTimestamp,
    getActiveState,
    saveState,
    activateSubscriptionVoucher,
    redeemTopupOrUpgradeVoucher,
    calculateAssetValuation,
    registerAsset,
    deregisterAsset,
    redeemPinaleafService,
    startSandboxSession,
    exitSandboxSession,
    advanceSandboxEpoch,
    exportVaultSnapshot,
    importVaultSnapshot,
    clearActiveSession,
    mintAdminVoucher
  };
})(window);
