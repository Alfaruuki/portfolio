const propertyData = [
  {
    id: 'prop-001',
    name: 'Cedar Heights Residences',
    type: 'Apartment Complex',
    address: '12 Lekki Phase 1',
    city: 'Lagos',
    postalCode: '101233',
    country: 'Nigeria',
    description: 'Premium apartment community facing a landscaped courtyard with concierge and rooftop lounge.',
    unitsTotal: 18,
    purchaseDate: '2020-03-12',
    purchasePrice: 320000000,
    estimatedValue: 480000000,
    status: 'Active',
    notes: 'Strong occupancy in premium units. Long-term tenants are in place.'
  },
  {
    id: 'prop-002',
    name: 'Harbor Point',
    type: 'Commercial Tower',
    address: '24 Victoria Island Road',
    city: 'Lagos',
    postalCode: '101241',
    country: 'Nigeria',
    description: 'Mixed-use commercial tower with offices and retail spaces serving tech and finance tenants.',
    unitsTotal: 9,
    purchaseDate: '2018-09-04',
    purchasePrice: 540000000,
    estimatedValue: 720000000,
    status: 'Active',
    notes: 'Retail occupancy is seasonally variable, but office demand remains stable.'
  },
  {
    id: 'prop-003',
    name: 'North Ridge Suites',
    type: 'Townhouses',
    address: '8 Gwarinpa Crescent',
    city: 'Abuja',
    postalCode: '900211',
    country: 'Nigeria',
    description: 'High-demand family townhouses with low vacancy and dedicated service spaces.',
    unitsTotal: 12,
    purchaseDate: '2021-01-21',
    purchasePrice: 210000000,
    estimatedValue: 295000000,
    status: 'Renovation',
    notes: 'Roof and plumbing works underway on units 4A-6C.'
  }
];

const unitData = [
  { id: 'unit-001', propertyId: 'prop-001', number: '2B', floor: '2', type: '2 Bedroom', bedrooms: 2, bathrooms: 2, size: 1200, rent: 175000, status: 'Occupied', tenantId: 'tenant-001' },
  { id: 'unit-002', propertyId: 'prop-001', number: '1A', floor: '1', type: '1 Bedroom', bedrooms: 1, bathrooms: 1, size: 850, rent: 120000, status: 'Occupied', tenantId: 'tenant-002' },
  { id: 'unit-003', propertyId: 'prop-001', number: '3C', floor: '3', type: '3 Bedroom', bedrooms: 3, bathrooms: 2, size: 1550, rent: 220000, status: 'Vacant' },
  { id: 'unit-004', propertyId: 'prop-002', number: '12', floor: '12', type: 'Office Suite', bedrooms: 0, bathrooms: 1, size: 720, rent: 380000, status: 'Occupied', tenantId: 'tenant-003' },
  { id: 'unit-005', propertyId: 'prop-002', number: '08', floor: '8', type: 'Office Suite', bedrooms: 0, bathrooms: 1, size: 660, rent: 330000, status: 'Vacant' },
  { id: 'unit-006', propertyId: 'prop-003', number: '4A', floor: '4', type: 'Townhouse', bedrooms: 3, bathrooms: 3, size: 1740, rent: 260000, status: 'Maintenance' }
];

const tenantData = [
  { id: 'tenant-001', firstName: 'John', lastName: 'Smith', email: 'john.smith@email.com', phone: '+234 801 223 4455', status: 'Active', propertyId: 'prop-001', unitId: 'unit-001', monthlyRent: 175000, leaseEnd: '2027-09-30', balance: 0 },
  { id: 'tenant-002', firstName: 'Sarah', lastName: 'Ali', email: 'sarah.ali@email.com', phone: '+234 701 778 9011', status: 'Active', propertyId: 'prop-001', unitId: 'unit-002', monthlyRent: 120000, leaseEnd: '2026-12-01', balance: 240000 },
  { id: 'tenant-003', firstName: 'Musa', lastName: 'Okafor', email: 'musa.okafor@company.com', phone: '+234 815 667 3310', status: 'Active', propertyId: 'prop-002', unitId: 'unit-004', monthlyRent: 380000, leaseEnd: '2027-02-14', balance: 0 }
];

const activityData = [
  { text: 'John Smith paid ₦175,000', date: 'Today, 9:30 AM', variant: 'success' },
  { text: 'Expense added for Cedar Heights maintenance', date: 'Today, 8:00 AM', variant: 'neutral' },
  { text: 'Lease renewed for Sarah Ali', date: 'Yesterday', variant: 'success' },
  { text: 'Maintenance request completed: Unit 2B water heater', date: '2 days ago', variant: 'warning' }
];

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

function renderDashboard() {
  const totalProperties = propertyData.length;
  const totalUnits = unitData.length;
  const occupiedUnits = unitData.filter((unit) => unit.status === 'Occupied').length;
  const vacantUnits = totalUnits - occupiedUnits;
  const expectedRent = unitData.reduce((sum, unit) => sum + Number(unit.rent || 0), 0);
  const collectedRent = tenantData.reduce((sum, tenant) => sum + Number(tenant.monthlyRent || 0), 0);
  const outstandingRent = tenantData.reduce((sum, tenant) => sum + Number(tenant.balance || 0), 0);
  const totalExpenses = 8420000;

  document.getElementById('total-properties').textContent = totalProperties;
  document.getElementById('total-units').textContent = totalUnits;
  document.getElementById('occupied-units').textContent = occupiedUnits;
  document.getElementById('vacant-units').textContent = vacantUnits;
  document.getElementById('expected-rent').textContent = toCurrency(expectedRent);
  document.getElementById('collected-rent').textContent = toCurrency(collectedRent);
  document.getElementById('outstanding-rent').textContent = toCurrency(outstandingRent);
  document.getElementById('total-expenses').textContent = toCurrency(totalExpenses);

  const occupancyRate = Math.round((occupiedUnits / totalUnits) * 100);
  document.getElementById('occupancy-rate').textContent = `${occupancyRate}%`;
  document.getElementById('occupied-rate-card').textContent = occupiedUnits;
  document.getElementById('vacant-rate-card').textContent = vacantUnits;
  document.getElementById('lease-expiring').textContent = '3 leases expiring in 90 days';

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

window.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  initSidebarState();

  if (page === 'dashboard') renderDashboard();
  if (page === 'properties-list') renderPropertiesList();
  if (page === 'property-detail') renderPropertyDetail();
  if (page === 'units-list') renderUnitsList();
  if (page === 'tenants-list') renderTenantsList();
  if (page === 'tenant-detail') renderTenantDetail();
});
