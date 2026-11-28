/**
 * ══════════════════════════════════════════════════════════════
 * GLOBAL DYNAMIC PROFILE MODAL (VIEW & EDIT)
 * frontend/global-components/profile-modal/profile-modal.js
 * ══════════════════════════════════════════════════════════════
 * Unified modal for Faculty, Students & Alumni profiles.
 * Option B View Footer: Close, optional Dossier, Edit.
 * Fully theme-token compliant and accessible.
 */

(function () {
  'use strict';

  let currentConfig = null;
  let currentMode = 'view';
  let modalEl = null;

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function ensureModalMounted() {
    if (modalEl && document.body.contains(modalEl)) return;

    modalEl = document.getElementById('global-profile-modal');
    if (modalEl) {
      bindModalEvents();
      return;
    }

    const div = document.createElement('div');
    div.id = 'global-profile-modal';
    div.className = 'global-modal-backdrop';
    div.setAttribute('role', 'dialog');
    div.setAttribute('aria-modal', 'true');
    div.setAttribute('aria-hidden', 'true');
    div.style.display = 'none';

    div.innerHTML = `
      <div class="global-profile-card" id="global-profile-card" data-mode="view" data-type="FACULTY">
        <!-- Header Banner -->
        <div class="global-profile-header">
          <div class="global-profile-header-left">
            <span class="global-profile-header-icon" id="global-profile-header-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3L1 9L12 15L21 10.09V17H23V9M5 13.18V17.18C5 19.94 8.13 22 12 22C15.87 22 19 19.94 19 17.18V13.18L12 17L5 13.18Z"/>
              </svg>
            </span>
            <h2 class="global-profile-header-title" id="global-profile-title">Faculty Profile</h2>
          </div>
          <button type="button" class="global-profile-close-btn" id="global-profile-close-btn" aria-label="Close modal">&times;</button>
        </div>

        <!-- Modal Body -->
        <div class="global-profile-body">
          <!-- Top Row: Avatar on Left, Name & Primary ID on Right -->
          <div class="global-profile-top">
            <div class="global-profile-avatar-wrap">
              <div class="global-profile-avatar" id="global-profile-avatar">DR</div>
              <button type="button" class="global-profile-photo-btn" id="global-profile-photo-btn" title="Change photo">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
                <span>Change Photo</span>
              </button>
              <input type="file" id="global-profile-photo-input" accept="image/*" style="display:none;">
            </div>

            <div class="global-profile-top-fields">
              <div class="global-field-box">
                <label class="global-field-label" for="global-profile-name-input">Name</label>
                <div class="global-field-val view-only" id="global-profile-name-val">—</div>
                <input type="text" class="global-field-input edit-only" id="global-profile-name-input" placeholder="Full Name" required>
              </div>

              <div class="global-field-box">
                <div class="global-field-label-row">
                  <label class="global-field-label" id="global-profile-id-label" for="global-profile-id-input">Employee ID</label>
                  <label class="global-na-toggle edit-only" id="global-profile-id-na-wrap" style="display:none;">
                    <input type="checkbox" id="global-profile-id-na">
                    <span>Not Avail.</span>
                  </label>
                </div>
                <div class="global-field-val view-only mono" id="global-profile-id-val">—</div>
                <input type="text" class="global-field-input edit-only mono" id="global-profile-id-input" placeholder="Identifier">
              </div>
            </div>
          </div>

          <!-- 2-Column Info Grid -->
          <div class="global-profile-grid">
            <!-- Student Only: Class Roll # -->
            <div class="global-field-box student-only-field" id="global-profile-roll-box">
              <label class="global-field-label" for="global-profile-roll-input">Class Roll #</label>
              <div class="global-field-val view-only mono" id="global-profile-roll-val">—</div>
              <input type="text" class="global-field-input edit-only mono" id="global-profile-roll-input" placeholder="e.g. 01" maxlength="2" inputmode="numeric">
            </div>

            <!-- Student Only: UBTER Reg # -->
            <div class="global-field-box student-only-field" id="global-profile-reg-box">
              <label class="global-field-label" for="global-profile-reg-input">UBTER Reg. #</label>
              <div class="global-field-val view-only mono" id="global-profile-reg-val">—</div>
              <input type="text" class="global-field-input edit-only mono" id="global-profile-reg-input" placeholder="e.g. 123456" maxlength="16">
            </div>

            <!-- Email Box -->
            <div class="global-field-box">
              <label class="global-field-label" for="global-profile-email-input">Email id</label>
              <div class="global-field-val with-icon view-only" id="global-profile-email-val">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                <span id="global-profile-email-text">—</span>
              </div>
              <input type="email" class="global-field-input edit-only" id="global-profile-email-input" placeholder="email@example.com">
            </div>

            <!-- Phone Box -->
            <div class="global-field-box">
              <label class="global-field-label" for="global-profile-phone-input">Phone Number</label>
              <div class="global-field-val with-icon view-only" id="global-profile-phone-val">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                <span id="global-profile-phone-text">—</span>
              </div>
              <input type="tel" class="global-field-input edit-only" id="global-profile-phone-input" placeholder="10-digit number" maxlength="10" inputmode="numeric">
            </div>

            <!-- Department Box -->
            <div class="global-field-box">
              <label class="global-field-label" id="global-profile-dept-label" for="global-profile-dept-select">Primary Department</label>
              <div class="global-field-val with-icon view-only" id="global-profile-dept-val">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="9" y1="22" x2="9" y2="2"/><line x1="15" y1="22" x2="15" y2="2"/></svg>
                <span id="global-profile-dept-text">—</span>
              </div>
              <select class="global-field-select edit-only" id="global-profile-dept-select">
                <option value="">— Select Department —</option>
              </select>
            </div>

            <!-- Student Only: Semester / Program -->
            <div class="global-field-box student-only-field" id="global-profile-academic-box">
              <label class="global-field-label" id="global-profile-academic-label" for="global-profile-sem-select">Semester / Year</label>
              <div class="global-field-val view-only" id="global-profile-academic-val">—</div>
              <select class="global-field-select edit-only" id="global-profile-sem-select" style="display:none;"></select>
              <input type="text" class="global-field-input edit-only" id="global-profile-academic-input" placeholder="e.g. Sem 5 (Year 3)">
            </div>

            <!-- Account Status Box -->
            <div class="global-field-box">
              <label class="global-field-label" for="global-profile-status-select">Account Status</label>
              <div class="view-only" id="global-profile-status-val">
                <span class="global-status-pill active" id="global-profile-status-pill">
                  <span class="global-status-dot"></span>
                  <span id="global-profile-status-text">Active</span>
                </span>
              </div>
              <div class="edit-only">
                <select class="global-status-select" id="global-profile-status-select">
                  <option value="ACTIVE">🟢 Active</option>
                  <option value="INACTIVE">🔴 Inactive</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Error / Message Banner -->
          <div class="global-profile-msg" id="global-profile-msg" style="display:none;"></div>
        </div>

        <!-- Footer Actions (Option B: Minimal Close, optional Dossier, Edit) -->
        <div class="global-profile-footer">
          <div class="global-profile-footer-view view-only">
            <button type="button" class="btn btn-secondary btn-sm" id="global-profile-btn-close">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              <span>Close</span>
            </button>
            <button type="button" class="btn btn-secondary btn-sm" id="global-profile-btn-dossier" style="display:none;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
              <span>Dossier</span>
            </button>
            <button type="button" class="btn btn-primary btn-sm" id="global-profile-btn-edit">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>
              <span>Edit</span>
            </button>
          </div>

          <div class="global-profile-footer-edit edit-only">
            <button type="button" class="btn btn-secondary btn-sm" id="global-profile-btn-cancel">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              <span>Cancel</span>
            </button>
            <button type="button" class="btn btn-primary btn-sm" id="global-profile-btn-save">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(div);
    modalEl = div;
    bindModalEvents();
  }

  function applyIdentifierNotAvailableState(isNa) {
    const idInp = document.getElementById('global-profile-id-input');
    if (!idInp) return;
    if (isNa) {
      idInp.dataset.prevValue = idInp.value;
      idInp.value = '';
      idInp.disabled = true;
      idInp.placeholder = 'Not Assigned';
    } else {
      idInp.disabled = false;
      idInp.placeholder = currentConfig?.data?.identifierLabel || (currentConfig?.type === 'STUDENT' ? '11-digit UBTER Roll No' : 'Identifier');
      if (idInp.dataset.prevValue && !idInp.value) {
        idInp.value = idInp.dataset.prevValue;
      }
    }
  }

  function bindModalEvents() {
    if (!modalEl) return;

    modalEl.addEventListener('click', function (e) {
      if (e.target === modalEl) GlobalProfileModal.close();
    });

    const closeBtn = document.getElementById('global-profile-close-btn');
    if (closeBtn) closeBtn.onclick = () => GlobalProfileModal.close();

    const viewCloseBtn = document.getElementById('global-profile-btn-close');
    if (viewCloseBtn) viewCloseBtn.onclick = () => GlobalProfileModal.close();

    const dossierBtn = document.getElementById('global-profile-btn-dossier');
    if (dossierBtn) {
      dossierBtn.onclick = () => {
        if (currentConfig && typeof currentConfig.onOpenDossier === 'function') {
          const dataSnapshot = currentConfig.data;
          GlobalProfileModal.close();
          currentConfig.onOpenDossier(dataSnapshot);
        }
      };
    }

    const editBtn = document.getElementById('global-profile-btn-edit');
    if (editBtn) {
      editBtn.onclick = () => {
        hideMessage();
        GlobalProfileModal.setMode('edit');
      };
    }

    const cancelBtn = document.getElementById('global-profile-btn-cancel');
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        hideMessage();
        populateData(currentConfig);
        GlobalProfileModal.setMode('view');
      };
    }

    const saveBtn = document.getElementById('global-profile-btn-save');
    if (saveBtn) {
      saveBtn.onclick = async () => handleSave();
    }

    const naCheck = document.getElementById('global-profile-id-na');
    if (naCheck) {
      naCheck.onchange = () => applyIdentifierNotAvailableState(naCheck.checked);
    }

    const photoBtn = document.getElementById('global-profile-photo-btn');
    const photoInput = document.getElementById('global-profile-photo-input');
    if (photoBtn && photoInput) {
      photoBtn.onclick = () => photoInput.click();
      photoInput.onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (file && currentConfig && typeof currentConfig.onPhotoUpload === 'function') {
          currentConfig.onPhotoUpload(file);
        }
      };
    }

    if (!window._globalProfileEscBound) {
      window._globalProfileEscBound = true;
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modalEl && modalEl.classList.contains('open')) {
          GlobalProfileModal.close();
        }
      });
    }
  }

  function showMessage(msg, isError = true) {
    const el = document.getElementById('global-profile-msg');
    if (!el) return;
    el.textContent = msg;
    el.className = isError ? 'global-profile-msg error' : 'global-profile-msg success';
    el.style.display = 'block';
  }

  function hideMessage() {
    const el = document.getElementById('global-profile-msg');
    if (el) {
      el.textContent = '';
      el.style.display = 'none';
    }
  }

  async function handleSave() {
    if (!currentConfig || typeof currentConfig.onSave !== 'function') return;

    const nameInput = document.getElementById('global-profile-name-input');
    const idInput = document.getElementById('global-profile-id-input');
    const naCheck = document.getElementById('global-profile-id-na');
    const rollInput = document.getElementById('global-profile-roll-input');
    const regInput = document.getElementById('global-profile-reg-input');
    const emailInput = document.getElementById('global-profile-email-input');
    const phoneInput = document.getElementById('global-profile-phone-input');
    const deptSelect = document.getElementById('global-profile-dept-select');
    const semSelect = document.getElementById('global-profile-sem-select');
    const academicInput = document.getElementById('global-profile-academic-input');
    const statusSelect = document.getElementById('global-profile-status-select');
    const saveBtn = document.getElementById('global-profile-btn-save');

    const name = nameInput ? nameInput.value.trim() : '';
    if (!name) {
      showMessage('Please enter a valid full name.', true);
      if (nameInput) nameInput.focus();
      return;
    }

    const semVal = semSelect && semSelect.style.display !== 'none' ? Number(semSelect.value) : null;
    const payload = {
      id: currentConfig.data ? currentConfig.data.id : null,
      name,
      identifier: (naCheck && naCheck.checked) ? '' : (idInput ? idInput.value.trim() : ''),
      identifierNotAvailable: Boolean(naCheck && naCheck.checked),
      classRollNo: rollInput ? rollInput.value.trim() : '',
      registrationNo: regInput ? regInput.value.trim() : '',
      email: emailInput ? emailInput.value.trim() : '',
      phone: phoneInput ? phoneInput.value.trim() : '',
      departmentId: deptSelect ? deptSelect.value : '',
      semester: semVal || (currentConfig.data ? currentConfig.data.semester : null),
      year: semVal ? Math.ceil(semVal / 2) : (currentConfig.data ? currentConfig.data.year : null),
      academic: semVal && semSelect.selectedIndex >= 0
        ? semSelect.options[semSelect.selectedIndex].text
        : (academicInput ? academicInput.value.trim() : ''),
      status: statusSelect ? statusSelect.value : 'ACTIVE'
    };

    if (typeof currentConfig.validate === 'function') {
      const validationErr = currentConfig.validate(payload);
      if (validationErr) {
        showMessage(validationErr, true);
        return;
      }
    }

    try {
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<span>Saving...</span>';
      }
      hideMessage();

      const updatedData = await currentConfig.onSave(payload);

      if (currentConfig.data) {
        currentConfig.data.name = payload.name;
        currentConfig.data.identifier = payload.identifierNotAvailable ? 'Not Assigned' : (payload.identifier || '—');
        currentConfig.data.identifierNotAvailable = payload.identifierNotAvailable;
        currentConfig.data.classRollNo = payload.classRollNo;
        currentConfig.data.registrationNo = payload.registrationNo;
        currentConfig.data.email = payload.email;
        currentConfig.data.phone = payload.phone;
        currentConfig.data.departmentId = payload.departmentId;
        if (deptSelect && deptSelect.selectedIndex >= 0 && deptSelect.value) {
          currentConfig.data.departmentName = deptSelect.options[deptSelect.selectedIndex].text;
        }
        if (payload.semester) {
          currentConfig.data.semester = payload.semester;
          currentConfig.data.year = payload.year;
        }
        if (payload.academic) {
          currentConfig.data.academicValue = payload.academic;
        }
        currentConfig.data.status = payload.status;
        if (updatedData && typeof updatedData === 'object') {
          Object.assign(currentConfig.data, updatedData);
        }
      }

      GlobalProfileModal.setMode('view');
      populateData(currentConfig);
    } catch (err) {
      showMessage(err.message || 'Error saving changes.', true);
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
          <span>Save Changes</span>
        `;
      }
    }
  }

  function resolveStatusMeta(rawStatus) {
    const code = String(rawStatus || 'ACTIVE').toUpperCase();
    if (code === 'TRANSFERRED' || code === 'DETAINED') {
      return { code, pillClass: 'warning', label: code === 'TRANSFERRED' ? 'Transferred' : 'Detained' };
    }
    if (code === 'ALUMNI' || code === 'COMPLETED' || code === 'GRADUATED' || code === 'PASSOUT') {
      return { code, pillClass: 'warning', label: 'Alumni / Passout' };
    }
    if (code === 'WITHDRAWN' || code === 'INACTIVE' || code === 'SUSPENDED') {
      return {
        code,
        pillClass: 'inactive',
        label: code === 'WITHDRAWN' ? 'Withdrawn' : (code === 'SUSPENDED' ? 'Suspended' : 'Inactive')
      };
    }
    return { code: code === 'ENROLLED' ? 'ENROLLED' : 'ACTIVE', pillClass: 'active', label: 'Active' };
  }

  function populateData(config) {
    const d = config.data || {};
    const type = config.type || 'FACULTY';
    const card = document.getElementById('global-profile-card');
    if (card) card.setAttribute('data-type', type);

    const titleEl = document.getElementById('global-profile-title');
    if (titleEl) {
      titleEl.textContent = config.title || (type === 'STUDENT' ? 'Student Profile' : 'Faculty Profile');
    }

    const avatarEl = document.getElementById('global-profile-avatar');
    if (avatarEl) {
      if (d.avatarUrl) {
        avatarEl.innerHTML = `<img src="${esc(d.avatarUrl)}" alt="${esc(d.name)}">`;
      } else {
        const initials = (d.name || (type === 'STUDENT' ? 'ST' : 'FA'))
          .split(' ')
          .filter(Boolean)
          .map(w => w[0])
          .slice(0, 2)
          .join('')
          .toUpperCase() || 'P';
        avatarEl.textContent = initials;
      }
    }

    const nameVal = document.getElementById('global-profile-name-val');
    const nameInp = document.getElementById('global-profile-name-input');
    if (nameVal) nameVal.textContent = d.name || '—';
    if (nameInp) nameInp.value = d.name || '';

    const idLabel = document.getElementById('global-profile-id-label');
    const idVal = document.getElementById('global-profile-id-val');
    const idInp = document.getElementById('global-profile-id-input');
    const naWrap = document.getElementById('global-profile-id-na-wrap');
    const naCheck = document.getElementById('global-profile-id-na');
    const idLabelText = d.identifierLabel || (type === 'STUDENT' ? 'UBTER Roll No' : 'Employee ID');
    const isNa = Boolean(d.identifierNotAvailable || !d.identifier || String(d.identifier).toLowerCase() === 'not assigned');

    if (idLabel) idLabel.textContent = idLabelText;
    if (idVal) idVal.textContent = isNa ? (type === 'STUDENT' ? 'Not Assigned' : '—') : d.identifier;
    if (idInp) {
      idInp.value = isNa ? '' : (d.identifier || '');
      idInp.disabled = Boolean(config.allowIdentifierNotAvailable && isNa);
      idInp.placeholder = idInp.disabled ? 'Not Assigned' : idLabelText;
    }
    if (naWrap && naCheck) {
      naWrap.style.display = config.allowIdentifierNotAvailable ? 'inline-flex' : 'none';
      naCheck.checked = Boolean(config.allowIdentifierNotAvailable && isNa);
    }

    // Student-only Roll & Reg fields
    const rollVal = document.getElementById('global-profile-roll-val');
    const rollInp = document.getElementById('global-profile-roll-input');
    const regVal = document.getElementById('global-profile-reg-val');
    const regInp = document.getElementById('global-profile-reg-input');
    if (rollVal) rollVal.textContent = d.classRollNo !== undefined && d.classRollNo !== null && d.classRollNo !== '' ? String(d.classRollNo).padStart(2, '0') : '—';
    if (rollInp) rollInp.value = d.classRollNo !== undefined && d.classRollNo !== null ? String(d.classRollNo) : '';
    if (regVal) regVal.textContent = d.registrationNo || '—';
    if (regInp) regInp.value = d.registrationNo || '';

    // Email (Faculty keeps readonly unless config.canEditEmail === true)
    const emailTxt = document.getElementById('global-profile-email-text');
    const emailInp = document.getElementById('global-profile-email-input');
    if (emailTxt) emailTxt.textContent = d.email || '—';
    if (emailInp) {
      emailInp.value = d.email || '';
      const editableEmail = config.canEditEmail === true;
      emailInp.readOnly = !editableEmail;
      emailInp.style.opacity = editableEmail ? '1' : '0.85';
      emailInp.style.cursor = editableEmail ? 'text' : 'not-allowed';
    }

    // Phone
    const phoneTxt = document.getElementById('global-profile-phone-text');
    const phoneInp = document.getElementById('global-profile-phone-input');
    if (phoneTxt) phoneTxt.textContent = d.phone || '—';
    if (phoneInp) phoneInp.value = d.phone || '';

    // Department
    const deptLabel = document.getElementById('global-profile-dept-label');
    const deptTxt = document.getElementById('global-profile-dept-text');
    const deptSelect = document.getElementById('global-profile-dept-select');
    const deptLabelText = d.departmentLabel || (type === 'STUDENT' ? 'Department / Standing' : 'Primary Department');
    if (deptLabel) deptLabel.textContent = deptLabelText;
    if (deptTxt) deptTxt.textContent = d.departmentDisplay || d.departmentName || d.departmentCode || '—';

    if (deptSelect) {
      const deptList = Array.isArray(config.departments) && config.departments.length
        ? config.departments
        : (d.departmentName ? [{ id: d.departmentId || d.departmentCode || '1', name: d.departmentName, code: d.departmentCode }] : []);
      deptSelect.innerHTML = '<option value="">— Select Department —</option>' +
        deptList.map(dept => {
          const id = dept.id || dept.department_id;
          const name = dept.name || dept.department_name;
          const code = dept.code || dept.department_code;
          const isSelected = (id == d.departmentId || (code && code == d.departmentCode)) ? 'selected' : '';
          return `<option value="${esc(id)}" ${isSelected}>${esc(name || code)}</option>`;
        }).join('');
      const disableDept = config.canEditDepartment === false;
      deptSelect.disabled = disableDept;
      deptSelect.style.opacity = disableDept ? '0.75' : '';
      deptSelect.style.cursor = disableDept ? 'not-allowed' : '';
    }

    // Student Semester / Cohort select or text
    const academicVal = document.getElementById('global-profile-academic-val');
    const semSelect = document.getElementById('global-profile-sem-select');
    const academicInp = document.getElementById('global-profile-academic-input');
    if (type === 'STUDENT') {
      if (academicVal) academicVal.textContent = d.academicValue || (d.semester ? `Sem ${d.semester} (Year ${d.year || Math.ceil(d.semester / 2)})` : '—');
      if (Array.isArray(config.semesterOptions) && config.semesterOptions.length && semSelect) {
        semSelect.innerHTML = config.semesterOptions.map(opt => {
          const sel = Number(opt.value) === Number(d.semester) ? 'selected' : '';
          return `<option value="${esc(opt.value)}" ${sel}>${esc(opt.label)}</option>`;
        }).join('');
        semSelect.style.display = 'block';
        if (academicInp) academicInp.style.display = 'none';
      } else {
        if (semSelect) semSelect.style.display = 'none';
        if (academicInp) {
          academicInp.style.display = 'block';
          academicInp.value = d.academicValue || '';
        }
      }
    }

    // Account Status
    const statusPill = document.getElementById('global-profile-status-pill');
    const statusTxt = document.getElementById('global-profile-status-text');
    const statusSelect = document.getElementById('global-profile-status-select');
    const statusMeta = resolveStatusMeta(d.status);
    if (statusPill) statusPill.className = `global-status-pill ${statusMeta.pillClass}`;
    if (statusTxt) statusTxt.textContent = statusMeta.label;
    if (statusSelect) {
      const opts = Array.isArray(config.statusOptions) && config.statusOptions.length
        ? config.statusOptions
        : [
            { value: 'ACTIVE', label: '🟢 Active' },
            { value: 'INACTIVE', label: '🔴 Inactive' }
          ];
      statusSelect.innerHTML = opts.map(o => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('');
      statusSelect.value = opts.some(o => o.value === statusMeta.code) ? statusMeta.code : opts[0].value;
      statusSelect.disabled = config.canEditStatus === false;
      statusSelect.style.opacity = config.canEditStatus === false ? '0.75' : '';
    }

    // Photo button support
    const photoBtn = document.getElementById('global-profile-photo-btn');
    if (photoBtn) {
      photoBtn.style.visibility = typeof config.onPhotoUpload === 'function' ? 'visible' : 'hidden';
    }

    // Option B Minimal Footer: Close, optional Dossier, Edit
    const dossierBtn = document.getElementById('global-profile-btn-dossier');
    if (dossierBtn) {
      dossierBtn.style.display = typeof config.onOpenDossier === 'function' ? 'inline-flex' : 'none';
    }
    const editBtn = document.getElementById('global-profile-btn-edit');
    if (editBtn) {
      editBtn.style.display = (config.canEdit !== false) ? 'inline-flex' : 'none';
    }
  }

  const GlobalProfileModal = {
    open(config) {
      ensureModalMounted();
      currentConfig = config || {};
      hideMessage();
      populateData(currentConfig);
      this.setMode(currentConfig.mode || 'view');

      modalEl.removeAttribute('inert');
      modalEl.style.display = 'flex';
      modalEl.classList.add('open');
      modalEl.setAttribute('aria-hidden', 'false');
    },

    setMode(mode) {
      currentMode = (mode === 'edit') ? 'edit' : 'view';
      const card = document.getElementById('global-profile-card');
      if (card) card.setAttribute('data-mode', currentMode);
    },

    close() {
      if (!modalEl) return;
      if (document.activeElement && modalEl.contains(document.activeElement)) {
        if (typeof document.activeElement.blur === 'function') document.activeElement.blur();
        if (document.body && typeof document.body.focus === 'function') document.body.focus();
      }
      modalEl.setAttribute('inert', '');
      modalEl.classList.remove('open');
      modalEl.setAttribute('aria-hidden', 'true');
      setTimeout(() => {
        if (!modalEl.classList.contains('open')) {
          modalEl.style.display = 'none';
          hideMessage();
        }
      }, 200);
    }
  };

  window.GlobalProfileModal = GlobalProfileModal;
})();
