/**
 * Bright Future International School - Simulated Authentication & Role Guard
 * NOTE: Client-side LocalStorage simulation only — not secure production authentication.
 */
(function (global) {
  'use strict';

  const AUTH_KEY = 'bfis_sms_session_v1';
  const REMEMBER_KEY = 'bfis_sms_remember_v1';

  const DEMO_ACCOUNTS = {
    student: {
      username: 'student',
      password: 'student123',
      role: 'student',
      displayName: 'Aarav Patel',
      entityId: 'S101',
      subtitle: 'Class 12-A • Roll No. 12A01'
    },
    teacher: {
      username: 'teacher',
      password: 'teacher123',
      role: 'teacher',
      displayName: 'Priya Sharma',
      entityId: 'T01',
      subtitle: 'Senior English Faculty • Class Teacher 12-A'
    },
    principal: {
      username: 'principal',
      password: 'admin123',
      role: 'principal',
      displayName: 'Dr. Arvind Malhotra',
      entityId: 'P01',
      subtitle: 'Principal & Administrator'
    },
    parent: {
      username: 'parent',
      password: 'parent123',
      role: 'parent',
      displayName: 'Rajesh Patel',
      entityId: 'PAR01',
      childIds: ['S101', 'S105'],
      subtitle: 'Parent Guardian • Aarav & Karan Patel'
    }
  };

  function getRootPrefix() {
    const path = window.location.pathname.replace(/\\/g, '/');
    if (
      path.includes('/student/') ||
      path.includes('/teacher/') ||
      path.includes('/principal/') ||
      path.includes('/parent/')
    ) {
      return '../';
    }
    return '';
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function saveSession(session, remember = true) {
    const payload = JSON.stringify(session);
    if (remember) {
      localStorage.setItem(AUTH_KEY, payload);
      sessionStorage.removeItem(AUTH_KEY);
      localStorage.setItem(REMEMBER_KEY, JSON.stringify({ username: session.username, role: session.role }));
    } else {
      sessionStorage.setItem(AUTH_KEY, payload);
      localStorage.removeItem(AUTH_KEY);
    }
  }

  function login(username, password, role, remember = true) {
    const cleanUser = (username || '').trim().toLowerCase();
    const cleanRole = (role || '').trim().toLowerCase();
    const account = DEMO_ACCOUNTS[cleanUser];

    if (!account) {
      return { ok: false, error: 'Invalid demo username. Use student, teacher, principal, or parent.' };
    }
    if (account.password !== password) {
      return { ok: false, error: 'Incorrect password for demo account "' + cleanUser + '".' };
    }
    if (cleanRole && account.role !== cleanRole) {
      return { ok: false, error: 'Selected role does not match this account. Please select "' + account.role + '".' };
    }

    const session = {
      username: account.username,
      role: account.role,
      displayName: account.displayName,
      entityId: account.entityId,
      childIds: account.childIds || null,
      subtitle: account.subtitle,
      loginAt: new Date().toISOString()
    };

    saveSession(session, remember);
    return { ok: true, session };
  }

  function logout() {
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
    window.location.href = getRootPrefix() + 'login.html';
  }

  function getDashboardPath(role) {
    const prefix = getRootPrefix();
    if (role === 'student') return prefix + 'student/dashboard.html';
    if (role === 'teacher') return prefix + 'teacher/dashboard.html';
    if (role === 'principal') return prefix + 'principal/dashboard.html';
    if (role === 'parent') return prefix + 'parent/dashboard.html';
    return prefix + 'login.html';
  }

  function requireRole(expectedRole) {
    let session = getSession();
    // Auto-provide seamless demo session if opened directly during college project evaluation?
    // Better: if no session exists, redirect to login unless URL has ?demo=1, OR auto-restore role demo?
    // Wait: prompt says "After successful login: Student should open Student Dashboard...".
    // If someone directly opens student/dashboard.html without logging in, let's gently initialize or redirect?
    // Redirecting to login.html with ?role=expectedRole makes role-based login secure-feeling AND effortless!
    if (!session) {
      window.location.href = getRootPrefix() + 'login.html?role=' + encodeURIComponent(expectedRole);
      return null;
    }
    if (expectedRole && session.role !== expectedRole) {
      window.location.href = getDashboardPath(session.role);
      return null;
    }
    return session;
  }

  function switchActiveStudent(studentId) {
    const session = getSession();
    if (!session) return;
    const data = global.SMSStorage.getData();
    const st = data.students.find((s) => s.id === studentId);
    if (!st) return;
    session.entityId = st.id;
    session.displayName = st.name;
    session.subtitle = 'Class ' + st.classId + ' • Roll No. ' + st.rollNo;
    saveSession(session, true);
  }

  function switchActiveTeacher(teacherId) {
    const session = getSession();
    if (!session) return;
    const data = global.SMSStorage.getData();
    const t = data.teachers.find((item) => item.id === teacherId);
    if (!t) return;
    session.entityId = t.id;
    session.displayName = t.name;
    session.subtitle = t.subject + ' Faculty • Classes: ' + t.classes.join(', ');
    saveSession(session, true);
  }

  function getRemembered() {
    try {
      const raw = localStorage.getItem(REMEMBER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  global.SMSAuth = {
    DEMO_ACCOUNTS,
    getRootPrefix,
    getSession,
    login,
    logout,
    getDashboardPath,
    requireRole,
    switchActiveStudent,
    switchActiveTeacher,
    getRemembered
  };
})(window);
