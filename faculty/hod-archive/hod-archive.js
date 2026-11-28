/**
 * ══════════════════════════════════════════════════════════════
 * PAGE LOGIC: ALUMNI ARCHIVE
 * frontend/faculty/hod-archive/hod-archive.js
 * ══════════════════════════════════════════════════════════════
 */

// Role verification (Shared between Faculty and HOD)
if (typeof requireFacultyAuth === 'function') {
  requireFacultyAuth(['TEACHER', 'HOD', 'FACULTY', 'SYSTEM_ADMIN']);
} else if (typeof guardRoute === 'function') {
  guardRoute({ roles: ['TEACHER', 'HOD', 'FACULTY', 'SYSTEM_ADMIN'] });
}

if (typeof fetchApi === 'undefined') {
  window.fetchApi = async function (endpoint, options = {}) {
    if (typeof apiRequest === 'function') return apiRequest(endpoint, options);
    if (window.FacultyAPI && typeof FacultyAPI.request === 'function') return FacultyAPI.request(endpoint, options);
    const url = endpoint.startsWith('/api/v1') ? endpoint : `/api/v1${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    const token = localStorage.getItem('token') || localStorage.getItem('vidya_token') || '';
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        ...(options.headers || {})
      }
    });
    return res.json();
  };
}

let currentArchive = [];
let searchTimer = null;
let deptInfo = null;

function escapeHtml(str) {
  if (typeof window.escapeHtml === 'function' && window.escapeHtml !== escapeHtml) {
    return window.escapeHtml(str);
  }
  return str == null
    ? ''
    : String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
}

async function init() {
  try {
    const hRes = await fetchApi('/hod/hierarchy');
    if (hRes.success && hRes.data) {
      deptInfo = hRes.data;
      const kpiDept = document.getElementById('kpi-dept-code');
      if (kpiDept) kpiDept.textContent = deptInfo.department_name || 'Department Alumni';
      const kpiDur = document.getElementById('kpi-duration-sub');
      const yrs = deptInfo.degree_duration_years || 3;
      if (kpiDur) kpiDur.textContent = `${yrs}-Year Program (Semesters 1 to ${yrs * 2})`;
    }

    await loadBatches();
    await loadArchive();
  } catch (err) {
    console.error('Init failed:', err);
  }
}

async function loadBatches() {
  try {
    const res = await fetchApi('/hod/archive/batches');
    if (res.success && res.data) {
      const select = document.getElementById('filter-batch');
      if (!select) return;
      select.innerHTML = '<option value="">All Graduation Batches</option>';
      res.data.forEach(y => {
        const cleanY = escapeHtml(y);
        select.innerHTML += `<option value="${cleanY}">Batch of ${cleanY}</option>`;
      });
    }
  } catch (err) {
    console.error('Load batches failed:', err);
  }
}

async function loadArchive() {
  const batch = document.getElementById('filter-batch').value;
  const search = document.getElementById('filter-search').value.trim();

  const params = new URLSearchParams();
  if (batch) params.set('batch_year', batch);
  if (search) params.set('search', search);

  const tbody = document.getElementById('archive-tbody');
  tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; padding: 2rem; color: var(--text-muted);">Loading records...</td></tr>`;

  try {
    const res = await fetchApi(`/hod/archive?${params.toString()}`);
    if (res.success && res.data) {
      currentArchive = res.data;
      renderKPIs(res.kpis);
      renderTable(currentArchive);
    } else {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--status-absent); padding: 2rem;">Failed to load archive</td></tr>`;
    }
  } catch (err) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--status-absent); padding: 2rem;">Error: ${escapeHtml(err.message)}</td></tr>`;
  }
}

function renderKPIs(kpis) {
  if (!kpis) return;
  document.getElementById('kpi-total-alumni').textContent = kpis.total_graduated || 0;
  document.getElementById('kpi-batches-count').textContent = kpis.batches_count || 0;
  document.getElementById('kpi-batches-sub').textContent = Array.isArray(kpis.batches) && kpis.batches.length
    ? `Batches: ${kpis.batches.join(', ')}`
    : 'No batches yet';
  document.getElementById('kpi-avg-attendance').textContent = `${kpis.avg_attendance || 0}%`;
}

function renderTable(students) {
  const tbody = document.getElementById('archive-tbody');
  if (!students.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 3rem; color: var(--text-muted);">
          <div style="display:flex;justify-content:center;margin-bottom:0.5rem;"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg></div>
          <strong>No archived alumni records found.</strong>
          <div style="font-size: 0.8rem; margin-top: 0.25rem;">Students graduating from final semester promotion are automatically archived here.</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = students.map((s, idx) => {
    const sid = Number(s.student_id || s.id);
    const attScore = Number(s.attendance_percentage || 0);
    const barColor = attScore >= 75 ? 'var(--status-present)' : attScore >= 60 ? 'var(--status-late)' : 'var(--status-absent)';
    const admission = s.admission_year || (s.graduation_year ? s.graduation_year - (deptInfo?.degree_duration_years || 3) : '2023');
    const grad = s.graduation_year || 'Completed';

    return `
      <tr>
        <td>
          <span class="badge badge-pending" style="font-family: var(--font-family-mono); font-size: 0.8rem; font-weight: 700;">
            ${escapeHtml(s.official_enrollment_no || '—')}
          </span>
        </td>
        <td>
          <div style="font-weight: 700; color: var(--text-main);">${escapeHtml(s.full_name)}</div>
          <div style="font-size: 0.72rem; color: var(--text-muted);">
            ${s.is_lateral_entry ? '<span class="badge" style="background: var(--status-late-bg); color: var(--status-late); font-size: 0.68rem;">Lateral Entry</span>' : 'Regular Admission'}
          </div>
        </td>
        <td>
          <span style="font-size: 0.85rem; font-weight: 600;">${escapeHtml(admission)} – ${escapeHtml(grad)}</span>
          <div style="font-size: 0.72rem; color: var(--text-muted);">${deptInfo?.degree_duration_years || 3} Years</div>
        </td>
        <td>
          <span style="font-size: 0.85rem; font-weight: 600;">Year ${escapeHtml(s.final_year)} • Sem ${escapeHtml(s.final_semester)}</span>
          <div style="font-size: 0.72rem; color: var(--text-muted);">${escapeHtml(s.department_name || '')}</div>
        </td>
        <td style="text-align: center; font-weight: 700; color: var(--text-muted);">
          ${s.final_class_roll_no > 0 ? escapeHtml(s.final_class_roll_no) : '--'}
        </td>
        <td>
          <div style="display: flex; align-items: center;">
            <div class="progress-bar-wrap">
              <div class="progress-bar-fill" style="width: ${Math.min(attScore, 100)}%; background: ${barColor};"></div>
            </div>
            <strong style="font-size: 0.82rem; color: ${barColor};">${attScore}%</strong>
          </div>
          <div style="font-size: 0.7rem; color: var(--text-muted); margin-top: 0.15rem;">
            ${Number(s.attended_sessions || 0)} / ${Number(s.total_sessions || 0)} sessions
          </div>
        </td>
        <td style="text-align: center;">
          <span class="badge badge-present" style="font-size: 0.72rem; font-weight: 700;">
            ALUMNI
          </span>
        </td>
        <td style="text-align: right;">
          <div style="display: inline-flex; gap: 0.35rem; align-items: center;">
            <button type="button" class="btn btn-secondary btn-sm" onclick="openStudentDossier(${sid})" title="View Complete Multi-Semester Academic Dossier" style="font-weight: 600; font-size: 0.78rem; padding: 0.25rem 0.55rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg> Dossier
            </button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="viewDetails(${idx})" style="font-size: 0.78rem; padding: 0.25rem 0.55rem;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg> Details
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function openStudentDossier(studentId) {
  if (!studentId) return;
  window.location.href = `/faculty/students/index.html?tab=records&dossier=${encodeURIComponent(studentId)}`;
}

function viewDetails(idx) {
  const s = currentArchive[idx];
  if (!s) return;
  const sid = Number(s.student_id || s.id);
  const yrs = deptInfo?.degree_duration_years || 3;
  const admission = s.admission_year || (s.graduation_year ? s.graduation_year - yrs : '2023');
  const grad = s.graduation_year || 'Completed';
  const att = Number(s.attendance_percentage || 0);
  const deptName = s.department_name || 'Department';
  const bioStatus = s.has_fingerprint ? 'Biometric Preserved' : 'No Biometric Template';

  if (!window.GlobalProfileModal || typeof window.GlobalProfileModal.open !== 'function') {
    openStudentDossier(sid);
    return;
  }

  window.GlobalProfileModal.open({
    type: 'STUDENT',
    title: 'Alumni Profile',
    mode: 'view',
    canEdit: false,
    onOpenDossier: () => openStudentDossier(sid),
    data: {
      id: sid,
      name: s.full_name || 'Alumni',
      identifierLabel: 'Board PRN',
      identifier: s.official_enrollment_no || '—',
      classRollNo: s.final_class_roll_no > 0 ? String(s.final_class_roll_no) : '',
      registrationNo: s.registration_no || '',
      email: s.email || '—',
      phone: s.phone || '—',
      departmentName: deptName,
      departmentDisplay: `${deptName} • ${att}% Att. (${s.attended_sessions || 0}/${s.total_sessions || 0})`,
      academicValue: `${admission}–${grad} • Sem ${s.final_semester} (Year ${s.final_year}) • ${bioStatus}`,
      status: 'ALUMNI',
      avatarUrl: s.profile_photo || null
    }
  });
}

function debounceSearch() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    loadArchive();
  }, 300);
}

function resetFilters() {
  document.getElementById('filter-batch').value = '';
  document.getElementById('filter-search').value = '';
  loadArchive();
}

function exportArchiveCSV() {
  if (!currentArchive.length) {
    if (typeof showToast === 'function') showToast('No alumni records available to export', 'error');
    return;
  }

  const safeCsvCell = (val) => {
    const str = val == null ? '' : String(val);
    const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
    return `"${neutralized.replace(/"/g, '""')}"`;
  };

  const headers = ['Board PRN', 'Full Name', 'Admission Year', 'Graduation Year', 'Department', 'Final Year', 'Final Semester', 'Total Sessions', 'Attended Sessions', 'Attendance %', 'Account Status'];
  const rows = currentArchive.map(s => [
    safeCsvCell(s.official_enrollment_no),
    safeCsvCell(s.full_name),
    safeCsvCell(s.admission_year || ''),
    safeCsvCell(s.graduation_year || ''),
    safeCsvCell(s.department_name || ''),
    safeCsvCell(s.final_year),
    safeCsvCell(s.final_semester),
    safeCsvCell(s.total_sessions),
    safeCsvCell(s.attended_sessions),
    safeCsvCell(`${s.attendance_percentage || 0}%`),
    safeCsvCell(s.user_status || 'ALUMNI')
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const batchVal = document.getElementById('filter-batch').value || 'all';
  a.download = `Alumni_Archive_${deptInfo?.department_code || 'DEPT'}_Batch_${batchVal}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  if (typeof showToast === 'function') showToast('Alumni batch CSV exported successfully!', 'success');
}

document.addEventListener('DOMContentLoaded', init);
