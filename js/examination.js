/**
 * Bright Future International School - Configurable Smart Learner Performance Engine
 */
(function (global) {
  'use strict';

  function getThresholds() {
    const data = global.SMSStorage.getData();
    const s = data.settings || {};
    return {
      fast: Number(s.fastThreshold ?? 75),
      medium: Number(s.mediumThreshold ?? 40)
    };
  }

  function classifyPercentage(pct) {
    const { fast, medium } = getThresholds();
    if (pct >= fast) {
      return {
        key: 'fast',
        label: 'Fast Learner',
        rangeLabel: fast + '% – 100%',
        badgeClass: 'badge-green',
        cardClass: 'learner-card-fast',
        color: '#10b981'
      };
    }
    if (pct >= medium) {
      return {
        key: 'medium',
        label: 'Medium Learner',
        rangeLabel: medium + '% – ' + (fast - 1) + '%',
        badgeClass: 'badge-blue',
        cardClass: 'learner-card-medium',
        color: '#3b82f6'
      };
    }
    return {
      key: 'slow',
      label: 'Slow Learner',
      rangeLabel: 'Below ' + medium + '%',
      badgeClass: 'badge-red',
      cardClass: 'learner-card-slow',
      color: '#ef4444'
    };
  }

  function getSuggestion(categoryKey, weakSubjects, attPct) {
    const weakStr = weakSubjects.length ? weakSubjects.join(', ') : 'core concepts';
    if (categoryKey === 'fast') {
      return 'Encourage Olympiad/advanced problem sets and peer-mentoring roles. Keep challenging with higher-order application tasks.';
    }
    if (categoryKey === 'medium') {
      const attNote = attPct < 75 ? ' Improve attendance above 75% first.' : '';
      return 'Target consistent weekly revision in ' + weakStr + ' and practice timed mock papers to move into the Fast Learner bracket.' + attNote;
    }
    const attAlert = attPct < 75 ? ' Critical: attendance (' + attPct + '%) is also below 75% — notify parents immediately.' : '';
    return 'Needs immediate remedial sessions in ' + weakStr + ', simplified concept worksheets, and weekly 1-on-1 faculty check-ins.' + attAlert;
  }

  function getClassifiedStudents({ classId = 'ALL', examId = null, category = 'ALL' } = {}) {
    const data = global.SMSStorage.getData();
    const targetExamId = examId || (global.SMSExam.getLatestCompletedExam() && global.SMSExam.getLatestCompletedExam().id) || 'EX3';
    const { fast } = getThresholds();

    const students = (data.students || []).filter((s) => !classId || classId === 'ALL' || s.classId === classId);
    const enriched = students.map((st) => {
      const examSum = global.SMSExam.getStudentExamSummary(st.id, targetExamId);
      const attStats = global.SMSAttendance.calculateStudentAttendance(st.id);
      const cls = classifyPercentage(examSum.percentage);
      const weakSubjects = examSum.records
        .filter((r) => r.percentage < fast)
        .sort((a, b) => a.percentage - b.percentage)
        .slice(0, 2)
        .map((r) => r.subject);
      const strongSubjects = examSum.records
        .filter((r) => r.percentage >= fast)
        .sort((a, b) => b.percentage - a.percentage)
        .slice(0, 2)
        .map((r) => r.subject);

      return {
        student: st,
        examId: targetExamId,
        examName: examSum.exam ? examSum.exam.name : '',
        totalObtained: examSum.totalObtained,
        totalMax: examSum.totalMax,
        percentage: examSum.percentage,
        grade: examSum.grade,
        records: examSum.records,
        attendancePct: attStats.percentage,
        classification: cls,
        weakSubjects,
        strongSubjects,
        suggestion: getSuggestion(cls.key, weakSubjects, attStats.percentage)
      };
    });

    const filtered = category === 'ALL'
      ? enriched
      : enriched.filter((item) => item.classification.key === category);

    return filtered.sort((a, b) => b.percentage - a.percentage);
  }

  function getCategoryCounts(list) {
    const counts = { fast: 0, medium: 0, slow: 0 };
    list.forEach((item) => {
      counts[item.classification.key]++;
    });
    return counts;
  }

  function getMentorNotes(studentId = null) {
    const data = global.SMSStorage.getData();
    const notes = data.mentorNotes || [];
    if (!studentId) return notes;
    return notes.filter((n) => n.studentId === studentId);
  }

  function addMentorNote({ studentId, teacherId, focusArea, actionPlan }) {
    if (!studentId || !focusArea || !actionPlan) {
      return { ok: false, error: 'Please complete both focus area and action plan.' };
    }
    const note = {
      id: 'MN-' + Date.now(),
      studentId,
      teacherId: teacherId || 'T01',
      date: new Date().toISOString().slice(0, 10),
      focusArea,
      actionPlan
    };
    global.SMSStorage.updateData((data) => {
      data.mentorNotes = data.mentorNotes || [];
      data.mentorNotes.unshift(note);
    });
    global.SMSStorage.addActivity('Added remedial mentoring note for student ' + studentId, 'fa-notes-medical', 'purple');
    return { ok: true, note };
  }

  global.SMSPerformance = {
    getThresholds,
    classifyPercentage,
    getSuggestion,
    getClassifiedStudents,
    getCategoryCounts,
    getMentorNotes,
    addMentorNote
  };
})(window);
