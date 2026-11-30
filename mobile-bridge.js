/**
 * VidyaOS Mobile Environment & API Bridge
 * Enables native Capacitor Android execution using the existing web codebase.
 * - Proxies /api/v1 and /uploads calls to cloud backend (Render)
 * - In-app update checker against latest GitHub Releases
 * - Native Android Back Button management
 */

(function () {
  'use strict';

  // Current Client App Version (Stamped during CI/CD build)
  window.VIDYAOS_APP_VERSION = '1.0.226';

  // 1. Cloud Backend URL
  const CLOUD_BACKEND_URL = 'https://vidyaos-backend.onrender.com';
  const GITHUB_REPO = 'onebotyt/VidyaOS';
  const GITHUB_VERSION_URL = `https://raw.githubusercontent.com/${GITHUB_REPO}/main/app-version.json`;
  const LATEST_APK_URL = `https://github.com/${GITHUB_REPO}/releases/latest/download/VidyaOS.apk`;

  // Detect Tauri Desktop shell (Windows/macOS/Linux) vs Capacitor Android shell
  const isTauriDesktop = typeof window !== 'undefined' && (
    typeof window.__TAURI__ !== 'undefined' ||
    typeof window.__TAURI_IPC__ !== 'undefined' ||
    window.location.protocol === 'tauri:' ||
    window.location.hostname === 'tauri.localhost'
  );

  // Detect whether running in Capacitor / Mobile native shell (Strictly false on web & Tauri desktop)
  const isCapacitor = typeof window !== 'undefined' && !isTauriDesktop && (
    window.VIDYAOS_FORCE_NATIVE === true ||
    window.VIDYAOS_IS_NATIVE === true ||
    typeof window.NativeSystemUI !== 'undefined' ||
    typeof window.NativeAuthBridge !== 'undefined' ||
    typeof window.NativeAppUpdater !== 'undefined' ||
    (typeof window.Capacitor !== 'undefined' && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) ||
    (typeof navigator !== 'undefined' && /VidyaOSNativeApp/i.test(navigator.userAgent)) ||
    window.location.protocol === 'capacitor:' ||
    (window.location.protocol === 'file:' && /android_asset/i.test(window.location.pathname))
  );

  const isNativeShell = isCapacitor || isTauriDesktop;

  window.VIDYAOS_IS_NATIVE = isNativeShell;
  window.VIDYAOS_IS_DESKTOP = isTauriDesktop;
  window.VIDYAOS_API_BASE = isNativeShell ? `${CLOUD_BACKEND_URL}/api/v1` : '/api/v1';
  window.VIDYAOS_CLOUD_BACKEND = CLOUD_BACKEND_URL;

  // Status Bar & System Windows Dynamic Theming (Meesho-Style Clarity)
  function syncSystemBarsWithAppTheme() {
    try {
      const isDark = document.documentElement.classList.contains('dark') ||
                     document.body?.classList.contains('dark') ||
                     document.documentElement.getAttribute('data-theme') === 'dark' ||
                     document.body?.getAttribute('data-theme') === 'dark' ||
                     localStorage.getItem('theme') === 'dark';

      const barColor = isDark ? '#0b1220' : '#ffffff';

      // 1. Native Java Bridge (Sets WindowInsetsControllerCompat appearanceLight)
      if (window.NativeSystemUI && typeof window.NativeSystemUI.setSystemBarTheme === 'function') {
        try {
          window.NativeSystemUI.setSystemBarTheme(isDark, barColor, barColor);
        } catch (_) {}
      }

      // 2. Capacitor StatusBar Plugin
      if (window.Capacitor?.Plugins?.StatusBar) {
        try {
          window.Capacitor.Plugins.StatusBar.setOverlaysWebView({ overlay: false });
          window.Capacitor.Plugins.StatusBar.setBackgroundColor({ color: barColor });
          if (window.Capacitor.Plugins.StatusBar.setStyle) {
            // LIGHT style in Capacitor means light icons (for dark bg)
            // DARK style in Capacitor means dark icons (for light bg, like Meesho)
            window.Capacitor.Plugins.StatusBar.setStyle({ style: isDark ? 'DARK' : 'LIGHT' });
          }
        } catch (_) {}
      }
    } catch (_) {}
  }

  // Expose global helper for theme switchers
  window.syncSystemBarsWithAppTheme = syncSystemBarsWithAppTheme;

  // Run immediately and listen for theme changes
  syncSystemBarsWithAppTheme();
  if (typeof window !== 'undefined' && typeof MutationObserver !== 'undefined') {
    const themeObserver = new MutationObserver(() => syncSystemBarsWithAppTheme());
    if (document.documentElement) {
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    }
    if (document.body) {
      themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        if (document.body) {
          themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme'] });
        }
        syncSystemBarsWithAppTheme();
      });
    }
  }

  if (isCapacitor) {
    if (document.documentElement) {
      document.documentElement.classList.add('is-native-shell');

      // Ensure proper safe area top inset for the mobile status bar
      let sbHeight = 0;
      if (window.NativeSystemUI && typeof window.NativeSystemUI.getStatusBarHeight === 'function') {
        try {
          sbHeight = window.NativeSystemUI.getStatusBarHeight();
        } catch (_) {}
      }
      if (!sbHeight || sbHeight < 20) {
        sbHeight = 36; // Calibrated Android status bar height in dp
      }

      document.documentElement.style.setProperty('--safe-area-inset-top', `${sbHeight}px`);
      document.documentElement.style.setProperty('--status-bar-height', `${sbHeight}px`);

      // Immediately apply to existing header and mainWrap if present
      const applyHeaderInsets = () => {
        const hEl = document.getElementById('admin-top-header') || document.getElementById('gc-navbar');
        if (hEl) {
          hEl.style.paddingTop = `${sbHeight}px`;
          hEl.style.height = `${56 + sbHeight}px`;
          hEl.style.minHeight = `${56 + sbHeight}px`;
          hEl.style.boxSizing = 'border-box';
        }
        const mWrap = document.querySelector('.admin-main-wrap');
        if (mWrap) {
          mWrap.style.paddingTop = `${56 + sbHeight}px`;
        }
        const gBanner = document.getElementById('vidya-google-connect-banner');
        if (gBanner && hEl && hEl.id === 'gc-navbar') {
          gBanner.style.marginTop = `${56 + sbHeight}px`;
        }
      };
      applyHeaderInsets();
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyHeaderInsets);
      }
    }
  }

  // 2. Fetch Interceptor for Native App & Desktop Context (Capacitor + Tauri)
  if (isNativeShell) {
    const originalFetch = window.fetch;
    window.fetch = function (input, init) {
      if (typeof input === 'string') {
        if (input.startsWith('/api/v1') || input.startsWith('/uploads')) {
          input = CLOUD_BACKEND_URL + input;
        } else if (input.startsWith('api/v1') || input.startsWith('uploads')) {
          input = CLOUD_BACKEND_URL + '/' + input;
        } else if (/^(https?|tauri):\/\/(localhost|tauri\.localhost)\/(api\/v1|uploads)/.test(input)) {
          input = input.replace(/^(https?|tauri):\/\/(localhost|tauri\.localhost)/, CLOUD_BACKEND_URL);
        }
      } else if (input instanceof Request) {
        try {
          const urlObj = new URL(input.url);
          if (urlObj.pathname.startsWith('/api/v1') || urlObj.pathname.startsWith('/uploads')) {
            const newUrl = CLOUD_BACKEND_URL + urlObj.pathname + urlObj.search;
            input = new Request(newUrl, input);
          }
        } catch (_) { }
      }
      return originalFetch.call(this, input, init);
    };
  }

  // 3. Native Android Back Button Handler
  if (isCapacitor && window.Capacitor?.Plugins?.App) {
    const { App } = window.Capacitor.Plugins;
    App.addListener('backButton', ({ canGoBack }) => {
      const modal = document.querySelector('.modal.active, .gc-modal.active, .drawer.open, #student-drawer.open, #camera-qr-modal:not([style*="display: none"])');
      if (modal) {
        // Close modal first
        if (typeof window.closeCameraQrModal === 'function') window.closeCameraQrModal();
        if (typeof window.closeSelfAttendanceModal === 'function') window.closeSelfAttendanceModal();
        if (typeof window.toggleStudentDrawer === 'function') window.toggleStudentDrawer(false);
        return;
      }

      if (window.history.length > 1 && canGoBack) {
        window.history.back();
      } else {
        App.exitApp();
      }
    });
  }

  // 4. In-App Auto-Update Checker (Capacitor Android + Tauri Desktop)
  // Strictly for Native Mobile & Desktop Apps — NEVER show on standard web browsers
  const DESKTOP_EXE_URL = `https://github.com/${GITHUB_REPO}/releases/download/desktop-latest/VidyaOS.msi`;
  const DESKTOP_APPIMAGE_URL = `https://github.com/${GITHUB_REPO}/releases/download/desktop-latest/VidyaOS.AppImage`;

  function getDesktopPlatformTarget() {
    const ua = (navigator.userAgent || '').toLowerCase();
    const plat = (navigator.platform || '').toLowerCase();
    if (plat.includes('linux') || (ua.includes('linux') && !ua.includes('android'))) {
      return { ext: '.AppImage', fallbackUrl: DESKTOP_APPIMAGE_URL };
    }
    return { ext: '.msi', fallbackUrl: DESKTOP_EXE_URL };
  }

  async function checkForAppUpdates(force = false) {
    if (!isNativeShell && !force) {
      return null; // Do not display native update banners in standard web browser
    }
    try {
      const currentVersion = (!isTauriDesktop && window.NativeAppUpdater && typeof window.NativeAppUpdater.getAppVersionName === 'function')
        ? window.NativeAppUpdater.getAppVersionName()
        : (window.VIDYAOS_APP_VERSION || '1.0.169');

      let remoteVersion = null;
      let downloadUrl = isTauriDesktop ? getDesktopPlatformTarget().fallbackUrl : LATEST_APK_URL;
      let releaseNotes = '';

      if (isTauriDesktop) {
        // Desktop Tauri checks latest desktop-v* GitHub Release
        const target = getDesktopPlatformTarget();
        try {
          const ghRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases?per_page=15`, {
            headers: { 'Accept': 'application/vnd.github.v3+json' },
          });
          if (ghRes.ok) {
            const releases = await ghRes.json();
            const desktopRel = Array.isArray(releases)
              ? releases.find(r => r && typeof r.tag_name === 'string' && r.tag_name.startsWith('desktop-v'))
              : null;
            if (desktopRel) {
              remoteVersion = desktopRel.tag_name.replace(/^desktop-v/, '').trim();
              releaseNotes = desktopRel.body || 'A new VidyaOS Desktop update is available.';
              if (Array.isArray(desktopRel.assets)) {
                const asset = desktopRel.assets.find(a => a && typeof a.name === 'string' && a.name.endsWith(target.ext) && !a.name.endsWith('.sig'));
                if (asset && asset.browser_download_url) downloadUrl = asset.browser_download_url;
              }
            }
          }
        } catch (_) {}
      } else {
        // 1. Primary: Direct GitHub Releases API (Instant, no Fastly CDN cache delay)
        try {
          const ghRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`, {
            headers: { 'Accept': 'application/vnd.github.v3+json' },
          });
          if (ghRes.ok) {
            const ghData = await ghRes.json();
            remoteVersion = (ghData.tag_name || '').replace(/^v/, '').trim();
            releaseNotes = ghData.body || '';
            if (Array.isArray(ghData.assets)) {
              const asset = ghData.assets.find(a => a.name === 'VidyaOS.apk');
              if (asset && asset.browser_download_url) downloadUrl = asset.browser_download_url;
            }
          }
        } catch (_) {}

        // 2. Fallback: Raw GitHub main app-version.json
        if (!remoteVersion) {
          try {
            const res = await fetch(GITHUB_VERSION_URL + '?t=' + Date.now(), { cache: 'no-store' });
            if (res.ok) {
              const data = await res.json();
              remoteVersion = data.version;
              if (data.apkUrl) downloadUrl = data.apkUrl;
              if (data.releaseNotes) releaseNotes = data.releaseNotes;
            }
          } catch (_) {}
        }
      }

      if (!remoteVersion) return { updateAvailable: false, currentVersion, remoteVersion: null, downloadUrl, releaseNotes };

      const isNewer = (function (v1, v2) {
        if (!v1 || !v2) return false;
        const p1 = String(v1).replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
        const p2 = String(v2).replace(/^v/, '').split('.').map(n => parseInt(n, 10) || 0);
        const len = Math.max(p1.length, p2.length);
        for (let i = 0; i < len; i++) {
          const a = p1[i] || 0;
          const b = p2[i] || 0;
          if (a > b) return true;
          if (a < b) return false;
        }
        return false;
      })(remoteVersion, currentVersion);

      if (!isNewer) return { updateAvailable: false, currentVersion, remoteVersion, downloadUrl, releaseNotes };

      // Check if user dismissed this specific version in this session
      if (!force) {
        const dismissedVer = sessionStorage.getItem('vidyaos_dismissed_update');
        if (dismissedVer === remoteVersion) return { updateAvailable: true, currentVersion, remoteVersion, downloadUrl, releaseNotes };
      }

      showUpdateNotification(remoteVersion, downloadUrl, releaseNotes);
      return { updateAvailable: true, currentVersion, remoteVersion, downloadUrl, releaseNotes };
    } catch (_) {
      return null;
    }
  }

  function formatUpdateSummary(rawNotes, version) {
    const fallback = isTauriDesktop
      ? `New Desktop update (v${version}) pushed by developer. Click Update Now to update VidyaOS.`
      : `New Mobile update (v${version}) pushed by developer. Click Update Now to install.`;
    if (!rawNotes || typeof rawNotes !== 'string') return fallback;

    let clean = rawNotes
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // [text](url) -> text
      .replace(/https?:\/\/\S+/g, '')           // remove raw URLs
      .replace(/[#>*_`~|-]+/g, ' ')             // strip markdown symbols
      .replace(/\s+/g, ' ')
      .trim();

    if (!clean || /Direct download link for Android|VidyaOS Android APK Release|Native VidyaOS Desktop installers/i.test(clean)) {
      return fallback;
    }
    if (clean.length > 130) {
      clean = clean.slice(0, 127).trim() + '...';
    }
    return clean;
  }

  function escUpdateHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showUpdateNotification(version, downloadUrl, releaseNotes) {
    if (!isNativeShell) return; // Do not display native update banner on website
    if (document.getElementById('vidyaos-update-banner')) return;

    const safeVersion = escUpdateHtml(version);
    const safeSummary = escUpdateHtml(formatUpdateSummary(releaseNotes, version));

    const banner = document.createElement('div');
    banner.id = 'vidyaos-update-banner';
    banner.setAttribute('style', `
      position: fixed;
      bottom: 24px;
      left: 16px;
      right: 16px;
      margin: 0 auto;
      max-width: 440px;
      background: #1e293b;
      color: #ffffff;
      padding: 16px;
      border-radius: 16px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.35), 0 8px 10px -6px rgba(0, 0, 0, 0.3);
      border: 1px solid rgba(255, 255, 255, 0.14);
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      animation: vidyaSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    `);

    banner.innerHTML = `
      <style>
        @keyframes vidyaSlideUp {
          from { transform: translateY(100px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      </style>
      <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;">
        <div style="width: 38px; height: 38px; border-radius: 10px; background: #2563eb; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
        </div>
        <div style="flex: 1; min-width: 0;">
          <div style="font-weight: 700; font-size: 0.95rem; margin-bottom: 3px;">Update Available • v${safeVersion}</div>
          <div style="font-size: 0.8rem; color: #cbd5e1; line-height: 1.4; margin-bottom: 12px;">
            ${safeSummary}
          </div>
          <div style="display: flex; gap: 8px;">
            <button id="btn-update-apk" style="
              display: inline-block;
              background: #2563eb;
              color: #ffffff;
              padding: 7px 14px;
              border-radius: 8px;
              border: none;
              font-size: 0.82rem;
              font-weight: 600;
              cursor: pointer;
              text-align: center;
            ">Update Now</button>
            <button id="btn-dismiss-apk" style="
              background: rgba(255, 255, 255, 0.1);
              color: #cbd5e1;
              border: none;
              padding: 7px 12px;
              border-radius: 8px;
              font-size: 0.82rem;
              cursor: pointer;
            ">Later</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(banner);

    const updateBtn = document.getElementById('btn-update-apk');
    if (updateBtn) {
      window.onNativeUpdateProgress = function (percent) {
        if (updateBtn) {
          updateBtn.textContent = `Downloading ${percent}%...`;
        }
      };
      window.onNativeUpdateComplete = function () {
        if (updateBtn) {
          updateBtn.textContent = `Opening installer...`;
        }
      };
      window.onNativeUpdateError = function () {
        if (updateBtn) {
          updateBtn.disabled = false;
          updateBtn.textContent = `Retry Update`;
          updateBtn.style.opacity = '1';
        }
      };

      updateBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        if (isTauriDesktop) {
          // 1. Try Tauri's silent in-app updater first (installs in-place & relaunches with zero wizard & no terminal)
          if (window.__TAURI__?.updater?.checkUpdate && window.__TAURI__?.updater?.installUpdate) {
            let unlistenUpdater = null;
            try {
              updateBtn.disabled = true;
              updateBtn.textContent = 'Checking update...';
              if (typeof window.__TAURI__.updater.onUpdaterEvent === 'function') {
                unlistenUpdater = await window.__TAURI__.updater.onUpdaterEvent(({ status }) => {
                  if (status === 'PENDING') updateBtn.textContent = 'Downloading update...';
                  else if (status === 'DOWNLOADED') updateBtn.textContent = 'Installing silently...';
                  else if (status === 'DONE') updateBtn.textContent = 'Restarting VidyaOS...';
                });
              }
              const { shouldUpdate } = await window.__TAURI__.updater.checkUpdate();
              if (shouldUpdate) {
                const curVer = window.VIDYAOS_APP_VERSION || '1.0.169';
                try { localStorage.setItem('vidyaos_updated_from', curVer); } catch (_) {}
                updateBtn.textContent = 'Downloading update...';
                await window.__TAURI__.updater.installUpdate();
                updateBtn.textContent = 'Restarting VidyaOS...';
                if (typeof unlistenUpdater === 'function') unlistenUpdater();
                if (window.__TAURI__?.process?.relaunch) {
                  await window.__TAURI__.process.relaunch();
                }
                return;
              }
            } catch (_) {
              if (typeof unlistenUpdater === 'function') { try { unlistenUpdater(); } catch (_) {} }
              try { localStorage.removeItem('vidyaos_updated_from'); } catch (_) {}
              updateBtn.disabled = false;
            }
          }
          // 2. Fallback: in-place MSI (Windows) / AppImage (Linux) upgrade
          updateBtn.textContent = 'Downloading installer...';
          if (window.__TAURI__?.shell?.open) {
            window.__TAURI__.shell.open(downloadUrl).catch(() => window.open(downloadUrl, '_blank'));
          } else {
            window.open(downloadUrl, '_blank');
          }
          setTimeout(() => { updateBtn.textContent = 'Update Now'; }, 2500);
          return;
        }
        if (window.NativeAppUpdater && typeof window.NativeAppUpdater.downloadAndInstall === 'function') {
          updateBtn.textContent = 'Starting download...';
          updateBtn.disabled = true;
          updateBtn.style.opacity = '0.8';
          try {
            window.NativeAppUpdater.downloadAndInstall(downloadUrl);
          } catch (_) {
            window.open(downloadUrl, '_blank');
          }
        } else {
          window.open(downloadUrl, '_blank');
        }
      });
    }

    document.getElementById('btn-dismiss-apk')?.addEventListener('click', () => {
      sessionStorage.setItem('vidyaos_dismissed_update', version);
      banner.remove();
    });
  }

  function showPostUpdateToast() {
    if (!isNativeShell) return;
    let prevVer = null;
    try { prevVer = localStorage.getItem('vidyaos_updated_from'); } catch (_) {}
    if (!prevVer) return;

    const currentVersion = (!isTauriDesktop && window.NativeAppUpdater && typeof window.NativeAppUpdater.getAppVersionName === 'function')
      ? window.NativeAppUpdater.getAppVersionName()
      : (window.VIDYAOS_APP_VERSION || '1.0.169');

    if (prevVer === currentVersion) return;

    try { localStorage.removeItem('vidyaos_updated_from'); } catch (_) {}
    if (document.getElementById('vidyaos-updated-toast')) return;

    const toast = document.createElement('div');
    toast.id = 'vidyaos-updated-toast';
    toast.setAttribute('style', `
      position: fixed;
      bottom: 24px;
      left: 16px;
      right: 16px;
      margin: 0 auto;
      max-width: 400px;
      background: #064e3b;
      color: #ecfdf5;
      padding: 14px 16px;
      border-radius: 14px;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3);
      border: 1px solid rgba(16, 185, 129, 0.4);
      z-index: 999999;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
    `);
    toast.innerHTML = `
      <div style="width: 32px; height: 32px; border-radius: 8px; background: #10b981; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-weight: 700; color: #fff;">✓</div>
      <div style="flex: 1; min-width: 0;">
        <div style="font-weight: 700; font-size: 0.9rem;">VidyaOS Updated • v${escUpdateHtml(currentVersion)}</div>
        <div style="font-size: 0.78rem; color: #a7f3d0;">Updated silently from v${escUpdateHtml(prevVer)}.</div>
      </div>
    `;
    toast.addEventListener('click', () => toast.remove());
    document.body.appendChild(toast);
    setTimeout(() => { if (toast.parentNode) toast.remove(); }, 6000);
  }

  let activeDesktopOAuthStop = null;

  /**
   * Opens Google OAuth in the user's system default browser when running inside Tauri Desktop
   * and polls /api/v1/auth/google/desktop-poll until completion.
   * Returns true if handled via Tauri Desktop system browser, false if caller should use standard web flow.
   */
  async function launchDesktopGoogleOAuth({ mode = 'LOGIN', userId = '', onSuccess, onError, onStatus } = {}) {
    if (!isTauriDesktop || !window.__TAURI__?.shell?.open) {
      return false;
    }

    if (typeof activeDesktopOAuthStop === 'function') {
      activeDesktopOAuthStop();
      activeDesktopOAuthStop = null;
    }

    const desktopSession = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : 'desk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);

    const apiBase = (window.API_BASE_URL || 'https://vidyaos-backend.onrender.com/api/v1').replace(/\/$/, '');
    const origin = (window.location.origin && window.location.origin !== 'null' && !window.location.origin.startsWith('file:') && !window.location.origin.startsWith('capacitor:'))
      ? window.location.origin
      : 'https://vidyaos-pink.vercel.app';

    if (typeof onStatus === 'function') {
      onStatus('Opening Google Sign-In in your browser...');
    }

    try {
      const qs = new URLSearchParams({
        mode: String(mode || 'LOGIN'),
        origin,
        desktop_session: desktopSession
      });
      if (userId) qs.set('user_id', String(userId));

      let urlRes = null;
      if (typeof window.fetchApi === 'function') {
        urlRes = await window.fetchApi(`/auth/google/url?${qs.toString()}`).catch(() => null);
      } else {
        const token = localStorage.getItem('vidyaos_token') || localStorage.getItem('token') || '';
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        urlRes = await fetch(`${apiBase}/auth/google/url?${qs.toString()}`, { headers }).then(r => r.json()).catch(() => null);
      }

      if (!urlRes || !urlRes.success || !urlRes.data?.url) {
        throw new Error(urlRes?.message || 'Google OAuth is not configured on the server.');
      }

      await window.__TAURI__.shell.open(urlRes.data.url);

      if (typeof onStatus === 'function') {
        onStatus('Complete Google Sign-In in your browser...');
      }

      let stopped = false;
      let pollCount = 0;
      const maxPolls = 120; // 3 minutes at 1.5s interval
      let timerId = null;

      const stop = () => {
        stopped = true;
        if (timerId) {
          clearTimeout(timerId);
          timerId = null;
        }
      };
      activeDesktopOAuthStop = stop;

      const poll = async () => {
        if (stopped) return;
        pollCount += 1;
        if (pollCount > maxPolls) {
          stop();
          if (typeof onError === 'function') {
            onError(new Error('Google Sign-In timed out. Please try again.'));
          }
          return;
        }

        try {
          const pollRes = await fetch(`${apiBase}/auth/google/desktop-poll?session=${encodeURIComponent(desktopSession)}`, {
            cache: 'no-store'
          }).then(r => r.json()).catch(() => null);

          const st = pollRes?.status || pollRes?.data?.status;
          if (st === 'completed' || st === 'success') {
            stop();
            if (typeof onSuccess === 'function') {
              onSuccess(pollRes.data || {});
            }
            return;
          }
          if (st === 'error') {
            stop();
            if (typeof onError === 'function') {
              onError(new Error(pollRes.message || pollRes.data?.message || 'Google Sign-In failed.'));
            }
            return;
          }
        } catch (_) {
          // Transient network glitch: keep polling
        }

        if (!stopped) {
          timerId = setTimeout(poll, 1500);
        }
      };

      timerId = setTimeout(poll, 1500);
      return true;
    } catch (err) {
      if (typeof onError === 'function') {
        onError(err);
      } else {
        throw err;
      }
      return true;
    }
  }

  // Export to window for in-app settings & UI interactions
  if (typeof window !== 'undefined') {
    window.VidyaOSMobileBridge = {
      checkForAppUpdates,
      showUpdateNotification,
      launchDesktopGoogleOAuth,
      getCurrentVersion: () => window.VIDYAOS_APP_VERSION || '1.0.169',
      isDesktop: () => isTauriDesktop,
      GITHUB_VERSION_URL,
      LATEST_APK_URL,
      DESKTOP_EXE_URL,
      DESKTOP_APPIMAGE_URL
    };

    if (isNativeShell) {
      const initBridge = () => {
        showPostUpdateToast();
        setTimeout(checkForAppUpdates, 2500);
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initBridge);
      } else {
        initBridge();
      }
    }
  }

})();
