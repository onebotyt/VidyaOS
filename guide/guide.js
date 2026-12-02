/**
 * VidyaOS Video & Interactive Step-by-Step Guide Hub (guide.js)
 */
(function () {
  'use strict';

  const GUIDES = [
    {
      id: 'login-overview',
      role: 'START',
      roleLabel: 'Getting Started',
      title: 'How to Sign In (Password or 1-Click Google)',
      summary: 'Log in easily as a Student, Faculty, HOD, or Admin using your email/roll number or 1-Click Google Sign-In.',
      steps: [
        { title: 'Open the Login Page', text: 'Go to the VidyaOS Login page from your browser, desktop app, or mobile app.', screen: 'Login Screen', items: ['Email / Roll No.', 'Password', 'Sign In'], target: 'Email / Roll No.' },
        { title: 'Enter Details or Tap 1-Click Google', text: 'Type your email/roll number and password, OR click "Continue with Google" if your Google account is already linked.', screen: 'Login Screen', items: ['Sign In', 'Continue with Google'], target: 'Continue with Google' },
        { title: 'You Are Inside Your Portal', text: 'VidyaOS automatically opens your Student, Faculty, HOD, or Admin dashboard.', screen: 'Home Dashboard', items: ['Home', 'Classes', 'Attendance'], target: 'Home' }
      ]
    },
    {
      id: 'student-register',
      role: 'START',
      roleLabel: 'Getting Started',
      title: 'New Student Self-Registration',
      summary: 'Create a new student account in 1 minute and get approved by your Class Teacher.',
      steps: [
        { title: 'Click Register', text: 'On the Login page or Home page, click the "Register" button.', screen: 'Login Page', items: ['Sign In', 'Register', 'Video Guide'], target: 'Register' },
        { title: 'Auto-Fill with Google (Optional)', text: 'Click "Sign up with Google" to automatically fill your name and email, then enter your Roll No., Department, and Semester.', screen: 'Registration Form', items: ['Sign up with Google', 'Roll Number', 'Department & Sem'], target: 'Sign up with Google' },
        { title: 'Submit & Wait for Approval', text: 'Click Submit. Once your Class Teacher or HOD approves your request, you can sign in.', screen: 'Submitted', items: ['Submit Registration', 'Pending Approval'], target: 'Submit Registration' }
      ]
    },
    {
      id: 'google-connect',
      role: 'START',
      roleLabel: 'Getting Started',
      title: 'Connect Google Account for 1-Click Login',
      summary: 'Link your Gmail once in Profile so you never have to type your password again.',
      steps: [
        { title: 'Open Your Profile', text: 'Click your initials circle in the top-right corner and open "Profile".', screen: 'Top Header', items: ['Notifications', 'Profile', 'Settings'], target: 'Profile' },
        { title: 'Click Connect Google', text: 'Under Google 1-Click Sign-In, click the "Connect Google" button.', screen: 'Profile Page', items: ['Edit Profile', 'Connect Google', 'Security'], target: 'Connect Google' },
        { title: 'Choose Your Gmail Account', text: 'Pick the same Gmail address saved in your VidyaOS profile. Next time, just click "Continue with Google" on login!', screen: 'Google Account Picker', items: ['Select Gmail Account', 'Linked Successfully'], target: 'Select Gmail Account' }
      ]
    },
    {
      id: 'student-join-class',
      role: 'STUDENT',
      roleLabel: 'Student',
      title: 'Join a Classroom with Invite Code',
      summary: 'Enter the 6-character code shared by your teacher to join a subject.',
      steps: [
        { title: 'Tap + Join Class', text: 'On Student Home or Classes, click "+ Join Class" (or tap the blue + button on mobile).', screen: 'Student Home', items: ['My Enrolled Classes', '+ Join Class', 'Classes Hub'], target: '+ Join Class' },
        { title: 'Type the 6-Character Code', text: 'Enter the invite code your teacher gave you and click "Join Class".', screen: 'Join Class Modal', items: ['Invite Code: 7X9K2P', 'Join Class'], target: 'Join Class' },
        { title: 'Open Your Subject', text: 'The subject card now appears on your Home and Classes pages.', screen: 'Enrolled Classes', items: ['Subject Card', 'Stream', 'Classwork'], target: 'Subject Card' }
      ]
    },
    {
      id: 'student-attendance-pin',
      role: 'STUDENT',
      roleLabel: 'Student',
      title: 'Mark Attendance Using 6-Digit PIN',
      summary: 'Submit your live attendance when your professor announces the 6-digit PIN in class.',
      steps: [
        { title: 'Open PIN Attendance', text: 'Tap the blue "+" floating button on Home or Classes and choose "PIN Attendance".', screen: 'Floating + Menu', items: ['PIN Attendance', 'QR Scan', 'Join Class'], target: 'PIN Attendance' },
        { title: 'Enter the 6-Digit PIN', text: 'Type the 6-digit number shown on your teacher\'s screen.', screen: 'PIN Attendance Modal', items: ['6-Digit PIN Box', 'Submit PIN Attendance'], target: '6-Digit PIN Box' },
        { title: 'Submit & Confirm', text: 'Tap "Submit PIN Attendance". Your check-in appears live on your teacher\'s screen.', screen: 'Confirmation', items: ['Submit PIN Attendance', 'Presence Recorded'], target: 'Submit PIN Attendance' }
      ]
    },
    {
      id: 'student-attendance-qr',
      role: 'STUDENT',
      roleLabel: 'Student',
      title: 'Mark Attendance by Scanning QR Code',
      summary: 'Point your phone or laptop camera at the live QR code displayed by your teacher.',
      steps: [
        { title: 'Open QR Scan', text: 'Tap the blue "+" floating button on Home or Classes and choose "QR Scan".', screen: 'Floating + Menu', items: ['PIN Attendance', 'QR Scan', 'Join Class'], target: 'QR Scan' },
        { title: 'Point Camera at QR Code', text: 'Allow camera permission and align the teacher\'s QR code inside the frame.', screen: 'Camera Scanner', items: ['QR Camera Frame', 'Auto-Detecting...'], target: 'QR Camera Frame' },
        { title: 'Instant Check-In', text: 'As soon as the QR code is detected, your attendance is automatically submitted!', screen: 'Confirmation', items: ['Presence Recorded'], target: 'Presence Recorded' }
      ]
    },
    {
      id: 'student-classwork',
      role: 'STUDENT',
      roleLabel: 'Student',
      title: 'View & Submit Assignments / Lab Work',
      summary: 'Find your homework, attach your PDF/image/document, and turn it in before the deadline.',
      steps: [
        { title: 'Open Classwork', text: 'Tap "Classwork" on Student Home or open a subject card and switch to the "Classwork" tab.', screen: 'Subject Page', items: ['Stream', 'Classwork', 'Marks'], target: 'Classwork' },
        { title: 'Open an Assignment', text: 'Click on any assignment or practical to read the instructions and questions.', screen: 'Classwork List', items: ['Assignment 1', 'Lab Practical 1'], target: 'Assignment 1' },
        { title: 'Upload & Turn In', text: 'Attach your file and click "Turn In" to send it to your teacher for grading.', screen: 'Submission Box', items: ['Attach File', 'Turn In'], target: 'Turn In' }
      ]
    },
    {
      id: 'student-leave-scores',
      role: 'STUDENT',
      roleLabel: 'Student',
      title: 'Apply for Leave, Check Routine & Scores',
      summary: 'Submit leave applications, check today\'s timetable, and view your graded test/assignment marks.',
      steps: [
        { title: 'Use Quick Action Tiles', text: 'On Student Home, tap Attendance, Routine, Classwork, or Leave.', screen: 'Student Home', items: ['Attendance', 'Routine', 'Classwork', 'Leave'], target: 'Leave' },
        { title: 'Submit a Leave Request', text: 'In Leave, pick your dates, type your reason, and submit to your teacher.', screen: 'Leave Page', items: ['From / To Date', 'Reason', 'Submit Leave'], target: 'Submit Leave' },
        { title: 'Check Scores', text: 'Open "Scores" from the sidebar to see all your graded test and assignment marks.', screen: 'Scores Page', items: ['Scores', 'Tests', 'Assignments'], target: 'Scores' }
      ]
    },
    {
      id: 'faculty-create-class',
      role: 'FACULTY',
      roleLabel: 'Faculty',
      title: 'Create a Classroom for Your Subject',
      summary: 'Create a Theory, Practical, or Combined classroom and automatically pull in that semester\'s students.',
      steps: [
        { title: 'Open Classroom Hub', text: 'Click "Classes" in the left sidebar and click "+ Create Class".', screen: 'Classes Page', items: ['Classes', '+ Create Class'], target: '+ Create Class' },
        { title: 'Select Subject & Semester', text: 'Choose the Subject Name, Component (Theory / Practical / Both), Department, and Semester.', screen: 'Create Class Modal', items: ['Subject & Code', 'Semester', 'Create Classroom'], target: 'Semester' },
        { title: 'Students Auto-Enrolled', text: 'Only students from the selected semester are added automatically, and you also get a 6-character Invite Code.', screen: 'Classroom Ready', items: ['Create Classroom', 'Invite Code Generated'], target: 'Create Classroom' }
      ]
    },
    {
      id: 'faculty-attendance-register',
      role: 'FACULTY',
      roleLabel: 'Faculty',
      title: 'Take Attendance (Matrix & Live QR / PIN Roll Call)',
      summary: 'Mark P/A in the register or launch Live Roll Call with a QR code and 6-digit PIN.',
      steps: [
        { title: 'Open Registers', text: 'Click "Registers" in the sidebar (or open a classroom and go to its Register tab).', screen: 'Register Studio', items: ['Registers', 'Roll Call', 'Sync ESP'], target: 'Registers' },
        { title: 'Click Cells or Start Roll Call', text: 'Click any student/date cell to toggle P → A → Clear, OR click "Roll Call" to show a live QR code & 6-digit PIN.', screen: 'Live Roll Call', items: ['Dynamic QR Code', '6-Digit PIN', 'Live Check-Ins'], target: 'Dynamic QR Code' },
        { title: 'Confirm Check-Ins', text: 'Watch students check in live and click Confirm to save everyone into the register.', screen: 'Register Matrix', items: ['Confirm Attendance', 'ATT / ABS / %'], target: 'Confirm Attendance' }
      ]
    },
    {
      id: 'faculty-esp32',
      role: 'FACULTY',
      roleLabel: 'Faculty',
      title: 'Sync Biometric ESP32 Attendance',
      summary: 'Pull fingerprint scans from your classroom ESP32 device straight into the attendance register.',
      steps: [
        { title: 'Select the Date', text: 'In the Register toolbar, verify the Date matches the lecture date.', screen: 'ESP32 Toolbar', items: ['Date Picker', 'Sync ESP'], target: 'Date Picker' },
        { title: 'Click Sync ESP', text: 'Click the blue "Sync ESP" button to fetch fingerprint logs from the classroom terminal.', screen: 'ESP32 Toolbar', items: ['Sync ESP', 'Review Logs'], target: 'Sync ESP' },
        { title: 'Confirm Biometric Marks', text: 'Review the matched students and click Confirm to mark them Present.', screen: 'Confirmation', items: ['Confirm ESP32 Attendance'], target: 'Confirm ESP32 Attendance' }
      ]
    },
    {
      id: 'faculty-classwork',
      role: 'FACULTY',
      roleLabel: 'Faculty',
      title: 'Create Assignments, Labs & Class Tests',
      summary: 'Post coursework with questions and max marks, then grade student submissions.',
      steps: [
        { title: 'Open Classwork Tab', text: 'Inside any Classroom, click the "Classwork" tab and click "+ Create".', screen: 'Classroom Classwork', items: ['+ Create', 'Assignment', 'Lab Practical', 'Class Test'], target: '+ Create' },
        { title: 'Enter Title, Questions & Marks', text: 'Fill in the title, due date, total marks, and optional questions, then click Publish.', screen: 'Classwork Creator', items: ['Title & Marks', 'Questions', 'Publish'], target: 'Publish' },
        { title: 'Enter / Grade Marks', text: 'Click "Enter Marks" or "Submissions" on any item to grade students. Marks sync automatically to Sheets!', screen: 'Marks Modal', items: ['Enter Marks', 'Save Marks'], target: 'Save Marks' }
      ]
    },
    {
      id: 'faculty-sheets',
      role: 'FACULTY',
      roleLabel: 'Faculty',
      title: 'Spreadsheet Studio (Auto-Linked Marks & Export)',
      summary: 'Enter or edit marks in UT1/UT2 or Consolidated sheets and export clean PDF or Excel sheets.',
      steps: [
        { title: 'Open Sheets', text: 'Click "Sheets" in the sidebar and choose your subject.', screen: 'Spreadsheet Studio', items: ['Master Evaluation', 'Unit Tests - Consolidated', 'UT1', 'Assignments'], target: 'Unit Tests - Consolidated' },
        { title: 'Enter Marks Anywhere', text: 'Type marks directly into UT1/UT2 or Consolidated. Totals and Master Evaluation update automatically by Roll Number and sync back to Classroom!', screen: 'Marks Grid', items: ['Type Marks (e.g. 8)', 'Auto Total', 'Auto-Saved'], target: 'Type Marks (e.g. 8)' },
        { title: 'Export PDF or Excel', text: 'Use "Export" or "Page Layout" to download formatted PDF or .xlsx evaluation sheets.', screen: 'Export Bar', items: ['Export PDF', 'Export Excel (.xlsx)'], target: 'Export PDF' }
      ]
    },
    {
      id: 'faculty-leave-students',
      role: 'FACULTY',
      roleLabel: 'Faculty',
      title: 'Approve Student Registrations & Leave Requests',
      summary: 'Review pending student signups and approve or reject leave applications.',
      steps: [
        { title: 'Open Students Page', text: 'Click "Students" in the sidebar to see enrolled students and pending self-registrations.', screen: 'Students Page', items: ['Enrolled Students', 'Pending Approvals'], target: 'Pending Approvals' },
        { title: 'Approve or Reject', text: 'Click Approve on valid students from your department and semester.', screen: 'Approval Card', items: ['Approve', 'Reject'], target: 'Approve' },
        { title: 'Review Leave Requests', text: 'Open "Leave" in the sidebar to approve or decline student leave applications.', screen: 'Leave Approvals', items: ['Leave', 'Approve Leave'], target: 'Approve Leave' }
      ]
    },
    {
      id: 'hod-faculty',
      role: 'HOD',
      roleLabel: 'HOD',
      title: 'Manage Department Faculty & Approvals',
      summary: 'View all faculty in your department, add new teachers, or approve pending faculty accounts.',
      steps: [
        { title: 'Open Faculty Management', text: 'Click "Faculty" in the left sidebar.', screen: 'HOD Navigation', items: ['Home', 'Classes', 'Faculty', 'ESP32'], target: 'Faculty' },
        { title: 'Filter or Add Faculty', text: 'Use the search bar or chips (All, Teachers, Active, Trash), or click "+ Add Faculty".', screen: 'Faculty Management', items: ['Search Faculty', '+ Add Faculty', 'Trash'], target: '+ Add Faculty' },
        { title: 'Manage Details', text: 'Click any faculty member to view workload, reset password, or update role.', screen: 'Faculty Detail', items: ['View Workload', 'Reset Password'], target: 'View Workload' }
      ]
    },
    {
      id: 'hod-esp32',
      role: 'HOD',
      roleLabel: 'HOD',
      title: 'Set Up & Monitor ESP32 Biometric Devices',
      summary: 'Register biometric terminals, update Wi-Fi credentials, and check live device heartbeats.',
      steps: [
        { title: 'Open ESP32 Devices', text: 'Click "ESP32" in the left sidebar.', screen: 'ESP32 Console', items: ['Register Device', 'Check Connection', 'Wi-Fi Settings'], target: 'Register Device' },
        { title: 'Configure Wi-Fi & Enroll Fingerprints', text: 'Add Primary/Fallback Wi-Fi networks and enroll student fingerprints to their Roll Numbers.', screen: 'Device Config', items: ['Primary / Fallback Wi-Fi', 'Enroll Fingerprint'], target: 'Enroll Fingerprint' },
        { title: 'Monitor Live Status', text: 'Check online/standby status and command queue directly from the console.', screen: 'Live Heartbeat', items: ['Online Status', 'Clear Queue'], target: 'Online Status' }
      ]
    },
    {
      id: 'hod-archive',
      role: 'HOD',
      roleLabel: 'HOD',
      title: 'Department Registers & Alumni Archive',
      summary: 'Inspect any teacher\'s register across your department and browse graduated alumni records.',
      steps: [
        { title: 'Open Department Registers', text: 'From HOD Home or Registers, switch between department classes to inspect attendance.', screen: 'HOD Dashboard', items: ['Department Registers', 'Alumni'], target: 'Department Registers' },
        { title: 'Browse Alumni Archive', text: 'Click "Alumni" in the sidebar to view graduated batches and historical records.', screen: 'Alumni Archive', items: ['Batch Year', 'Search Alumni'], target: 'Batch Year' }
      ]
    },
    {
      id: 'admin-structure',
      role: 'ADMIN',
      roleLabel: 'Admin',
      title: 'Manage Departments, Subjects & Academic Years',
      summary: 'Set up institutional departments, appoint HODs, and configure academic sessions.',
      steps: [
        { title: 'Open Academic Structure', text: 'From the Admin Dashboard, open "Academic Structure".', screen: 'Admin Portal', items: ['Academic Structure', 'Audit Logs', 'Settings'], target: 'Academic Structure' },
        { title: 'Add Department or Appoint HOD', text: 'Create a department or select an existing faculty member to appoint as Head of Department.', screen: 'Departments Tab', items: ['+ Add Department', 'Appoint HOD'], target: '+ Add Department' },
        { title: 'Manage Subjects & Cohorts', text: 'Add semester subjects and academic years so faculty can create linked classrooms.', screen: 'Subjects Tab', items: ['Add Subject', 'Save Changes'], target: 'Add Subject' }
      ]
    },
    {
      id: 'admin-logs-settings',
      role: 'ADMIN',
      roleLabel: 'Admin',
      title: 'Audit Logs & Institutional Settings',
      summary: 'Track every critical system action and configure institution branding and app settings.',
      steps: [
        { title: 'Open Audit Logs', text: 'Click "Audit Logs" to filter and inspect user logins, approvals, and edits.', screen: 'Audit Logs', items: ['Filter Logs', 'View Details'], target: 'View Details' },
        { title: 'Update Institution Settings', text: 'Open "Settings" to update college name, NBA guidelines, or theme preferences.', screen: 'Admin Settings', items: ['College Branding', 'Save Settings'], target: 'Save Settings' }
      ]
    }
  ];

  let activeRole = 'ALL';
  let activeGuide = null;
  let currentStep = 0;
  let playerMode = 'interactive';
  let autoPlayTimer = null;
  let voiceEnabled = false;

  function toggleGuideTheme() {
    const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('vidya_theme', next);
      localStorage.setItem('theme', next);
    } catch (_) {}
  }

  function setGuideRole(role) {
    activeRole = role;
    document.querySelectorAll('.guide-role-tab').forEach(b => {
      b.classList.toggle('active', b.dataset.role === role);
    });
    renderGuideGrid();
  }

  function filterGuides() {
    renderGuideGrid();
  }

  function renderGuideGrid() {
    const grid = document.getElementById('guide-grid');
    if (!grid) return;
    const q = (document.getElementById('guide-search')?.value || '').trim().toLowerCase();

    const filtered = GUIDES.filter(g => {
      if (activeRole !== 'ALL' && g.role !== activeRole) return false;
      if (!q) return true;
      const text = `${g.title} ${g.summary} ${g.roleLabel} ${g.steps.map(s => s.title + ' ' + s.text).join(' ')}`.toLowerCase();
      return text.includes(q);
    });

    if (!filtered.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:2.5rem;color:var(--text-muted);">No matching guides found. Try another keyword.</div>`;
      return;
    }

    grid.innerHTML = filtered.map(g => `
      <article class="guide-card" onclick="openGuideModal('${g.id}')" tabindex="0" role="button">
        <div>
          <div class="guide-card-top">
            <span class="guide-role-badge">${g.roleLabel}</span>
            <span class="guide-step-count">${g.steps.length} steps</span>
          </div>
          <h3>${g.title}</h3>
          <p>${g.summary}</p>
        </div>
        <div class="guide-card-footer">
          <span>Watch Walkthrough</span>
          <span>&#9654;</span>
        </div>
      </article>
    `).join('');
  }

  let cachedHumanVoice = null;
  let guideAudio = null;
  let guideAudioId = null;

  function pickHumanVoice() {
    if (typeof window.speechSynthesis === 'undefined') return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const preferredPatterns = [
      /natural/i,
      /online.*(aria|jenny|neerja|guy|sonia|libby|ryan)/i,
      /google\s+(us|uk|indian)\s+english/i,
      /google/i,
      /(aria|jenny|neerja|samantha|karen|daniel|serena)/i
    ];
    for (const pat of preferredPatterns) {
      const match = voices.find(v => /^en/i.test(v.lang) && pat.test(v.name));
      if (match) return match;
    }
    return voices.find(v => /^en/i.test(v.lang)) || voices[0];
  }

  if (typeof window !== 'undefined' && typeof window.speechSynthesis !== 'undefined') {
    window.speechSynthesis.onvoiceschanged = () => {
      cachedHumanVoice = pickHumanVoice();
    };
  }

  function speakStepFallback() {
    if (!voiceEnabled || typeof window.speechSynthesis === 'undefined' || !activeGuide) return;
    try {
      window.speechSynthesis.cancel();
      const step = activeGuide.steps[currentStep];
      if (!step) return;
      const utter = new SpeechSynthesisUtterance(`Step ${currentStep + 1}: ${step.title}. ${step.text}`);
      const voice = cachedHumanVoice || pickHumanVoice();
      if (voice) {
        cachedHumanVoice = voice;
        utter.voice = voice;
      }
      utter.rate = 0.96;
      utter.pitch = 1.02;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  function speakCurrentStep() {
    if (!voiceEnabled || !activeGuide) return;
    // Play pre-generated human neural MP3 voiceover once per guide
    const audioUrl = `/shared/assets/guides/audio/${activeGuide.id}.mp3`;
    if (guideAudio && guideAudioId === activeGuide.id && !guideAudio.paused) {
      return;
    }
    stopVoice();
    try {
      guideAudioId = activeGuide.id;
      guideAudio = new Audio(audioUrl);
      guideAudio.onerror = () => {
        guideAudio = null;
        guideAudioId = null;
        speakStepFallback();
      };
      guideAudio.play().catch(() => {
        guideAudio = null;
        guideAudioId = null;
        speakStepFallback();
      });
    } catch (_) {
      speakStepFallback();
    }
  }

  function stopVoice() {
    try {
      if (guideAudio) {
        guideAudio.pause();
        guideAudio.currentTime = 0;
        guideAudio = null;
        guideAudioId = null;
      }
      if (typeof window.speechSynthesis !== 'undefined') window.speechSynthesis.cancel();
    } catch (_) {}
  }

  function toggleVoiceNarration() {
    voiceEnabled = !voiceEnabled;
    const lbl = document.getElementById('voice-toggle-label');
    if (lbl) lbl.textContent = `Voice: ${voiceEnabled ? 'ON' : 'OFF'}`;
    if (voiceEnabled) speakCurrentStep();
    else stopVoice();
  }

  function openGuideModal(id) {
    const g = GUIDES.find(x => x.id === id);
    if (!g) return;
    activeGuide = g;
    currentStep = 0;
    playerMode = 'interactive';
    stopAutoPlay();

    const titleEl = document.getElementById('modal-guide-title');
    if (titleEl) titleEl.textContent = g.title;

    // Probe if a recorded video file exists for this guide and auto-switch to it
    const videoBtn = document.getElementById('btn-mode-video');
    if (videoBtn) {
      videoBtn.style.display = 'none';
      fetch(`/shared/assets/guides/${g.id}.webm`, { method: 'HEAD' })
        .then(r => {
          if (r.ok && activeGuide && activeGuide.id === g.id) {
            videoBtn.style.display = 'inline-flex';
            switchPlayerMode('video');
          }
        })
        .catch(() => {});
    }

    document.getElementById('guide-player-modal')?.classList.add('open');
    renderPlayerStage();
    speakCurrentStep();
  }

  function closeGuideModal() {
    stopAutoPlay();
    stopVoice();
    document.getElementById('guide-player-modal')?.classList.remove('open');
    activeGuide = null;
  }

  function switchPlayerMode(mode) {
    playerMode = mode;
    stopAutoPlay();
    document.getElementById('btn-mode-interactive')?.classList.toggle('guide-btn-primary', mode === 'interactive');
    document.getElementById('btn-mode-video')?.classList.toggle('guide-btn-primary', mode === 'video');
    renderPlayerStage();
  }

  function renderPlayerStage() {
    const stage = document.getElementById('guide-stage');
    const controls = document.getElementById('guide-controls');
    const dots = document.getElementById('guide-progress-dots');
    if (!stage || !activeGuide) return;

    if (playerMode === 'video') {
      if (controls) controls.style.display = 'none';
      stage.innerHTML = `
        <video src="/shared/assets/guides/${activeGuide.id}.webm" controls autoplay playsinline></video>
        <div class="guide-caption-box">
          <div class="guide-caption-step">Recorded Walkthrough</div>
          <div class="guide-caption-title">${activeGuide.title}</div>
          <div class="guide-caption-text">${activeGuide.summary}</div>
        </div>
      `;
      return;
    }

    if (controls) controls.style.display = 'flex';
    const step = activeGuide.steps[currentStep];
    stage.innerHTML = `
      <div class="sim-screen">
        <div class="sim-header">
          <span>VidyaOS &bull; ${step.screen}</span>
          <span>Highlighted Action</span>
        </div>
        <div class="sim-elements">
          ${step.items.map(item => `<div class="sim-box ${item === step.target ? 'is-target' : ''}">${item}</div>`).join('')}
        </div>
      </div>
      <div class="guide-caption-box">
        <div class="guide-caption-step">Step ${currentStep + 1} of ${activeGuide.steps.length}</div>
        <div class="guide-caption-title">${step.title}</div>
        <div class="guide-caption-text">${step.text}</div>
      </div>
    `;

    if (dots) {
      dots.innerHTML = activeGuide.steps.map((_, idx) =>
        `<button type="button" class="guide-dot ${idx === currentStep ? 'active' : ''}" onclick="goToGuideStep(${idx})" aria-label="Step ${idx + 1}"></button>`
      ).join('');
    }
  }

  function goToGuideStep(idx) {
    if (!activeGuide) return;
    currentStep = Math.max(0, Math.min(idx, activeGuide.steps.length - 1));
    renderPlayerStage();
    speakCurrentStep();
  }

  function nextGuideStep() {
    if (!activeGuide) return;
    if (currentStep < activeGuide.steps.length - 1) {
      currentStep++;
    } else {
      currentStep = 0;
    }
    renderPlayerStage();
    speakCurrentStep();
  }

  function prevGuideStep() {
    if (!activeGuide) return;
    currentStep = currentStep > 0 ? currentStep - 1 : activeGuide.steps.length - 1;
    renderPlayerStage();
    speakCurrentStep();
  }

  function stopAutoPlay() {
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
    const btn = document.getElementById('btn-play-pause');
    if (btn) btn.innerHTML = '&#9654; Auto-Play';
  }

  function toggleAutoPlay() {
    if (autoPlayTimer) {
      stopAutoPlay();
      return;
    }
    const btn = document.getElementById('btn-play-pause');
    if (btn) btn.innerHTML = '&#9208; Pause';
    autoPlayTimer = setInterval(() => {
      if (!activeGuide) { stopAutoPlay(); return; }
      if (currentStep < activeGuide.steps.length - 1) {
        currentStep++;
        renderPlayerStage();
        speakCurrentStep();
      } else {
        stopAutoPlay();
      }
    }, 4500);
  }

  // Deep-link ?role=student|faculty|hod|admin
  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const r = (params.get('role') || '').toUpperCase();
    if (['START', 'STUDENT', 'FACULTY', 'HOD', 'ADMIN'].includes(r)) {
      setGuideRole(r);
    } else {
      renderGuideGrid();
    }
  });

  window.toggleGuideTheme = toggleGuideTheme;
  window.setGuideRole = setGuideRole;
  window.filterGuides = filterGuides;
  window.openGuideModal = openGuideModal;
  window.closeGuideModal = closeGuideModal;
  window.switchPlayerMode = switchPlayerMode;
  window.toggleVoiceNarration = toggleVoiceNarration;
  window.goToGuideStep = goToGuideStep;
  window.nextGuideStep = nextGuideStep;
  window.prevGuideStep = prevGuideStep;
  window.toggleAutoPlay = toggleAutoPlay;
})();
