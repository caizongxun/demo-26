/* ==========================================================================
   PAW & MEADOW — Theme Switcher, Recipe Preview, Portion Calc & Starter Box
   ========================================================================== */
(function () {
  'use strict';

  var THEME_KEY = 'pm_theme_v1';
  var THEMES = ['clover-cream', 'oatmeal-meadow', 'forest-dusk'];
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Persistent 3-Theme Switcher */
  function setTheme(theme) {
    if (THEMES.indexOf(theme) === -1) theme = 'clover-cream';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    var btns = document.querySelectorAll('[data-theme-pick]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-theme-pick') === theme ? 'true' : 'false');
    }
  }

  setTheme(document.documentElement.getAttribute('data-theme') || 'clover-cream');
  var tBtns = document.querySelectorAll('[data-theme-pick]');
  for (var i = 0; i < tBtns.length; i++) {
    tBtns[i].addEventListener('click', function () {
      setTheme(this.getAttribute('data-theme-pick'));
    });
  }

  /* 2. Mobile Navigation Drawer */
  var menuBtn = document.getElementById('pmMenuBtn');
  var drawer = document.getElementById('pmMobileDrawer');
  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', function () {
      var open = !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var dLinks = drawer.querySelectorAll('a');
    for (var d = 0; d < dLinks.length; d++) {
      dLinks[d].addEventListener('click', function () {
        drawer.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    }
  }

  /* 3. Interactive Fresh Recipe Tasting Switcher */
  var recipes = {
    salmon: {
      title: 'Wild Salmon & Roasted Pumpkin · 34% Protein · Omega-Rich',
      detail: 'Line-caught Pacific salmon, steamed butternut squash, crisp green beans, and cold-pressed flaxseed for glossy coats.'
    },
    turkey: {
      title: 'Pasture Turkey & Rolled Oats · 32% Protein · Gentle Digestion',
      detail: 'Lean pasture-raised turkey breast, whole rolled oats, wild blueberries, and chamomile for sensitive stomachs.'
    },
    lamb: {
      title: 'Meadow Lamb & Baby Spinach · 31% Protein · Hypoallergenic',
      detail: 'Single-source grass-fed lamb, tender spinach leaves, sweet potato, and turmeric supporting active joints.'
    }
  };

  var recBtns = document.querySelectorAll('[data-recipe-pick]');
  var recTitle = document.getElementById('pmRecipeTitle');
  var recDetail = document.getElementById('pmRecipeDetail');
  for (var r = 0; r < recBtns.length; r++) {
    recBtns[r].addEventListener('click', function () {
      var key = this.getAttribute('data-recipe-pick');
      for (var j = 0; j < recBtns.length; j++) {
        recBtns[j].setAttribute('aria-pressed', recBtns[j] === this ? 'true' : 'false');
      }
      if (recipes[key] && recTitle && recDetail) {
        recTitle.textContent = recipes[key].title;
        recDetail.textContent = recipes[key].detail;
      }
    });
  }

  /* 4. Subtle Hero Parallax */
  var frame = document.querySelector('[data-pm-parallax]');
  if (frame && !prefersReduced) {
    var pTick = false;
    var updateParallax = function () {
      pTick = false;
      var r = frame.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var ratio = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      frame.style.setProperty('--pm-parallax', ((ratio - 0.5) * 12).toFixed(2) + 'px');
    };
    window.addEventListener('scroll', function () {
      if (!pTick) { pTick = true; window.requestAnimationFrame(updateParallax); }
    }, { passive: true });
    updateParallax();
  }

  /* 5. Meadow Harvest Stepping Stones Scroll Reveal */
  var stones = document.querySelectorAll('[data-pm-stone]');
  if (stones.length) {
    if (prefersReduced) {
      for (var s = 0; s < stones.length; s++) stones[s].classList.add('is-grown');
    } else {
      var sTick = false;
      var updateStones = function () {
        sTick = false;
        var vh = window.innerHeight || 800;
        for (var k = 0; k < stones.length; k++) {
          if (stones[k].getBoundingClientRect().top < vh * 0.9) {
            stones[k].classList.add('is-grown');
          }
        }
      };
      window.addEventListener('scroll', function () {
        if (!sTick) { sTick = true; window.requestAnimationFrame(updateStones); }
      }, { passive: true });
      updateStones();
    }
  }

  /* 6. Daily Fresh Portion & Meal Plan Calculator */
  var weightRange = document.getElementById('pmWeightRange');
  var weightVal = document.getElementById('pmWeightVal');
  var lifeBtns = document.querySelectorAll('[data-life-mult]');
  var actBtns = document.querySelectorAll('[data-act-mult]');
  var planBtns = document.querySelectorAll('[data-plan-ratio]');

  var gramsOut = document.getElementById('pmGramsOut');
  var kcalOut = document.getElementById('pmKcalOut');
  var costOut = document.getElementById('pmCostOut');
  var barProtein = document.getElementById('pmBarProtein');
  var barFiber = document.getElementById('pmBarFiber');
  var barOmega = document.getElementById('pmBarOmega');

  var lifeMult = 1.0;  // Adult
  var actMult = 1.15;  // Daily Walks
  var planRatio = 1.0; // 100% Fresh

  function updatePortion() {
    if (!weightRange) return;
    var kg = parseInt(weightRange.value, 10);
    var rer = 70 * Math.pow(kg, 0.75);
    var dailyKcal = Math.round(rer * 1.45 * lifeMult * actMult * planRatio);
    var dailyGrams = Math.round(dailyKcal / 1.38);
    var biweeklyPrice = Math.round((dailyGrams * 14 * 0.0115) + 12);

    if (weightVal) weightVal.textContent = kg + ' kg (' + Math.round(kg * 2.205) + ' lb)';
    if (gramsOut) gramsOut.textContent = dailyGrams.toLocaleString('en-US') + ' g / day';
    if (kcalOut) kcalOut.textContent = dailyKcal.toLocaleString('en-US') + ' kcal / day';
    if (costOut) costOut.textContent = '$' + biweeklyPrice + ' / 2 weeks';

    if (barProtein) barProtein.style.setProperty('--bar-w', lifeMult > 1.1 ? '88%' : lifeMult < 0.95 ? '70%' : '78%');
    if (barFiber) barFiber.style.setProperty('--bar-w', planRatio < 1 ? '62%' : '82%');
    if (barOmega) barOmega.style.setProperty('--bar-w', actMult > 1.25 ? '90%' : '74%');
  }

  if (weightRange) {
    weightRange.addEventListener('input', updatePortion);
    for (var lb = 0; lb < lifeBtns.length; lb++) {
      lifeBtns[lb].addEventListener('click', function () {
        lifeMult = parseFloat(this.getAttribute('data-life-mult'));
        for (var j = 0; j < lifeBtns.length; j++) lifeBtns[j].setAttribute('aria-pressed', lifeBtns[j] === this ? 'true' : 'false');
        updatePortion();
      });
    }
    for (var ab = 0; ab < actBtns.length; ab++) {
      actBtns[ab].addEventListener('click', function () {
        actMult = parseFloat(this.getAttribute('data-act-mult'));
        for (var j = 0; j < actBtns.length; j++) actBtns[j].setAttribute('aria-pressed', actBtns[j] === this ? 'true' : 'false');
        updatePortion();
      });
    }
    for (var pb = 0; pb < planBtns.length; pb++) {
      planBtns[pb].addEventListener('click', function () {
        planRatio = parseFloat(this.getAttribute('data-plan-ratio'));
        for (var j = 0; j < planBtns.length; j++) planBtns[j].setAttribute('aria-pressed', planBtns[j] === this ? 'true' : 'false');
        updatePortion();
      });
    }
    updatePortion();
  }

  /* 7. Starter Box Consultation Form */
  var form = document.getElementById('pmBoxForm');
  var status = document.getElementById('pmBoxStatus');
  if (form && status) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var owner = (document.getElementById('pmOwnerName').value || '').trim();
      var pet = (document.getElementById('pmPetName').value || '').trim();
      var email = (document.getElementById('pmOwnerEmail').value || '').trim();
      var recipe = document.getElementById('pmRecipeSelect').value;
      if (!owner || !pet || email.indexOf('@') === -1) {
        status.hidden = false;
        status.textContent = "Please enter your name, your dog's name, and email address so our nutritionists can pack your fresh starter box.";
        return;
      }
      var code = 'PM-' + (5100 + ((owner.length * 127 + pet.length * 83 + email.length * 41) % 4500));
      status.hidden = false;
      status.textContent =
        'Starter Box ' + code + ' reserved for ' + pet + ' (' + recipe + '). Chilled insulated dispatch details prepared for ' + owner + '.';
    });
  }
})();
