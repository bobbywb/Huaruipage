/* =========================================================
   中科华瑞 · 官网交互
   ========================================================= */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CONTACT_EMAIL = "wangbo@i-huarui.com";

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* ---------- Header, progress bar, back-to-top ---------- */
  var header = $("#siteHeader");
  var progress = $("#topProgress");
  var backTop = $("#backTop");
  var ticking = false;

  function onScrollFrame() {
    var y = window.pageYOffset || root.scrollTop || 0;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (backTop) backTop.classList.toggle("is-visible", y > 760);
    if (progress) {
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
    ticking = false;
  }

  function requestScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }

  window.addEventListener("scroll", requestScroll, { passive: true });
  window.addEventListener("resize", requestScroll);
  onScrollFrame();

  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  }

  /* ---------- Mobile navigation ---------- */
  var menuToggle = $(".menu-toggle");
  var mobileNav = $("#mobileNav");
  var menuReturnFocus = null;

  function setMenu(open, restoreFocus) {
    if (!menuToggle || !mobileNav) return;
    if (open) menuReturnFocus = menuToggle;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    mobileNav.classList.toggle("is-open", open);
    mobileNav.setAttribute("aria-hidden", String(!open));
    doc.body.classList.toggle("menu-open", open);
    if (open) {
      var first = $("a", mobileNav);
      if (first) first.focus({ preventScroll: true });
    } else if (restoreFocus && menuReturnFocus && typeof menuReturnFocus.focus === "function") {
      menuReturnFocus.focus({ preventScroll: true });
    }
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });
    $$("a", mobileNav).forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileNav.classList.contains("is-open")) {
        setMenu(false, true);
      }
      if (e.key === "Tab" && mobileNav.classList.contains("is-open")) {
        var items = $$("a[href], button:not([disabled])", mobileNav);
        if (!items.length) return;
        var firstItem = items[0];
        var lastItem = items[items.length - 1];
        if (e.shiftKey && doc.activeElement === firstItem) {
          e.preventDefault();
          lastItem.focus();
        } else if (!e.shiftKey && doc.activeElement === lastItem) {
          e.preventDefault();
          firstItem.focus();
        }
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1020 && mobileNav.classList.contains("is-open")) setMenu(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = $$(".reveal, .reveal-left, .reveal-right");
  if (revealEls.length) {
    if (reduced || !("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -6% 0px" });
      revealEls.forEach(function (el) { revealObserver.observe(el); });
    }
  }

  /* ---------- Generic tabs ---------- */
  $$("[data-tabs]").forEach(function (tabs) {
    var btns = $$(".tab-btn", tabs);
    var panels = $$(".tab-panel", tabs);
    var ghost = $(".tab-ghost", tabs);
    if (!btns.length) return;

    function activate(index, focusBtn) {
      index = (index + btns.length) % btns.length;
      btns.forEach(function (btn, i) {
        var on = i === index;
        btn.setAttribute("aria-selected", String(on));
        btn.setAttribute("tabindex", on ? "0" : "-1");
        if (on && focusBtn) btn.focus();
      });
      panels.forEach(function (panel, i) {
        var on = i === index;
        panel.classList.toggle("is-active", on);
        panel.hidden = !on;
      });
      if (ghost) {
        ghost.textContent = btns[index].getAttribute("data-ghost") || ("0" + (index + 1)).slice(-2);
      }
    }

    btns.forEach(function (btn, i) {
      btn.addEventListener("click", function () { activate(i); });
      btn.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault(); activate(i + 1, true);
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault(); activate(i - 1, true);
        } else if (e.key === "Home") {
          e.preventDefault(); activate(0, true);
        } else if (e.key === "End") {
          e.preventDefault(); activate(btns.length - 1, true);
        }
      });
    });

    var initial = btns.findIndex(function (b) { return b.getAttribute("aria-selected") === "true"; });
    activate(initial >= 0 ? initial : 0);
  });

  /* ---------- Liquid cooling system diagram ---------- */
  var system = $(".system-grid");
  if (system) {
    var sysNodes = $$(".sys-node", system);
    var sysContents = $$(".sys-content", system);
    var sysStep = $(".sys-step", system);
    var sysPrev = $(".sys-prev", system);
    var sysNext = $(".sys-next", system);
    var current = 0;

    function setSys(index) {
      current = (index + sysNodes.length) % sysNodes.length;
      sysNodes.forEach(function (node, i) {
        var on = i === current;
        node.classList.toggle("is-active", on);
        node.setAttribute("aria-pressed", String(on));
        node.setAttribute("tabindex", on ? "0" : "-1");
      });
      sysContents.forEach(function (content, i) {
        content.classList.toggle("is-active", i === current);
      });
      if (sysStep) sysStep.textContent = ("0" + (current + 1)).slice(-2) + " / " + ("0" + sysNodes.length).slice(-2);
    }

    sysNodes.forEach(function (node, i) {
      node.addEventListener("click", function () { setSys(i); });
      node.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSys(i); }
      });
    });
    if (sysPrev) sysPrev.addEventListener("click", function () { setSys(current - 1); });
    if (sysNext) sysNext.addEventListener("click", function () { setSys(current + 1); });
    setSys(0);
  }

  /* ---------- Product card spotlight ---------- */
  if (!reduced && window.matchMedia("(hover: hover)").matches) {
    $$(".product-card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
        card.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
      });
    });
  }

  /* ---------- Proof video ---------- */
  $$("[data-video-shell]").forEach(function (shell) {
    var video = $("video", shell);
    var btn = $(".video-btn", shell);
    if (!video || !btn) return;

    function playVideo() {
      var p = video.play();
      if (p && typeof p.catch === "function") p.catch(function () { shell.classList.remove("is-playing"); });
    }

    btn.addEventListener("click", function () {
      if (video.paused || video.ended) {
        shell.classList.add("is-playing");
        playVideo();
      } else {
        video.pause();
      }
    });
    video.addEventListener("play", function () { shell.classList.add("is-playing"); });
    video.addEventListener("pause", function () { shell.classList.remove("is-playing"); });
    video.addEventListener("ended", function () {
      shell.classList.remove("is-playing");
      try { video.currentTime = 0; } catch (err) { /* noop */ }
    });
  });

  /* ---------- Subnav scrollspy ---------- */
  var subnav = $(".subnav");
  if (subnav) {
    var subLinks = $$('a[href^="#"]', subnav);
    var subSections = subLinks.map(function (link) {
      var id = link.getAttribute("href").slice(1);
      return { link: link, el: doc.getElementById(id) };
    }).filter(function (item) { return item.el; });

    var spy = function () {
      if (!subSections.length) return;
      var headOffset = (header ? header.getBoundingClientRect().height : 86) +
        (subnav ? subnav.getBoundingClientRect().height : 0) + 20;
      var active = subSections[0];
      subSections.forEach(function (item) {
        if (item.el.getBoundingClientRect().top <= headOffset) active = item;
      });
      // if near bottom, activate last
      if (window.innerHeight + window.pageYOffset >= doc.documentElement.scrollHeight - 4) {
        active = subSections[subSections.length - 1];
      }
      subLinks.forEach(function (l) {
        l.classList.remove("is-active");
        l.removeAttribute("aria-current");
      });
      if (active) {
        active.link.classList.add("is-active");
        active.link.setAttribute("aria-current", "location");
      }
    };
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", spy);
    spy();
  }

  /* ---------- Toast & copy ---------- */
  var toast = $("#toast");
  var toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove("is-show"); }, 2400);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = doc.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      doc.body.appendChild(ta);
      ta.select();
      try {
        if (doc.execCommand("copy")) resolve(); else reject(new Error("copy failed"));
      } catch (e) { reject(e); }
      doc.body.removeChild(ta);
    });
  }

  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      var label = btn.getAttribute("data-copy-label") || text;
      copyText(text).then(function () {
        showToast("已复制：" + label);
      }).catch(function () {
        showToast("复制未成功，请手动复制：" + label);
      });
    });
  });

  /* ---------- Contact form ---------- */
  var form = $("#contactForm");
  if (form) {
    var statusEl = $(".form-status", form);
    var submitBtn = $(".form-submit", form);
    var resultEl = $(".form-result", form);
    var resultLink = $(".form-result-mailto", form);
    var resultTo = $(".form-result-to", form);
    var resultSubject = $(".form-result-subject", form);
    var recipient = form.getAttribute("data-recipient") || CONTACT_EMAIL;
    var requiredFields = ["name", "phone", "direction", "message"];

    function setError(field, msg) {
      var wrap = field.closest(".field");
      if (!wrap) return;
      wrap.classList.add("has-error");
      field.setAttribute("aria-invalid", "true");
      var err = $(".field-error", wrap);
      if (err) {
        err.textContent = msg;
        if (!err.id) err.id = field.id + "-error";
        field.setAttribute("aria-describedby", err.id);
      }
    }

    function clearError(field) {
      var wrap = field.closest(".field");
      if (!wrap) return;
      wrap.classList.remove("has-error");
      field.removeAttribute("aria-invalid");
      var err = $(".field-error", wrap);
      if (err && err.id && field.getAttribute("aria-describedby") === err.id) {
        field.removeAttribute("aria-describedby");
      }
    }

    function validateField(field) {
      var name = field.name;
      var value = (field.value || "").trim();
      clearError(field);

      if (requiredFields.indexOf(name) !== -1 && !value) {
        var labels = { name: "请填写您的姓名", phone: "请填写联系电话", direction: "请选择合作方向", message: "请简单描述您的需求" };
        setError(field, labels[name] || "此项为必填项");
        return false;
      }
      if (name === "name" && value.length < 2) {
        setError(field, "姓名至少填写 2 个字符"); return false;
      }
      if (name === "phone" && !/^[0-9+\-\s()]{7,22}$/.test(value)) {
        setError(field, "请填写有效的联系电话"); return false;
      }
      if (name === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        setError(field, "请填写有效的邮箱地址"); return false;
      }
      if (name === "message" && value.length < 6) {
        setError(field, "请至少填写 6 个字符，便于我们准确理解需求"); return false;
      }
      if (name === "consent" && !field.checked) {
        var consentWrap = field.closest(".form-consent");
        if (consentWrap) consentWrap.classList.add("has-error");
        field.setAttribute("aria-invalid", "true");
        return false;
      }
      return true;
    }

    function hideResult() {
      if (resultEl) resultEl.hidden = true;
      if (submitBtn) submitBtn.classList.remove("is-done");
    }

    $$("input, select, textarea", form).forEach(function (field) {
      if (field.type === "checkbox") {
        field.addEventListener("change", function () {
          var wrap = field.closest(".form-consent");
          if (wrap) wrap.classList.remove("has-error");
          field.removeAttribute("aria-invalid");
          hideResult();
        });
        return;
      }
      field.addEventListener("blur", function () { if (field.value.trim() || field.required) validateField(field); });
      field.addEventListener("input", function () {
        if (field.closest(".field").classList.contains("has-error")) validateField(field);
        hideResult();
        if (statusEl) { statusEl.textContent = ""; statusEl.classList.remove("is-error"); }
      });
      field.addEventListener("change", function () {
        if (field.tagName === "SELECT") validateField(field);
        hideResult();
      });
    });

    function buildMessage() {
      var data = {
        name: $('[name="name"]', form).value.trim(),
        company: $('[name="company"]', form).value.trim(),
        phone: $('[name="phone"]', form).value.trim(),
        email: $('[name="email"]', form).value.trim(),
        direction: $('[name="direction"]', form).value,
        message: $('[name="message"]', form).value.trim()
      };
      var pageName = doc.body.getAttribute("data-page") || "home";
      var pageLabel = pageName === "liquid" ? "算力液冷页" : pageName === "manufacturing" ? "智能制造页" : pageName === "about" ? "关于我们页" : "首页";
      var subject = "【官网咨询】" + data.direction + " - " + data.name + (data.company ? " / " + data.company : "");
      var bodyLines = [
        "您好，华瑞团队：",
        "",
        "合作方向：" + data.direction,
        "姓名：" + data.name,
        "公司：" + (data.company || "（未填写）"),
        "联系电话：" + data.phone,
        "邮箱：" + (data.email || "（未填写）"),
        "",
        "需求描述：",
        data.message,
        "",
        "—— 来自中科华瑞官网（" + pageLabel + "）联系表单"
      ];
      var body = bodyLines.join("\r\n");
      return {
        subject: subject,
        body: body,
        mailto: "mailto:" + recipient + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body),
        full: "收件人：" + recipient + "\r\n主题：" + subject + "\r\n\r\n" + body
      };
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (statusEl) {
        statusEl.textContent = "";
        statusEl.classList.remove("is-error");
      }
      hideResult();

      var ok = true;
      var firstInvalid = null;
      $$("input[name], select[name], textarea[name]", form).forEach(function (field) {
        var valid = validateField(field);
        if (!valid) {
          ok = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!ok) {
        if (statusEl) {
          statusEl.textContent = "请先补全标有提示的信息，再生成邮件草稿。";
          statusEl.classList.add("is-error");
        }
        if (firstInvalid) firstInvalid.focus({ preventScroll: false });
        return;
      }

      var built = buildMessage();

      if (resultEl) {
        resultEl.hidden = false;
        if (resultTo) resultTo.textContent = recipient;
        if (resultSubject) resultSubject.textContent = built.subject;
        if (resultLink) resultLink.setAttribute("href", built.mailto);
        var copyFullBtn = $(".form-result-copy", resultEl);
        if (copyFullBtn) copyFullBtn.setAttribute("data-copy", built.full);
      }
      if (statusEl) {
        statusEl.textContent = "已生成邮件草稿，收件人 " + recipient + "。请在打开的邮件客户端中确认内容并点击“发送”，邮件才会真正发出。";
      }
      if (submitBtn) submitBtn.classList.add("is-done");

      try {
        window.location.href = built.mailto;
      } catch (err) {
        if (statusEl) statusEl.textContent = "未能自动打开邮件客户端。请点击下方“重新打开邮件客户端”，或复制内容后手动发送至 " + recipient + "。";
      }
    });
  }

  /* ---------- Hero flow canvas ---------- */
  var canvas = $("#flowCanvas");
  if (canvas && !reduced) {
    var ctx = canvas.getContext("2d");
    var hero = canvas.closest(".hero");
    var W = 0, H = 0, dpr = 1;
    var streams = [
      { p: [{ x: -0.05, y: 0.22 }, { x: 0.3, y: 0.02 }, { x: 0.58, y: 0.58 }, { x: 1.05, y: 0.32 }], n: 16, speed: 0.000036, color: "111,227,212" },
      { p: [{ x: -0.05, y: 0.52 }, { x: 0.26, y: 0.3 }, { x: 0.62, y: 0.88 }, { x: 1.05, y: 0.6 }], n: 14, speed: 0.000028, color: "15,180,169" },
      { p: [{ x: -0.05, y: 0.82 }, { x: 0.36, y: 0.62 }, { x: 0.6, y: 0.98 }, { x: 1.05, y: 0.84 }], n: 12, speed: 0.000022, color: "185,244,234" },
      { p: [{ x: -0.05, y: 0.36 }, { x: 0.38, y: 0.2 }, { x: 0.7, y: 0.08 }, { x: 1.05, y: -0.04 }], n: 10, speed: 0.00003, color: "219,166,103" }
    ];

    function bezier(p, t) {
      var u = 1 - t;
      var x = u * u * u * p[0].x + 3 * u * u * t * p[1].x + 3 * u * t * t * p[2].x + t * t * t * p[3].x;
      var y = u * u * u * p[0].y + 3 * u * u * t * p[1].y + 3 * u * t * t * p[2].y + t * t * t * p[3].y;
      return { x: x * W, y: y * H };
    }

    function resizeCanvas() {
      if (!hero) return;
      W = hero.clientWidth;
      H = hero.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    var start = performance.now();
    function draw(now) {
      var t = now - start;
      ctx.clearRect(0, 0, W, H);

      streams.forEach(function (s, si) {
        // baseline curve
        ctx.beginPath();
        for (var k = 0; k <= 60; k++) {
          var pt = bezier(s.p, k / 60);
          if (k === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = "rgba(255,255,255,0.035)";
        ctx.lineWidth = 1;
        ctx.stroke();

        for (var i = 0; i < s.n; i++) {
          var phase = (i / s.n + t * s.speed * (1 + si * 0.06)) % 1;
          if (phase < 0) phase += 1;
          var pos = bezier(s.p, phase);
          var fade = Math.sin(Math.PI * phase);
          var r = 1.1 + fade * 1.8;
          var g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, r * 7);
          g.addColorStop(0, "rgba(" + s.color + "," + (0.75 * fade).toFixed(3) + ")");
          g.addColorStop(0.32, "rgba(" + s.color + "," + (0.22 * fade).toFixed(3) + ")");
          g.addColorStop(1, "rgba(" + s.color + ",0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, r * 7, 0, Math.PI * 2);
          ctx.fill();
          // short trail
          ctx.beginPath();
          var prev = bezier(s.p, Math.max(0, phase - 0.022));
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(pos.x, pos.y);
          ctx.strokeStyle = "rgba(" + s.color + "," + (0.28 * fade).toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });

      window.requestAnimationFrame(draw);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    if (hero && "IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        // pause drawing when hero is far out of view to save battery
        canvas.dataset.inview = entries[0].isIntersecting ? "1" : "0";
      }, { threshold: 0.01 }).observe(hero);
    }
    // patch draw loop to skip painting when offscreen
    var rawFrame = window.requestAnimationFrame.bind(window);
    var originalDraw = draw;
    draw = function (now) {
      if (canvas.dataset.inview !== "0") originalDraw(now);
      else rawFrame(draw);
    };
    rawFrame(draw);
  }

  /* ---------- Footer year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
})();

/* ---------- Product catalog lightbox ---------- */
(function () {
  var lb = document.querySelector("#lightbox");
  if (!lb) return;
  var lbImg = lb.querySelector(".lightbox-img");
  var lbTitle = lb.querySelector(".lightbox-title");
  var lbClose = lb.querySelector(".lightbox-close");
  var trigger = null;
  lb.hidden = true;

  function lightboxItems() {
    return Array.prototype.slice.call(lb.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'));
  }

  function closeLb() {
    lb.classList.remove("is-open");
    lb.setAttribute("aria-hidden", "true");
    lb.hidden = true;
    document.body.style.overflow = "";
    if (trigger) trigger.focus();
  }
  Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]")).forEach(function (btn) {
    if (!/^(A|BUTTON)$/.test(btn.tagName) && !btn.hasAttribute("role")) {
      var initialTitle = btn.getAttribute("data-lightbox-title") || "图片";
      btn.setAttribute("role", "button");
      btn.setAttribute("tabindex", "0");
      btn.setAttribute("aria-label", "查看大图：" + initialTitle);
    }
    btn.addEventListener("click", function () {
      var src = btn.getAttribute("data-lightbox");
      var title = btn.getAttribute("data-lightbox-title") || "产品图";
      lbImg.src = src;
      lbImg.alt = title;
      lbTitle.textContent = title;
      lb.hidden = false;
      lb.classList.add("is-open");
      lb.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      trigger = btn;
      if (lbClose) lbClose.focus();
    });
    if (!/^(A|BUTTON)$/.test(btn.tagName)) {
      btn.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          btn.click();
        }
      });
    }
  });
  if (lbClose) lbClose.addEventListener("click", closeLb);
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("is-open")) return;
    if (e.key === "Escape") {
      closeLb();
      return;
    }
    if (e.key === "Tab") {
      var items = lightboxItems();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
})();
