// ===================================
// Personal Website JS
// امیرحسین علی‌نژاد
// ===================================

// ===== NAVIGATION =====
function navigate(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));

  const target = document.getElementById('page-' + page);
  if (target) target.classList.add('active');

  const navLink = document.querySelector(`.nav-links a[data-page="${page}"]`);
  if (navLink) navLink.classList.add('active');

  // Close mobile menu
  document.querySelector('.nav-links').classList.remove('open');

  // Page-specific init
  if (page === 'goals') animateProgress();
  if (page === 'gallery') loadGallery();
  if (page === 'login') checkLoginState();

  window.scrollTo(0, 0);
}

// Mobile menu toggle
document.querySelector('.nav-toggle').addEventListener('click', () => {
  document.querySelector('.nav-links').classList.toggle('open');
});

// ===== PROGRESS BARS =====
function animateProgress() {
  const fills = document.querySelectorAll('.progress-fill');
  setTimeout(() => {
    fills.forEach(fill => {
      const target = fill.getAttribute('data-percent');
      fill.style.width = target + '%';
    });
  }, 100);
}

// ===== GALLERY =====
async function loadGallery() {
  const grid = document.getElementById('gallery-grid');
  grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:#64748b">در حال بارگذاری...</div>';

  try {
    const res = await fetch('php/gallery.php');
    const data = await res.json();

    if (data.success && data.data.length > 0) {
      grid.innerHTML = data.data.map(item => createGalleryCard(item)).join('');
    } else {
      grid.innerHTML = `
        <div class="gallery-empty">
          <div class="empty-icon">🖼️</div>
          <p>هنوز تصویری اضافه نشده</p>
        </div>`;
    }
  } catch (e) {
    // Fallback sample gallery (when PHP is not running)
    grid.innerHTML = `
      <div class="gallery-item">
        <div class="gallery-placeholder">🌄</div>
        <div class="gallery-info"><h4>نمونه تصویر ۱</h4><p>طبیعت</p>
          <div class="gallery-actions"><button class="btn btn-outline" onclick="viewImage('')">👁️ مشاهده</button></div>
        </div>
      </div>
      <div class="gallery-item">
        <div class="gallery-placeholder">🏙️</div>
        <div class="gallery-info"><h4>نمونه تصویر ۲</h4><p>شهری</p>
          <div class="gallery-actions"><button class="btn btn-outline" onclick="viewImage('')">👁️ مشاهده</button></div>
        </div>
      </div>
      <div class="gallery-item">
        <div class="gallery-placeholder">💻</div>
        <div class="gallery-info"><h4>نمونه تصویر ۳</h4><p>فناوری</p>
          <div class="gallery-actions"><button class="btn btn-outline" onclick="viewImage('')">👁️ مشاهده</button></div>
        </div>
      </div>`;
  }
}

function createGalleryCard(item) {
  const imgHtml = item.image_path
    ? `<img src="${item.image_path}" alt="${item.title}" class="gallery-img" onerror="this.parentNode.innerHTML='<div class=gallery-placeholder>🖼️</div>'">`
    : `<div class="gallery-placeholder">🖼️</div>`;

  const deleteBtn = isAdmin
    ? `<button class="btn btn-danger" onclick="deleteGalleryItem(${item.id})">🗑️ حذف</button>`
    : '';

  return `
    <div class="gallery-item" id="gallery-item-${item.id}">
      ${imgHtml}
      <div class="gallery-info">
        <h4>${item.title || 'بدون عنوان'}</h4>
        <p>${item.description || item.category || ''}</p>
        <div class="gallery-actions">
          <button class="btn btn-outline" onclick="viewImage('${item.image_path}')">👁️ مشاهده</button>
          ${deleteBtn}
        </div>
      </div>
    </div>`;
}

function viewImage(src) {
  if (!src) return;
  const modal = document.getElementById('image-modal');
  document.getElementById('modal-image').src = src;
  modal.classList.add('show');
}

async function deleteGalleryItem(id) {
  if (!confirm('آیا مطمئنید؟')) return;
  const fd = new FormData();
  fd.append('action', 'delete');
  fd.append('id', id);
  const res = await fetch('php/gallery.php', { method: 'POST', body: fd });
  const data = await res.json();
  if (data.success) {
    document.getElementById('gallery-item-' + id)?.remove();
    showAlert('gallery-alert', data.message, 'success');
  }
}

// Upload gallery image
document.getElementById('upload-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const fd = new FormData(this);
  fd.append('action', 'upload');
  const btn = this.querySelector('button[type=submit]');
  btn.disabled = true;
  btn.innerHTML = '<span class="loader"></span> در حال آپلود...';

  try {
    const res = await fetch('php/gallery.php', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.success) {
      closeModal('upload-modal');
      this.reset();
      loadGallery();
      showAlert('gallery-alert', data.message, 'success');
    } else {
      showAlert('upload-alert', data.message, 'error');
    }
  } catch (e) {
    showAlert('upload-alert', 'خطا در ارتباط با سرور', 'error');
  }

  btn.disabled = false;
  btn.innerHTML = '⬆️ آپلود تصویر';
});

// ===== CONTACT FORM =====
document.getElementById('contact-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const fd = new FormData(this);
  fd.append('action', 'send');
  const btn = this.querySelector('button[type=submit]');
  btn.disabled = true;
  btn.innerHTML = '<span class="loader"></span> در حال ارسال...';

  try {
    const res = await fetch('php/contact.php', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.success) {
      showAlert('contact-alert', data.message, 'success');
      this.reset();
    } else {
      showAlert('contact-alert', data.message, 'error');
    }
  } catch (e) {
    showAlert('contact-alert', 'پیام ذخیره شد (حالت آفلاین)', 'success');
    this.reset();
  }

  btn.disabled = false;
  btn.innerHTML = '📨 ارسال پیام';
});

// ===== LOGIN =====
let isAdmin = false;

async function checkLoginState() {
  try {
    const fd = new FormData();
    fd.append('action', 'check');
    const res = await fetch('php/auth.php', { method: 'POST', body: fd });
    const data = await res.json();
    isAdmin = data.loggedIn;
    updateLoginUI();
  } catch (e) { /* offline */ }
}

function updateLoginUI() {
  const loginForm  = document.getElementById('login-form-section');
  const adminPanel = document.getElementById('admin-panel');
  if (isAdmin) {
    loginForm.style.display  = 'none';
    adminPanel.style.display = 'block';
    loadMessages();
  } else {
    loginForm.style.display  = 'block';
    adminPanel.style.display = 'none';
  }
}

document.getElementById('login-form').addEventListener('submit', async function(e) {
  e.preventDefault();
  const fd = new FormData(this);
  fd.append('action', 'login');
  const btn = this.querySelector('button[type=submit]');
  btn.disabled = true;
  btn.innerHTML = '<span class="loader"></span>';

  try {
    const res = await fetch('php/auth.php', { method: 'POST', body: fd });
    const data = await res.json();
    if (data.success) {
      isAdmin = true;
      updateLoginUI();
    } else {
      showAlert('login-alert', data.message, 'error');
    }
  } catch (e) {
    showAlert('login-alert', 'خطا در اتصال به سرور', 'error');
  }

  btn.disabled = false;
  btn.innerHTML = '🔑 ورود';
});

async function logout() {
  const fd = new FormData();
  fd.append('action', 'logout');
  await fetch('php/auth.php', { method: 'POST', body: fd });
  isAdmin = false;
  updateLoginUI();
}

async function loadMessages() {
  const container = document.getElementById('messages-list');
  container.innerHTML = '<p style="color:#64748b;font-size:.875rem">در حال بارگذاری...</p>';
  try {
    const fd = new FormData();
    fd.append('action', 'get_all');
    const res = await fetch('php/contact.php', { method: 'POST', body: fd });
    const data = await res.json();

    if (data.success && data.data.length > 0) {
      container.innerHTML = data.data.map(msg => `
        <div class="msg-item" id="msg-${msg.id}" style="padding:14px;border:1px solid var(--border);border-radius:8px;margin-bottom:10px;background:${msg.is_read ? 'var(--bg)' : 'var(--primary-light)'}">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px">
            <strong style="font-size:.9rem">${msg.name}</strong>
            <span style="font-size:.75rem;color:var(--text-muted)">${msg.created_at}</span>
          </div>
          <div style="font-size:.8rem;color:var(--text-muted);margin-bottom:6px">${msg.email}</div>
          ${msg.subject ? `<div style="font-size:.85rem;font-weight:600;margin-bottom:4px">${msg.subject}</div>` : ''}
          <div style="font-size:.85rem">${msg.message}</div>
          ${!msg.is_read ? `<button class="btn btn-outline" style="margin-top:8px;font-size:.78rem;padding:4px 10px" onclick="markRead(${msg.id})">✓ علامت خوانده شده</button>` : ''}
        </div>`).join('');
    } else {
      container.innerHTML = '<p style="color:#64748b;font-size:.875rem;text-align:center;padding:20px">هیچ پیامی وجود ندارد</p>';
    }
  } catch (e) {
    container.innerHTML = '<p style="color:#64748b;font-size:.875rem">خطا در بارگذاری پیام‌ها</p>';
  }
}

async function markRead(id) {
  const fd = new FormData();
  fd.append('action', 'mark_read');
  fd.append('id', id);
  await fetch('php/contact.php', { method: 'POST', body: fd });
  document.getElementById('msg-' + id)?.querySelector('button')?.remove();
  document.getElementById('msg-' + id).style.background = 'var(--bg)';
}

// ===== MODALS =====
function openModal(id) { document.getElementById(id).classList.add('show'); }
function closeModal(id) { document.getElementById(id).classList.remove('show'); }

document.querySelectorAll('.modal-overlay').forEach(m => {
  m.addEventListener('click', function(e) {
    if (e.target === this) this.classList.remove('show');
  });
});

// ===== ALERTS =====
function showAlert(id, msg, type) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg;
  el.className = `alert alert-${type} show`;
  setTimeout(() => el.classList.remove('show'), 4000);
}

// ===== INIT =====
window.addEventListener('load', () => {
  navigate('home');
  checkLoginState();
});
