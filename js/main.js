/**
 * M.A. IRSS landing page interactions
 * Kept minimal to avoid conflicts with NPF registration widgets.
 * Does not bind to form inputs / validation.
 */
(function () {
  'use strict';

  function initFeaturesSlider() {
    var viewport = document.getElementById('featuresSlider');
    var prevBtn = document.querySelector('.features-arrow.prev');
    var nextBtn = document.querySelector('.features-arrow.next');
    if (!viewport || !prevBtn || !nextBtn) return;

    var currentIndex = 0;

    function isMobileFeatures() {
      return window.matchMedia('(max-width: 991px)').matches;
    }

    function getItems() {
      if (isMobileFeatures()) {
        return Array.prototype.slice.call(viewport.querySelectorAll('.feature-card'));
      }
      return Array.prototype.slice.call(viewport.querySelectorAll('.features-slide'));
    }

    function updateArrows() {
      var items = getItems();
      prevBtn.disabled = currentIndex <= 0;
      nextBtn.disabled = currentIndex >= items.length - 1;
    }

    function goToSlide(index) {
      var items = getItems();
      if (!items.length) return;
      currentIndex = Math.max(0, Math.min(index, items.length - 1));
      var target = items[currentIndex];
      if (target) {
        viewport.scrollTo({ left: target.offsetLeft, behavior: 'smooth' });
      }
      updateArrows();
    }

    function syncIndexFromScroll() {
      var items = getItems();
      if (!items.length) return;
      var scrollLeft = viewport.scrollLeft;
      var closestIndex = 0;
      var smallestDiff = Infinity;
      items.forEach(function (item, index) {
        var diff = Math.abs(item.offsetLeft - scrollLeft);
        if (diff < smallestDiff) {
          smallestDiff = diff;
          closestIndex = index;
        }
      });
      currentIndex = closestIndex;
      updateArrows();
    }

    prevBtn.addEventListener('click', function () { goToSlide(currentIndex - 1); });
    nextBtn.addEventListener('click', function () { goToSlide(currentIndex + 1); });
    viewport.addEventListener('scroll', syncIndexFromScroll, { passive: true });
    window.addEventListener('resize', function () {
      currentIndex = 0;
      goToSlide(0);
    });
    goToSlide(0);
  }

  function initFacultySlider() {
    var track = document.getElementById('facultyTrack');
    var prevBtn = document.querySelector('.faculty-arrow.prev');
    var nextBtn = document.querySelector('.faculty-arrow.next');
    if (!track || !prevBtn || !nextBtn) return;

    function getScrollAmount() {
      var member = track.querySelector('.faculty-member');
      if (!member) return 256;
      var styles = window.getComputedStyle(track);
      var gap = parseFloat(styles.columnGap || styles.gap) || 0;
      return member.offsetWidth + gap;
    }

    function updateArrows() {
      var maxScroll = track.scrollWidth - track.clientWidth;
      prevBtn.disabled = track.scrollLeft <= 4;
      nextBtn.disabled = track.scrollLeft >= maxScroll - 4 || maxScroll <= 0;
    }

    function scrollFaculty(direction) {
      var amount = getScrollAmount();
      var nextLeft = Math.round(track.scrollLeft / amount) * amount + direction * amount;
      track.scrollTo({ left: Math.max(0, nextLeft), behavior: 'smooth' });
    }

    prevBtn.addEventListener('click', function () { scrollFaculty(-1); });
    nextBtn.addEventListener('click', function () { scrollFaculty(1); });
    track.addEventListener('scroll', updateArrows, { passive: true });
    window.addEventListener('resize', updateArrows);
    updateArrows();
  }

  function initSkillsDots() {
    var viewport = document.querySelector('.skills-carousel-viewport');
    var track = document.getElementById('skillsCarouselTrack');
    var dotsContainer = document.getElementById('skillsDots');
    if (!viewport || !track || !dotsContainer) return;

    var slides = Array.prototype.slice.call(track.querySelectorAll('.skills-slide'));
    var dots = dotsContainer.querySelectorAll('.skills-dot');
    var currentIndex = 0;

    function getSlideWidth() {
      return slides[0] ? slides[0].getBoundingClientRect().width : viewport.clientWidth;
    }

    function goToSlide(index) {
      currentIndex = Math.max(0, Math.min(index, slides.length - 1));
      track.style.transform = 'translate3d(-' + (currentIndex * getSlideWidth()) + 'px, 0, 0)';
      Array.prototype.forEach.call(dots, function (dot, i) {
        var active = i === currentIndex;
        dot.classList.toggle('active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    Array.prototype.forEach.call(dots, function (dot) {
      dot.addEventListener('click', function () {
        goToSlide(parseInt(dot.getAttribute('data-index'), 10));
      });
    });

    window.addEventListener('resize', function () { goToSlide(currentIndex); });
    goToSlide(0);
  }

  function initRecognitionDots() {
    var grid = document.getElementById('recognitionGrid');
    var dotsContainer = document.getElementById('recognitionDots');
    if (!grid || !dotsContainer) return;

    var cards = Array.prototype.slice.call(grid.querySelectorAll('.rec-card'));
    var PER_PAGE = 5; // desktop: 5 cards per screen
    var desktopMq = window.matchMedia('(min-width: 992px)');
    var scrollTimer = null;
    var current = 0;
    var counterEl = null;
    var lastMode = null;

    function isDesktop() { return desktopMq.matches; }
    function stepSize() { return isDesktop() ? PER_PAGE : 1; }
    function pageCount() { return Math.ceil(cards.length / stepSize()); }

    function leftOf(card) {
      var pad = parseFloat(window.getComputedStyle(grid).paddingLeft) || 0;
      return grid.scrollLeft + card.getBoundingClientRect().left - grid.getBoundingClientRect().left - pad;
    }

    function setActive(i) {
      current = i;
      var dots = dotsContainer.querySelectorAll('.recognition-dot');
      Array.prototype.forEach.call(dots, function (dot, n) {
        var on = n === i;
        dot.classList.toggle('active', on);
        dot.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      if (counterEl) counterEl.textContent = (i + 1) + ' / ' + cards.length;
    }

    function goTo(i) {
      i = Math.max(0, Math.min(i, pageCount() - 1));
      var card = cards[i * stepSize()];
      if (!card) return;
      grid.scrollTo({ left: leftOf(card), behavior: 'smooth' });
      setActive(i);
    }

    function nearestIndex() {
      var step = stepSize();
      if (grid.scrollLeft >= grid.scrollWidth - grid.clientWidth - 2) return pageCount() - 1; // clamped final page
      var best = 0;
      var min = Infinity;
      for (var i = 0; i < pageCount(); i++) {
        var d = Math.abs(leftOf(cards[i * step]) - grid.scrollLeft);
        if (d < min) { min = d; best = i; }
      }
      return best;
    }

    function makeDot(n) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'recognition-dot';
      dot.setAttribute('aria-label', 'Go to slide ' + (n + 1));
      dot.addEventListener('click', function () { goTo(n); });
      return dot;
    }

    function build() {
      if (lastMode === isDesktop()) return; // only rebuild when crossing the breakpoint
      lastMode = isDesktop();
      while (dotsContainer.firstChild) dotsContainer.removeChild(dotsContainer.firstChild);
      counterEl = null;
      var i;
      if (isDesktop()) {
        for (i = 0; i < pageCount(); i++) dotsContainer.appendChild(makeDot(i));
      } else {
        // mobile / tablet: previous, "1 / 22" counter, next
        var prev = document.createElement('button');
        var next = document.createElement('button');
        counterEl = document.createElement('span');
        prev.type = next.type = 'button';
        prev.className = next.className = 'rec-nav-btn';
        prev.innerHTML = '&#10094;';
        next.innerHTML = '&#10095;';
        prev.setAttribute('aria-label', 'Previous recognition');
        next.setAttribute('aria-label', 'Next recognition');
        counterEl.className = 'rec-counter';
        prev.addEventListener('click', function () { goTo(current - 1); });
        next.addEventListener('click', function () { goTo(current + 1); });
        dotsContainer.appendChild(prev);
        dotsContainer.appendChild(counterEl);
        dotsContainer.appendChild(next);
      }
      grid.scrollLeft = 0;
      setActive(0);
    }

    grid.addEventListener('scroll', function () {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () { setActive(nearestIndex()); }, 60);
    }, { passive: true });
    if (desktopMq.addEventListener) desktopMq.addEventListener('change', build);
    else if (desktopMq.addListener) desktopMq.addListener(build);
    build();
  }

  function initTuitionTabs() {
    var panel = document.getElementById('tuitionPanel');
    var panelBg = document.getElementById('tuitionPanelBg');
    var tabButtons = document.querySelectorAll('.tuition-tab');
    var tabPanels = document.querySelectorAll('.tuition-tab-panel');
    if (!tabButtons.length || !tabPanels.length) return;

    function switchTuitionTab(tabName) {
      var isFees = tabName === 'fees';
      if (panel) {
        panel.classList.toggle('tuition-panel--fees', isFees);
        panel.classList.toggle('tuition-panel--eligibility', !isFees);
      }
      if (panelBg) {
        panelBg.src = isFees ? 'assets/fee-structure-bg.png' : 'assets/highlights-bg.png';
      }
      Array.prototype.forEach.call(tabButtons, function (button) {
        var active = button.getAttribute('data-tab') === tabName;
        button.classList.toggle('active', active);
        button.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      Array.prototype.forEach.call(tabPanels, function (tabPanel) {
        var active = tabPanel.id === (isFees ? 'tuitionTabFees' : 'tuitionTabEligibility');
        tabPanel.classList.toggle('active', active);
        tabPanel.hidden = !active;
      });
    }

    Array.prototype.forEach.call(tabButtons, function (button) {
      button.addEventListener('click', function () {
        switchTuitionTab(button.getAttribute('data-tab'));
      });
    });
    switchTuitionTab('fees');
  }

  function initHeroApply() {
    var applyBtn = document.getElementById('heroApplyNowBtn');
    var npfTrigger = document.querySelector('.hero-npf-trigger.npfWidget-c9eb747e46ea32a8569d0ef3a16e8f7e');
    if (!applyBtn) return;
    applyBtn.addEventListener('click', function (e) {
      e.preventDefault();
      if (npfTrigger) {
        npfTrigger.click();
        return;
      }
      var fallback = document.querySelector('.npfWidgetButton.npfWidget-c9eb747e46ea32a8569d0ef3a16e8f7e');
      if (fallback) fallback.click();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initFeaturesSlider();
    initFacultySlider();
    initSkillsDots();
    initRecognitionDots();
    initTuitionTabs();
    initHeroApply();
  });
})();
