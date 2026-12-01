/**
 * Bright Future International School - LocalStorage Data Engine & Seed Dataset
 * Static Frontend Simulation Only
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'bfis_sms_data_v1';

  const TIME_SLOTS = [
    { id: 'P1', start: '08:00', end: '09:00', label: '08:00–09:00 AM', isBreak: false },
    { id: 'P2', start: '09:00', end: '10:00', label: '09:00–10:00 AM', isBreak: false },
    { id: 'P3', start: '10:00', end: '11:00', label: '10:00–11:00 AM', isBreak: false },
    { id: 'B1', start: '11:00', end: '11:15', label: '11:00–11:15 AM', isBreak: true, breakName: 'Short Break' },
    { id: 'P4', start: '11:15', end: '12:00', label: '11:15 AM–12:00 PM', isBreak: false },
    { id: 'P5', start: '12:00', end: '13:00', label: '12:00–01:00 PM', isBreak: false },
    { id: 'B2', start: '13:00', end: '13:30', label: '01:00–01:30 PM', isBreak: true, breakName: 'Lunch Break' },
    { id: 'P6', start: '13:30', end: '14:00', label: '01:30–02:00 PM', isBreak: false }
  ];

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Monday base matrix: 6 teaching periods across 6 classes.
  // Every period column contains 6 distinct teachers and 6 distinct rooms.
  const MONDAY_BASE = {
    '12-A': [
      { subject: 'English', teacherId: 'T01', room: 'Room 101' },
      { subject: 'Physics', teacherId: 'T02', room: 'Room 102' },
      { subject: 'Chemistry', teacherId: 'T03', room: 'Room 103' },
      { subject: 'Computer Science', teacherId: 'T04', room: 'Lab 1' },
      { subject: 'Mathematics', teacherId: 'T05', room: 'Room 104' },
      { subject: 'Physical Education', teacherId: 'T06', room: 'Ground' }
    ],
    '12-B': [
      { subject: 'Physics', teacherId: 'T02', room: 'Room 102' },
      { subject: 'Chemistry', teacherId: 'T03', room: 'Room 103' },
      { subject: 'Mathematics', teacherId: 'T05', room: 'Room 104' },
      { subject: 'English', teacherId: 'T01', room: 'Room 101' },
      { subject: 'Biology', teacherId: 'T07', room: 'Bio Lab' },
      { subject: 'Computer Science', teacherId: 'T04', room: 'Lab 1' }
    ],
    '11-A': [
      { subject: 'Mathematics', teacherId: 'T05', room: 'Room 104' },
      { subject: 'English', teacherId: 'T01', room: 'Room 101' },
      { subject: 'Computer Science', teacherId: 'T04', room: 'Lab 1' },
      { subject: 'Physics', teacherId: 'T02', room: 'Room 102' },
      { subject: 'Chemistry', teacherId: 'T03', room: 'Room 103' },
      { subject: 'Biology', teacherId: 'T07', room: 'Bio Lab' }
    ],
    '11-B': [
      { subject: 'Biology', teacherId: 'T07', room: 'Bio Lab' },
      { subject: 'Economics', teacherId: 'T08', room: 'Room 105' },
      { subject: 'English', teacherId: 'T01', room: 'Room 101' },
      { subject: 'Business Studies', teacherId: 'T09', room: 'Room 106' },
      { subject: 'Computer Science', teacherId: 'T04', room: 'Lab 1' },
      { subject: 'Mathematics', teacherId: 'T05', room: 'Room 104' }
    ],
    '10-A': [
      { subject: 'Social Studies', teacherId: 'T08', room: 'Room 105' },
      { subject: 'Mathematics', teacherId: 'T05', room: 'Room 104' },
      { subject: 'Science', teacherId: 'T07', room: 'Bio Lab' },
      { subject: 'Physical Education', teacherId: 'T06', room: 'Ground' },
      { subject: 'Hindi', teacherId: 'T09', room: 'Room 106' },
      { subject: 'English', teacherId: 'T01', room: 'Room 101' }
    ],
    '10-B': [
      { subject: 'Hindi', teacherId: 'T09', room: 'Room 106' },
      { subject: 'Computer Science', teacherId: 'T04', room: 'Lab 1' },
      { subject: 'Social Studies', teacherId: 'T08', room: 'Room 105' },
      { subject: 'Mathematics', teacherId: 'T05', room: 'Room 104' },
      { subject: 'English', teacherId: 'T01', room: 'Room 101' },
      { subject: 'Science', teacherId: 'T03', room: 'Room 103' }
    ]
  };

  // Permutations of the 6 teaching columns so every day has a fresh order and 0 overlaps
  const DAY_PERMUTATIONS = {
    Monday: [0, 1, 2, 3, 4, 5],
    Tuesday: [4, 0, 3, 1, 5, 2],
    Wednesday: [1, 4, 0, 5, 2, 3],
    Thursday: [2, 3, 4, 0, 1, 5],
    Friday: [3, 2, 1, 4, 0, 5],
    Saturday: [5, 1, 2, 4, 3, 0]
  };

  function buildInitialTimetable() {
    const entries = [];
    const teachingSlots = TIME_SLOTS.filter((s) => !s.isBreak);
    let seq = 1;

    DAYS.forEach((day) => {
      const perm = DAY_PERMUTATIONS[day];
      Object.keys(MONDAY_BASE).forEach((classId) => {
        const baseList = MONDAY_BASE[classId];
        perm.forEach((sourceIdx, targetPeriodIdx) => {
          const item = baseList[sourceIdx];
          const slot = teachingSlots[targetPeriodIdx];
          entries.push({
            id: 'TT' + String(seq++).padStart(4, '0'),
            classId: classId,
            day: day,
            startTime: slot.start,
            endTime: slot.end,
            subject: item.subject,
            teacherId: item.teacherId,
            room: item.room
          });
        });
      });
    });

    return entries;
  }

  function buildSeedStudents() {
    const students = [
      // Class 12-A (Includes prompt's exact 6 benchmark students)
      { id: 'S101', name: 'Aarav Patel', rollNo: '12A01', classId: '12-A', grade: '12', section: 'A', email: 'aarav.patel@bfis.edu', phone: '+91 98250 11201', parentName: 'Rajesh Patel', gender: 'Male', dob: '2009-04-14' },
      { id: 'S102', name: 'Riya Shah', rollNo: '12A02', classId: '12-A', grade: '12', section: 'A', email: 'riya.shah@bfis.edu', phone: '+91 98250 11202', parentName: 'Deepak Shah', gender: 'Female', dob: '2009-07-22' },
      { id: 'S103', name: 'Rahul Mehta', rollNo: '12A03', classId: '12-A', grade: '12', section: 'A', email: 'rahul.m.student@bfis.edu', phone: '+91 98250 11203', parentName: 'Suresh Mehta', gender: 'Male', dob: '2009-01-19' },
      { id: 'S104', name: 'Priya Joshi', rollNo: '12A04', classId: '12-A', grade: '12', section: 'A', email: 'priya.joshi@bfis.edu', phone: '+91 98250 11204', parentName: 'Mahesh Joshi', gender: 'Female', dob: '2009-09-03' },
      { id: 'S105', name: 'Karan Patel', rollNo: '12A05', classId: '12-A', grade: '12', section: 'A', email: 'karan.patel@bfis.edu', phone: '+91 98250 11205', parentName: 'Rajesh Patel', gender: 'Male', dob: '2009-11-12' },
      { id: 'S106', name: 'Neha Sharma', rollNo: '12A06', classId: '12-A', grade: '12', section: 'A', email: 'neha.sharma@bfis.edu', phone: '+91 98250 11206', parentName: 'Anil Sharma', gender: 'Female', dob: '2009-06-28' },

      // Class 12-B
      { id: 'S107', name: 'Ananya Verma', rollNo: '12B01', classId: '12-B', grade: '12', section: 'B', email: 'ananya.verma@bfis.edu', phone: '+91 98250 12201', parentName: 'Ramesh Verma', gender: 'Female', dob: '2009-02-11' },
      { id: 'S108', name: 'Vivaan Kapoor', rollNo: '12B02', classId: '12-B', grade: '12', section: 'B', email: 'vivaan.kapoor@bfis.edu', phone: '+91 98250 12202', parentName: 'Sanjay Kapoor', gender: 'Male', dob: '2009-08-15' },
      { id: 'S109', name: 'Ishita Nair', rollNo: '12B03', classId: '12-B', grade: '12', section: 'B', email: 'ishita.nair@bfis.edu', phone: '+91 98250 12203', parentName: 'Mohan Nair', gender: 'Female', dob: '2009-05-09' },
      { id: 'S110', name: 'Devansh Kulkarni', rollNo: '12B04', classId: '12-B', grade: '12', section: 'B', email: 'devansh.k@bfis.edu', phone: '+91 98250 12204', parentName: 'Prakash Kulkarni', gender: 'Male', dob: '2009-10-18' },
      { id: 'S111', name: 'Tanvi Desai', rollNo: '12B05', classId: '12-B', grade: '12', section: 'B', email: 'tanvi.desai@bfis.edu', phone: '+91 98250 12205', parentName: 'Kishore Desai', gender: 'Female', dob: '2009-03-26' },
      { id: 'S112', name: 'Rohan Chauhan', rollNo: '12B06', classId: '12-B', grade: '12', section: 'B', email: 'rohan.chauhan@bfis.edu', phone: '+91 98250 12206', parentName: 'Vikram Chauhan', gender: 'Male', dob: '2009-12-04' },

      // Class 11-A
      { id: 'S113', name: 'Diya Malhotra', rollNo: '11A01', classId: '11-A', grade: '11', section: 'A', email: 'diya.malhotra@bfis.edu', phone: '+91 98250 13201', parentName: 'Arun Malhotra', gender: 'Female', dob: '2010-03-14' },
      { id: 'S114', name: 'Arjun Singhania', rollNo: '11A02', classId: '11-A', grade: '11', section: 'A', email: 'arjun.s@bfis.edu', phone: '+91 98250 13202', parentName: 'Nitin Singhania', gender: 'Male', dob: '2010-07-08' },
      { id: 'S115', name: 'Kavya Iyer', rollNo: '11A03', classId: '11-A', grade: '11', section: 'A', email: 'kavya.iyer@bfis.edu', phone: '+91 98250 13203', parentName: 'Subramanian Iyer', gender: 'Female', dob: '2010-01-27' },
      { id: 'S116', name: 'Siddharth Rao', rollNo: '11A04', classId: '11-A', grade: '11', section: 'A', email: 'siddharth.rao@bfis.edu', phone: '+91 98250 13204', parentName: 'Venkat Rao', gender: 'Male', dob: '2010-09-19' },
      { id: 'S117', name: 'Megha Bansal', rollNo: '11A05', classId: '11-A', grade: '11', section: 'A', email: 'megha.bansal@bfis.edu', phone: '+91 98250 13205', parentName: 'Alok Bansal', gender: 'Female', dob: '2010-11-05' },
      { id: 'S118', name: 'Kabir Bhatia', rollNo: '11A06', classId: '11-A', grade: '11', section: 'A', email: 'kabir.bhatia@bfis.edu', phone: '+91 98250 13206', parentName: 'Harish Bhatia', gender: 'Male', dob: '2010-04-30' },

      // Class 11-B
      { id: 'S119', name: 'Sanya Agarwal', rollNo: '11B01', classId: '11-B', grade: '11', section: 'B', email: 'sanya.a@bfis.edu', phone: '+91 98250 14201', parentName: 'Pankaj Agarwal', gender: 'Female', dob: '2010-06-11' },
      { id: 'S120', name: 'Aditya Tiwari', rollNo: '11B02', classId: '11-B', grade: '11', section: 'B', email: 'aditya.tiwari@bfis.edu', phone: '+91 98250 14202', parentName: 'Rakesh Tiwari', gender: 'Male', dob: '2010-02-23' },
      { id: 'S121', name: 'Nandini Menon', rollNo: '11B03', classId: '11-B', grade: '11', section: 'B', email: 'nandini.menon@bfis.edu', phone: '+91 98250 14203', parentName: 'Gopal Menon', gender: 'Female', dob: '2010-08-14' },
      { id: 'S122', name: 'Yashvardhan Singh', rollNo: '11B04', classId: '11-B', grade: '11', section: 'B', email: 'yash.singh@bfis.edu', phone: '+91 98250 14204', parentName: 'Rajendra Singh', gender: 'Male', dob: '2010-10-02' },
      { id: 'S123', name: 'Pooja Rathore', rollNo: '11B05', classId: '11-B', grade: '11', section: 'B', email: 'pooja.rathore@bfis.edu', phone: '+91 98250 14205', parentName: 'Bhanu Rathore', gender: 'Female', dob: '2010-12-17' },
      { id: 'S124', name: 'Harshil Bhatt', rollNo: '11B06', classId: '11-B', grade: '11', section: 'B', email: 'harshil.bhatt@bfis.edu', phone: '+91 98250 14206', parentName: 'Nilesh Bhatt', gender: 'Male', dob: '2010-05-29' },

      // Class 10-A
      { id: 'S125', name: 'Aadhya Gupta', rollNo: '10A01', classId: '10-A', grade: '10', section: 'A', email: 'aadhya.gupta@bfis.edu', phone: '+91 98250 15201', parentName: 'Vivek Gupta', gender: 'Female', dob: '2011-04-06' },
      { id: 'S126', name: 'Vihaan Trivedi', rollNo: '10A02', classId: '10-A', grade: '10', section: 'A', email: 'vihaan.trivedi@bfis.edu', phone: '+91 98250 15202', parentName: 'Kiran Trivedi', gender: 'Male', dob: '2011-07-15' },
      { id: 'S127', name: 'Myra Parekh', rollNo: '10A03', classId: '10-A', grade: '10', section: 'A', email: 'myra.parekh@bfis.edu', phone: '+91 98250 15203', parentName: 'Jignesh Parekh', gender: 'Female', dob: '2011-01-21' },
      { id: 'S128', name: 'Reyansh Modi', rollNo: '10A04', classId: '10-A', grade: '10', section: 'A', email: 'reyansh.modi@bfis.edu', phone: '+91 98250 15204', parentName: 'Hitesh Modi', gender: 'Male', dob: '2011-09-12' },
      { id: 'S129', name: 'Zoya Khan', rollNo: '10A05', classId: '10-A', grade: '10', section: 'A', email: 'zoya.khan@bfis.edu', phone: '+91 98250 15205', parentName: 'Imran Khan', gender: 'Female', dob: '2011-11-28' },
      { id: 'S130', name: 'Manav Solanki', rollNo: '10A06', classId: '10-A', grade: '10', section: 'A', email: 'manav.solanki@bfis.edu', phone: '+91 98250 15206', parentName: 'Dinesh Solanki', gender: 'Male', dob: '2011-03-08' },

      // Class 10-B
      { id: 'S131', name: 'Anvi Chatterjee', rollNo: '10B01', classId: '10-B', grade: '10', section: 'B', email: 'anvi.c@bfis.edu', phone: '+91 98250 16201', parentName: 'Subrata Chatterjee', gender: 'Female', dob: '2011-05-19' },
      { id: 'S132', name: 'Pranav Saxena', rollNo: '10B02', classId: '10-B', grade: '10', section: 'B', email: 'pranav.saxena@bfis.edu', phone: '+91 98250 16202', parentName: 'Ashok Saxena', gender: 'Male', dob: '2011-08-25' },
      { id: 'S133', name: 'Kiara Nambiar', rollNo: '10B03', classId: '10-B', grade: '10', section: 'B', email: 'kiara.nambiar@bfis.edu', phone: '+91 98250 16203', parentName: 'Suresh Nambiar', gender: 'Female', dob: '2011-02-14' },
      { id: 'S134', name: 'Omkar Bhosale', rollNo: '10B04', classId: '10-B', grade: '10', section: 'B', email: 'omkar.bhosale@bfis.edu', phone: '+91 98250 16204', parentName: 'Sanjay Bhosale', gender: 'Male', dob: '2011-10-30' },
      { id: 'S135', name: 'Suhana Yadav', rollNo: '10B05', classId: '10-B', grade: '10', section: 'B', email: 'suhana.yadav@bfis.edu', phone: '+91 98250 16205', parentName: 'Manoj Yadav', gender: 'Female', dob: '2011-12-07' },
      { id: 'S136', name: 'Atharv Mishra', rollNo: '10B06', classId: '10-B', grade: '10', section: 'B', email: 'atharv.mishra@bfis.edu', phone: '+91 98250 16206', parentName: 'Deepak Mishra', gender: 'Male', dob: '2011-06-16' }
    ];
    return students;
  }

  function buildSeedAttendance(students) {
    // Working days in November 2026 (Mon-Sat, up to Nov 28 so Nov 30 is live/mark-ready)
    const dates = [
      '2026-11-02', '2026-11-03', '2026-11-04', '2026-11-05', '2026-11-06', '2026-11-07',
      '2026-11-09', '2026-11-10', '2026-11-11', '2026-11-12', '2026-11-13', '2026-11-14',
      '2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-21',
      '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28'
    ];

    const classSubjects = {
      '12-A': ['English', 'Physics', 'Chemistry', 'Computer Science', 'Mathematics'],
      '12-B': ['Physics', 'Chemistry', 'Mathematics', 'English', 'Biology'],
      '11-A': ['Mathematics', 'English', 'Computer Science', 'Physics', 'Chemistry'],
      '11-B': ['Biology', 'Economics', 'English', 'Business Studies', 'Mathematics'],
      '10-A': ['Social Studies', 'Mathematics', 'Science', 'Hindi', 'English'],
      '10-B': ['Hindi', 'Computer Science', 'Social Studies', 'Mathematics', 'English']
    };

    // Deterministic student attendance profile (target present ratio out of 24 days)
    const lowAttendanceIds = new Set(['S105', 'S106', 'S112', 'S118', 'S124', 'S130', 'S136']);
    const mediumAttendanceIds = new Set(['S103', 'S104', 'S110', 'S111', 'S116', 'S122', 'S128', 'S134']);

    const records = [];
    dates.forEach((date, dayIdx) => {
      students.forEach((st, stIdx) => {
        const subjects = classSubjects[st.classId] || ['English'];
        const subj = subjects[dayIdx % subjects.length];
        let status = 'Present';

        if (lowAttendanceIds.has(st.id)) {
          // ~62-68% attendance (<75% warning)
          if (dayIdx % 3 === 1) status = 'Absent';
          else if (dayIdx === 5 || dayIdx === 17) status = 'Late';
        } else if (mediumAttendanceIds.has(st.id)) {
          // ~79-83% attendance
          if ((dayIdx + stIdx) % 6 === 0) status = 'Absent';
          else if ((dayIdx + stIdx) % 9 === 0) status = 'Late';
        } else {
          // ~91-96% attendance (Green >= 90%)
          if ((dayIdx + stIdx) % 20 === 11) status = 'Absent';
          else if ((dayIdx + stIdx) % 23 === 7) status = 'Late';
        }

        records.push({
          id: 'ATT-' + date + '-' + st.id,
          date: date,
          classId: st.classId,
          subject: subj,
          studentId: st.id,
          status: status,
          markedBy: 'T01'
        });
      });
    });

    return records;
  }

  function buildSeedExamsAndMarks(students) {
    const exams = [
      { id: 'EX1', name: 'Unit Test 1', type: 'Unit Test', date: '2026-08-18', maxMarks: 100, status: 'Completed', classes: ['10-A', '10-B', '11-A', '11-B', '12-A', '12-B'] },
      { id: 'EX2', name: 'Midterm Examination', type: 'Midterm', date: '2026-10-12', maxMarks: 100, status: 'Completed', classes: ['10-A', '10-B', '11-A', '11-B', '12-A', '12-B'] },
      { id: 'EX3', name: 'Pre-Board Examination', type: 'Pre-Board', date: '2026-11-18', maxMarks: 100, status: 'Completed', classes: ['10-A', '10-B', '11-A', '11-B', '12-A', '12-B'] },
      { id: 'EX4', name: 'Final Examination', type: 'Final', date: '2026-12-05', maxMarks: 100, status: 'Upcoming', classes: ['10-A', '10-B', '11-A', '11-B', '12-A', '12-B'] }
    ];

    const classSubjects = {
      '12-A': ['English', 'Physics', 'Chemistry', 'Computer Science', 'Mathematics'],
      '12-B': ['Physics', 'Chemistry', 'Mathematics', 'English', 'Biology'],
      '11-A': ['Mathematics', 'English', 'Computer Science', 'Physics', 'Chemistry'],
      '11-B': ['Biology', 'Economics', 'English', 'Business Studies', 'Mathematics'],
      '10-A': ['Social Studies', 'Mathematics', 'Science', 'Hindi', 'English'],
      '10-B': ['Hindi', 'Computer Science', 'Social Studies', 'Mathematics', 'English']
    };

    // Exact baseline averages for latest completed exam (Pre-Board EX3)
    // Prompt's 12-A exact benchmark: 92, 81, 65, 52, 35, 28
    const targetPctByStudent = {
      S101: 92, S102: 81, S103: 65, S104: 52, S105: 35, S106: 28,
      S107: 94, S108: 84, S109: 77, S110: 68, S111: 58, S112: 36,
      S113: 90, S114: 83, S115: 76, S116: 62, S117: 49, S118: 33,
      S119: 88, S120: 79, S121: 69, S122: 56, S123: 44, S124: 31,
      S125: 95, S126: 86, S127: 78, S128: 64, S129: 54, S130: 37,
      S131: 89, S132: 80, S133: 71, S134: 59, S135: 46, S136: 29
    };

    // Offsets balanced around 0 so exact average equals targetPct
    const subjectOffsets = [3, -2, 1, 2, -4];
    const marks = [];

    const completedExamOffsets = {
      EX1: -5, // Unit Test slightly lower
      EX2: -2, // Midterm improving
      EX3: 0   // Pre-Board exact target
    };

    ['EX1', 'EX2', 'EX3'].forEach((examId) => {
      const exDelta = completedExamOffsets[examId];
      students.forEach((st) => {
        const base = targetPctByStudent[st.id] ?? 70;
        const subjects = classSubjects[st.classId];
        subjects.forEach((subj, idx) => {
          const raw = base + exDelta + subjectOffsets[idx % subjectOffsets.length];
          const clamped = Math.max(15, Math.min(100, raw));
          marks.push({
            id: examId + '-' + st.id + '-' + idx,
            examId: examId,
            studentId: st.id,
            classId: st.classId,
            subject: subj,
            obtainedMarks: clamped,
            maxMarks: 100
          });
        });
      });
    });

    return { exams, marks };
  }

  function createDefaultData() {
    const teachers = [
      { id: 'T01', name: 'Priya Sharma', subject: 'English', subjects: ['English'], classes: ['12-A', '12-B', '11-A', '11-B', '10-A', '10-B'], email: 'priya.sharma@bfis.edu', phone: '+91 98100 20101', qualification: 'M.A. English, B.Ed.', experience: '11 Years' },
      { id: 'T02', name: 'Amit Patel', subject: 'Physics', subjects: ['Physics'], classes: ['12-A', '12-B', '11-A'], email: 'amit.patel@bfis.edu', phone: '+91 98100 20102', qualification: 'M.Sc. Physics, B.Ed.', experience: '9 Years' },
      { id: 'T03', name: 'Neha Shah', subject: 'Chemistry', subjects: ['Chemistry', 'Science'], classes: ['12-A', '12-B', '11-A', '10-B'], email: 'neha.shah@bfis.edu', phone: '+91 98100 20103', qualification: 'M.Sc. Chemistry, B.Ed.', experience: '8 Years' },
      { id: 'T04', name: 'Rahul Mehta', subject: 'Computer Science', subjects: ['Computer Science'], classes: ['12-A', '12-B', '11-A', '11-B', '10-B'], email: 'rahul.mehta@bfis.edu', phone: '+91 98100 20104', qualification: 'M.Tech. CS', experience: '7 Years' },
      { id: 'T05', name: 'Pooja Verma', subject: 'Mathematics', subjects: ['Mathematics'], classes: ['12-A', '12-B', '11-A', '11-B', '10-A', '10-B'], email: 'pooja.verma@bfis.edu', phone: '+91 98100 20105', qualification: 'M.Sc. Mathematics, B.Ed.', experience: '12 Years' },
      { id: 'T06', name: 'Karan Joshi', subject: 'Physical Education', subjects: ['Physical Education'], classes: ['12-A', '10-A'], email: 'karan.joshi@bfis.edu', phone: '+91 98100 20106', qualification: 'M.P.Ed.', experience: '6 Years' },
      { id: 'T07', name: 'Anjali Nair', subject: 'Biology', subjects: ['Biology', 'Science'], classes: ['12-B', '11-A', '11-B', '10-A'], email: 'anjali.nair@bfis.edu', phone: '+91 98100 20107', qualification: 'M.Sc. Biotechnology, B.Ed.', experience: '10 Years' },
      { id: 'T08', name: 'Vikram Desai', subject: 'Economics', subjects: ['Economics', 'Social Studies'], classes: ['11-B', '10-A', '10-B'], email: 'vikram.desai@bfis.edu', phone: '+91 98100 20108', qualification: 'M.A. Economics, B.Ed.', experience: '9 Years' },
      { id: 'T09', name: 'Meera Kulkarni', subject: 'Hindi', subjects: ['Hindi', 'Business Studies'], classes: ['11-B', '10-A', '10-B'], email: 'meera.kulkarni@bfis.edu', phone: '+91 98100 20109', qualification: 'M.A. Hindi, M.Com.', experience: '14 Years' }
    ];

    const classes = [
      { id: '12-A', grade: '12', section: 'A', stream: 'Science (PCM + CS)', classTeacherId: 'T01', room: 'Room 101', subjects: ['English', 'Physics', 'Chemistry', 'Computer Science', 'Mathematics', 'Physical Education'] },
      { id: '12-B', grade: '12', section: 'B', stream: 'Science (PCMB)', classTeacherId: 'T03', room: 'Room 102', subjects: ['English', 'Physics', 'Chemistry', 'Mathematics', 'Biology', 'Computer Science'] },
      { id: '11-A', grade: '11', section: 'A', stream: 'Science (PCM + CS)', classTeacherId: 'T02', room: 'Room 104', subjects: ['English', 'Physics', 'Chemistry', 'Computer Science', 'Mathematics', 'Biology'] },
      { id: '11-B', grade: '11', section: 'B', stream: 'Commerce & Bio', classTeacherId: 'T07', room: 'Room 105', subjects: ['English', 'Biology', 'Economics', 'Business Studies', 'Computer Science', 'Mathematics'] },
      { id: '10-A', grade: '10', section: 'A', stream: 'Secondary General', classTeacherId: 'T05', room: 'Room 106', subjects: ['English', 'Mathematics', 'Science', 'Social Studies', 'Hindi', 'Physical Education'] },
      { id: '10-B', grade: '10', section: 'B', stream: 'Secondary General', classTeacherId: 'T08', room: 'Room 103', subjects: ['English', 'Mathematics', 'Science', 'Social Studies', 'Hindi', 'Computer Science'] }
    ];

    const students = buildSeedStudents();
    const timetable = buildInitialTimetable();
    const attendance = buildSeedAttendance(students);
    const { exams, marks } = buildSeedExamsAndMarks(students);

    const notifications = [
      {
        id: 'N01',
        title: 'Mathematics Final Examination Scheduled',
        message: 'Mathematics examination scheduled for 5 December from 09:00 AM to 12:00 PM in Main Exam Hall.',
        category: 'exam',
        targetRole: 'all',
        timestamp: '2026-11-30T08:15:00',
        read: false
      },
      {
        id: 'N02',
        title: 'Low Attendance Warning (< 75%)',
        message: 'Attendance alert: Students below the 75% threshold (including Karan Patel & Neha Sharma) must submit medical/leave documentation.',
        category: 'attendance',
        targetRole: 'all',
        timestamp: '2026-11-29T15:40:00',
        read: false
      },
      {
        id: 'N03',
        title: 'Pre-Board Results Published',
        message: 'Your Pre-Board Examination results and subject-wise grade cards have been published on the portal.',
        category: 'result',
        targetRole: 'all',
        timestamp: '2026-11-28T17:00:00',
        read: false
      },
      {
        id: 'N04',
        title: 'New Computer Science Homework Assigned',
        message: 'Rahul Mehta assigned "Database Normalization & SQL Joins Lab Worksheet" for Class 12-A. Due: 4 December.',
        category: 'homework',
        targetRole: 'student',
        timestamp: '2026-11-29T11:20:00',
        read: false
      },
      {
        id: 'N05',
        title: 'Parent-Teacher Meeting Scheduled',
        message: 'Parent-Teacher Meeting scheduled for Saturday, 12 December (09:30 AM – 01:00 PM) to discuss Pre-Board progress.',
        category: 'announcement',
        targetRole: 'all',
        timestamp: '2026-11-27T10:00:00',
        read: true
      },
      {
        id: 'N06',
        title: 'Tomorrow’s Timetable Confirmed',
        message: 'Lab 1 practical slots for Class 12-A Computer Science are confirmed as per the winter timetable.',
        category: 'announcement',
        targetRole: 'all',
        timestamp: '2026-11-26T16:10:00',
        read: true
      }
    ];

    const homework = [
      {
        id: 'HW01',
        classId: '12-A',
        subject: 'Computer Science',
        teacherId: 'T04',
        title: 'Database Normalization & SQL Joins Lab Worksheet',
        description: 'Solve all 10 SQL query exercises on 3NF tables and upload ER diagram notes.',
        dueDate: '2026-12-04',
        maxMarks: 20,
        submissions: ['S101', 'S102', 'S103']
      },
      {
        id: 'HW02',
        classId: '12-A',
        subject: 'Mathematics',
        teacherId: 'T05',
        title: 'Definite Integrals & Differential Equations Set-4',
        description: 'Complete problems 1–18 from Chapter 9 Exercise 9.4 in your practice notebook.',
        dueDate: '2026-12-03',
        maxMarks: 25,
        submissions: ['S101', 'S102']
      },
      {
        id: 'HW03',
        classId: '12-A',
        subject: 'Physics',
        teacherId: 'T02',
        title: 'Electromagnetic Induction Numericals',
        description: 'Derive Faraday and Lenz law applications and solve 8 board-level numericals.',
        dueDate: '2026-12-02',
        maxMarks: 20,
        submissions: ['S101']
      },
      {
        id: 'HW04',
        classId: '12-A',
        subject: 'English',
        teacherId: 'T01',
        title: 'Formal Report Writing & Flamingo Literary Analysis',
        description: 'Draft a 250-word school magazine report on the Annual Science Exhibition.',
        dueDate: '2026-12-06',
        maxMarks: 15,
        submissions: ['S101', 'S102', 'S104']
      },
      {
        id: 'HW05',
        classId: '11-A',
        subject: 'Physics',
        teacherId: 'T02',
        title: 'Rotational Motion & Moment of Inertia Sheet',
        description: 'Complete parallel and perpendicular axes theorem derivations.',
        dueDate: '2026-12-04',
        maxMarks: 20,
        submissions: ['S113', 'S114']
      },
      {
        id: 'HW06',
        classId: '10-A',
        subject: 'Mathematics',
        teacherId: 'T05',
        title: 'Trigonometric Identities Revision Pack',
        description: 'Solve Section A & B from Pre-Board sample worksheet.',
        dueDate: '2026-12-03',
        maxMarks: 20,
        submissions: ['S125', 'S126']
      }
    ];

    const calendarEvents = [
      { id: 'EV01', title: 'Final Examination Begins (All Classes)', date: '2026-12-05', type: 'exam', description: 'Mathematics & Core Subjects Final Examination Cycle starts.' },
      { id: 'EV02', title: 'Parent-Teacher Meeting (PTM)', date: '2026-12-12', type: 'event', description: 'Individual academic performance review with parents (09:30 AM – 01:00 PM).' },
      { id: 'EV03', title: 'Annual Science & Robotics Expo', date: '2026-12-19', type: 'activity', description: 'Inter-class STEM project showcase in Lab 1 & Main Auditorium.' },
      { id: 'EV04', title: 'Winter Vacation / Christmas Holiday', date: '2026-12-25', type: 'holiday', description: 'School closed for Winter Break (25 Dec – 1 Jan).' },
      { id: 'EV05', title: 'Annual Sports Meet', date: '2026-12-22', type: 'activity', description: 'Track & field events at School Ground starting 08:30 AM.' }
    ];

    const mentorNotes = [
      {
        id: 'MN01',
        studentId: 'S105',
        teacherId: 'T01',
        date: '2026-11-28',
        focusArea: 'Physics & Mathematics Formula Practice + Attendance Follow-up',
        actionPlan: 'Scheduled 30-min remedial doubt clearing on Tue/Thu after school; parent notified regarding 68% attendance.'
      },
      {
        id: 'MN02',
        studentId: 'S106',
        teacherId: 'T05',
        date: '2026-11-27',
        focusArea: 'Foundational Algebra & Chemistry Equations',
        actionPlan: 'Provided step-by-step solved workbook and paired with peer study mentor.'
      }
    ];

    const principalTasks = [
      { id: 'PT01', title: 'Approve Final Examination Seating Plan (Dec 5)', due: '2026-12-01', done: false },
      { id: 'PT02', title: 'Review Slow Learner Remedial Progress for Class 12-A & 11-B', due: '2026-12-02', done: false },
      { id: 'PT03', title: 'Send Low Attendance (<75%) Parent Notices', due: '2026-11-30', done: false },
      { id: 'PT04', title: 'Verify Zero Timetable Conflicts for Winter Term', due: '2026-11-29', done: true }
    ];

    const activities = [
      { id: 'ACT01', text: 'Pre-Board Examination marks published for all 6 classes', time: '2 hours ago', icon: 'fa-file-circle-check', tone: 'blue' },
      { id: 'ACT02', text: 'Priya Sharma updated slow-learner mentoring notes for Class 12-A', time: '4 hours ago', icon: 'fa-user-check', tone: 'purple' },
      { id: 'ACT03', text: 'Final Examination schedule added for 5 December 2026', time: 'Yesterday', icon: 'fa-calendar-plus', tone: 'green' },
      { id: 'ACT04', text: 'Low attendance alert flagged for 7 students across school', time: 'Yesterday', icon: 'fa-triangle-exclamation', tone: 'amber' }
    ];

    return {
      schoolInfo: {
        name: 'Bright Future International School',
        shortName: 'BFIS',
        workingDays: 'Monday to Saturday',
        schoolHours: '08:00 AM to 02:00 PM',
        academicYear: '2026–2027'
      },
      settings: {
        fastThreshold: 75,
        mediumThreshold: 40,
        attendanceThreshold: 75
      },
      classes,
      teachers,
      students,
      timetable,
      attendance,
      exams,
      marks,
      notifications,
      homework,
      calendarEvents,
      mentorNotes,
      principalTasks,
      activities
    };
  }

  function getData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createDefaultData();
        saveData(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.students || !parsed.timetable) {
        const seeded = createDefaultData();
        saveData(seeded);
        return seeded;
      }
      return parsed;
    } catch (e) {
      console.warn('LocalStorage read fallback:', e);
      return createDefaultData();
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('LocalStorage write failed:', e);
    }
    return data;
  }

  function updateData(mutatorFn) {
    const data = getData();
    const result = mutatorFn(data);
    saveData(data);
    return result !== undefined ? result : data;
  }

  function resetData() {
    const seeded = createDefaultData();
    saveData(seeded);
    return seeded;
  }

  function addActivity(text, icon = 'fa-bolt', tone = 'blue') {
    updateData((data) => {
      data.activities = data.activities || [];
      data.activities.unshift({
        id: 'ACT-' + Date.now(),
        text,
        time: 'Just now',
        icon,
        tone
      });
      if (data.activities.length > 15) data.activities.length = 15;
    });
  }

  global.SMSStorage = {
    STORAGE_KEY,
    TIME_SLOTS,
    DAYS,
    getData,
    saveData,
    updateData,
    resetData,
    addActivity
  };
})(window);
