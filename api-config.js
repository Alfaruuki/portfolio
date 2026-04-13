// API configuration
// Always target Railway backend (including local browser testing)
const API_BASE_URL = 'https://portfolio-production-d2eb.up.railway.app';

const countryToPhoneCode = {
  US: '+1', CA: '+1', MX: '+1', JM: '+1', BB: '+1', PR: '+1',
  GB: '+44', IE: '+353', IN: '+91', CN: '+86', JP: '+81',
  DE: '+49', FR: '+33', IT: '+39', ES: '+34', AU: '+61',
  BR: '+55', NG: '+234', ZA: '+27', SA: '+966', AE: '+971',
  MY: '+60', SG: '+65', KR: '+82', TH: '+66', PK: '+92',
  BD: '+880', VN: '+84', ID: '+62', PH: '+63', TR: '+90',
  NO: '+47', SE: '+46', DK: '+45', CH: '+41', AT: '+43',
  NL: '+31', BE: '+32', FI: '+358', PL: '+48', GR: '+30',
  HU: '+36', CZ: '+420', SK: '+421', RO: '+40', BG: '+359',
  HR: '+385', SI: '+386', VA: '+39', SV: '+503', HN: '+504',
  NI: '+505', CR: '+506', PA: '+507', PM: '+508', HT: '+509'
};

function getCountryCodeSelects() {
  return Array.from(document.querySelectorAll('select[name="country_code"], #country_code_input'));
}

function applyPhoneCode(phoneCode) {
  if (!phoneCode) return false;
  const selects = getCountryCodeSelects();
  if (!selects.length) return false;

  let applied = false;
  selects.forEach((select) => {
    const hasOption = Array.from(select.options).some((opt) => opt.value === phoneCode);
    if (hasOption) {
      select.value = phoneCode;
      applied = true;
    }
  });

  return applied;
}

function inferCountryFromBrowser() {
  const locale = navigator.language || '';
  const localeRegion = locale.includes('-') ? locale.split('-').pop() : '';
  if (localeRegion && countryToPhoneCode[localeRegion.toUpperCase()]) {
    return localeRegion.toUpperCase();
  }

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (tz.includes('Lagos')) return 'NG';
  if (tz.includes('London')) return 'GB';
  if (tz.includes('Kolkata')) return 'IN';
  if (tz.includes('New_York') || tz.includes('Los_Angeles')) return 'US';

  return null;
}

async function detectCountryFromIp() {
  const providers = [
    'https://ipapi.co/json/',
    'https://ipwho.is/'
  ];

  for (const url of providers) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) continue;
      const data = await res.json();
      const cc = (data.country_code || data.country || '').toString().toUpperCase();
      if (cc && countryToPhoneCode[cc]) return cc;
    } catch (_err) {
      // try next provider
    }
  }

  return null;
}

// Auto-detect country code and set it as default
async function autoDetectCountry() {
  if (!getCountryCodeSelects().length) return;

  const browserCountry = inferCountryFromBrowser();
  if (browserCountry && applyPhoneCode(countryToPhoneCode[browserCountry])) return;

  const ipCountry = await detectCountryFromIp();
  if (ipCountry) {
    applyPhoneCode(countryToPhoneCode[ipCountry]);
  }
}

// Run on page load
document.addEventListener('DOMContentLoaded', autoDetectCountry);

