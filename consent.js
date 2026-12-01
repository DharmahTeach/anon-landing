(() => {
  const STORAGE_KEY = "anondrop_cookie_consent";

  // Замените на реальные ID счётчиков перед публикацией
  const YM_COUNTER_ID = 114795291;
  const GA_MEASUREMENT_ID = "G-XXXXXXXXXX";

  let analyticsLoaded = false;

  function loadYandexMetrika(id) {
    if (!id || typeof id !== "number" || id <= 0) return;
    (function (m, e, t, r, i, k, a) {
      m[i] =
        m[i] ||
        function () {
          (m[i].a = m[i].a || []).push(arguments);
        };
      m[i].l = 1 * new Date();
      for (let j = 0; j < document.scripts.length; j++) {
        if (document.scripts[j].src === r) return;
      }
      k = e.createElement(t);
      a = e.getElementsByTagName(t)[0];
      k.async = 1;
      k.src = r;
      a.parentNode.insertBefore(k, a);
    })(window, document, "script", `https://mc.yandex.ru/metrika/tag.js?id=${id}`, "ym");

    window.ym(id, "init", {
      ssr: true,
      webvisor: true,
      clickmap: true,
      ecommerce: "dataLayer",
      referrer: document.referrer,
      url: location.href,
      accurateTrackBounce: true,
      trackLinks: true,
    });
  }

  function loadGoogleAnalytics(measurementId) {
    if (!measurementId || measurementId === "G-XXXXXXXXXX") return;
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", measurementId, { anonymize_ip: true });
  }

  function enableAnalytics() {
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    loadYandexMetrika(YM_COUNTER_ID);
    loadGoogleAnalytics(GA_MEASUREMENT_ID);
  }

  function getConsent() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveConsent(analytics) {
    const payload = {
      necessary: true,
      analytics: Boolean(analytics),
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors in private mode
    }
    if (payload.analytics) {
      enableAnalytics();
    }
    hideBanner();
  }

  function showBanner() {
    const banner = document.getElementById("cookie-banner");
    if (banner) {
      banner.hidden = false;
      requestAnimationFrame(() => banner.classList.add("is-visible"));
    }
  }

  function hideBanner() {
    const banner = document.getElementById("cookie-banner");
    if (banner) {
      banner.classList.remove("is-visible");
      setTimeout(() => {
        banner.hidden = true;
      }, 220);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const acceptAllBtn = document.getElementById("cookie-accept-all");
    const acceptNecessaryBtn = document.getElementById("cookie-accept-necessary");
    const settingsBtn = document.getElementById("cookie-settings-btn");

    if (acceptAllBtn) {
      acceptAllBtn.addEventListener("click", () => saveConsent(true));
    }
    if (acceptNecessaryBtn) {
      acceptNecessaryBtn.addEventListener("click", () => saveConsent(false));
    }
    if (settingsBtn) {
      settingsBtn.addEventListener("click", (e) => {
        e.preventDefault();
        showBanner();
      });
    }

    const saved = getConsent();
    if (!saved) {
      showBanner();
    } else if (saved.analytics) {
      enableAnalytics();
    }
  });
})();
