/*
 * Harmiq — consentimiento europeo (PR2)
 *
 * Banner propio, NO es una CMP certificada por Google ni genera cadena TCF.
 * Sirve para: denegar por defecto, no cargar Google Analytics antes de
 * aceptar analítica, mantener AdSense desactivado y permitir configurar,
 * rechazar y retirar con la misma facilidad.
 *
 * Antes de servir anuncios personalizados en el EEE/Reino Unido/Suiza hay
 * que activar una CMP certificada (p. ej. Google Privacy & messaging en
 * AdSense) y poner ADS_ENABLED a true solo tras la aprobación de AdSense.
 * Ver docs/consentimiento-europeo.md.
 */
(function () {
  "use strict";

  var VERSION = 2;
  var STORAGE_KEY = "harmiq_consent_v2";
  var LEGACY_KEY = "harmiq_consent";
  var MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000; // renovar al año (AEPD: buena práctica ≤24 meses)

  var GA_ID = "G-0S4XEG0J2M";
  // AdSense está denegado para harmiq.app: no cargar su script en absoluto.
  // Activar solo con aprobación + CMP certificada publicada.
  var ADS_ENABLED = false;
  var ADSENSE_CLIENT = "ca-pub-6942632470990007";

  // --- Consent Mode v2: denegado por defecto, antes que cualquier etiqueta ---
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  function consentState(choice) {
    var analytics = !!(choice && choice.analytics);
    var ads = !!(choice && choice.ads);
    return {
      analytics_storage: analytics ? "granted" : "denied",
      ad_storage: ads ? "granted" : "denied",
      ad_user_data: ads ? "granted" : "denied",
      ad_personalization: ads ? "granted" : "denied",
      functionality_storage: "denied",
      personalization_storage: "denied",
      security_storage: "granted"
    };
  }

  gtag("consent", "default", consentState(null));

  // --- Elección guardada ---
  function readChoice() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== VERSION) return null;
      if (!parsed.ts || Date.now() - parsed.ts > MAX_AGE_MS) return null;
      return {
        analytics: !!parsed.analytics,
        ads: !!parsed.ads,
        ts: parsed.ts,
        version: parsed.version
      };
    } catch (e) {
      return null;
    }
  }

  var choice = readChoice();
  var listeners = [];
  var gaLoaded = false;
  var adsLoaded = false;

  function deleteKnownCookies() {
    var names = ["_ga", "_gid", "_gat", "_gcl_au", "_gcl_aw", "_gcl_dc", "_gcl_gb", "_gcl_ha"];
    // También _ga_<id> de GA4.
    document.cookie.split(";").forEach(function (part) {
      var name = part.split("=")[0].trim();
      if (name.indexOf("_ga_") === 0 || name.indexOf("_gat_") === 0) names.push(name);
    });
    var host = window.location.hostname;
    var domains = ["", host, "." + host];
    names.forEach(function (name) {
      domains.forEach(function (domain) {
        document.cookie =
          name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" +
          (domain ? "; domain=" + domain : "");
      });
    });
  }

  function loadAnalytics() {
    if (gaLoaded || !choice || !choice.analytics) return;
    gaLoaded = true;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", GA_ID, { anonymize_ip: true });
  }

  function loadAds() {
    // Desactivado a propósito mientras AdSense no apruebe el sitio y no haya
    // CMP certificada. No eliminar esta guarda sin cumplir ambas cosas.
    if (!ADS_ENABLED || adsLoaded || !choice || !choice.ads) return;
    adsLoaded = true;
    var s = document.createElement("script");
    s.async = true;
    s.crossOrigin = "anonymous";
    s.src =
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
      ADSENSE_CLIENT;
    document.head.appendChild(s);
  }

  function applyChoice() {
    gtag("consent", "update", consentState(choice));
    if (choice && choice.analytics) loadAnalytics();
    if (choice && choice.ads) loadAds();
    if (!choice || (!choice.analytics && !choice.ads)) deleteKnownCookies();
    listeners.forEach(function (fn) {
      try { fn(choice); } catch (e) { /* noop */ }
    });
    document.dispatchEvent(
      new CustomEvent("harmiq:consent", { detail: choice })
    );
  }

  function saveChoice(analytics, ads) {
    choice = {
      analytics: !!analytics,
      ads: !!ads,
      ts: Date.now(),
      version: VERSION
    };
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(choice));
      window.localStorage.removeItem(LEGACY_KEY);
    } catch (e) { /* almacenamiento no disponible: la elección vale esta visita */ }
    applyChoice();
    closeBanner();
  }

  // --- Interfaz ---
  var bannerEl = null;
  var lastFocus = null;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function closeBanner(restoreFocus) {
    if (bannerEl) bannerEl.remove();
    bannerEl = null;
    if (
      restoreFocus !== false &&
      lastFocus &&
      lastFocus !== document.body &&
      lastFocus !== document.documentElement &&
      document.contains(lastFocus) &&
      typeof lastFocus.focus === "function"
    ) {
      lastFocus.focus();
    }
    lastFocus = null;
  }

  function openPreferences(event) {
    var trigger =
      event && event.currentTarget ? event.currentTarget : document.activeElement;
    buildBanner(true, trigger, true);
  }

  function buildBanner(showConfig, trigger, isPreferences) {
    if (!document.body) return;
    closeBanner(false);
    lastFocus = trigger || document.activeElement;

    bannerEl = el("section", "harmiq-consent");
    bannerEl.setAttribute("role", "dialog");
    bannerEl.setAttribute("aria-modal", "false");
    bannerEl.setAttribute("aria-labelledby", "harmiq-consent-title");
    bannerEl.setAttribute("aria-describedby", "harmiq-consent-text");

    var title = el("h2", "harmiq-consent__title", "Tu privacidad en Harmiq");
    title.id = "harmiq-consent-title";
    bannerEl.appendChild(title);

    var text = el(
      "p",
      "harmiq-consent__text",
      "Usamos almacenamiento necesario para que la web funcione. Solo con tu " +
        "permiso cargaremos analítica (Google Analytics) y publicidad/" +
        "personalización (Google AdSense y terceros similares). Puedes " +
        "aceptar, rechazar o configurar; rechazar no limita el uso de Harmiq."
    );
    text.id = "harmiq-consent-text";
    bannerEl.appendChild(text);

    var links = el("p", "harmiq-consent__links");
    links.innerHTML =
      '<a href="/cookies/">Política de cookies</a> · ' +
      '<a href="/politica-privacidad/">Privacidad</a>';
    bannerEl.appendChild(links);

    var config = el("div", "harmiq-consent__config");
    config.hidden = !showConfig;

    function option(id, label, description, checked) {
      var wrap = el("label", "harmiq-consent__option");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.id = id;
      input.checked = !!checked;
      var body = el("span");
      body.appendChild(el("strong", null, label));
      body.appendChild(el("small", null, description));
      wrap.appendChild(input);
      wrap.appendChild(body);
      return { wrap: wrap, input: input };
    }

    var analyticsOpt = option(
      "harmiq-consent-analytics",
      "Analítica",
      "Medición de uso con Google Analytics. Sin tu permiso no se carga.",
      choice && choice.analytics
    );
    var adsOpt = option(
      "harmiq-consent-ads",
      "Publicidad y personalización",
      "Anuncios y medición publicitaria de Google y terceros similares. " +
        "La publicidad está desactivada hasta que AdSense apruebe el sitio " +
        "y se active una plataforma de consentimiento certificada.",
      choice && choice.ads
    );
    config.appendChild(analyticsOpt.wrap);
    config.appendChild(adsOpt.wrap);
    bannerEl.appendChild(config);

    var actions = el("div", "harmiq-consent__actions");

    var acceptBtn = el("button", "harmiq-consent__btn", "Aceptar");
    acceptBtn.type = "button";
    acceptBtn.addEventListener("click", function () { saveChoice(true, true); });

    var rejectBtn = el("button", "harmiq-consent__btn", "Rechazar");
    rejectBtn.type = "button";
    rejectBtn.addEventListener("click", function () { saveChoice(false, false); });

    var configBtn = el(
      "button",
      "harmiq-consent__btn",
      showConfig ? "Guardar selección" : "Configurar"
    );
    configBtn.type = "button";
    var cancelBtn = el(
      "button",
      "harmiq-consent__btn harmiq-consent__btn--cancel",
      "Cancelar"
    );
    cancelBtn.type = "button";
    cancelBtn.hidden = !showConfig;

    function cancelConfig() {
      // Cancelar/Escape nunca guarda: con elección previa o al reabrir
      // desde Preferencias se cierra; en la primera visita se vuelve al
      // banner principal sin registrar ninguna elección.
      if (choice || isPreferences) {
        closeBanner();
        return;
      }
      analyticsOpt.input.checked = false;
      adsOpt.input.checked = false;
      config.hidden = true;
      cancelBtn.hidden = true;
      configBtn.textContent = "Configurar";
      configBtn.focus();
    }
    cancelBtn.addEventListener("click", cancelConfig);

    configBtn.addEventListener("click", function () {
      if (config.hidden) {
        config.hidden = false;
        cancelBtn.hidden = false;
        configBtn.textContent = "Guardar selección";
        analyticsOpt.input.focus();
      } else {
        saveChoice(analyticsOpt.input.checked, adsOpt.input.checked);
      }
    });

    // Mismo nivel y prominencia: aceptar, rechazar y configurar.
    actions.appendChild(acceptBtn);
    actions.appendChild(rejectBtn);
    actions.appendChild(configBtn);
    actions.appendChild(cancelBtn);
    bannerEl.appendChild(actions);

    bannerEl.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (!config.hidden || choice || isPreferences) {
        event.preventDefault();
        cancelConfig();
      }
      // Primera visita en el banner principal: Escape no acepta ni guarda.
    });

    document.body.appendChild(bannerEl);
    // No robar el foco en la primera visita; al reabrir, foco a la
    // primera opción, no a Aceptar.
    if (showConfig) analyticsOpt.input.focus();
  }

  function addPreferencesLink() {
    document
      .querySelectorAll("[data-consent-preferences]")
      .forEach(function (node) {
        node.addEventListener("click", function (event) {
          event.preventDefault();
          openPreferences(event);
        });
      });

    var footer = document.querySelector("footer");
    if (!footer || footer.querySelector("[data-consent-preferences]")) return;
    var p = el("p", "harmiq-consent__footer");
    var btn = el("button", "harmiq-consent__footer-btn", "Preferencias de cookies");
    btn.type = "button";
    btn.setAttribute("data-consent-preferences", "");
    btn.addEventListener("click", openPreferences);
    p.appendChild(btn);
    footer.appendChild(p);
  }

  // --- Embeds de terceros bajo demanda (YouTube/Spotify) ---
  function gateEmbeds() {
    if (choice && choice.ads) return;
    document
      .querySelectorAll(
        'iframe[src*="youtube.com/embed"], iframe[src*="youtube-nocookie.com/embed"], iframe[src*="open.spotify.com/embed"]'
      )
      .forEach(function (iframe) {
        var src = iframe.getAttribute("src");
        var btn = el(
          "button",
          "harmiq-consent__embed",
          "Cargar contenido externo (YouTube/Spotify). Al pulsarlo aceptas que " +
            "ese proveedor reciba tu IP y pueda usar cookies."
        );
        btn.type = "button";
        btn.addEventListener("click", function () {
          iframe.setAttribute("src", src);
          btn.replaceWith(iframe);
        });
        iframe.removeAttribute("src");
        iframe.replaceWith(btn);
      });
  }

  function init() {
    addPreferencesLink();
    gateEmbeds();
    if (choice) {
      applyChoice();
    } else {
      // Sin elección: todo denegado y nada de GA/AdSense.
      gtag("consent", "update", consentState(null));
      buildBanner(false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.HarmiqConsent = {
    get: function () { return choice; },
    hasAnalytics: function () { return !!(choice && choice.analytics); },
    hasAds: function () { return !!(choice && choice.ads); },
    openPreferences: openPreferences,
    onChange: function (fn) { listeners.push(fn); },
    version: VERSION,
    adsEnabled: ADS_ENABLED
  };
})();
