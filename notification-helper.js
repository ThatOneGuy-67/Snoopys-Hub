// Shared in-site notification helper for all pages
(function() {
  const containerId = 'notification-container';
  function createContainer() {
    const container = document.createElement('div');
    container.id = containerId;
    container.style.position = 'fixed';
    container.style.top = '20px';
    container.style.right = '20px';
    container.style.zIndex = '10000';
    container.style.maxWidth = '320px';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.alignItems = 'flex-end';
    container.style.pointerEvents = 'none';
    document.body.appendChild(container);
    return container;
  }

  function ensureContainer() {
    let container = document.getElementById(containerId);
    if (!container) {
      if (!document.body) {
        return null;
      }
      container = createContainer();
    }
    return container;
  }

  function getThemeStyles() {
    const theme = localStorage.getItem('siteTheme') || 'dark';
    
    const themes = {
      light: {
        background: 'rgba(245,246,250,0.98)',
        color: '#111',
        border: '1px solid rgba(77,163,255,0.3)',
        boxShadow: '0 12px 36px rgba(0,0,0,0.12)',
        progress: 'linear-gradient(90deg, #4da3ff, #2563eb)'
      },
      neon: {
        background: 'rgba(28,8,48,0.96)',
        color: '#fff',
        border: '1px solid rgba(255,0,255,0.45)',
        boxShadow: '0 0 32px rgba(255,0,255,0.25), inset 0 0 16px rgba(255,0,255,0.08)',
        progress: 'linear-gradient(90deg, #ff00ff, #00ffff)'
      },
      spring: {
        background: 'rgba(233, 180, 155, 0.85)',
        color: '#0a0a0a',
        border: '1px solid rgba(124, 209, 133, 0.4)',
        boxShadow: '0 12px 36px rgba(124, 209, 133, 0.15)',
        progress: 'linear-gradient(90deg, #7cd185, #f1af9b)'
      },
      summer: {
        background: 'rgba(255, 238, 174, 0.92)',
        color: '#3b2b0d',
        border: '1px solid rgba(249, 168, 37, 0.4)',
        boxShadow: '0 12px 36px rgba(249, 168, 37, 0.15)',
        progress: 'linear-gradient(90deg, #f9a825, #ffd900)'
      },
      autumn: {
        background: 'rgba(204, 85, 0, 0.85)',
        color: '#fff8f3',
        border: '1px solid rgba(255, 140, 0, 0.4)',
        boxShadow: '0 12px 36px rgba(255, 140, 0, 0.2)',
        progress: 'linear-gradient(90deg, #ff8c00, #e61c3c)'
      },
      winter: {
        background: 'rgba(30,34,44,0.94)',
        color: '#fff',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 18px 45px rgba(0,0,0,0.26)',
        progress: 'linear-gradient(90deg, rgba(140,170,255,0.95), rgba(120,230,255,0.9))'
      },
      dark: {
        background: 'rgba(30,34,44,0.94)',
        color: '#fff',
        border: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 18px 45px rgba(0,0,0,0.26)',
        progress: 'linear-gradient(90deg, rgba(140,170,255,0.95), rgba(120,230,255,0.9))'
      }
    };
    
    return themes[theme] || themes['dark'];
  }

  function showSiteNotification(title, body, duration = 5000) {
    const container = ensureContainer();
    if (!container) {
      document.addEventListener('DOMContentLoaded', () => showSiteNotification(title, body, duration), { once: true });
      return;
    }
    const notif = document.createElement('div');
    notif.className = 'site-notification';
    notif.style.pointerEvents = 'auto';
    notif.style.width = '100%';
    notif.style.maxWidth = '320px';
    notif.style.padding = '16px 18px';
    notif.style.borderRadius = '16px';
    notif.style.marginTop = '10px';
    notif.style.position = 'relative';
    notif.style.overflow = 'hidden';
    notif.style.transform = 'translateX(100px)';
    notif.style.opacity = '0';
    notif.style.transition = 'transform 0.35s ease-out, opacity 0.35s ease-out';

    const theme = getThemeStyles();
    notif.style.background = theme.background;
    notif.style.color = theme.color;
    notif.style.border = theme.border;
    notif.style.boxShadow = theme.boxShadow;

    notif.innerHTML = `
      <div style="font-weight:700; font-size:14px; margin-bottom:6px;">${title}</div>
      <div style="font-size:13px; line-height:1.5; opacity:0.92;">${body}</div>
      <div class="notif-progress" style="position:absolute; bottom:0; left:0; height:3px; width:100%; background:${theme.progress};"></div>
    `;

    container.appendChild(notif);

    requestAnimationFrame(() => {
      notif.style.transform = 'translateX(0)';
      notif.style.opacity = '1';
    });

    const progressBar = notif.querySelector('.notif-progress');
    if (progressBar) {
      progressBar.style.transition = `width ${duration}ms linear`;
      requestAnimationFrame(() => {
        progressBar.style.width = '0%';
      });
    }

    const hide = () => {
      notif.style.transform = 'translateX(100px)';
      notif.style.opacity = '0';
      notif.style.transition = 'transform 0.25s ease-in, opacity 0.25s ease-in';
      setTimeout(() => {
        if (notif.parentNode) notif.remove();
      }, 250);
    };

    const timer = setTimeout(hide, duration);
    notif.addEventListener('click', () => {
      clearTimeout(timer);
      hide();
    });
  }

  function handleStorageEvent(event) {
    if (!event.key || event.newValue === null) return;
    const settings = JSON.parse(localStorage.getItem('notifSettings') || '{}');

    if (event.key === 'siteAnnouncement') {
      if (!settings.announce) return;
      try {
        const data = JSON.parse(event.newValue);
        if (data && data.title && data.text) {
          showSiteNotification('📢 ' + data.title, data.text, 7000);
        }
      } catch (e) {
        // ignore invalid announcement data
      }
    }

    if (event.key === 'pollUpdate') {
      if (!settings.poll) return;
      try {
        const data = JSON.parse(event.newValue);
        if (data && data.message) {
          showSiteNotification('🗳️ Poll Update', data.message, 5000);
        }
      } catch (e) {
        // ignore invalid poll data
      }
    }

  }

  if (!window.showSiteNotification) {
    window.showSiteNotification = showSiteNotification;
  }
  window.addEventListener('storage', handleStorageEvent);

  // Immediate display if announcement was set before this page loaded
  const initialAnn = localStorage.getItem('siteAnnouncement');
  if (initialAnn) {
    try {
      const data = JSON.parse(initialAnn);
      if (data && data.title && data.text) {
        window.setTimeout(() => {
          const settings = JSON.parse(localStorage.getItem('notifSettings') || '{}');
          if (settings.announce) {
            showSiteNotification('📢 ' + data.title, data.text, 7000);
          }
        }, 1500);
      }
    } catch (e) {
      // ignore invalid data
    }
  }
})();