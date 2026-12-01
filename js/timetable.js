/**
 * Bright Future International School - Examination & Grade Calculation Engine
 */
(function (global) {
  'use strict';

  function calculateGrade(pct) {
    if (pct >= 90) return 'A+';
    if (pct >= 80) return 'A';
    if (pct >= 70) return 'B+';
    if (pct >= 60) return 'B';
    if (pct >= 50) return 'C';
    if (pct >= 40) return 'D';
    return 'F';
  }

  function gradeBadgeClass(grade) {
    if (grade === 'A+' || grade === 'A') return 'badge-green';
    if (grade === 'B+' || grade === 'B') return 'badge-blue';
    if (grade === 'C' || grade === 'D') return 'badge-yellow';
    return 'badge-red';
  }

  function getCompletedExams() {
    const data = global.SMSStorage.getData();
    return (data.exams || []).filter((e) => e.status === 'Completed');
  }

  function getLatestCompletedExam() {
    const completed = getCompletedExams();
    return completed.length ? completed[completed.length - 1] : null;
  }

  function getStudentExamSummary(studentId, examId) {
    const data = global.SMSStorage.getData();
    const exam = (data.exams || []).find((e) => e.id === examId);
    const records = (data.marks || []).filter((m) => m.studentId === studentId && m.examId === examId);

    const totalMax = records.reduce((s, r) => s + Number(r.maxMarks || 100), 0);
    const totalObtained = records.reduce((s, r) => s + Number(r.obtainedMarks || 0), 0);
    const percentage = totalMax > 0 ? Math.round((totalObtained / totalMax) * 1000) / 10 : 0;
    const grade = calculateGrade(percentage);

    const subjectRows = records.map((r) => {
      const subPct = r.maxMarks > 0 ? Math.round((r.obtainedMarks / r.maxMarks) * 1000) / 10 : 0;
      // Compute class average & high/low for this subject in this exam
      const peers = (data.marks || []).filter(
        (m) => m.examId === examId && m.classId === r.classId && m.subject === r.subject
      );
      const scores = peers.map((p) => Number(p.obtainedMarks));
      const classAvg = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : subPct;
      const highest = scores.length ? Math.max(...scores) : r.obtainedMarks;
      const lowest = scores.length ? Math.min(...scores) : r.obtainedMarks;

      return {
        ...r,
        percentage: subPct,
        grade: calculateGrade(subPct),
        classAvg,
        highest,
        lowest
      };
    });

    return {
      exam,
      records: subjectRows,
      totalObtained,
      totalMax,
      percentage,
      grade
    };
  }

  function getStudentAllExamsSummary(studentId) {
    return getCompletedExams().map((ex) => getStudentExamSummary(studentId, ex.id));
  }

  function getClassExamAnalytics(classId, examId) {
    const data = global.SMSStorage.getData();
    const students = (data.students || []).filter((s) => !classId || classId === 'ALL' || s.classId === classId);
    const studentResults = students.map((st) => {
      const sum = getStudentExamSummary(st.id, examId);
      return {
        student: st,
        ...sum
      };
    }).filter((r) => r.records.length > 0);

    const pcts = studentResults.map((r) => r.percentage);
    const average = pcts.length ? Math.round((pcts.reduce((a, b) => a + b, 0) / pcts.length) * 10) / 10 : 0;
    const highest = pcts.length ? Math.max(...pcts) : 0;
    const lowest = pcts.length ? Math.min(...pcts) : 0;
    const passCount = pcts.filter((p) => p >= 40).length;
    const passRate = pcts.length ? Math.round((passCount / pcts.length) * 1000) / 10 : 0;

    // Subject-wise averages
    const marksPool = (data.marks || []).filter(
      (m) => m.examId === examId && (!classId || classId === 'ALL' || m.classId === classId)
    );
    const bySubj = {};
    marksPool.forEach((m) => {
      if (!bySubj[m.subject]) bySubj[m.subject] = [];
      bySubj[m.subject].push((m.obtainedMarks / m.maxMarks) * 100);
    });

    const subjectStats = Object.keys(bySubj).map((subj) => {
      const arr = bySubj[subj];
      const avg = Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10;
      return {
        subject: subj,
        average: avg,
        highest: Math.round(Math.max(...arr) * 10) / 10,
        lowest: Math.round(Math.min(...arr) * 10) / 10
      };
    });

    return {
      average,
      highest,
      lowest,
      passRate,
      studentResults: studentResults.sort((a, b) => b.percentage - a.percentage),
      subjectStats
    };
  }

  function getTopLeaderboard(limit = 10, examId = null, classId = 'ALL') {
    const targetExam = examId || (getLatestCompletedExam() && getLatestCompletedExam().id) || 'EX3';
    const analytics = getClassExamAnalytics(classId, targetExam);
    return analytics.studentResults.slice(0, limit).map((item, idx) => ({
      rank: idx + 1,
      ...item
    }));
  }

  function saveSubjectMarks({ examId, classId, subject, entries, maxMarks = 100 }) {
    if (!examId || !classId || !subject) return { ok: false, error: 'Missing exam, class, or subject.' };

    for (const entry of entries) {
      const val = Number(entry.obtainedMarks);
      if (isNaN(val) || val < 0 || val > maxMarks) {
        return { ok: false, error: 'Invalid marks for student. Must be between 0 and ' + maxMarks + '.' };
      }
    }

    global.SMSStorage.updateData((data) => {
      data.marks = data.marks || [];
      entries.forEach((entry) => {
        const val = Number(entry.obtainedMarks);
        const idx = data.marks.findIndex(
          (m) => m.examId === examId && m.studentId === entry.studentId && m.subject === subject
        );
        if (idx !== -1) {
          data.marks[idx].obtainedMarks = val;
          data.marks[idx].maxMarks = Number(maxMarks);
        } else {
          data.marks.push({
            id: examId + '-' + entry.studentId + '-' + subject.replace(/\s+/g, ''),
            examId,
            studentId: entry.studentId,
            classId,
            subject,
            obtainedMarks: val,
            maxMarks: Number(maxMarks)
          });
        }
      });

      const exam = (data.exams || []).find((e) => e.id === examId);
      if (exam && exam.status === 'Upcoming') {
        const distinctSubjects = new Set(data.marks.filter((m) => m.examId === examId).map((m) => m.subject));
        if (distinctSubjects.size >= 4) {
          exam.status = 'Completed';
        }
      }
    });

    global.SMSStorage.addActivity(
      'Marks updated for Class ' + classId + ' — ' + subject,
      'fa-pen-to-square',
      'purple'
    );
    return { ok: true };
  }

  function createExam({ name, type, date, maxMarks = 100, classes }) {
    if (!name || !type || !date) return { ok: false, error: 'Please provide exam name, type, and date.' };

    const newExam = {
      id: 'EX-' + Date.now(),
      name,
      type,
      date,
      maxMarks: Number(maxMarks) || 100,
      status: 'Upcoming',
      classes: classes && classes.length ? classes : ['10-A', '10-B', '11-A', '11-B', '12-A', '12-B']
    };

    global.SMSStorage.updateData((data) => {
      data.exams = data.exams || [];
      data.exams.push(newExam);
      data.calendarEvents = data.calendarEvents || [];
      data.calendarEvents.push({
        id: 'EV-' + Date.now(),
        title: name + ' (' + type + ')',
        date,
        type: 'exam',
        description: 'Scheduled for classes: ' + newExam.classes.join(', ')
      });
    });

    if (global.SMSNotifications) {
      global.SMSNotifications.addNotification({
        title: name + ' Scheduled',
        message: name + ' (' + type + ') is scheduled for ' + date + '.',
        category: 'exam',
        targetRole: 'all'
      });
    }

    global.SMSStorage.addActivity('Scheduled new exam: ' + name + ' on ' + date, 'fa-calendar-check', 'blue');
    return { ok: true, exam: newExam };
  }

  global.SMSExam = {
    calculateGrade,
    gradeBadgeClass,
    getCompletedExams,
    getLatestCompletedExam,
    getStudentExamSummary,
    getStudentAllExamsSummary,
    getClassExamAnalytics,
    getTopLeaderboard,
    saveSubjectMarks,
    createExam
  };
})(window);
