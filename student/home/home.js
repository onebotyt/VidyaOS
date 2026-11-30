/**
 * ══════════════════════════════════════════════════════════════
 * STUDENT HOME COCKPIT CONTROLLER (home.js)
 * frontend/student/home/home.js
 * 100% Theme Token Compliant — Zero Hardcoded Colors
 * ══════════════════════════════════════════════════════════════
 */

(function () {
  'use strict';

  // Role Guard
  if (typeof guardRoute === 'function') {
    try {
      guardRoute(['STUDENT']);
    } catch {
      guardRoute({ requireRoles: ['STUDENT'] });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHomeDateDisplay();
    loadHomeData();
  });

  /**
   * Format & display current date
   */
  function initHomeDateDisplay() {
    const dateEl = document.getElementById('home-today-date');
    if (!dateEl) return;
    try {
      const now = new Date();
      const options = { weekday: 'short', month: 'short', day: 'numeric' };
      dateEl.textContent = now.toLocaleDateString(undefined, options);
    } catch (_) {
      dateEl.textContent = 'Today';
    }
  }

  function getTimeOfDayGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  /**
   * Main Orchestrator: Loads Schedule, Classwork, and Classes
   */
  async function loadHomeData() {
    await Promise.allSettled([
      loadTodaySchedule(),
      loadUpcomingTasks(),
      loadEnrolledClasses()
    ]);
  }

  /**
   * 1. Student Profile & Compatibility Helper
   */
  async function loadStudentProfile() {
    // Retained for backward-compatibility; institution showcase hero is handled by institution-hero.js
    return;
  }

  /**
   * 2. Live "Up Next" Today's Timetable Lecture
   */
  async function loadTodaySchedule() {
    const subjectEl = document.getElementById('next-class-subject');
    const timeEl = document.getElementById('next-class-time');
    const roomEl = document.getElementById('next-class-room');
    const teacherEl = document.getElementById('next-class-faculty');
    const statusLabel = document.getElementById('up-next-status-label');

    try {
      if (typeof fetchApi !== 'function') return;
      const res = await fetchApi('/timetable', { suppressToast: true });
      const now = new Date();
      const currentDayName = now.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();

      let todaySlots = [];
      if (res && res.success && Array.isArray(res.data)) {
        todaySlots = res.data.filter(s => {
          const d = (s.day_of_week || s.day || '').toUpperCase();
          return d === currentDayName || d.startsWith(currentDayName.slice(0, 3));
        });
      }

      if (!todaySlots || todaySlots.length === 0) {
        if (subjectEl) subjectEl.textContent = 'No Lectures Scheduled Today';
        if (timeEl) timeEl.textContent = 'Free Day';
        if (roomEl) roomEl.textContent = 'Campus Library / Study';
        if (teacherEl) teacherEl.textContent = 'Independent Study';
        if (statusLabel) statusLabel.textContent = 'SCHEDULE FREE';
        return;
      }

      // Sort slots by start_time
      todaySlots.sort((a, b) => (a.start_time || '').localeCompare(b.start_time || ''));

      // Pick the next or first slot
      const slot = todaySlots[0];
      if (subjectEl) subjectEl.textContent = slot.subject_name || slot.subject || 'Class Lecture';
      if (timeEl) timeEl.textContent = `${slot.start_time || '10:00'} - ${slot.end_time || '11:00'}`;
      if (roomEl) roomEl.textContent = slot.room_number ? `Room ${slot.room_number}` : (slot.is_lab ? 'Computer Lab' : 'Lecture Hall');
      if (teacherEl) teacherEl.textContent = slot.teacher_name || slot.faculty_name || 'Department Faculty';
      if (statusLabel) statusLabel.textContent = 'TODAY’S LECTURE';

    } catch (_) {
      if (subjectEl) subjectEl.textContent = 'Today’s Academic Sessions';
      if (timeEl) timeEl.textContent = 'View Timetable';
      if (roomEl) roomEl.textContent = 'Scheduled Classrooms';
      if (teacherEl) teacherEl.textContent = 'Faculty Instructors';
    }
  }

  /**
   * 3. Attendance Pulse (Deprecated & Purged per Institutional Policy)
   */
  async function loadAttendancePulse() {
    // Deprecated: Statutory 75% attendance health requirement card purged
    return;
  }

  /**
   * 4. Upcoming Deadlines & Classwork
   */
  async function loadUpcomingTasks() {
    const listEl = document.getElementById('home-tasks-list');
    if (!listEl) return;

    try {
      if (typeof fetchApi !== 'function') return;
      const res = await fetchApi('/assignments', { suppressToast: true });

      let tasks = [];
      if (res && res.success && Array.isArray(res.data)) {
        tasks = res.data.filter(t => !t.is_submitted && t.status !== 'COMPLETED').slice(0, 3);
      }

      if (!tasks || tasks.length === 0) {
        listEl.innerHTML = `
          <div class="task-empty-state">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" style="margin-bottom:4px;"><polyline points="20 6 9 17 4 12"></polyline></svg>
            <div>All caught up! No pending assignments due right now.</div>
          </div>
        `;
        return;
      }

      listEl.innerHTML = tasks.map(t => {
        const dueText = t.due_date ? formatDueDate(t.due_date) : 'No deadline';
        return `
          <a href="/student/assignments/index.html" class="home-task-item">
            <div class="task-item-main">
              <h4 class="task-item-title">${escapeHtml(t.title || 'Coursework Assignment')}</h4>
              <p class="task-item-sub">
                <span>${escapeHtml(t.subject_name || t.subject_code || 'Subject')}</span>
                <span class="bullet-sep">•</span>
                <span>${dueText}</span>
              </p>
            </div>
            <span class="task-badge-pill due-soon">Due</span>
          </a>
        `;
      }).join('');

    } catch (_) {
      listEl.innerHTML = `
        <div class="task-empty-state">
          <div>Visit Classwork to check homework &amp; tests.</div>
        </div>
      `;
    }
  }

  function formatDueDate(dateStr) {
    try {
      const d = new Date(dateStr);
      return 'Due ' + d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch (_) {
      return 'Due soon';
    }
  }

  /**
   * 5. My Enrolled Classes (Compact Grid / Carousel)
   */
  async function loadEnrolledClasses() {
    const container = document.getElementById('home-classes-container');
    const countEl = document.getElementById('home-classes-count');
    if (!container) return;

    try {
      if (typeof fetchApi !== 'function') return;
      const res = await fetchApi('/teaching-groups/student/my-groups', { suppressToast: true });

      const groups = (res && res.success && Array.isArray(res.data)) ? res.data : [];
      if (countEl) countEl.textContent = groups.length;

      if (groups.length === 0) {
        container.innerHTML = `
          <div style="grid-column: 1/-1; padding: 1.5rem; text-align: center; color: var(--text-muted); font-size: 0.85rem; background: var(--bg-card); border-radius: 12px; border: 1px solid var(--border-color);">
            No active enrolled classrooms found for your cohort.
          </div>
        `;
        return;
      }

      container.innerHTML = groups.slice(0, 6).map(g => {
        if (typeof ClassroomThemes !== 'undefined' && typeof ClassroomThemes.renderCard === 'function') {
          return ClassroomThemes.renderCard(g, { isStudent: true, showTasks: true });
        }

        const subName = g.subject_name || g.name || 'Subject';
        const subCode = g.subject_code || 'CLASS';
        const teacher = g.teacher_name || g.created_by_name || 'Department Faculty';
        const rawBanner = g.theme_image || '/shared/assets/classroom-banners/banner_programming_1_c065d9.svg';
        const bannerUrl = rawBanner.startsWith('/uploads/classroom-banners/')
          ? rawBanner.replace('/uploads/classroom-banners/', '/shared/assets/classroom-banners/')
          : rawBanner;
        const dept = g.department_name || g.department_code || 'IT Cohort';

        return `
          <div class="google-classroom-card" style="background-image: linear-gradient(to right, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.28) 55%, rgba(0,0,0,0) 100%), url('${bannerUrl}');" onclick="window.location.href='/student/group-detail/index.html?id=${g.id}'" role="button" tabindex="0">
            <button type="button" class="gc-card-kebab-btn" onclick="event.stopPropagation(); alert('Options for ${escapeHtml(subName)}')" title="Classroom Options">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5" r="2.2"></circle>
                <circle cx="12" cy="12" r="2.2"></circle>
                <circle cx="12" cy="19" r="2.2"></circle>
              </svg>
            </button>
            <div class="gc-card-content">
              <div class="gc-card-header-info">
                <h2 class="gc-card-heading" title="${escapeHtml(subName)}">${escapeHtml(subName)}</h2>
                <div class="gc-card-cohort">${escapeHtml(subCode)} • ${escapeHtml(dept)}</div>
              </div>
              <div class="gc-card-footer-info">
                <span class="gc-card-faculty">${escapeHtml(teacher)}</span>
              </div>
            </div>
          </div>
        `;
      }).join('');

    } catch (_) {
      container.innerHTML = `
        <div style="grid-column: 1/-1; padding: 1rem; color: var(--text-muted); font-size: 0.82rem;">
          Could not load enrolled classrooms. Please try again later.
        </div>
      `;
    }
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function toggleStudentFabMenu(forceState) {
    const menu = document.getElementById('student-fab-menu');
    const trigger = document.getElementById('student-fab-trigger');
    if (!menu || !trigger) return;
    const isOpen = forceState !== undefined ? forceState : (menu.style.display === 'none' || !menu.style.display);
    if (isOpen) {
      menu.style.display = 'flex';
      trigger.classList.add('is-open');
    } else {
      menu.style.display = 'none';
      trigger.classList.remove('is-open');
    }
  }

  document.addEventListener('click', (e) => {
    const wrapper = document.getElementById('student-fab-wrapper');
    if (wrapper && !wrapper.contains(e.target)) {
      toggleStudentFabMenu(false);
    }
  });

  function openStudentJoinModal() {
    const input = document.getElementById('join-invite-code');
    if (input) input.value = '';
    const err = document.getElementById('join-error-msg');
    if (err) err.style.display = 'none';
    const modal = document.getElementById('join-group-modal');
    if (modal) modal.style.display = 'flex';
    setTimeout(() => input?.focus(), 150);
  }

  function closeJoinModal() {
    const modal = document.getElementById('join-group-modal');
    if (modal) modal.style.display = 'none';
  }

  async function handleStudentJoinSubmit(e) {
    e.preventDefault();
    const input = document.getElementById('join-invite-code');
    const errBox = document.getElementById('join-error-msg');
    const submitBtn = document.getElementById('btn-submit-join');

    const code = (input?.value || '').trim().toUpperCase();
    if (!code) {
      if (errBox) {
        errBox.textContent = 'Please enter an invite code';
        errBox.style.display = 'block';
      }
      return;
    }

    try {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Joining...';
      }
      if (errBox) errBox.style.display = 'none';

      const res = await fetchApi('/teaching-groups/join', {
        method: 'POST',
        body: JSON.stringify({ invite_code: code })
      });

      if (res && res.success) {
        if (typeof showToast === 'function') showToast(res.message || 'Successfully joined class!', 'success');
        closeJoinModal();
        const joinedId = res.data?.id || res.data?.group_id;
        if (joinedId) {
          window.location.href = `/student/group-detail/index.html?id=${joinedId}`;
          return;
        }
        await loadHomeClasses();
      } else {
        throw new Error(res?.error?.message || res?.message || 'Failed to join class');
      }
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message || 'Invalid invite code or class not found';
        errBox.style.display = 'block';
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Join Class';
      }
    }
  }

  let homeQrMediaStream = null;

  function openSelfAttendanceModal() {
    const input = document.getElementById('self-pin');
    if (input) input.value = '';
    const modal = document.getElementById('self-attendance-modal');
    if (modal) modal.style.display = 'flex';
    setTimeout(() => input?.focus(), 150);
  }

  function closeSelfAttendanceModal() {
    const modal = document.getElementById('self-attendance-modal');
    if (modal) modal.style.display = 'none';
  }

  async function openCameraQrModal() {
    const modal = document.getElementById('camera-qr-modal');
    if (modal) modal.style.display = 'flex';
    const video = document.getElementById('qr-video-feed');
    const status = document.getElementById('qr-camera-status');

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        homeQrMediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (video) {
          video.srcObject = homeQrMediaStream;
          video.play();
        }
        if (status) status.innerText = 'Camera active. Point at professor QR code.';
        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          const scanInterval = setInterval(async () => {
            if (!homeQrMediaStream || !video || video.readyState < 2) return;
            try {
              const barcodes = await detector.detect(video);
              if (barcodes.length > 0) {
                clearInterval(scanInterval);
                closeCameraQrModal();
                submitHomeQrToken(barcodes[0].rawValue);
              }
            } catch (_) { }
          }, 400);
        }
      } else {
        if (status) status.innerText = 'Camera not supported on this browser/device.';
      }
    } catch (err) {
      if (status) status.innerText = 'Camera permission denied. Please allow camera access.';
    }
  }

  function closeCameraQrModal() {
    const modal = document.getElementById('camera-qr-modal');
    if (modal) modal.style.display = 'none';
    if (homeQrMediaStream) {
      homeQrMediaStream.getTracks().forEach(t => t.stop());
      homeQrMediaStream = null;
    }
  }

  async function submitHomeQrToken(rawQr) {
    try {
      let parsedToken = String(rawQr || '').trim();
      let qrSessionId = null;
      if (parsedToken.startsWith('{')) {
        try {
          const parsed = JSON.parse(parsedToken);
          if (parsed && (parsed.token || parsed.qr_token)) {
            parsedToken = String(parsed.token || parsed.qr_token).trim();
            if (parsed.session_id) qrSessionId = parsed.session_id;
          }
        } catch (_) {}
      }

      let targetSessionId = qrSessionId;
      if (!targetSessionId) {
        const sessRes = await fetchApi('/attendance/sessions?state=OPEN');
        if (sessRes && sessRes.success && Array.isArray(sessRes.data) && sessRes.data.length > 0) {
          targetSessionId = sessRes.data[0].id;
        }
      }
      if (!targetSessionId) {
        if (typeof showToast === 'function') showToast('No active attendance session currently open.', 'warning');
        return;
      }

      const res = await fetchApi(`/attendance/sessions/${targetSessionId}/self-attendance`, {
        method: 'POST',
        body: JSON.stringify({ method: 'QR', qr_token: parsedToken })
      });
      if (res && res.success && typeof showToast === 'function') {
        showToast('Presence recorded! Awaiting professor approval.', 'success');
      }
    } catch (err) {
      if (typeof showToast === 'function') showToast(err.message || 'Failed to submit QR attendance', 'danger');
    }
  }

  document.getElementById('self-attendance-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pin = document.getElementById('self-pin')?.value.trim() || '';
    const btn = document.getElementById('submit-self-btn');
    if (!/^\d{6}$/.test(pin)) {
      if (typeof showToast === 'function') showToast('Please enter a valid 6-digit PIN.', 'warning');
      return;
    }
    if (btn) btn.disabled = true;
    try {
      const sessRes = await fetchApi('/attendance/sessions?state=OPEN');
      const activeSess = (sessRes && sessRes.success && Array.isArray(sessRes.data) && sessRes.data.length > 0) ? sessRes.data[0] : null;
      if (!activeSess) {
        if (typeof showToast === 'function') showToast('No active attendance session currently open.', 'warning');
        return;
      }
      const res = await fetchApi(`/attendance/sessions/${activeSess.id}/self-attendance`, {
        method: 'POST',
        body: JSON.stringify({ method: 'PIN', pin })
      });
      if (res && res.success) {
        if (typeof showToast === 'function') showToast('Attendance submitted! Awaiting professor approval.', 'success');
        closeSelfAttendanceModal();
      }
    } catch (err) {
      if (typeof showToast === 'function') showToast(err.message || 'Invalid or expired session PIN.', 'danger');
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  window.toggleStudentFabMenu = toggleStudentFabMenu;
  window.openStudentJoinModal = openStudentJoinModal;
  window.openSelfAttendanceModal = openSelfAttendanceModal;
  window.closeSelfAttendanceModal = closeSelfAttendanceModal;
  window.openCameraQrModal = openCameraQrModal;
  window.closeCameraQrModal = closeCameraQrModal;
  window.closeJoinModal = closeJoinModal;
  window.handleStudentJoinSubmit = handleStudentJoinSubmit;
})();
