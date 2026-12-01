/**
 * Bright Future International School - Shared Shell, UI Components, Charts & Utilities
 */
(function (global) {
  'use strict';

  const chartInstances = {};

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const icons = {
      success: 'fa-circle-check text-emerald-400',
      warning: 'fa-triangle-exclamation text-amber-400',
      error: 'fa-circle-xmark text-rose-400',
      info: 'fa-circle-info text-blue-400'
    };

    const el = document.createElement('div');
    el.className = 'sms-toast toast-' + type;
    el.innerHTML = `
      <i class="fa-solid ${icons[type] || icons.info} mt-0.5 text-base"></i>
      <div class="flex-1 text-sm leading-snug">${escapeHtml(message)}</div>
    `;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  function avatarHtml(name, extraClass = '') {
    const parts = String(name || 'U').trim().split(/\s+/);
    const initials = ((parts[0] ? parts[0][0] : '') + (parts[1] ? parts[1][0] : '')).toUpperCase() || 'U';
    const palettes = [
      'linear-gradient(135deg,#2563eb,#7c3aed)',
      'linear-gradient(135deg,#0f172a,#2563eb)',
      'linear-gradient(135deg,#059669,#0284c7)',
      'linear-gradient(135deg,#7c3aed,#db2777)',
      'linear-gradient(135deg,#d97706,#ea580c)'
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) % palettes.length;
    return `<div class="avatar-circle ${extraClass}" style="background:${palettes[Math.abs(hash)]}">${escapeHtml(initials)}</div>`;
  }

  function getNavConfig(role) {
    const prefix = global.SMSAuth.getRootPrefix();
    const unread = global.SMSNotifications ? global.SMSNotifications.getUnreadCount(role) : 0;

    if (role === 'student') {
      return {
        roleLabel: 'Student Portal',
        items: [
          { section: 'Overview' },
          { id: 'dashboard', label: 'Dashboard', icon: 'fa-house', href: prefix + 'student/dashboard.html' },
          { id: 'attendance', label: 'Attendance', icon: 'fa-calendar-check', href: prefix + 'student/attendance.html' },
          { id: 'timetable', label: 'Smart Timetable', icon: 'fa-clock', href: prefix + 'student/timetable.html' },
          { section: 'Academics' },
          { id: 'examinations', label: 'Examinations & Results', icon: 'fa-file-lines', href: prefix + 'student/examinations.html' },
          { id: 'progress', label: 'Academic Progress', icon: 'fa-chart-line', href: prefix + 'student/progress.html' },
          { id: 'homework', label: 'Homework & Calendar', icon: 'fa-book-open', href: prefix + 'student/homework.html' },
          { section: 'Updates & Tools' },
          { id: 'notifications', label: 'Notifications', icon: 'fa-bell', href: prefix + 'student/notifications.html', badge: unread },
          { id: 'reports', label: 'Printable Reports', icon: 'fa-print', href: prefix + 'student/examinations.html#report-card' }
        ]
      };
    }

    if (role === 'teacher') {
      return {
        roleLabel: 'Teacher Portal',
        items: [
          { section: 'Workspace' },
          { id: 'dashboard', label: 'Dashboard', icon: 'fa-house', href: prefix + 'teacher/dashboard.html' },
          { id: 'attendance', label: 'Mark Attendance', icon: 'fa-clipboard-user', href: prefix + 'teacher/attendance.html' },
          { id: 'timetable', label: 'Class Timetable', icon: 'fa-calendar-week', href: prefix + 'teacher/timetable.html' },
          { section: 'Evaluation' },
          { id: 'examinations', label: 'Examinations & Marks', icon: 'fa-pen-to-square', href: prefix + 'teacher/examinations.html' },
          { id: 'performance', label: 'Learner Analysis', icon: 'fa-brain', href: prefix + 'teacher/performance.html' },
          { id: 'students', label: 'Students Directory', icon: 'fa-user-graduate', href: prefix + 'teacher/students.html' },
          { section: 'Communication' },
          { id: 'announcements', label: 'Homework & Notices', icon: 'fa-bullhorn', href: prefix + 'teacher/announcements.html', badge: unread }
        ]
      };
    }

    if (role === 'principal') {
      return {
        roleLabel: 'Principal / Admin',
        items: [
          { section: 'Administration' },
          { id: 'dashboard', label: 'Principal Dashboard', icon: 'fa-shield-halved', href: prefix + 'principal/dashboard.html' },
          { id: 'students', label: 'Student Management', icon: 'fa-user-graduate', href: prefix + 'principal/students.html' },
          { id: 'teachers', label: 'Teacher Management', icon: 'fa-chalkboard-user', href: prefix + 'principal/teachers.html' },
          { id: 'classes', label: 'Classes & Sections', icon: 'fa-school', href: prefix + 'principal/classes.html' },
          { section: 'Operations' },
          { id: 'timetable', label: 'Timetable Builder', icon: 'fa-table-cells', href: prefix + 'principal/timetable.html' },
          { id: 'attendance', label: 'Attendance Reports', icon: 'fa-chart-pie', href: prefix + 'principal/attendance.html' },
          { id: 'examinations', label: 'Examinations', icon: 'fa-award', href: prefix + 'principal/examinations.html' },
          { section: 'Insights & Notices' },
          { id: 'analytics', label: 'School Analytics', icon: 'fa-chart-column', href: prefix + 'principal/analytics.html' },
          { id: 'announcements', label: 'Notices & Calendar', icon: 'fa-bullhorn', href: prefix + 'principal/announcements.html', badge: unread }
        ]
      };
    }

    return {
      roleLabel: 'Parent Portal',
      items: [
        { section: 'Family Overview' },
        { id: 'dashboard', label: 'Parent Dashboard', icon: 'fa-house-user', href: prefix + 'parent/dashboard.html' },
        { id: 'attendance', label: 'Child Attendance', icon: 'fa-calendar-check', href: prefix + 'parent/dashboard.html#attendance-section' },
        { id: 'exams', label: 'Exam Results', icon: 'fa-award', href: prefix + 'parent/dashboard.html#exams-section' },
        { id: 'homework', label: 'Homework & Calendar', icon: 'fa-book-open', href: prefix + 'parent/dashboard.html#homework-section' },
        { id: 'notices', label: 'School Notices', icon: 'fa-bell', href: prefix + 'parent/dashboard.html#notices-section', badge: unread }
      ]
    };
  }

  function initShell({ role, activeNav, pageTitle }) {
    const session = global.SMSAuth.requireRole(role);
    if (!session) return null;

    const prefix = global.SMSAuth.getRootPrefix();
    const nav = getNavConfig(role);
    const todayStr = new Date().toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

    const sidebarEl = document.getElementById('sms-sidebar');
    if (sidebarEl) {
      const linksHtml = nav.items.map((item) => {
        if (item.section) {
          return `<div class="sidebar-section-label">${escapeHtml(item.section)}</div>`;
        }
        const isActive = item.id === activeNav ? 'active' : '';
        const badgeHtml = item.badge !== undefined
          ? `<span class="badge badge-red text-[11px] px-2 py-0.5" data-notif-badge style="display:${item.badge > 0 ? 'inline-flex' : 'none'}">${item.badge}</span>`
          : '';
        return `
          <a href="${item.href}" class="sidebar-link ${isActive}">
            <span class="sidebar-link-main">
              <i class="fa-solid ${item.icon}"></i>
              <span>${escapeHtml(item.label)}</span>
            </span>
            ${badgeHtml}
          </a>
        `;
      }).join('');

      sidebarEl.innerHTML = `
        <a href="${prefix}index.html" class="sidebar-brand">
          <img src="${prefix}assets/images/school-logo.svg" alt="Bright Future International School Logo">
          <div class="sidebar-brand-text">
            <h2>Bright Future</h2>
            <span>International School</span>
          </div>
        </a>
        <div class="sidebar-role-pill">
          <span><i class="fa-solid fa-circle-dot text-emerald-400 mr-1.5 text-[10px]"></i>${escapeHtml(nav.roleLabel)}</span>
          <span class="text-[11px] opacity-80">2026–27</span>
        </div>
        <nav class="sidebar-nav">${linksHtml}</nav>
        <div class="sidebar-footer">
          <button type="button" id="open-settings-btn" class="sidebar-link">
            <span class="sidebar-link-main"><i class="fa-solid fa-gear"></i><span>Settings & Thresholds</span></span>
          </button>
          <button type="button" id="sidebar-logout-btn" class="sidebar-link text-rose-300 hover:text-rose-200">
            <span class="sidebar-link-main"><i class="fa-solid fa-right-from-bracket text-rose-400"></i><span>Logout</span></span>
          </button>
        </div>
      `;
    }

    // Ensure overlay exists
    let overlay = document.getElementById('sidebar-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'sidebar-overlay';
      overlay.className = 'sidebar-overlay';
      document.body.appendChild(overlay);
    }

    const topbarEl = document.getElementById('sms-topbar');
    if (topbarEl) {
      topbarEl.innerHTML = `
        <div class="topbar-left">
          <button type="button" id="hamburger-btn" class="hamburger-btn" aria-label="Toggle Menu">
            <i class="fa-solid fa-bars"></i>
          </button>
          <div class="hidden sm:block">
            <h1 class="m-0 text-base font-bold text-slate-900 leading-tight">${escapeHtml(pageTitle || nav.roleLabel)}</h1>
            <p class="m-0 text-xs text-slate-500">Bright Future International School</p>
          </div>
          <div class="topbar-search">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="search" id="global-search-input" placeholder="Search students, teachers, classes...">
            <div id="global-search-results" class="topbar-search-results"></div>
          </div>
        </div>
        <div class="topbar-right">
          <div class="topbar-date-chip">
            <i class="fa-regular fa-calendar"></i>
            <span>${todayStr}</span>
          </div>
          <div class="notif-wrapper">
            <button type="button" id="notif-bell-btn" class="notif-bell-btn" aria-label="Notifications">
              <i class="fa-regular fa-bell text-base"></i>
              <span class="notif-count-badge" data-notif-badge style="display:none">0</span>
            </button>
            <div id="notif-dropdown" class="notif-dropdown">
              <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <span class="text-sm font-bold text-slate-900">Notifications</span>
                <div class="flex items-center gap-2">
                  <button type="button" id="notif-mark-all" class="text-xs font-semibold text-blue-600 hover:underline bg-transparent border-0 cursor-pointer">Mark all read</button>
                  <span class="text-slate-300">|</span>
                  <button type="button" id="notif-clear-all" class="text-xs font-semibold text-rose-600 hover:underline bg-transparent border-0 cursor-pointer">Clear</button>
                </div>
              </div>
              <div id="notif-dropdown-list" class="max-h-80 overflow-y-auto"></div>
              <div class="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <a href="${role === 'student' ? prefix + 'student/notifications.html' : (role === 'teacher' ? prefix + 'teacher/announcements.html' : (role === 'principal' ? prefix + 'principal/announcements.html' : prefix + 'parent/dashboard.html#notices-section'))}" class="text-xs font-semibold text-blue-600 hover:underline">View All Notifications & Notices</a>
              </div>
            </div>
          </div>
          <div class="topbar-profile">
            ${avatarHtml(session.displayName)}
            <div class="topbar-profile-meta pr-1">
              <div class="text-xs font-bold text-slate-900 leading-tight">${escapeHtml(session.displayName)}</div>
              <div class="text-[11px] text-slate-500 leading-tight">${escapeHtml(nav.roleLabel)}</div>
            </div>
          </div>
        </div>
      `;
    }

    wireShellEvents(role, prefix);
    injectSettingsModal();
    if (global.SMSNotifications) {
      global.SMSNotifications.refreshBadges();
    }

    return session;
  }

  function wireShellEvents(role, prefix) {
    const sidebar = document.getElementById('sms-sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const burger = document.getElementById('hamburger-btn');

    function closeMenu() {
      if (sidebar) sidebar.classList.remove('open');
      if (overlay) overlay.classList.remove('open');
    }

    if (burger) {
      burger.addEventListener('click', () => {
        if (sidebar) sidebar.classList.toggle('open');
        if (overlay) overlay.classList.toggle('open');
      });
    }
    if (overlay) overlay.addEventListener('click', closeMenu);

    const logoutBtn = document.getElementById('sidebar-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => global.SMSAuth.logout());
    }

    // Notification dropdown
    const bellBtn = document.getElementById('notif-bell-btn');
    const dropdown = document.getElementById('notif-dropdown');
    if (bellBtn && dropdown) {
      bellBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
        global.SMSNotifications.renderDropdown(role);
      });
      document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target) && e.target !== bellBtn) {
          dropdown.classList.remove('open');
        }
      });
    }

    const markAllBtn = document.getElementById('notif-mark-all');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', () => {
        global.SMSNotifications.markAllAsRead(role);
        toast('All notifications marked as read.', 'success');
      });
    }

    const clearBtn = document.getElementById('notif-clear-all');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        global.SMSNotifications.clearNotifications(role);
        toast('Notifications cleared.', 'info');
      });
    }

    // Global Search
    const searchInput = document.getElementById('global-search-input');
    const searchResults = document.getElementById('global-search-results');
    if (searchInput && searchResults) {
      searchInput.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        if (q.length < 2) {
          searchResults.classList.remove('open');
          return;
        }
        const data = global.SMSStorage.getData();
        const matches = [];
        (data.students || []).forEach((s) => {
          if (s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q) || s.classId.toLowerCase().includes(q)) {
            matches.push({
              title: s.name + ' (' + s.rollNo + ')',
              sub: 'Student • Class ' + s.classId,
              href: role === 'principal' ? prefix + 'principal/students.html' : (role === 'teacher' ? prefix + 'teacher/students.html' : prefix + 'student/progress.html')
            });
          }
        });
        (data.teachers || []).forEach((t) => {
          if (t.name.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q)) {
            matches.push({
              title: t.name,
              sub: 'Teacher • ' + t.subject,
              href: role === 'principal' ? prefix + 'principal/teachers.html' : (role === 'teacher' ? prefix + 'teacher/timetable.html' : prefix + 'student/timetable.html')
            });
          }
        });

        const limited = matches.slice(0, 7);
        if (!limited.length) {
          searchResults.innerHTML = '<div class="p-3 text-xs text-slate-500">No matches found for "' + escapeHtml(q) + '"</div>';
        } else {
          searchResults.innerHTML = limited.map((m) => `
            <a href="${m.href}" class="block px-3.5 py-2.5 border-b border-slate-100 hover:bg-blue-50 transition">
              <div class="text-xs font-bold text-slate-900">${escapeHtml(m.title)}</div>
              <div class="text-[11px] text-slate-500">${escapeHtml(m.sub)}</div>
            </a>
          `).join('');
        }
        searchResults.classList.add('open');
      });

      document.addEventListener('click', (e) => {
        if (!searchResults.contains(e.target) && e.target !== searchInput) {
          searchResults.classList.remove('open');
        }
      });
    }

    const openSettingsBtn = document.getElementById('open-settings-btn');
    if (openSettingsBtn) {
      openSettingsBtn.addEventListener('click', () => {
        closeMenu();
        openSettingsModal();
      });
    }
  }

  function injectSettingsModal() {
    if (document.getElementById('sms-settings-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'sms-settings-modal';
    modal.className = 'sms-modal-backdrop';
    modal.innerHTML = `
      <div class="sms-modal">
        <div class="sms-card-header">
          <h3 class="sms-card-title"><i class="fa-solid fa-sliders text-blue-600"></i> Portal Settings & Configurable Thresholds</h3>
          <button type="button" id="close-settings-modal" class="btn btn-outline btn-xs"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="sms-card-body space-y-4">
          <div class="alert-banner alert-info">
            <i class="fa-solid fa-circle-info mt-0.5"></i>
            <div>Classification thresholds apply consistently across Student, Teacher, and Principal analytics in LocalStorage.</div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div class="form-group">
              <label class="form-label">Fast Learner Min (%)</label>
              <input type="number" id="set-fast-th" class="form-control" min="50" max="95">
            </div>
            <div class="form-group">
              <label class="form-label">Medium Learner Min (%)</label>
              <input type="number" id="set-med-th" class="form-control" min="20" max="70">
            </div>
            <div class="form-group">
              <label class="form-label">Attendance Warning (%)</label>
              <input type="number" id="set-att-th" class="form-control" min="50" max="95">
            </div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <button type="button" id="reset-demo-data-btn" class="btn btn-outline btn-sm text-rose-600 border-rose-200 hover:bg-rose-50">
              <i class="fa-solid fa-rotate-left"></i> Reset Demo Data
            </button>
            <div class="flex gap-2">
              <button type="button" id="cancel-settings-btn" class="btn btn-outline btn-sm">Cancel</button>
              <button type="button" id="save-settings-btn" class="btn btn-primary btn-sm"><i class="fa-solid fa-check"></i> Save Thresholds</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const closeFn = () => modal.classList.remove('open');
    document.getElementById('close-settings-modal').addEventListener('click', closeFn);
    document.getElementById('cancel-settings-btn').addEventListener('click', closeFn);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeFn(); });

    document.getElementById('save-settings-btn').addEventListener('click', () => {
      const fast = Number(document.getElementById('set-fast-th').value);
      const med = Number(document.getElementById('set-med-th').value);
      const att = Number(document.getElementById('set-att-th').value);
      if (med >= fast) {
        toast('Medium Learner minimum must be lower than Fast Learner minimum.', 'error');
        return;
      }
      global.SMSStorage.updateData((data) => {
        data.settings = { fastThreshold: fast, mediumThreshold: med, attendanceThreshold: att };
      });
      closeFn();
      toast('Thresholds saved! Reloading updated views...', 'success');
      setTimeout(() => window.location.reload(), 650);
    });

    document.getElementById('reset-demo-data-btn').addEventListener('click', () => {
      global.SMSStorage.resetData();
      closeFn();
      toast('School demo dataset restored to defaults.', 'success');
      setTimeout(() => window.location.reload(), 650);
    });
  }

  function openSettingsModal() {
    const modal = document.getElementById('sms-settings-modal');
    if (!modal) return;
    const data = global.SMSStorage.getData();
    const s = data.settings || { fastThreshold: 75, mediumThreshold: 40, attendanceThreshold: 75 };
    document.getElementById('set-fast-th').value = s.fastThreshold;
    document.getElementById('set-med-th').value = s.mediumThreshold;
    document.getElementById('set-att-th').value = s.attendanceThreshold;
    modal.classList.add('open');
  }

  function renderChart(canvasId, config) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    if (chartInstances[canvasId]) {
      chartInstances[canvasId].destroy();
      delete chartInstances[canvasId];
    }

    if (typeof global.Chart === 'undefined') {
      const parent = canvas.parentElement;
      if (parent && !parent.querySelector('.chart-offline-fallback')) {
        const msg = document.createElement('div');
        msg.className = 'chart-offline-fallback p-4 text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200';
        const labels = (config.data && config.data.labels) || [];
        const vals = (config.data && config.data.datasets && config.data.datasets[0] && config.data.datasets[0].data) || [];
        msg.innerHTML = '<div class="font-semibold text-slate-700 mb-2">Chart Summary (Offline Mode)</div>' +
          labels.map((l, idx) => `<div class="flex justify-between py-1 border-b border-slate-200"><span>${escapeHtml(l)}</span><strong>${vals[idx] ?? '-'}</strong></div>`).join('');
        canvas.style.display = 'none';
        parent.appendChild(msg);
      }
      return null;
    }

    chartInstances[canvasId] = new global.Chart(canvas.getContext('2d'), config);
    return chartInstances[canvasId];
  }

  function downloadCsv(filename, rows) {
    const csv = rows.map((row) =>
      row.map((cell) => '"' + String(cell ?? '').replace(/"/g, '""') + '"').join(',')
    ).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  global.SMSApp = {
    escapeHtml,
    toast,
    avatarHtml,
    initShell,
    openSettingsModal,
    renderChart,
    downloadCsv
  };
})(window);
