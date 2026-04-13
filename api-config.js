// API configuration
// Always target Railway backend (including local browser testing)
const API_BASE_URL = 'https://portfolio-production-d2eb.up.railway.app';

// Auto-detect country code and set it as default
async function autoDetectCountry() {
  const countryCodeSelect = document.getElementById('country_code_input');
  if (!countryCodeSelect) return;

  try {
    // Fetch IP geolocation data
    const response = await fetch('https://ipapi.co/json/');
    const data = await response.json();
    const countryCode = data.country_code; // e.g., 'US', 'NG', 'GB'
    
    // Map country codes to phone codes with exact option matching
    const countryToPhoneCode = {
      'US': '+1', 'CA': '+1', 'MX': '+1', 'JM': '+1', 'BB': '+1', 'PR': '+1',
      'GB': '+44', 'IE': '+353', 'IN': '+91', 'CN': '+86', 'JP': '+81',
      'DE': '+49', 'FR': '+33', 'IT': '+39', 'ES': '+34', 'AU': '+61',
      'BR': '+55', 'NG': '+234', 'ZA': '+27', 'SA': '+966', 'AE': '+971',
      'MY': '+60', 'SG': '+65', 'KR': '+82', 'TH': '+66', 'PK': '+92',
      'BD': '+880', 'VN': '+84', 'ID': '+62', 'PH': '+63', 'TR': '+90',
      'NO': '+47', 'SE': '+46', 'DK': '+45', 'CH': '+41', 'AT': '+43',
      'NL': '+31', 'BE': '+32', 'FI': '+358', 'PL': '+48', 'GR': '+30',
      'HU': '+36', 'CZ': '+420', 'SK': '+421', 'RO': '+40', 'BG': '+359',
      'HR': '+385', 'SI': '+386', 'VA': '+39', 'SV': '+503', 'HN': '+504',
      'NI': '+505', 'CR': '+506', 'PA': '+507', 'PM': '+508', 'HT': '+509'
    };

    const phoneCode = countryToPhoneCode[countryCode];
    if (phoneCode) {
      // Find and select the matching option
      const option = Array.from(countryCodeSelect.options).find(opt => opt.value === phoneCode);
      if (option) {
        countryCodeSelect.value = phoneCode;
      }
    }
  } catch (error) {
    console.log('Could not auto-detect country:', error.message);
    // Silently fail - user can manually select
  }
}

// Run on page load
document.addEventListener('DOMContentLoaded', autoDetectCountry);

