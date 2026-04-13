const state = {
  adminKey: localStorage.getItem('portfolio_admin_key') || '',
  currentTab: 'projects',
  projects: [],
  products: [],
  testimonials: [],
};

function byId(id) {
  return document.getElementById(id);
}

function setStatus(message, isError = false) {
  const el = byId('status');
  el.textContent = message || '';
  el.style.color = isError ? '#fca5a5' : '#86efac';
}

function parseCsv(value = '') {
  return value
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

async function adminFetch(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'x-admin-key': state.adminKey,
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.error || 'Request failed');
  }
  return result;
}

function bindTabs() {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      state.currentTab = tab;
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab').forEach((panel) => panel.classList.remove('active'));
      btn.classList.add('active');
      byId(`tab-${tab}`).classList.add('active');
    });
  });
}

function fillProjectForm(project = null) {
  byId('project-id').value = project?.id || '';
  byId('project-title').value = project?.title || '';
  byId('project-description').value = project?.description || '';
  byId('project-image-url').value = project?.image_url || '';
  byId('project-image-alt').value = project?.image_alt || '';
  byId('project-icon-class').value = project?.icon_class || '';
  byId('project-tags').value = (project?.tags || []).join(', ');
  byId('project-url').value = project?.project_url || '#';
  byId('project-featured').checked = Boolean(project?.is_featured ?? true);
  byId('project-sort-order').value = String(project?.sort_order ?? 0);
}

function fillProductForm(product = null) {
  byId('product-id').value = product?.id || '';
  byId('product-title').value = product?.title || '';
  byId('product-description').value = product?.description || '';
  byId('product-image-url').value = product?.image_url || '';
  byId('product-image-alt').value = product?.image_alt || '';
  byId('product-icon-class').value = product?.icon_class || '';
  byId('product-tags').value = (product?.tags || []).join(', ');
  byId('product-categories').value = (product?.categories || []).join(', ');
  byId('product-badge-text').value = product?.badge_text || '';
  byId('product-active').checked = Boolean(product?.is_active ?? true);
  byId('product-sort-order').value = String(product?.sort_order ?? 0);
}

function fillTestimonialForm(testimonial = null) {
  byId('testimonial-id').value = testimonial?.id || '';
  byId('testimonial-quote').value = testimonial?.quote || '';
  byId('testimonial-name').value = testimonial?.name || '';
  byId('testimonial-role').value = testimonial?.role || '';
  byId('testimonial-avatar-url').value = testimonial?.avatar_url || '';
  byId('testimonial-avatar-alt').value = testimonial?.avatar_alt || '';
  byId('testimonial-active').checked = Boolean(testimonial?.is_active ?? true);
  byId('testimonial-sort-order').value = String(testimonial?.sort_order ?? 0);
}

function renderProjects() {
  const tbody = byId('projects-table-body');
  tbody.innerHTML = state.projects.map((project) => `
    <tr>
      <td>${project.title}</td>
      <td>${project.sort_order}</td>
      <td>${project.is_featured ? 'Yes' : 'No'}</td>
      <td class="actions">
        <button class="secondary" data-action="edit-project" data-id="${project.id}">Edit</button>
        <button class="danger" data-action="delete-project" data-id="${project.id}">Delete</button>
      </td>
    </tr>
  `).join('');
}

function renderProducts() {
  const tbody = byId('products-table-body');
  tbody.innerHTML = state.products.map((product) => `
    <tr>
      <td>${product.title}</td>
      <td>${product.sort_order}</td>
      <td>${product.is_active ? 'Yes' : 'No'}</td>
      <td class="actions">
        <button class="secondary" data-action="edit-product" data-id="${product.id}">Edit</button>
        <button class="danger" data-action="delete-product" data-id="${product.id}">Delete</button>
      </td>
    </tr>
  `).join('');
}

function renderTestimonials() {
  const tbody = byId('testimonials-table-body');
  tbody.innerHTML = state.testimonials.map((testimonial) => `
    <tr>
      <td>${testimonial.name}</td>
      <td>${testimonial.sort_order}</td>
      <td>${testimonial.is_active ? 'Yes' : 'No'}</td>
      <td class="actions">
        <button class="secondary" data-action="edit-testimonial" data-id="${testimonial.id}">Edit</button>
        <button class="danger" data-action="delete-testimonial" data-id="${testimonial.id}">Delete</button>
      </td>
    </tr>
  `).join('');
}

async function loadAllData() {
  const [projectsRes, productsRes, testimonialsRes] = await Promise.all([
    adminFetch('/api/admin/projects'),
    adminFetch('/api/admin/products'),
    adminFetch('/api/admin/testimonials'),
  ]);

  state.projects = projectsRes.projects || [];
  state.products = productsRes.products || [];
  state.testimonials = testimonialsRes.testimonials || [];

  renderProjects();
  renderProducts();
  renderTestimonials();
}

async function handleProjectSubmit(e) {
  e.preventDefault();
  const id = byId('project-id').value.trim();
  const payload = {
    title: byId('project-title').value,
    description: byId('project-description').value,
    image_url: byId('project-image-url').value,
    image_alt: byId('project-image-alt').value,
    icon_class: byId('project-icon-class').value,
    tags: parseCsv(byId('project-tags').value),
    project_url: byId('project-url').value,
    is_featured: byId('project-featured').checked,
    sort_order: Number.parseInt(byId('project-sort-order').value || '0', 10),
  };

  if (id) {
    await adminFetch(`/api/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    setStatus('Project updated.');
  } else {
    await adminFetch('/api/admin/projects', { method: 'POST', body: JSON.stringify(payload) });
    setStatus('Project created.');
  }

  fillProjectForm(null);
  await loadAllData();
}

async function handleProductSubmit(e) {
  e.preventDefault();
  const id = byId('product-id').value.trim();
  const payload = {
    title: byId('product-title').value,
    description: byId('product-description').value,
    image_url: byId('product-image-url').value,
    image_alt: byId('product-image-alt').value,
    icon_class: byId('product-icon-class').value,
    tags: parseCsv(byId('product-tags').value),
    categories: parseCsv(byId('product-categories').value),
    badge_text: byId('product-badge-text').value,
    is_active: byId('product-active').checked,
    sort_order: Number.parseInt(byId('product-sort-order').value || '0', 10),
  };

  if (id) {
    await adminFetch(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    setStatus('Product updated.');
  } else {
    await adminFetch('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) });
    setStatus('Product created.');
  }

  fillProductForm(null);
  await loadAllData();
}

async function handleTestimonialSubmit(e) {
  e.preventDefault();
  const id = byId('testimonial-id').value.trim();
  const payload = {
    quote: byId('testimonial-quote').value,
    name: byId('testimonial-name').value,
    role: byId('testimonial-role').value,
    avatar_url: byId('testimonial-avatar-url').value,
    avatar_alt: byId('testimonial-avatar-alt').value,
    is_active: byId('testimonial-active').checked,
    sort_order: Number.parseInt(byId('testimonial-sort-order').value || '0', 10),
  };

  if (id) {
    await adminFetch(`/api/admin/testimonials/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    setStatus('Testimonial updated.');
  } else {
    await adminFetch('/api/admin/testimonials', { method: 'POST', body: JSON.stringify(payload) });
    setStatus('Testimonial created.');
  }

  fillTestimonialForm(null);
  await loadAllData();
}

function bindTableActions() {
  document.addEventListener('click', async (e) => {
    const button = e.target.closest('button[data-action]');
    if (!button) return;

    const { action, id } = button.dataset;

    try {
      if (action === 'edit-project') {
        fillProjectForm(state.projects.find((p) => p.id === id) || null);
      }
      if (action === 'delete-project') {
        if (!window.confirm('Delete this project?')) return;
        await adminFetch(`/api/admin/projects/${id}`, { method: 'DELETE' });
        await loadAllData();
      }

      if (action === 'edit-product') {
        fillProductForm(state.products.find((p) => p.id === id) || null);
      }
      if (action === 'delete-product') {
        if (!window.confirm('Delete this product?')) return;
        await adminFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
        await loadAllData();
      }

      if (action === 'edit-testimonial') {
        fillTestimonialForm(state.testimonials.find((t) => t.id === id) || null);
      }
      if (action === 'delete-testimonial') {
        if (!window.confirm('Delete this testimonial?')) return;
        await adminFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
        await loadAllData();
      }
    } catch (error) {
      setStatus(error.message, true);
    }
  });
}

async function connectAdmin() {
  state.adminKey = byId('admin-key').value.trim();
  localStorage.setItem('portfolio_admin_key', state.adminKey);

  try {
    await loadAllData();
    setStatus('Connected.');
  } catch (error) {
    setStatus(error.message, true);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  byId('admin-key').value = state.adminKey;
  bindTabs();
  bindTableActions();

  byId('connect-btn').addEventListener('click', connectAdmin);
  byId('project-form').addEventListener('submit', (e) => handleProjectSubmit(e).catch((err) => setStatus(err.message, true)));
  byId('product-form').addEventListener('submit', (e) => handleProductSubmit(e).catch((err) => setStatus(err.message, true)));
  byId('testimonial-form').addEventListener('submit', (e) => handleTestimonialSubmit(e).catch((err) => setStatus(err.message, true)));

  byId('project-reset').addEventListener('click', () => fillProjectForm(null));
  byId('product-reset').addEventListener('click', () => fillProductForm(null));
  byId('testimonial-reset').addEventListener('click', () => fillTestimonialForm(null));

  if (state.adminKey) {
    connectAdmin().catch((error) => setStatus(error.message, true));
  }
});
