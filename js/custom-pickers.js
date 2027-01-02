/**
 * Shri Jagannatha Dham — Custom Golden-Bordered Pickers
 * Progressively enhances native <select>, <input type="date">, and <input type="time">
 * into portal-matched popovers (matching sangeet.html's custom sort dropdown) while
 * keeping the underlying native controls synced so all existing handlers keep working.
 */
(function () {
  "use strict";

  var ODIA_DIGITS = ["୦", "୧", "୨", "୩", "୪", "୫", "୬", "୭", "୮", "୯"];
  var ODIA_MONTHS = [
    "ଜାନୁଆରୀ", "ଫେବୃଆରୀ", "ମାର୍ଚ୍ଚ", "ଏପ୍ରିଲ୍",
    "ମେ", "ଜୁନ୍", "ଜୁଲାଇ", "ଅଗଷ୍ଟ",
    "ସେପ୍ଟେମ୍ବର", "ଅକ୍ଟୋବର", "ନଭେମ୍ବର", "ଡିସେମ୍ବର"
  ];
  var ODIA_WEEKDAYS = ["ର", "ସୋ", "ମ", "ବୁ", "ଗୁ", "ଶୁ", "ଶ"];

  var activePopover = null; // { kind, wrapper, popover, close }
  var enhancedSet = new WeakSet();
  var mutationScheduled = false;

  function toOdiaDigits(val) {
    return String(val ?? "").replace(/\d/g, function (d) {
      return ODIA_DIGITS[Number(d)] || d;
    });
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function formatIsoDateForDisplay(iso) {
    var m = String(iso || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return "";
    return toOdiaDigits(m[3] + "/" + m[2] + "/" + m[1]);
  }

  function formatTimeForDisplay(val) {
    var m = String(val || "").trim().match(/^(\d{1,2}):(\d{2})/);
    if (!m) return "";
    var h24 = Number(m[1]);
    var mm = Number(m[2]);
    if (!Number.isFinite(h24) || !Number.isFinite(mm)) return "";
    var period = h24 >= 12 ? "PM" : "AM";
    var h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return toOdiaDigits(pad2(h12) + ":" + pad2(mm)) + " " + period;
  }

  function fireControlEvents(el, includeInput) {
    if (!el) return;
    if (includeInput) {
      try {
        el.dispatchEvent(new Event("input", { bubbles: true }));
      } catch (_) {}
    }
    try {
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } catch (_) {}
  }

  function closeActivePopover() {
    if (!activePopover) return;
    var current = activePopover;
    activePopover = null;
    if (current.wrapper) {
      current.wrapper.classList.remove("is-open");
    }
    if (current.trigger) {
      current.trigger.setAttribute("aria-expanded", "false");
    }
    if (current.popover && current.popover.parentNode) {
      current.popover.parentNode.removeChild(current.popover);
    }
  }

  function positionPopover(triggerEl, popEl, minWidthPx, isCompactDialog) {
    var rect = triggerEl.getBoundingClientRect();
    var vw = window.innerWidth || document.documentElement.clientWidth || 360;
    var vh = window.innerHeight || document.documentElement.clientHeight || 640;
    var vv = window.visualViewport;
    var vTop = vv ? vv.offsetTop : 0;
    var vBottom = vv ? vv.offsetTop + vv.height : vh;

    popEl.style.maxHeight = "";
    popEl.style.overflowY = "";

    var maxAllowedW = isCompactDialog ? Math.min(306, vw - 20) : Math.min(340, vw - 20);
    var targetMinW = isCompactDialog
      ? Math.min(minWidthPx || 276, maxAllowedW)
      : Math.min(Math.max(Math.round(rect.width), minWidthPx || 0), maxAllowedW);

    popEl.style.minWidth = targetMinW + "px";
    popEl.style.maxWidth = maxAllowedW + "px";
    if (isCompactDialog) {
      popEl.style.width = Math.min(304, vw - 20) + "px";
    }
    popEl.style.left = "0px";
    popEl.style.top = "0px";

    var popW = popEl.offsetWidth || targetMinW;
    var popH = popEl.offsetHeight || 220;

    var left = rect.left;
    if (left + popW > vw - 10) {
      left = Math.max(10, vw - popW - 10);
    }
    if (left < 10) left = 10;

    var gap = 6;
    var edgePad = 10;
    var spaceBelow = Math.max(0, vBottom - rect.bottom - gap - edgePad);
    var spaceAbove = Math.max(0, rect.top - vTop - gap - edgePad);
    var top;

    if (isCompactDialog || spaceBelow >= popH || spaceBelow >= spaceAbove) {
      // Keep calendar/time picker strictly BELOW the trigger input (never jump above or overlap)
      top = rect.bottom + gap;
      if (popH > spaceBelow && spaceBelow >= 120) {
        popEl.style.maxHeight = Math.floor(spaceBelow) + "px";
        popEl.style.overflowY = "auto";
      }
    } else {
      // Select dropdown fallback only when viewport space below is smaller than above
      var usableH = Math.min(popH, Math.max(140, Math.floor(spaceAbove)));
      if (popH > usableH) {
        popEl.style.maxHeight = usableH + "px";
        popEl.style.overflowY = "auto";
      }
      top = Math.max(vTop + edgePad, rect.top - usableH - gap);
    }

    popEl.style.left = Math.round(left) + "px";
    popEl.style.top = Math.round(top) + "px";
  }

  function wireLabelRedirect(controlEl, openFn) {
    if (!controlEl || !controlEl.id) return;
    var labels = document.querySelectorAll('label[for="' + controlEl.id + '"]');
    for (var i = 0; i < labels.length; i++) {
      (function (lbl) {
        if (lbl.__sjLabelWired) return;
        lbl.__sjLabelWired = true;
        lbl.addEventListener("click", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          openFn();
        });
      })(labels[i]);
    }
  }

  function attachValueSyncObserver(el, syncFn) {
    if (!el || el.__sjValueHooked) return;
    el.__sjValueHooked = true;
    var proto = el.tagName === "SELECT"
      ? window.HTMLSelectElement && window.HTMLSelectElement.prototype
      : window.HTMLInputElement && window.HTMLInputElement.prototype;
    if (!proto) return;
    var desc = Object.getOwnPropertyDescriptor(proto, "value");
    if (!desc || !desc.get || !desc.set) return;
    try {
      Object.defineProperty(el, "value", {
        configurable: true,
        enumerable: true,
        get: function () { return desc.get.call(this); },
        set: function (v) {
          desc.set.call(this, v);
          try { syncFn(); } catch (_) {}
        }
      });
    } catch (_) {}
  }

  /* ------------------------------------------------------------------
   * 1. Custom <select> dropdown (matching sangeet.html design)
   * ------------------------------------------------------------------ */
  function enhanceSelect(selectEl) {
    if (!selectEl || enhancedSet.has(selectEl)) return;
    if (selectEl.hasAttribute("data-native-picker") || selectEl.multiple || Number(selectEl.size) > 1) return;
    if (selectEl.closest(".sj-picker-wrap")) return;
    if (!selectEl.parentNode) return;

    enhancedSet.add(selectEl);

    var wrap = document.createElement("div");
    wrap.className = "sj-picker-wrap sj-select-wrap";
    if (selectEl.closest(".hm-picker, .time-3")) {
      wrap.classList.add("is-compact");
    }

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "sj-picker-trigger sj-select-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");

    var labelSpan = document.createElement("span");
    labelSpan.className = "sj-picker-trigger-text";

    var caret = document.createElement("i");
    caret.className = "fa-solid fa-chevron-down sj-picker-caret";
    caret.setAttribute("aria-hidden", "true");

    trigger.appendChild(labelSpan);
    trigger.appendChild(caret);

    selectEl.parentNode.insertBefore(wrap, selectEl);
    wrap.appendChild(selectEl);
    wrap.appendChild(trigger);

    selectEl.classList.add("sj-native-hidden");
    selectEl.setAttribute("aria-hidden", "true");
    selectEl.tabIndex = -1;

    function syncLabel() {
      var opt = selectEl.options && selectEl.selectedIndex >= 0
        ? selectEl.options[selectEl.selectedIndex]
        : null;
      var text = opt ? opt.textContent.trim() : "";
      labelSpan.textContent = text || "ବାଛନ୍ତୁ";
      var isDisabled = Boolean(selectEl.disabled);
      trigger.disabled = isDisabled;
      wrap.classList.toggle("is-disabled", isDisabled);
      if (opt && opt.value === "") {
        labelSpan.classList.add("is-placeholder");
      } else {
        labelSpan.classList.remove("is-placeholder");
      }
    }

    function openMenu() {
      if (selectEl.disabled) return;
      if (activePopover && activePopover.wrapper === wrap) {
        closeActivePopover();
        return;
      }
      closeActivePopover();

      var menu = document.createElement("div");
      menu.className = "sj-picker-popover sj-select-menu";
      menu.setAttribute("role", "listbox");

      var options = Array.from(selectEl.options || []);
      var selectedBtn = null;

      options.forEach(function (opt, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        var isSel = idx === selectEl.selectedIndex;
        btn.className = "sj-select-option" + (isSel ? " is-selected" : "");
        btn.setAttribute("role", "option");
        btn.setAttribute("aria-selected", isSel ? "true" : "false");
        if (opt.disabled) {
          btn.disabled = true;
          btn.classList.add("is-disabled");
        }

        var t = document.createElement("span");
        t.className = "sj-select-option-text";
        t.textContent = opt.textContent.trim();

        var check = document.createElement("i");
        check.className = "fa-solid fa-check sj-select-check";
        check.setAttribute("aria-hidden", "true");

        btn.appendChild(t);
        btn.appendChild(check);

        btn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          if (opt.disabled) return;
          var prev = selectEl.selectedIndex;
          selectEl.selectedIndex = idx;
          syncLabel();
          closeActivePopover();
          if (prev !== idx || selectEl.value !== opt.value) {
            fireControlEvents(selectEl, false);
          }
          try { trigger.focus({ preventScroll: true }); } catch (_) {}
        });

        menu.appendChild(btn);
        if (isSel) selectedBtn = btn;
      });

      document.body.appendChild(menu);
      wrap.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      positionPopover(trigger, menu, wrap.classList.contains("is-compact") ? 88 : 160);

      if (selectedBtn && typeof selectedBtn.scrollIntoView === "function") {
        try { selectedBtn.scrollIntoView({ block: "nearest" }); } catch (_) {}
      }

      activePopover = { kind: "select", wrapper: wrap, trigger: trigger, popover: menu, minWidth: wrap.classList.contains("is-compact") ? 88 : 160, isCompactDialog: false };
    }

    wireLabelRedirect(selectEl, openMenu);

    trigger.addEventListener("click", function (ev) {
      ev.stopPropagation();
      openMenu();
    });

    selectEl.addEventListener("change", syncLabel);
    attachValueSyncObserver(selectEl, syncLabel);

    var optObserver = new MutationObserver(syncLabel);
    optObserver.observe(selectEl, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "selected", "label"] });

    syncLabel();
  }

  /* ------------------------------------------------------------------
   * 2. Custom <input type="date"> calendar picker
   * ------------------------------------------------------------------ */
  function enhanceDateInput(inputEl) {
    if (!inputEl || enhancedSet.has(inputEl)) return;
    if (inputEl.hasAttribute("data-native-picker") || inputEl.closest(".sj-picker-wrap")) return;
    if (!inputEl.parentNode) return;

    enhancedSet.add(inputEl);

    var wrap = document.createElement("div");
    wrap.className = "sj-picker-wrap sj-date-wrap";

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "sj-picker-trigger sj-date-trigger";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");

    var labelSpan = document.createElement("span");
    labelSpan.className = "sj-picker-trigger-text";

    var icon = document.createElement("i");
    icon.className = "fa-regular fa-calendar sj-picker-caret";
    icon.setAttribute("aria-hidden", "true");

    trigger.appendChild(labelSpan);
    trigger.appendChild(icon);

    inputEl.parentNode.insertBefore(wrap, inputEl);
    wrap.appendChild(inputEl);
    wrap.appendChild(trigger);

    // Convert native date input to hidden so mobile OS browsers (Android/iOS) can NEVER pop up the native calendar
    var savedMin = inputEl.getAttribute("min") || "";
    var savedMax = inputEl.getAttribute("max") || "";
    inputEl.setAttribute("data-sj-picker-kind", "date");
    if (savedMin) inputEl.setAttribute("data-sj-min", savedMin);
    if (savedMax) inputEl.setAttribute("data-sj-max", savedMax);
    try { inputEl.type = "hidden"; } catch (_) {}
    inputEl.setAttribute("aria-hidden", "true");
    inputEl.tabIndex = -1;

    function syncLabel() {
      var formatted = formatIsoDateForDisplay(inputEl.value);
      labelSpan.textContent = formatted || "ତାରିଖ ବାଛନ୍ତୁ";
      labelSpan.classList.toggle("is-placeholder", !formatted);
      var isDisabled = Boolean(inputEl.disabled);
      trigger.disabled = isDisabled;
      wrap.classList.toggle("is-disabled", isDisabled);
    }

    function openCalendar() {
      if (inputEl.disabled) return;
      if (activePopover && activePopover.wrapper === wrap) {
        closeActivePopover();
        return;
      }
      closeActivePopover();

      var now = new Date();
      var todayIso = now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
      var selMatch = String(inputEl.value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
      var viewYear = selMatch ? Number(selMatch[1]) : now.getFullYear();
      var viewMonth = selMatch ? Number(selMatch[2]) - 1 : now.getMonth();

      var pop = document.createElement("div");
      pop.className = "sj-picker-popover sj-calendar-popover";
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-label", "ତାରିଖ ବାଛନ୍ତୁ");

      function renderCal() {
        pop.innerHTML = "";
        var header = document.createElement("div");
        header.className = "sj-cal-head";

        var prevBtn = document.createElement("button");
        prevBtn.type = "button";
        prevBtn.className = "sj-cal-nav";
        prevBtn.setAttribute("aria-label", "ପୂର୍ବ ମାସ");
        prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left" aria-hidden="true"></i>';
        prevBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          viewMonth -= 1;
          if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
          renderCal();
          positionPopover(trigger, pop, 276, true);
        });

        var title = document.createElement("div");
        title.className = "sj-cal-title";
        title.textContent = ODIA_MONTHS[viewMonth] + " " + toOdiaDigits(viewYear);

        var nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "sj-cal-nav";
        nextBtn.setAttribute("aria-label", "ପର ମାସ");
        nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';
        nextBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          viewMonth += 1;
          if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
          renderCal();
          positionPopover(trigger, pop, 276, true);
        });

        header.appendChild(prevBtn);
        header.appendChild(title);
        header.appendChild(nextBtn);
        pop.appendChild(header);

        var weekRow = document.createElement("div");
        weekRow.className = "sj-cal-weekdays";
        ODIA_WEEKDAYS.forEach(function (wd) {
          var s = document.createElement("span");
          s.textContent = wd;
          weekRow.appendChild(s);
        });
        pop.appendChild(weekRow);

        var grid = document.createElement("div");
        grid.className = "sj-cal-grid";
        var firstDay = new Date(viewYear, viewMonth, 1).getDay();
        var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
        var minAttr = String(inputEl.getAttribute("data-sj-min") || inputEl.getAttribute("min") || "").trim();
        var maxAttr = String(inputEl.getAttribute("data-sj-max") || inputEl.getAttribute("max") || "").trim();

        for (var b = 0; b < firstDay; b++) {
          var empty = document.createElement("span");
          empty.className = "sj-cal-empty";
          grid.appendChild(empty);
        }

        for (var d = 1; d <= daysInMonth; d++) {
          (function (dayNum) {
            var iso = viewYear + "-" + pad2(viewMonth + 1) + "-" + pad2(dayNum);
            var cell = document.createElement("button");
            cell.type = "button";
            cell.className = "sj-cal-day";
            cell.textContent = toOdiaDigits(dayNum);
            if (iso === todayIso) cell.classList.add("is-today");
            if (iso === String(inputEl.value || "").trim()) cell.classList.add("is-selected");
            if ((minAttr && iso < minAttr) || (maxAttr && iso > maxAttr)) {
              cell.disabled = true;
            }
            cell.addEventListener("click", function (ev) {
              ev.stopPropagation();
              if (cell.disabled) return;
              inputEl.value = iso;
              syncLabel();
              closeActivePopover();
              fireControlEvents(inputEl, true);
              try { trigger.focus({ preventScroll: true }); } catch (_) {}
            });
            grid.appendChild(cell);
          })(d);
        }
        pop.appendChild(grid);

        var foot = document.createElement("div");
        foot.className = "sj-cal-foot";

        var clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "sj-cal-foot-btn";
        clearBtn.textContent = "ଖାଲି";
        clearBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          inputEl.value = "";
          syncLabel();
          closeActivePopover();
          fireControlEvents(inputEl, true);
        });

        var todayBtn = document.createElement("button");
        todayBtn.type = "button";
        todayBtn.className = "sj-cal-foot-btn is-primary";
        todayBtn.textContent = "ଆଜି";
        todayBtn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          inputEl.value = todayIso;
          syncLabel();
          closeActivePopover();
          fireControlEvents(inputEl, true);
        });

        foot.appendChild(clearBtn);
        foot.appendChild(todayBtn);
        pop.appendChild(foot);
      }

      renderCal();
      document.body.appendChild(pop);
      wrap.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      positionPopover(trigger, pop, 276, true);

      activePopover = { kind: "date", wrapper: wrap, trigger: trigger, popover: pop, minWidth: 276, isCompactDialog: true };
    }

    wireLabelRedirect(inputEl, openCalendar);

    trigger.addEventListener("click", function (ev) {
      ev.stopPropagation();
      openCalendar();
    });

    inputEl.addEventListener("change", syncLabel);
    inputEl.addEventListener("input", syncLabel);
    attachValueSyncObserver(inputEl, syncLabel);
    syncLabel();
  }

  /* ------------------------------------------------------------------
   * 3. Custom <input type="time"> picker (for any future/current time input)
   * ------------------------------------------------------------------ */
  function enhanceTimeInput(inputEl) {
    if (!inputEl || enhancedSet.has(inputEl)) return;
    if (inputEl.hasAttribute("data-native-picker") || inputEl.closest(".sj-picker-wrap")) return;
    if (!inputEl.parentNode) return;

    enhancedSet.add(inputEl);

    var wrap = document.createElement("div");
    wrap.className = "sj-picker-wrap sj-time-wrap";

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "sj-picker-trigger sj-time-trigger";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");

    var labelSpan = document.createElement("span");
    labelSpan.className = "sj-picker-trigger-text";

    var icon = document.createElement("i");
    icon.className = "fa-regular fa-clock sj-picker-caret";
    icon.setAttribute("aria-hidden", "true");

    trigger.appendChild(labelSpan);
    trigger.appendChild(icon);

    inputEl.parentNode.insertBefore(wrap, inputEl);
    wrap.appendChild(inputEl);
    wrap.appendChild(trigger);

    // Convert native time input to hidden so mobile OS browsers can NEVER pop up the native clock
    inputEl.setAttribute("data-sj-picker-kind", "time");
    try { inputEl.type = "hidden"; } catch (_) {}
    inputEl.setAttribute("aria-hidden", "true");
    inputEl.tabIndex = -1;

    function syncLabel() {
      var formatted = formatTimeForDisplay(inputEl.value);
      labelSpan.textContent = formatted || "ସମୟ ବାଛନ୍ତୁ";
      labelSpan.classList.toggle("is-placeholder", !formatted);
      var isDisabled = Boolean(inputEl.disabled);
      trigger.disabled = isDisabled;
      wrap.classList.toggle("is-disabled", isDisabled);
    }

    function openTimePopover() {
      if (inputEl.disabled) return;
      if (activePopover && activePopover.wrapper === wrap) {
        closeActivePopover();
        return;
      }
      closeActivePopover();

      var now = new Date();
      var m = String(inputEl.value || "").match(/^(\d{1,2}):(\d{2})/);
      var h24 = m ? Number(m[1]) : now.getHours();
      var minVal = m ? Number(m[2]) : now.getMinutes();
      var period = h24 >= 12 ? "PM" : "AM";
      var h12 = h24 % 12;
      if (h12 === 0) h12 = 12;

      var pop = document.createElement("div");
      pop.className = "sj-picker-popover sj-time-popover";
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-label", "ସମୟ ବାଛନ୍ତୁ");

      var cols = document.createElement("div");
      cols.className = "sj-time-cols";

      function buildCol(labelText, values, selectedVal, onPick, displayFn) {
        var col = document.createElement("div");
        col.className = "sj-time-col";
        var lbl = document.createElement("div");
        lbl.className = "sj-time-col-label";
        lbl.textContent = labelText;
        var list = document.createElement("div");
        list.className = "sj-time-col-list";
        values.forEach(function (v) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "sj-time-opt" + (v === selectedVal ? " is-selected" : "");
          b.textContent = displayFn ? displayFn(v) : String(v);
          b.addEventListener("click", function (ev) {
            ev.stopPropagation();
            Array.from(list.querySelectorAll(".sj-time-opt")).forEach(function (x) { x.classList.remove("is-selected"); });
            b.classList.add("is-selected");
            onPick(v);
          });
          list.appendChild(b);
        });
        col.appendChild(lbl);
        col.appendChild(list);
        return col;
      }

      var hours = [];
      for (var i = 1; i <= 12; i++) hours.push(i);
      var mins = [];
      for (var j = 0; j < 60; j++) mins.push(j);

      cols.appendChild(buildCol("ଘଣ୍ଟା", hours, h12, function (v) { h12 = v; }, function (v) { return toOdiaDigits(pad2(v)); }));
      cols.appendChild(buildCol("ମିନିଟ୍", mins, minVal, function (v) { minVal = v; }, function (v) { return toOdiaDigits(pad2(v)); }));
      cols.appendChild(buildCol("AM/PM", ["AM", "PM"], period, function (v) { period = v; }, null));
      pop.appendChild(cols);

      var foot = document.createElement("div");
      foot.className = "sj-cal-foot";

      var nowBtn = document.createElement("button");
      nowBtn.type = "button";
      nowBtn.className = "sj-cal-foot-btn";
      nowBtn.textContent = "ବର୍ତ୍ତମାନ";
      nowBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var d = new Date();
        inputEl.value = pad2(d.getHours()) + ":" + pad2(d.getMinutes());
        syncLabel();
        closeActivePopover();
        fireControlEvents(inputEl, true);
      });

      var okBtn = document.createElement("button");
      okBtn.type = "button";
      okBtn.className = "sj-cal-foot-btn is-primary";
      okBtn.textContent = "ଠିକ୍ ଅଛି";
      okBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var outH = h12 % 12 + (period === "PM" ? 12 : 0);
        inputEl.value = pad2(outH) + ":" + pad2(minVal);
        syncLabel();
        closeActivePopover();
        fireControlEvents(inputEl, true);
      });

      foot.appendChild(nowBtn);
      foot.appendChild(okBtn);
      pop.appendChild(foot);

      document.body.appendChild(pop);
      wrap.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      positionPopover(trigger, pop, 240, true);

      Array.from(pop.querySelectorAll(".sj-time-opt.is-selected")).forEach(function (el) {
        try { el.scrollIntoView({ block: "center" }); } catch (_) {}
      });

      activePopover = { kind: "time", wrapper: wrap, trigger: trigger, popover: pop, minWidth: 240, isCompactDialog: true };
    }

    wireLabelRedirect(inputEl, openTimePopover);

    trigger.addEventListener("click", function (ev) {
      ev.stopPropagation();
      openTimePopover();
    });

    inputEl.addEventListener("change", syncLabel);
    inputEl.addEventListener("input", syncLabel);
    attachValueSyncObserver(inputEl, syncLabel);
    syncLabel();
  }

  function scanAndEnhance(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var selects = scope.querySelectorAll("select");
    for (var i = 0; i < selects.length; i++) {
      enhanceSelect(selects[i]);
    }
    var dates = scope.querySelectorAll('input[type="date"]');
    for (var j = 0; j < dates.length; j++) {
      enhanceDateInput(dates[j]);
    }
    var times = scope.querySelectorAll('input[type="time"]');
    for (var k = 0; k < times.length; k++) {
      enhanceTimeInput(times[k]);
    }
  }

  function scheduleScan() {
    if (mutationScheduled) return;
    mutationScheduled = true;
    window.requestAnimationFrame(function () {
      mutationScheduled = false;
      scanAndEnhance(document);
    });
  }

  function init() {
    scanAndEnhance(document);

    var observer = new MutationObserver(function (mutations) {
      var shouldScan = false;
      for (var i = 0; i < mutations.length; i++) {
        if (mutations[i].addedNodes && mutations[i].addedNodes.length) {
          shouldScan = true;
          break;
        }
      }
      if (shouldScan) scheduleScan();
    });

    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }

    document.addEventListener("click", function (ev) {
      if (!activePopover) return;
      if (activePopover.popover && activePopover.popover.contains(ev.target)) return;
      if (activePopover.wrapper && activePopover.wrapper.contains(ev.target)) return;
      closeActivePopover();
    });

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && activePopover) {
        closeActivePopover();
      }
    });

    function repositionActive() {
      if (!activePopover || !activePopover.trigger || !activePopover.popover) return;
      var rect = activePopover.trigger.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight || 640;
      if (rect.bottom < 0 || rect.top > vh) {
        closeActivePopover();
        return;
      }
      positionPopover(activePopover.trigger, activePopover.popover, activePopover.minWidth || 0, Boolean(activePopover.isCompactDialog));
    }

    window.addEventListener("resize", repositionActive);
    window.addEventListener("scroll", function (ev) {
      if (!activePopover) return;
      if (activePopover.popover && activePopover.popover.contains(ev.target)) return;
      repositionActive();
    }, true);
  }

  window.SJCustomPickers = {
    refresh: function () { scanAndEnhance(document); },
    close: closeActivePopover
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
