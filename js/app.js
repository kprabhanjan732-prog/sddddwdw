/**
 * Bright Future International School - Smart Timetable & Conflict Detection Engine
 */
(function (global) {
  'use strict';

  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function toMinutes(hhmm) {
    if (!hhmm || !hhmm.includes(':')) return 0;
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function formatTime12(hhmm) {
    if (!hhmm) return '';
    const [hRaw, mRaw] = hhmm.split(':').map(Number);
    const suffix = hRaw >= 12 ? 'PM' : 'AM';
    const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
    return String(h12).padStart(2, '0') + ':' + String(mRaw).padStart(2, '0') + ' ' + suffix;
  }

  function formatRange12(start, end) {
    return formatTime12(start) + ' – ' + formatTime12(end);
  }

  function timesOverlap(startA, endA, startB, endB) {
    const a1 = toMinutes(startA);
    const a2 = toMinutes(endA);
    const b1 = toMinutes(startB);
    const b2 = toMinutes(endB);
    return a1 < b2 && b1 < a2;
  }

  function getTeacherName(teacherId) {
    const data = global.SMSStorage.getData();
    const t = (data.teachers || []).find((x) => x.id === teacherId);
    return t ? t.name : 'TBA';
  }

  function getEffectiveNow(overrideDay, overrideTime) {
    const now = new Date();
    const dayName = overrideDay && WEEKDAYS.includes(overrideDay)
      ? overrideDay
      : WEEKDAYS[now.getDay()];

    let timeStr;
    if (overrideTime && /^\d{2}:\d{2}$/.test(overrideTime)) {
      timeStr = overrideTime;
    } else {
      timeStr = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    }

    return {
      dayName,
      timeStr,
      minutes: toMinutes(timeStr),
      dateObj: now
    };
  }

  function getClassScheduleForDay(classId, dayName) {
    if (dayName === 'Sunday') return [];
    const data = global.SMSStorage.getData();
    const lectures = (data.timetable || [])
      .filter((item) => item.classId === classId && item.day === dayName)
      .map((item) => ({
        ...item,
        isBreak: false,
        teacherName: getTeacherName(item.teacherId),
        timeLabel: formatRange12(item.startTime, item.endTime)
      }));

    // Merge standard school breaks if not overlapping with custom breaks
    const breaks = global.SMSStorage.TIME_SLOTS
      .filter((s) => s.isBreak)
      .map((b) => ({
        id: b.id,
        classId,
        day: dayName,
        startTime: b.start,
        endTime: b.end,
        subject: b.breakName,
        teacherId: null,
        teacherName: '—',
        room: '—',
        isBreak: true,
        timeLabel: b.label
      }));

    return [...lectures, ...breaks].sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));
  }

  function getTeacherScheduleForDay(teacherId, dayName) {
    if (dayName === 'Sunday') return [];
    const data = global.SMSStorage.getData();
    const lectures = (data.timetable || [])
      .filter((item) => item.teacherId === teacherId && item.day === dayName)
      .map((item) => ({
        ...item,
        isBreak: false,
        teacherName: getTeacherName(item.teacherId),
        timeLabel: formatRange12(item.startTime, item.endTime)
      }));

    const breaks = global.SMSStorage.TIME_SLOTS
      .filter((s) => s.isBreak)
      .map((b) => ({
        id: b.id,
        classId: 'All',
        day: dayName,
        startTime: b.start,
        endTime: b.end,
        subject: b.breakName,
        teacherId,
        teacherName: '—',
        room: '—',
        isBreak: true,
        timeLabel: b.label
      }));

    return [...lectures, ...breaks].sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));
  }

  function analyzeScheduleStatus(slots, effectiveNow) {
    if (effectiveNow.dayName === 'Sunday') {
      return {
        isSunday: true,
        isBreak: false,
        currentSlot: null,
        nextLecture: null,
        headline: 'No Classes Today',
        subtext: 'Sunday Holiday • Bright Future International School is closed today.',
        slotStates: {}
      };
    }

    const nowMin = effectiveNow.minutes;
    let currentSlot = null;
    let nextLecture = null;
    const slotStates = {};

    slots.forEach((slot) => {
      const sMin = toMinutes(slot.startTime);
      const eMin = toMinutes(slot.endTime);

      if (nowMin >= sMin && nowMin < eMin) {
        currentSlot = slot;
        slotStates[slot.id] = 'current';
      } else if (nowMin >= eMin) {
        slotStates[slot.id] = 'completed';
      } else {
        slotStates[slot.id] = 'upcoming';
        if (!nextLecture && !slot.isBreak) {
          nextLecture = slot;
        }
      }
    });

    if (currentSlot && currentSlot.isBreak) {
      return {
        isSunday: false,
        isBreak: true,
        currentSlot,
        nextLecture,
        headline: 'Break Time (' + currentSlot.subject + ')',
        subtext: nextLecture
          ? 'Next Lecture: ' + nextLecture.subject + ' by ' + nextLecture.teacherName + ' (' + formatTime12(nextLecture.startTime) + ')'
          : 'No more lectures scheduled today.',
        slotStates
      };
    }

    if (currentSlot && !currentSlot.isBreak) {
      return {
        isSunday: false,
        isBreak: false,
        currentSlot,
        nextLecture,
        headline: 'Currently Running: ' + currentSlot.subject + ' by ' + currentSlot.teacherName,
        subtext: nextLecture
          ? 'Next Lecture: ' + nextLecture.subject + ' by ' + nextLecture.teacherName + ' • ' + nextLecture.room + ' (' + formatTime12(nextLecture.startTime) + ')'
          : 'Last lecture of the day! School ends at 02:00 PM.',
        slotStates
      };
    }

    // Outside active slot hours (before 08:00 AM or after 02:00 PM)
    const firstLecture = slots.find((s) => !s.isBreak && toMinutes(s.startTime) > nowMin);
    if (firstLecture) {
      return {
        isSunday: false,
        isBreak: false,
        currentSlot: null,
        nextLecture: firstLecture,
        headline: 'School Opens at 08:00 AM',
        subtext: 'Next Lecture: ' + firstLecture.subject + ' by ' + firstLecture.teacherName + ' (' + formatTime12(firstLecture.startTime) + ')',
        slotStates
      };
    }

    return {
      isSunday: false,
      isBreak: false,
      currentSlot: null,
      nextLecture: null,
      headline: 'School Hours Completed for Today',
      subtext: 'All scheduled lectures (08:00 AM – 02:00 PM) have concluded for ' + effectiveNow.dayName + '.',
      slotStates
    };
  }

  function getLiveClassStatus(classId, overrideDay, overrideTime) {
    const eff = getEffectiveNow(overrideDay, overrideTime);
    const slots = getClassScheduleForDay(classId, eff.dayName);
    return { ...analyzeScheduleStatus(slots, eff), slots, effectiveNow: eff };
  }

  function getLiveTeacherStatus(teacherId, overrideDay, overrideTime) {
    const eff = getEffectiveNow(overrideDay, overrideTime);
    const slots = getTeacherScheduleForDay(teacherId, eff.dayName);
    const status = analyzeScheduleStatus(slots, eff);
    if (status.currentSlot && !status.currentSlot.isBreak) {
      status.headline = 'Currently Teaching: Class ' + status.currentSlot.classId + ' — ' + status.currentSlot.subject;
    }
    if (status.nextLecture) {
      status.subtext = 'Next Class: Class ' + status.nextLecture.classId + ' (' + status.nextLecture.subject + ') at ' + formatTime12(status.nextLecture.startTime) + ' in ' + status.nextLecture.room;
    }
    return { ...status, slots, effectiveNow: eff };
  }

  function checkConflict(candidate) {
    const { day, startTime, endTime, teacherId, room, classId, excludeId } = candidate;
    if (!day || !startTime || !endTime || !teacherId || !room || !classId) {
      return { conflict: true, message: 'All timetable fields (class, day, start time, end time, subject, teacher, room) are required.' };
    }
    if (toMinutes(startTime) >= toMinutes(endTime)) {
      return { conflict: true, message: 'End time must be later than start time.' };
    }
    // Check break overlap
    const breakOverlap = global.SMSStorage.TIME_SLOTS.find(
      (b) => b.isBreak && timesOverlap(b.start, b.end, startTime, endTime)
    );
    if (breakOverlap) {
      return { conflict: true, message: 'Selected time overlaps with ' + breakOverlap.breakName + ' (' + breakOverlap.label + ').' };
    }

    const data = global.SMSStorage.getData();
    const daySlots = (data.timetable || []).filter((e) => e.day === day && e.id !== excludeId);

    for (const existing of daySlots) {
      if (!timesOverlap(existing.startTime, existing.endTime, startTime, endTime)) continue;

      if (existing.classId === classId) {
        return {
          conflict: true,
          type: 'class',
          message: 'Class ' + classId + ' already has ' + existing.subject + ' scheduled from ' + formatRange12(existing.startTime, existing.endTime) + ' on ' + day + '.'
        };
      }
      if (existing.teacherId === teacherId) {
        return {
          conflict: true,
          type: 'teacher',
          message: 'Teacher Conflict: ' + getTeacherName(teacherId) + ' is already teaching Class ' + existing.classId + ' (' + existing.subject + ') from ' + formatRange12(existing.startTime, existing.endTime) + ' on ' + day + '.'
        };
      }
      if (existing.room.trim().toLowerCase() === room.trim().toLowerCase()) {
        return {
          conflict: true,
          type: 'room',
          message: 'Classroom Conflict: ' + room + ' is already occupied by Class ' + existing.classId + ' (' + existing.subject + ') from ' + formatRange12(existing.startTime, existing.endTime) + ' on ' + day + '.'
        };
      }
    }

    return { conflict: false };
  }

  function saveSlot(slotData) {
    const check = checkConflict(slotData);
    if (check.conflict) return { ok: false, error: check.message };

    global.SMSStorage.updateData((data) => {
      if (slotData.excludeId) {
        const idx = data.timetable.findIndex((t) => t.id === slotData.excludeId);
        if (idx !== -1) {
          data.timetable[idx] = {
            id: slotData.excludeId,
            classId: slotData.classId,
            day: slotData.day,
            startTime: slotData.startTime,
            endTime: slotData.endTime,
            subject: slotData.subject,
            teacherId: slotData.teacherId,
            room: slotData.room
          };
          return;
        }
      }
      data.timetable.push({
        id: 'TT-' + Date.now(),
        classId: slotData.classId,
        day: slotData.day,
        startTime: slotData.startTime,
        endTime: slotData.endTime,
        subject: slotData.subject,
        teacherId: slotData.teacherId,
        room: slotData.room
      });
    });

    global.SMSStorage.addActivity(
      'Updated timetable slot for Class ' + slotData.classId + ' (' + slotData.day + ', ' + slotData.subject + ')',
      'fa-calendar-days',
      'blue'
    );
    return { ok: true };
  }

  function deleteSlot(slotId) {
    global.SMSStorage.updateData((data) => {
      data.timetable = (data.timetable || []).filter((t) => t.id !== slotId);
    });
  }

  function validateAllConflicts() {
    const data = global.SMSStorage.getData();
    const list = data.timetable || [];
    const conflicts = [];

    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        if (a.day !== b.day) continue;
        if (!timesOverlap(a.startTime, a.endTime, b.startTime, b.endTime)) continue;

        if (a.teacherId === b.teacherId) {
          conflicts.push('Teacher conflict (' + getTeacherName(a.teacherId) + ') on ' + a.day + ' between ' + a.classId + ' and ' + b.classId);
        }
        if (a.room.toLowerCase() === b.room.toLowerCase()) {
          conflicts.push('Room conflict (' + a.room + ') on ' + a.day + ' between ' + a.classId + ' and ' + b.classId);
        }
      }
    }
    return conflicts;
  }

  global.SMSTimetable = {
    WEEKDAYS,
    toMinutes,
    formatTime12,
    formatRange12,
    getTeacherName,
    getEffectiveNow,
    getClassScheduleForDay,
    getTeacherScheduleForDay,
    getLiveClassStatus,
    getLiveTeacherStatus,
    checkConflict,
    saveSlot,
    deleteSlot,
    validateAllConflicts
  };
})(window);
