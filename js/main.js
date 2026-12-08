/* GOLD NFT STUDIO — interaction layer. No dependencies. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header ---------- */
  var header = document.getElementById("siteHeader");
  var onScrollHeader = function () {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  /* ---------- Mobile navigation ---------- */
  var nav = document.getElementById("siteNav");
  var toggle = document.getElementById("navToggle");
  if (nav && toggle) {
    var setNav = function (open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    };
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setNav(false);
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setNav(false);
    });
  }

  /* ---------- Scroll reveals ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var groups = [".works-grid", ".process-list", ".manifesto-body", ".facts", ".hero-actions"];
    groups.forEach(function (sel) {
      var parent = document.querySelector(sel);
      if (!parent) return;
      Array.prototype.forEach.call(parent.children, function (child, i) {
        if (child.classList.contains("reveal")) {
          child.style.transitionDelay = Math.min(i * 90, 450) + "ms";
        }
      });
    });
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { revealObs.observe(el); });
  }

  /* ---------- Animated artwork previews ---------- */
  var videos = Array.prototype.slice.call(document.querySelectorAll("video[data-src]"));
  var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  var saveData = !!(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "")));

  if (!reduceMotion && !saveData && videos.length && "IntersectionObserver" in window) {
    var videoObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) {
          if (!v.getAttribute("src")) {
            v.setAttribute("src", v.getAttribute("data-src"));
            v.load();
          }
          var p = v.play();
          if (p && p.catch) p.catch(function () { /* autoplay blocked */ });
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.32, rootMargin: "160px 0px" });
    videos.forEach(function (v) {
      v.addEventListener("playing", function () { v.classList.add("is-live"); });
      videoObs.observe(v);
    });
  }

  /* ---------- Hero parallax ---------- */
  var heroMedia = document.querySelector(".hero-media");
  if (heroMedia && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y < window.innerHeight * 1.15) {
          heroMedia.style.transform = "translate3d(0," + (y * 0.14).toFixed(1) + "px,0)";
        }
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Detail-page main video ---------- */
  var mainVideo = document.querySelector(".artwork-frame video[data-src]");
  if (mainVideo) {
    var startMain = function () {
      if (!mainVideo.getAttribute("src")) {
        mainVideo.setAttribute("src", mainVideo.getAttribute("data-src"));
        mainVideo.load();
      }
      var p = mainVideo.play();
      if (p && p.catch) p.catch(function () {});
    };
    if (reduceMotion) {
      mainVideo.setAttribute("poster", mainVideo.getAttribute("poster") || "");
    } else {
      startMain();
      mainVideo.addEventListener("playing", function () {
        mainVideo.classList.add("is-live");
      });
    }
  }
})();
