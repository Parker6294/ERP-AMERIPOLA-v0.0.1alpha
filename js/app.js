/* =========================================================================
   ERP Ameripol Chemical · PROTOTIPO DE DEMOSTRACIÓN
   Solo interacción de interfaz: menú, pestañas, filtros visuales, tooltips
   de gráficas y avisos de "acción no disponible".
   No hay base de datos, no se guarda nada y no se comunica con ningún servidor.
   ========================================================================= */
(function () {
  "use strict";

  var DEFAULT_MSG =
    "Esta acción no está disponible en el prototipo. En el sistema final guardará o procesará la información.";
  var INFO_ICON =
    '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>';

  /* ---------- Avisos flotantes ---------- */
  var toastWrap = null;

  function toast(message) {
    if (!toastWrap) {
      toastWrap = document.createElement("div");
      toastWrap.className = "toast-wrap";
      toastWrap.setAttribute("role", "status");
      toastWrap.setAttribute("aria-live", "polite");
      document.body.appendChild(toastWrap);
    }
    while (toastWrap.children.length >= 2) {
      toastWrap.removeChild(toastWrap.firstChild);
    }
    var t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = INFO_ICON;
    var body = document.createElement("div");
    var title = document.createElement("b");
    title.textContent = "Prototipo";
    var text = document.createElement("div");
    text.textContent = message || DEFAULT_MSG;
    body.appendChild(title);
    body.appendChild(text);
    t.appendChild(body);
    toastWrap.appendChild(t);
    setTimeout(function () {
      t.classList.add("is-leaving");
      setTimeout(function () {
        if (t.parentNode) t.parentNode.removeChild(t);
      }, 300);
    }, 4500);
  }

  // Cualquier elemento con data-proto muestra un aviso en lugar de ejecutar algo.
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-proto]");
    if (!el) return;
    e.preventDefault();
    toast(el.getAttribute("data-proto") || DEFAULT_MSG);
  });

  // Ningún formulario se envía.
  document.addEventListener("submit", function (e) {
    e.preventDefault();
    toast();
  });

  // Filas de listas: el detalle mostrado es siempre el registro de ejemplo.
  document.querySelectorAll("[data-select-rows]").forEach(function (tbody) {
    tbody.addEventListener("click", function (e) {
      var tr = e.target.closest("tr");
      if (!tr || tr.classList.contains("is-selected") || tr.classList.contains("empty-row")) return;
      toast(tbody.getAttribute("data-select-rows"));
    });
  });

  /* ---------- Pestañas ---------- */
  function activateTab(tab) {
    var list = tab.closest("[data-tabs]");
    if (!list) return;
    var group = list.getAttribute("data-tabs");
    list.querySelectorAll('[role="tab"]').forEach(function (t) {
      var on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll('[data-panel-group="' + group + '"]').forEach(function (p) {
      p.hidden = p.getAttribute("data-panel") !== tab.getAttribute("data-tab");
    });
  }

  document.querySelectorAll('[data-tabs] [role="tab"]').forEach(function (tab) {
    tab.addEventListener("click", function () {
      activateTab(tab);
    });
  });

  // Botones que llevan a otra pestaña de la misma página.
  document.addEventListener("click", function (e) {
    var go = e.target.closest("[data-goto-tab]");
    if (!go) return;
    var tab = document.querySelector('[role="tab"][data-tab="' + go.getAttribute("data-goto-tab") + '"]');
    if (tab) {
      e.preventDefault();
      activateTab(tab);
      tab.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  // Enlaces del tipo almacen.html#caducidades abren esa pestaña.
  function openTabFromHash() {
    var hash = window.location.hash.slice(1);
    if (!hash || !/^[a-z0-9-]+$/i.test(hash)) return;
    var hashTab = document.querySelector('[role="tab"][data-tab="' + hash + '"]');
    if (hashTab) activateTab(hashTab);
  }
  openTabFromHash();
  window.addEventListener("hashchange", openTabFromHash);

  /* ---------- Filtro visual de tablas (solo oculta filas de ejemplo) ---------- */
  function normalize(s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  document.querySelectorAll("[data-filter]").forEach(function (input) {
    var table = document.getElementById(input.getAttribute("data-filter"));
    if (!table) return;
    input.addEventListener("input", function () {
      var q = normalize(input.value.trim());
      var shown = 0;
      table.querySelectorAll("tbody tr:not(.empty-row)").forEach(function (tr) {
        var hit = normalize(tr.textContent).indexOf(q) !== -1;
        tr.hidden = !hit;
        if (hit) shown++;
      });
      var empty = table.querySelector(".empty-row");
      if (empty) empty.hidden = shown !== 0;
    });
  });

  var globalSearch = document.querySelector("[data-global-search]");
  if (globalSearch) {
    globalSearch.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        toast("La búsqueda global de productos, proveedores y folios estará disponible en el sistema final.");
      }
    });
  }

  /* ---------- Menú en pantallas pequeñas ---------- */
  document.querySelectorAll("[data-nav-toggle]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") document.body.classList.remove("nav-open");
  });

  /* ---------- Tooltips de gráficas ---------- */
  var tip = null;

  function showTip(el, x, y) {
    if (!tip) {
      tip = document.createElement("div");
      tip.className = "tip";
      tip.setAttribute("role", "tooltip");
      document.body.appendChild(tip);
    }
    tip.textContent = "";
    var strong = document.createElement("strong");
    strong.textContent = el.getAttribute("data-tip-value");
    var label = document.createElement("span");
    label.textContent = el.getAttribute("data-tip-label");
    tip.appendChild(strong);
    tip.appendChild(label);
    tip.style.left = x + "px";
    tip.style.top = y + "px";
    tip.hidden = false;
  }

  function hideTip() {
    if (tip) tip.hidden = true;
  }

  document.addEventListener("pointermove", function (e) {
    var el = e.target.closest ? e.target.closest("[data-tip-value]") : null;
    if (el) showTip(el, e.clientX, e.clientY);
    else hideTip();
  });

  document.addEventListener("focusin", function (e) {
    var el = e.target.closest ? e.target.closest("[data-tip-value]") : null;
    if (!el) return hideTip();
    var r = el.getBoundingClientRect();
    showTip(el, r.left + r.width / 2, r.top + 8);
  });

  document.addEventListener("focusout", hideTip);
  window.addEventListener("scroll", hideTip, { passive: true });
})();
