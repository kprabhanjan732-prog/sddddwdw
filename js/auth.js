/**
 * Bright Future International School - Smart Attendance Engine
 * Formula: Attendance Percentage = (Total Present Days / Total Working Days) * 100
 */
(function (global) {
  'use strict';

  function getProgressBarClass(pct) {
    if (pct >= 90) return 'progress-green';
    if (pct >= 75) return 'progress-blue';
    return 'progress-red';
  }

  function getStatusBadge(pct, threshold = 75) {
    if (pct >= 90) return { label: 'Excellent', className: 'badge-green' };
    if (pct >= threshold) return { label: 'Eligible', className: 'badge-blue' };
    return { label: 'Below ' + threshold + '% Warning', className: 'badge-red' };
  }

  function calculateStudentAttendance(studentId, subjectFilter = null) {
    const data = global.SMSStorage.getData();
    const threshold = (data.settings && data.settings.attendanceThreshold) || 75;
    let records = (data.attendance || []).filter((r) => r.studentId === studentId);
    if (subjectFilter && subjectFilter !== 'ALL') {
      records = records.filter((r) => r.subject === subjectFilter);
    }

    const totalDays = records.length;
    const present = records.filter((r) => r.status === 'Present').length;
    const absent = records.filter((r) => r.status === 'Absent').length;
    const late = records.filter((r) => r.status === 'Late').length;
    const percentage = totalDays > 0 ? Math.round((present / totalDays) * 1000) / 10 : 0;

    return {
      totalDays,
      present,
      absent,
      late,
      percentage,
      barClass: getProgressBarClass(percentage),
      badge: getStatusBadge(percentage, threshold),
      isBelowThreshold: percentage < threshold,
      threshold
    };
  }

  function getSubjectWiseAttendance(studentId) {
    const data = global.SMSStorage.getData();
    const student = (data.students || []).find((s) => s.id === studentId);
    if (!student) return [];

    const cls = (data.classes || []).find((c) => c.id === student.classId);
    const records = (data.attendance || []).filter((r) => r.studentId === studentId);
    const subjectsSet = new Set(records.map((r) => r.subject));
    if (cls && cls.subjects) {
      cls.subjects.forEach((subj) => {
        if (subj !== 'Physical Education') subjectsSet.add(subj);
      });
    }

    return Array.from(subjectsSet).map((subj) => {
      const stats = calculateStudentAttendance(studentId, subj);
      return { subject: subj, ...stats };
    });
  }

  function getMonthlyCalendarData(studentId, year, monthZeroIndexed) {
    const data = global.SMSStorage.getData();
    const records = (data.attendance || []).filter((r) => r.studentId === studentId);
    const dateMap = {};

    records.forEach((r) => {
      // Priority if multiple subjects logged on same date: Absent > Late > Present
      const current = dateMap[r.date];
      if (!current) dateMap[r.date] = r.status;
      else if (r.status === 'Absent') dateMap[r.date] = 'Absent';
      else if (r.status === 'Late' && current !== 'Absent') dateMap[r.date] = 'Late';
    });

    const firstDay = new Date(year, monthZeroIndexed, 1);
    const startWeekday = firstDay.getDay(); // 0=Sun
    const daysInMonth = new Date(year, monthZeroIndexed + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < startWeekday; i++) {
      cells.push({ empty: true });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dt = new Date(year, monthZeroIndexed, day);
      const iso = year + '-' + String(monthZeroIndexed + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      const isSunday = dt.getDay() === 0;
      const status = isSunday ? 'Sunday' : (dateMap[iso] || 'No Record');
      cells.push({
        empty: false,
        day,
        iso,
        isSunday,
        status
      });
    }

    return cells;
  }

  function getRecordsForSession(classId, subject, date) {
    const data = global.SMSStorage.getData();
    const students = (data.students || []).filter((s) => s.classId === classId);
    const existing = (data.attendance || []).filter(
      (r) => r.classId === classId && r.date === date && r.subject === subject
    );

    return students.map((st) => {
      const found = existing.find((e) => e.studentId === st.id);
      const stats = calculateStudentAttendance(st.id);
      return {
        student: st,
        status: found ? found.status : 'Present',
        alreadySaved: Boolean(found),
        overallStats: stats
      };
    });
  }

  function saveClassAttendance({ date, classId, subject, statusByStudent, teacherId = 'T01' }) {
    if (!date || !classId || !subject) {
      return { ok: false, error: 'Please select class, subject, and date.' };
    }

    global.SMSStorage.updateData((data) => {
      data.attendance = data.attendance || [];
      Object.keys(statusByStudent).forEach((studentId) => {
        const status = statusByStudent[studentId];
        const idx = data.attendance.findIndex(
          (r) => r.date === date && r.classId === classId && r.subject === subject && r.studentId === studentId
        );
        if (idx !== -1) {
          data.attendance[idx].status = status;
          data.attendance[idx].markedBy = teacherId;
        } else {
          data.attendance.push({
            id: 'ATT-' + date + '-' + subject.replace(/\s+/g, '') + '-' + studentId,
            date,
            classId,
            subject,
            studentId,
            status,
            markedBy: teacherId
          });
        }
      });
    });

    global.SMSStorage.addActivity(
      'Attendance saved for Class ' + classId + ' (' + subject + ') on ' + date,
      'fa-clipboard-check',
      'green'
    );
    return { ok: true };
  }

  function getStudentsBelowThreshold() {
    const data = global.SMSStorage.getData();
    const threshold = (data.settings && data.settings.attendanceThreshold) || 75;
    return (data.students || [])
      .map((st) => ({
        student: st,
        stats: calculateStudentAttendance(st.id)
      }))
      .filter((item) => item.stats.percentage < threshold)
      .sort((a, b) => a.stats.percentage - b.stats.percentage);
  }

  function getClassAttendanceSummary() {
    const data = global.SMSStorage.getData();
    return (data.classes || []).map((cls) => {
      const students = (data.students || []).filter((s) => s.classId === cls.id);
      if (!students.length) {
        return { classId: cls.id, totalStudents: 0, avgAttendance: 0, below75Count: 0 };
      }
      let sum = 0;
      let below = 0;
      students.forEach((s) => {
        const stStats = calculateStudentAttendance(s.id);
        sum += stStats.percentage;
        if (stStats.isBelowThreshold) below++;
      });
      const avg = Math.round((sum / students.length) * 10) / 10;
      return {
        classId: cls.id,
        totalStudents: students.length,
        avgAttendance: avg,
        below75Count: below,
        barClass: getProgressBarClass(avg)
      };
    });
  }

  function getSchoolAttendancePercentage() {
    const summaries = getClassAttendanceSummary();
    if (!summaries.length) return 0;
    const total = summaries.reduce((acc, c) => acc + c.avgAttendance, 0);
    return Math.round((total / summaries.length) * 10) / 10;
  }

  global.SMSAttendance = {
    getProgressBarClass,
    getStatusBadge,
    calculateStudentAttendance,
    getSubjectWiseAttendance,
    getMonthlyCalendarData,
    getRecordsForSession,
    saveClassAttendance,
    getStudentsBelowThreshold,
    getClassAttendanceSummary,
    getSchoolAttendancePercentage
  };
})(window);
