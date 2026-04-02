/* ══════════════════════════════════════════════════
   ARSENA BIO — script.js
   Modular Vanilla JS · No Framework · No Backend
══════════════════════════════════════════════════ */

'use strict';

/* ── Constants ─────────────────────────────────── */
const STORAGE_KEY_PREFIX = 'arsenabio_';
const DEFAULT_NAME       = 'Arsena User';
const DEFAULT_BIO        = '✨ Selamat datang di halaman bio saya';

/* ══════════════════════════════════════════════
   MODULE: Router — parse username from URL
══════════════════════════════════════════════ */
const Router = (() => {
  function getUsername() {
    const path = window.location.pathname.replace(/^\//, '').trim();
    return path.length > 0 ? path.toLowerCase() : null;
  }

  function init() {
    const username = getUsername();
    if (username) {
      ProfilePage.init(username);
    } else {
      LandingPage.init();
    }
  }

  return { init, getUsername };
})();

/* ══════════════════════════════════════════════
   MODULE: Storage — localStorage helpers
══════════════════════════════════════════════ */
const Storage = (() => {
  function key(username) {
    return STORAGE_KEY_PREFIX + username;
  }

  function load(username) {
    try {
      const raw = localStorage.getItem(key(username));
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function save(username, data) {
    try {
      localStorage.setItem(key(username), JSON.stringify(data));
      return true;
    } catch { return false; }
  }

  function defaultData(username) {
    return {
      username,
      name: DEFAULT_NAME,
      bio: DEFAULT_BIO,
      avatar: '',
      background: '',
      theme: 'red',
      links: []
    };
  }

  return { load, save, defaultData };
})();

/* ══════════════════════════════════════════════
   MODULE: Toast Notifications
══════════════════════════════════════════════ */
const Toast = (() => {
  const container = document.getElementById('toast-container');

  function show(message, type = 'success', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-dot"></span><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  return { show };
})();

/* ══════════════════════════════════════════════
   MODULE: Icon Detection — platform icons
══════════════════════════════════════════════ */
const Icons = (() => {
  const platforms = [
    { match: ['instagram.com'],      emoji: '📸', color: '#e1306c', favicon: 'instagram.com' },
    { match: ['tiktok.com'],         emoji: '🎵', color: '#010101', favicon: 'tiktok.com' },
    { match: ['youtube.com', 'youtu.be'], emoji: '▶️', color: '#ff0000', favicon: 'youtube.com' },
    { match: ['twitter.com', 'x.com'],   emoji: '𝕏',  color: '#1da1f2', favicon: 'twitter.com' },
    { match: ['facebook.com', 'fb.com'], emoji: '👤', color: '#1877f2', favicon: 'facebook.com' },
    { match: ['wa.me', 'whatsapp.com'],  emoji: '💬', color: '#25d366', favicon: 'whatsapp.com' },
    { match: ['t.me', 'telegram.org'],   emoji: '✈️', color: '#0088cc', favicon: 'telegram.org' },
    { match: ['linkedin.com'],       emoji: '💼', color: '#0a66c2', favicon: 'linkedin.com' },
    { match: ['github.com'],         emoji: '⚙️', color: '#171515', favicon: 'github.com' },
    { match: ['shopee.co.id', 'shopee.com'], emoji: '🛒', color: '#ee4d2d', favicon: 'shopee.co.id' },
    { match: ['tokopedia.com'],      emoji: '🛍️', color: '#42b549', favicon: 'tokopedia.com' },
    { match: ['spotify.com'],        emoji: '🎧', color: '#1db954', favicon: 'spotify.com' },
    { match: ['discord.gg', 'discord.com'], emoji: '🎮', color: '#5865f2', favicon: 'discord.com' },
    { match: ['twitch.tv'],          emoji: '🟣', color: '#9146ff', favicon: 'twitch.tv' },
    { match: ['medium.com'],         emoji: '📝', color: '#000000', favicon: 'medium.com' },
    { match: ['snapchat.com'],       emoji: '👻', color: '#fffc00', favicon: 'snapchat.com' },
    { match: ['pinterest.com'],      emoji: '📌', color: '#e60023', favicon: 'pinterest.com' },
    { match: ['threads.net'],        emoji: '🧵', color: '#000000', favicon: 'threads.net' },
    { match: ['beacons.ai', 'linktree.com', 'linktr.ee'], emoji: '🌿', color: '#43e55e', favicon: null },
  ];

  function detect(url) {
    if (!url) return { emoji: '🔗', favicon: null };
    try {
      const u = new URL(url.startsWith('http') ? url : 'https://' + url);
      const host = u.hostname.replace('www.', '');
      for (const p of platforms) {
        if (p.match.some(m => host.includes(m))) {
          return { emoji: p.emoji, favicon: p.favicon, color: p.color };
        }
      }
    } catch {}
    return { emoji: '🔗', favicon: null };
  }

  function renderIcon(url) {
    const info = detect(url);
    if (info.favicon) {
      return `<img class="link-icon-img" src="https://www.google.com/s2/favicons?sz=64&domain=${info.favicon}" 
              alt="" onerror="this.style.display='none';this.nextSibling.style.display='block'">
              <span style="display:none">${info.emoji}</span>`;
    }
    return `<span>${info.emoji}</span>`;
  }

  return { detect, renderIcon };
})();

/* ══════════════════════════════════════════════
   MODULE: Landing Page
══════════════════════════════════════════════ */
const LandingPage = (() => {
  function init() {
    document.getElementById('landing-page').classList.remove('hidden');
    document.title = 'ARSENA BIO — Premium Bio Link';

    const input = document.getElementById('username-input');
    const goBtn = document.getElementById('go-btn');

    function go() {
      const val = input.value.trim().toLowerCase().replace(/[^a-z0-9_\-]/g, '');
      if (!val) {
        input.focus();
        Toast.show('Masukkan username terlebih dahulu', 'error');
        return;
      }
      window.location.href = '/' + val;
    }

    goBtn.addEventListener('click', go);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    input.focus();
  }

  return { init };
})();

/* ══════════════════════════════════════════════
   MODULE: Link Modal
══════════════════════════════════════════════ */
const LinkModal = (() => {
  let editingId = null;
  let onSaveCallback = null;

  const overlay  = document.getElementById('link-modal');
  const titleEl  = document.getElementById('modal-title');
  const titleIn  = document.getElementById('link-title-input');
  const urlIn    = document.getElementById('link-url-input');
  const preIcon  = document.getElementById('preview-icon');
  const preTitle = document.getElementById('preview-title');
  const saveBtn  = document.getElementById('modal-save');
  const cancelBtn= document.getElementById('modal-cancel');
  const closeBtn = document.getElementById('modal-close');

  function updatePreview() {
    const info = Icons.detect(urlIn.value);
    preIcon.textContent = info.emoji;
    preTitle.textContent = titleIn.value || 'Judul akan muncul di sini';
  }

  function open(link = null, cb) {
    editingId = link ? link.id : null;
    onSaveCallback = cb;
    titleEl.textContent = link ? 'Edit Link' : 'Tambah Link';
    titleIn.value = link ? link.title : '';
    urlIn.value   = link ? link.url   : '';
    updatePreview();
    overlay.classList.remove('hidden');
    titleIn.focus();
  }

  function close() {
    overlay.classList.add('hidden');
  }

  function save() {
    const title = titleIn.value.trim();
    const url   = urlIn.value.trim();
    if (!title) { Toast.show('Judul link tidak boleh kosong', 'error'); titleIn.focus(); return; }
    if (!url)   { Toast.show('URL tidak boleh kosong', 'error'); urlIn.focus(); return; }

    let finalUrl = url;
    if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
      finalUrl = 'https://' + finalUrl;
    }

    onSaveCallback({ id: editingId || generateId(), title, url: finalUrl });
    close();
  }

  titleIn.addEventListener('input', updatePreview);
  urlIn.addEventListener('input', updatePreview);
  saveBtn.addEventListener('click', save);
  cancelBtn.addEventListener('click', close);
  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (e.key === 'Enter' && !overlay.classList.contains('hidden')) save();
  });

  return { open };
})();

/* ── Helper ─────────────────────────────────── */
function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

/* ══════════════════════════════════════════════
   MODULE: Profile Page
══════════════════════════════════════════════ */
const ProfilePage = (() => {
  let username  = '';
  let data      = {};
  let editMode  = false;

  /* ── DOM refs ─────────────────────────────── */
  const page       = document.getElementById('profile-page');
  const bgLayer    = document.getElementById('bg-layer');
  const nameEl     = document.getElementById('profile-name');
  const usernameEl = document.getElementById('username-display');
  const bioEl      = document.getElementById('profile-bio');
  const avatarImg  = document.getElementById('avatar-img');
  const avatarFb   = document.getElementById('avatar-fallback');
  const avatarEd   = document.getElementById('avatar-edit-overlay');
  const avatarIn   = document.getElementById('avatar-input');
  const linksWrap  = document.getElementById('links-container');
  const linkCount  = document.getElementById('link-count');
  const addLinkBtn = document.getElementById('add-link-btn');
  const editBtn    = document.getElementById('edit-mode-btn');
  const editLabel  = document.getElementById('edit-mode-label');
  const customPanel= document.getElementById('custom-panel');
  const exportBtn  = document.getElementById('export-btn');
  const importIn   = document.getElementById('import-input');
  const bgUpload   = document.getElementById('bg-upload-input');
  const removeBg   = document.getElementById('remove-bg-btn');
  const themeToggle= document.getElementById('theme-toggle-btn');
  const themeDots  = document.querySelectorAll('.theme-dot');

  /* ── Init ─────────────────────────────────── */
  function init(u) {
    username = u;
    data = Storage.load(username) || Storage.defaultData(username);
    page.classList.remove('hidden');
    document.title = `@${username} — ARSENA BIO`;

    render();
    bindEvents();

    // stagger link animation
    setTimeout(() => {
      document.querySelectorAll('.link-item').forEach((el, i) => {
        el.style.animationDelay = `${0.1 + i * 0.08}s`;
      });
    }, 100);
  }

  /* ── Render ───────────────────────────────── */
  function render() {
    renderProfile();
    renderBackground();
    renderTheme();
    renderLinks();
    updateLinkCount();
  }

  function renderProfile() {
    nameEl.textContent     = data.name || DEFAULT_NAME;
    bioEl.textContent      = data.bio  || DEFAULT_BIO;
    usernameEl.textContent = '@' + username;

    if (data.avatar) {
      avatarImg.src = data.avatar;
      avatarImg.style.display = 'block';
      avatarFb.style.display  = 'none';
    } else {
      avatarImg.style.display = 'none';
      avatarFb.style.display  = 'flex';
    }
  }

  function renderBackground() {
    if (data.background) {
      bgLayer.style.backgroundImage  = `url(${data.background})`;
      bgLayer.style.backgroundSize   = 'cover';
      bgLayer.style.backgroundPosition = 'center';
      bgLayer.style.backgroundRepeat = 'no-repeat';
      bgLayer.classList.add('has-bg');
    } else {
      bgLayer.style.backgroundImage = '';
      bgLayer.classList.remove('has-bg');
    }
  }

  function renderTheme() {
    document.documentElement.setAttribute('data-theme', data.theme || 'red');
    themeDots.forEach(dot => {
      dot.classList.toggle('active', dot.dataset.theme === data.theme);
    });
  }

  function renderLinks() {
    linksWrap.innerHTML = '';

    if (!data.links || data.links.length === 0) {
      linksWrap.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🔗</div>
          <p>Belum ada link.<br/>Aktifkan <strong>Edit Mode</strong> untuk menambahkan link.</p>
        </div>`;
      return;
    }

    data.links.forEach((link, idx) => {
      const item = createLinkElement(link, idx);
      linksWrap.appendChild(item);
    });
  }

  function createLinkElement(link, idx) {
    const div = document.createElement('div');
    div.className = 'link-item';
    div.style.animationDelay = `${0.1 + idx * 0.07}s`;
    div.dataset.id = link.id;

    div.innerHTML = `
      <div class="link-icon-wrap">${Icons.renderIcon(link.url)}</div>
      <div class="link-text">
        <span class="link-title-text">${escHtml(link.title)}</span>
        <span class="link-url-text">${escHtml(link.url)}</span>
      </div>
      <svg class="link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/>
      </svg>
      <div class="link-edit-actions">
        <button class="btn-link-edit" data-id="${link.id}" title="Edit">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button class="btn-link-delete" data-id="${link.id}" title="Hapus">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
            <path d="M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
          </svg>
        </button>
      </div>`;

    // Click to open (only when not in edit mode)
    div.addEventListener('click', e => {
      if (editMode) return;
      if (e.target.closest('.link-edit-actions')) return;
      window.open(link.url, '_blank', 'noopener,noreferrer');
    });

    // Edit button
    div.querySelector('.btn-link-edit').addEventListener('click', e => {
      e.stopPropagation();
      LinkModal.open(link, updatedLink => {
        const idx = data.links.findIndex(l => l.id === link.id);
        if (idx !== -1) data.links[idx] = updatedLink;
        saveAndRender('Link diperbarui ✓');
      });
    });

    // Delete button
    div.querySelector('.btn-link-delete').addEventListener('click', e => {
      e.stopPropagation();
      data.links = data.links.filter(l => l.id !== link.id);
      saveAndRender('Link dihapus');
    });

    return div;
  }

  function updateLinkCount() {
    linkCount.textContent = data.links ? data.links.length : 0;
  }

  /* ── Edit Mode ────────────────────────────── */
  function toggleEditMode() {
    editMode = !editMode;
    document.body.classList.toggle('edit-mode', editMode);
    editBtn.classList.toggle('active', editMode);
    editLabel.textContent = editMode ? 'Selesai Edit' : 'Edit Mode';

    // Show/hide edit controls
    [addLinkBtn, customPanel].forEach(el => el.classList.toggle('hidden', !editMode));
    avatarEd.classList.toggle('hidden', !editMode);

    // Toggle contenteditable
    nameEl.contentEditable  = editMode ? 'true' : 'false';
    bioEl.contentEditable   = editMode ? 'true' : 'false';

    if (editMode) {
      Toast.show('Mode edit aktif — edit langsung teks & profil', 'info');
    } else {
      // Save inline edits
      data.name = nameEl.textContent.trim() || DEFAULT_NAME;
      data.bio  = bioEl.textContent.trim()  || DEFAULT_BIO;
      saveAndRender('Perubahan disimpan ✓');
    }
  }

  /* ── Save & Render ────────────────────────── */
  function saveAndRender(msg) {
    Storage.save(username, data);
    renderLinks();
    renderProfile();
    renderBackground();
    renderTheme();
    updateLinkCount();
    if (msg) Toast.show(msg, 'success');
  }

  /* ── Bind Events ──────────────────────────── */
  function bindEvents() {
    // Edit mode toggle
    editBtn.addEventListener('click', toggleEditMode);

    // Add link
    addLinkBtn.addEventListener('click', () => {
      LinkModal.open(null, newLink => {
        data.links.push(newLink);
        saveAndRender('Link ditambahkan ✓');
      });
    });

    // Avatar upload
    avatarIn.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) { Toast.show('File harus berupa gambar', 'error'); return; }
      readFileAsDataURL(file, result => {
        data.avatar = result;
        saveAndRender('Foto profil diperbarui ✓');
      });
    });

    // Background upload
    bgUpload.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      readFileAsDataURL(file, result => {
        data.background = result;
        saveAndRender('Background diperbarui ✓');
      });
    });

    // Remove background
    removeBg.addEventListener('click', () => {
      data.background = '';
      saveAndRender('Background dihapus');
    });

    // Theme selection
    themeDots.forEach(dot => {
      dot.addEventListener('click', () => {
        data.theme = dot.dataset.theme;
        saveAndRender();
        renderTheme();
        Toast.show('Tema diubah ✓', 'info');
      });
    });

    // Theme toggle (cycle)
    const themes = ['red', 'gold', 'dark', 'blue'];
    themeToggle.addEventListener('click', () => {
      const idx = themes.indexOf(data.theme || 'red');
      data.theme = themes[(idx + 1) % themes.length];
      renderTheme();
      Storage.save(username, data);
      Toast.show('Tema: ' + data.theme, 'info');
    });

    // Export
    exportBtn.addEventListener('click', exportData);

    // Import
    importIn.addEventListener('change', e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        try {
          const imported = JSON.parse(ev.target.result);
          if (!imported.username) throw new Error('Invalid');
          data = { ...imported, username };
          saveAndRender('Data berhasil diimport ✓');
        } catch {
          Toast.show('File JSON tidak valid', 'error');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    // Auto-save name/bio on blur when in edit mode
    nameEl.addEventListener('blur', () => {
      if (editMode) {
        data.name = nameEl.textContent.trim() || DEFAULT_NAME;
        Storage.save(username, data);
      }
    });

    bioEl.addEventListener('blur', () => {
      if (editMode) {
        data.bio = bioEl.textContent.trim() || DEFAULT_BIO;
        Storage.save(username, data);
      }
    });
  }

  /* ── Export ───────────────────────────────── */
  function exportData() {
    const json    = JSON.stringify(data, null, 2);
    const blob    = new Blob([json], { type: 'application/json' });
    const url     = URL.createObjectURL(blob);
    const anchor  = document.createElement('a');
    anchor.href   = url;
    anchor.download = `arsenabio-${username}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    Toast.show('Data diekspor ✓', 'success');
  }

  return { init };
})();

/* ── Util ───────────────────────────────────── */
function readFileAsDataURL(file, callback) {
  const reader = new FileReader();
  reader.onload = e => callback(e.target.result);
  reader.readAsDataURL(file);
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ══════════════════════════════════════════════
   BOOT
══════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  Router.init();
});
