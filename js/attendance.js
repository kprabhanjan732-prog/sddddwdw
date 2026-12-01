/**
 * Bright Future International School - Smart Notification System
 */
(function (global) {
  'use strict';

  function getNotificationsForRole(role) {
    const data = global.SMSStorage.getData();
    const list = (data.notifications || []).filter((n) => {
      if (!role || role === 'principal') return true;
      return n.targetRole === 'all' || n.targetRole === role;
    });
    return list.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  function getUnreadCount(role) {
    return getNotificationsForRole(role).filter((n) => !n.read).length;
  }

  function addNotification({ title, message, category = 'announcement', targetRole = 'all' }) {
    const created = {
      id: 'N-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      title,
      message,
      category,
      targetRole,
      timestamp: new Date().toISOString(),
      read: false
    };
    global.SMSStorage.updateData((data) => {
      data.notifications = data.notifications || [];
      data.notifications.unshift(created);
    });
    refreshBadges();
    return created;
  }

  function markAsRead(id) {
    global.SMSStorage.updateData((data) => {
      const target = (data.notifications || []).find((n) => n.id === id);
      if (target) target.read = true;
    });
    refreshBadges();
  }

  function markAllAsRead(role) {
    global.SMSStorage.updateData((data) => {
      (data.notifications || []).forEach((n) => {
        if (!role || role === 'principal' || n.targetRole === 'all' || n.targetRole === role) {
          n.read = true;
        }
      });
    });
    refreshBadges();
  }

  function clearNotifications(role) {
    global.SMSStorage.updateData((data) => {
      if (!role || role === 'principal') {
        data.notifications = [];
      } else {
        data.notifications = (data.notifications || []).filter(
          (n) => n.targetRole !== 'all' && n.targetRole !== role
        );
      }
    });
    refreshBadges();
  }

  function categoryMeta(category) {
    const map = {
      exam: { icon: 'fa-file-pen', bg: 'bg-blue-100 text-blue-700', badge: 'badge-blue', label: 'Examination' },
      attendance: { icon: 'fa-triangle-exclamation', bg: 'bg-rose-100 text-rose-700', badge: 'badge-red', label: 'Attendance Alert' },
      result: { icon: 'fa-award', bg: 'bg-emerald-100 text-emerald-700', badge: 'badge-green', label: 'Result' },
      homework: { icon: 'fa-book-open', bg: 'bg-purple-100 text-purple-700', badge: 'badge-purple', label: 'Homework' },
      announcement: { icon: 'fa-bullhorn', bg: 'bg-amber-100 text-amber-700', badge: 'badge-yellow', label: 'Announcement' }
    };
    return map[category] || map.announcement;
  }

  function formatRelativeTime(iso) {
    const dt = new Date(iso);
    if (isNaN(dt.getTime())) return iso;
    return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ' • ' +
      dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  }

  function renderDropdown(role) {
    const listEl = document.getElementById('notif-dropdown-list');
    if (!listEl) return;
    const items = getNotificationsForRole(role).slice(0, 6);

    if (!items.length) {
      listEl.innerHTML = '<div class="p-6 text-center text-sm text-slate-500"><i class="fa-regular fa-bell-slash text-2xl mb-2 block text-slate-300"></i>No notifications right now.</div>';
      return;
    }

    listEl.innerHTML = items.map((n) => {
      const meta = categoryMeta(n.category);
      return `
        <div class="notif-item ${n.read ? '' : 'unread'}" data-notif-id="${n.id}">
          <div class="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${meta.bg}">
            <i class="fa-solid ${meta.icon} text-sm"></i>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <p class="m-0 text-xs font-semibold text-slate-900 truncate">${escapeHtml(n.title)}</p>
              ${!n.read ? '<span class="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0 mt-1"></span>' : ''}
            </div>
            <p class="m-0 mt-0.5 text-xs text-slate-600 line-clamp-2">${escapeHtml(n.message)}</p>
            <div class="mt-1.5 flex items-center justify-between">
              <span class="text-[11px] text-slate-400">${formatRelativeTime(n.timestamp)}</span>
              ${!n.read ? `<button type="button" class="text-[11px] font-semibold text-blue-600 hover:underline bg-transparent border-0 cursor-pointer p-0" data-mark-read="${n.id}">Mark read</button>` : '<span class="text-[11px] text-slate-400">Read</span>'}
            </div>
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-mark-read]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        markAsRead(btn.getAttribute('data-mark-read'));
        renderDropdown(role);
      });
    });
  }

  function refreshBadges() {
    const session = global.SMSAuth ? global.SMSAuth.getSession() : null;
    const role = session ? session.role : 'student';
    const unread = getUnreadCount(role);

    document.querySelectorAll('[data-notif-badge]').forEach((el) => {
      el.textContent = unread;
      el.style.display = unread > 0 ? 'inline-flex' : 'none';
    });
    renderDropdown(role);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  global.SMSNotifications = {
    getNotificationsForRole,
    getUnreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
    clearNotifications,
    categoryMeta,
    formatRelativeTime,
    renderDropdown,
    refreshBadges
  };
})(window);
