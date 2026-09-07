// Property management dashboard — protected front-end.
// No personal data lives in this file or in the page HTML. All portfolio data is
// fetched from the Railway backend API which requires the ADMIN_API_KEY header,
// mirroring how public/admin.html is secured.

const PM_API_BASE_URL = (typeof window.PM_API_BASE_URL !== 'undefined' && window.PM_API_BASE_URL)
  ? window.PM_API_BASE_URL
  : 'https://portfolio-production-d2eb.up.railway.app';

const PM_ADMIN_KEY_STORAGE = 'portfolio_admin_key';

let propertyData = [];
let unitData = [];
let tenantData = [];
let activityData = [];

const naira = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 });

function toCurrency(value) {
  return naira.format(value || 0);
}

function getPropertyById(id) {
  return propertyData.find((item) => item.id === id) || propertyData[0];
}

function getPropertyUnits(propertyId) {
  return unitData.filter((unit) => unit.propertyId === propertyId);
}

function getTenantById(id) {
  return tenantData.find((tenant) => tenant.id === id);
}

function getAdminKey() {
  return localStorage.getItem(PM_ADMIN_KEY_STORAGE) || '';
}

function setAdminKey(key) {
  localStorage.setItem(PM_ADMIN_KEY_STORAGE, key);
}

function clearAdminKey() {
  localStorage.removeItem(PM_ADMIN_KEY_STORAGE);
}

async function fetchPropertyPortfolio(adminKey) {
  const response = await fetch(`${PM_API_BASE_URL}/api/admin/property-portfolio`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-key': adminKey,
    },
  });

  if (response.status === 401 || response.status === 403) {
    throw new Error('Invalid admin key.');
  }

  if (!response.ok) {
    throw new Error('Could not load portfolio data.');
  }

  const json = await response.json();
  if (!json?.ok || !json?.data) {
    throw new Error('Could not load portfolio data.');
  }

  const data = json.data;
  propertyData = Array.isArray(data.properties) ? data.properties : [];
  unitData = Array.isArray(data.units) ? data.units : [];
  tenantData = Array.isArray(data.tenants) ? data.tenants : [];
  activityData = Array.isArray(data.activity) ? data.activity : [];
}

function getPageName() {
  return (document.body && document.body.dataset && document.body.dataset.page) || '';
}

function renderCurrentPage() {
  const page = getPageName();

  if (page === 'dashboard') renderDashboard();
  if (page === 'properties-list') renderPropertiesList();
  if (page === 'property-detail') renderPropertyDetail();
  if (page === 'units-list') renderUnitsList();
  if (page === 'tenants-list') renderTenantsList();
  if (page === 'tenant-detail') renderTenantDetail();
}


function renderDashboard() {
  const totalProperties = propertyData.length;
  const totalUnits = unitData.length;
  const occupiedUnits = unitData.filter((unit) => unit.status === 'Occupied').length;
  const vacantUnits = totalUnits - occupiedUnits;
  const expectedRent = unitData.reduce((sum, unit) => sum + Number(unit.rent || 0), 0);
  const collectedRent = tenantData.reduce((sum, tenant) => sum + Number(tenant.monthlyRent || 0), 0);
  const outstandingRent = tenantData.reduce((sum, tenant) => sum + Number(tenant.balance || 0), 0);
  const totalExpenses = 0;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };

  setText('total-properties', totalProperties);
  setText('total-units', totalUnits);
  setText('occupied-units', occupiedUnits);
  setText('vacant-units', vacantUnits);
  setText('expected-rent', toCurrency(expectedRent));
  setText('collected-rent', toCurrency(collectedRent));
  setText('outstanding-rent', toCurrency(outstandingRent));
  setText('total-expenses', toCurrency(totalExpenses));

  const occupancyRate = totalUnits ? Math.round((occupiedUnits / totalUnits) * 100) : 0;
  setText('occupancy-rate', `${occupancyRate}%`);
  setText('occupied-rate-card', occupiedUnits);
  setText('vacant-rate-card', vacantUnits);
  setText('lease-expiring', '—');

  const activityList = document.getElementById('recent-activity');
  const activityTimeline = document.getElementById('recent-activity-copy');

  if (activityList) {
    activityList.innerHTML = activityData.map((entry) => `
      <div class="list-item">
        <div class="list-main">
          <strong>${entry.text}</strong>
          <span class="list-sub">${entry.date}</span>
        </div>
        <span class="badge ${entry.variant}">${entry.variant === 'success' ? 'OK' : entry.variant === 'warning' ? 'Pending' : 'Info'}</span>
      </div>
    `).join('');
  }

  if (activityTimeline) {
    activityTimeline.innerHTML = activityData.map((entry) => `
      <div class="list-item">
        <div class="list-main">
          <strong>${entry.text}</strong>
          <span class="list-sub">${entry.date}</span>
        </div>
        <span class="badge ${entry.variant}">${entry.variant === 'success' ? 'OK' : entry.variant === 'warning' ? 'Pending' : 'Info'}</span>
      </div>
    `).join('');
  }

  const rentTable = document.getElementById('rent-overview-table');
  if (rentTable) {
    rentTable.innerHTML = tenantData.map((tenant) => {
      const unit = unitData.find((item) => item.id === tenant.unitId);
      return `
        <tr>
          <td>${tenant.firstName} ${tenant.lastName}</td>
          <td>${unit ? unit.number : 'N/A'}</td>
          <td>${tenant.leaseEnd}</td>
          <td>${toCurrency(tenant.monthlyRent)}</td>
          <td><span class="badge ${tenant.balance > 0 ? 'warning' : 'success'}">${tenant.balance > 0 ? 'Late' : 'Paid'}</span></td>
        </tr>
      `;
    }).join('');
  }
}

function renderPropertiesList() {
  const list = document.getElementById('properties-table-body');
  if (!list) return;

  list.innerHTML = propertyData.map((property) => {
    const units = getPropertyUnits(property.id);
    const occupied = units.filter((unit) => unit.status === 'Occupied').length;
    return `
      <tr>
        <td><strong>${property.name}</strong><div class="list-sub">${property.city}</div></td>
        <td>${property.type}</td>
        <td>${units.length}</td>
        <td>${occupied}</td>
        <td><span class="badge ${property.status === 'Active' ? 'success' : 'neutral'}">${property.status}</span></td>
        <td>${toCurrency(property.estimatedValue)}</td>
        <td class="table-actions">
          <button class="link-btn" onclick="window.location.href='detail.html?id=${property.id}'">View</button>
        </td>
      </tr>
    `;
  }).join('');
}

function renderPropertyDetail() {
  const params = new URLSearchParams(window.location.search);
  const propertyId = params.get('id') || propertyData[0].id;
  const property = getPropertyById(propertyId);
  const units = getPropertyUnits(property.id);
  const tenantMatches = tenantData.filter((tenant) => tenant.propertyId === property.id);

  document.getElementById('property-name').textContent = property.name;
  document.getElementById('property-status').textContent = property.status;
  document.getElementById('property-type').textContent = property.type;
  document.getElementById('property-city').textContent = `${property.city}, ${property.country}`;
  document.getElementById('property-address').textContent = property.address;
  document.getElementById('property-overview').textContent = property.description;
  document.getElementById('property-units-count').textContent = units.length;
  document.getElementById('property-occupied').textContent = units.filter((unit) => unit.status === 'Occupied').length;
  document.getElementById('property-estimated-value').textContent = toCurrency(property.estimatedValue);
  document.getElementById('property-rental-income').textContent = toCurrency(units.reduce((sum, unit) => sum + Number(unit.rent || 0), 0));

  const unitsTable = document.getElementById('detail-units-body');
  if (unitsTable) {
    unitsTable.innerHTML = units.map((unit) => `
      <tr>
        <td>${unit.number}</td>
        <td>${unit.type}</td>
        <td>${unit.status}</td>
        <td>${unit.bedrooms} bd</td>
        <td>${toCurrency(unit.rent)}</td>
      </tr>
    `).join('');
  }

  const tenantTable = document.getElementById('detail-tenants-body');
  if (tenantTable) {
    tenantTable.innerHTML = tenantMatches.map((tenant) => {
      const unit = unitData.find((item) => item.id === tenant.unitId);
      return `
        <tr>
          <td>${tenant.firstName} ${tenant.lastName}</td>
          <td>${unit ? unit.number : 'N/A'}</td>
          <td>${tenant.status}</td>
          <td>${toCurrency(tenant.monthlyRent)}</td>
        </tr>
      `;
    }).join('');
  }
}

function renderUnitsList() {
  const table = document.getElementById('units-table-body');
  if (!table) return;

  table.innerHTML = unitData.map((unit) => {
    const property = getPropertyById(unit.propertyId);
    const tenant = getTenantById(unit.tenantId);
    return `
      <tr>
        <td>${property.name}</td>
        <td>${unit.number}</td>
        <td>${unit.type}</td>
        <td>${unit.status}</td>
        <td>${tenant ? `${tenant.firstName} ${tenant.lastName}` : 'Vacant'}</td>
        <td>${toCurrency(unit.rent)}</td>
      </tr>
    `;
  }).join('');
}

function renderTenantsList() {
  const table = document.getElementById('tenants-table-body');
  if (!table) return;

  table.innerHTML = tenantData.map((tenant) => {
    const property = getPropertyById(tenant.propertyId);
    const unit = unitData.find((item) => item.id === tenant.unitId);
    return `
      <tr>
        <td>${tenant.firstName} ${tenant.lastName}</td>
        <td>${tenant.email}</td>
        <td>${property.name}</td>
        <td>${unit ? unit.number : 'N/A'}</td>
        <td><span class="badge ${tenant.balance > 0 ? 'warning' : 'success'}">${tenant.balance > 0 ? 'Pending' : 'Current'}</span></td>
        <td class="table-actions"><button class="link-btn" onclick="window.location.href='detail.html?id=${tenant.id}'">View</button></td>
      </tr>
    `;
  }).join('');
}

function renderTenantDetail() {
  const params = new URLSearchParams(window.location.search);
  const tenantId = params.get('id') || tenantData[0].id;
  const tenant = tenantData.find((item) => item.id === tenantId) || tenantData[0];
  const property = getPropertyById(tenant.propertyId);
  const unit = unitData.find((item) => item.id === tenant.unitId);

  document.getElementById('tenant-name').textContent = `${tenant.firstName} ${tenant.lastName}`;
  document.getElementById('tenant-email').textContent = tenant.email;
  document.getElementById('tenant-phone').textContent = tenant.phone;
  document.getElementById('tenant-property').textContent = property.name;
  document.getElementById('tenant-unit').textContent = unit ? unit.number : 'N/A';
  document.getElementById('tenant-rent').textContent = toCurrency(tenant.monthlyRent);
  document.getElementById('tenant-lease-end').textContent = tenant.leaseEnd;
  document.getElementById('tenant-balance').textContent = toCurrency(tenant.balance);
}

function initSidebarState() {
  const toggle = document.getElementById('menu-toggle');
  const sidebar = document.querySelector('.sidebar');
  if (!toggle || !sidebar) return;
  toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
}

let lockShown = false;

function showLockScreen(message) {
  if (lockShown) {
    const msgEl = document.getElementById('pm-lock-message');
    if (msgEl) msgEl.textContent = message || '';
    return;
  }

  lockShown = true;

  const overlay = document.createElement('div');
  overlay.id = 'pm-lock-overlay';
  overlay.style.cssText = [
    'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;',
    'background:linear-gradient(180deg,#07131f 0%,#0c1827 100%);padding:20px;',
    'font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;',
  ].join('');

  overlay.innerHTML = `
    <div style="width:100%;max-width:400px;background:#0d1b2b;border:1px solid rgba(148,163,184,0.18);border-radius:20px;padding:28px;box-shadow:0 18px 40px rgba(5,12,18,0.32);">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
        <div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#6ed8ff,#8b5cf6);color:#07131f;display:grid;place-items:center;font-weight:800;">A</div>
        <div>
          <div style="font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#edf5ff;">Alfaruuki</div>
          <div style="font-size:0.72rem;color:#a4bbd5;">Property Ops · Private</div>
        </div>
      </div>
      <h1 style="margin:0 0 6px;font-size:1.35rem;color:#edf5ff;">Restricted area</h1>
      <p style="margin:0 0 18px;color:#a4bbd5;font-size:0.9rem;line-height:1.6;">Enter your portfolio admin key to view the dashboard.</p>
      <label for="pm-lock-key" style="display:block;color:#a4bbd5;font-size:0.8rem;margin-bottom:6px;">Admin key</label>
      <input id="pm-lock-key" type="password" autocomplete="off" spellcheck="false" placeholder="Enter ADMIN_API_KEY"
        style="width:100%;padding:12px 14px;border-radius:12px;border:1px solid rgba(148,163,184,0.28);background:#102236;color:#edf5ff;font-size:0.95rem;outline:none;box-sizing:border-box;margin-bottom:12px;" />
      <p id="pm-lock-message" style="margin:0 0 12px;color:#f87171;font-size:0.85rem;min-height:1.1em;">${message || ''}</p>
      <button id="pm-lock-submit" type="button"
        style="width:100%;padding:13px;border:0;border-radius:999px;background:linear-gradient(135deg,#6ed8ff,#3db5ff);color:#041721;font-weight:800;font-size:0.95rem;cursor:pointer;">Unlock dashboard</button>
    </div>
  `;

  document.body.appendChild(overlay);

  const input = overlay.querySelector('#pm-lock-key');
  const submit = overlay.querySelector('#pm-lock-submit');
  const messageEl = overlay.querySelector('#pm-lock-message');

  async function attemptUnlock() {
    const key = (input.value || '').trim();
    if (!key) {
      messageEl.textContent = 'Please enter your admin key.';
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Unlocking…';
    messageEl.textContent = '';

    try {
      await fetchPropertyPortfolio(key);
      setAdminKey(key);
      hideLockScreen();
      renderCurrentPage();
    } catch (error) {
      messageEl.textContent = error.message || 'Invalid admin key.';
      submit.disabled = false;
      submit.textContent = 'Unlock dashboard';
    }
  }

  submit.addEventListener('click', attemptUnlock);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') attemptUnlock();
  });

  setTimeout(() => input.focus(), 50);
}

function hideLockScreen() {
  const overlay = document.getElementById('pm-lock-overlay');
  if (overlay) overlay.remove();
  lockShown = false;
}

window.addEventListener('DOMContentLoaded', () => {
  initSidebarState();

  const storedKey = getAdminKey();
  if (!storedKey) {
    showLockScreen();
    return;
  }

  fetchPropertyPortfolio(storedKey)
    .then(() => {
      hideLockScreen();
      renderCurrentPage();
    })
    .catch((error) => {
      clearAdminKey();
      showLockScreen(error.message || 'Invalid or expired admin key.');
    });
});
