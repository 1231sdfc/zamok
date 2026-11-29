(function () {
  'use strict';

  var body = document.body;
  var metrikaId = body.getAttribute('data-metrika-id') || '';

  /* ---------- Яндекс.Метрика ---------- */
  function initMetrika() {
    if (!metrikaId) return;
    window.ym = window.ym || function () {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
    window.ym.l = Date.now();
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.appendChild(script);
    window.ym(Number(metrikaId), 'init', {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: true
    });
  }

  function trackGoal(name) {
    if (metrikaId && typeof window.ym === 'function') {
      window.ym(Number(metrikaId), 'reachGoal', name);
    }
  }

  initMetrika();

  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="tel:"]');
    if (link) trackGoal('phone_click');
  });

  /* ---------- Шапка при скролле ---------- */
  var header = document.getElementById('site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Мобильное меню ---------- */
  var menu = document.getElementById('mobile-menu');
  var menuToggle = document.querySelector('.nav-toggle');
  var menuClose = document.querySelector('[data-close-menu]');
  var lastMenuFocus = null;

  function openMenu() {
    if (!menu) return;
    lastMenuFocus = document.activeElement;
    menu.hidden = false;
    body.classList.add('menu-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
    var first = menu.querySelector('a, button');
    if (first) first.focus();
  }

  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    body.classList.remove('menu-open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    if (lastMenuFocus && typeof lastMenuFocus.focus === 'function') lastMenuFocus.focus();
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      if (menu && menu.hidden) openMenu();
      else closeMenu();
    });
  }
  if (menuClose) menuClose.addEventListener('click', closeMenu);
  if (menu) {
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }

  /* ---------- Выпадающие меню ---------- */
  var menuItems = document.querySelectorAll('.nav__item--menu');
  menuItems.forEach(function (item) {
    var button = item.querySelector('.nav__link--btn');
    if (!button) return;
    button.addEventListener('click', function (event) {
      event.stopPropagation();
      var willOpen = !item.classList.contains('is-open');
      menuItems.forEach(function (other) {
        other.classList.remove('is-open');
        var otherButton = other.querySelector('.nav__link--btn');
        if (otherButton) otherButton.setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('is-open', willOpen);
      button.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
  });

  document.addEventListener('click', function (event) {
    if (!event.target.closest('.nav__item--menu')) {
      menuItems.forEach(function (item) {
        item.classList.remove('is-open');
        var button = item.querySelector('.nav__link--btn');
        if (button) button.setAttribute('aria-expanded', 'false');
      });
    }
  });

  /* ---------- Модальное окно ---------- */
  var modal = document.getElementById('lead-modal');
  var lastModalFocus = null;

  function getFocusable(container) {
    return Array.prototype.slice.call(
      container.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter(function (el) {
      return el.offsetParent !== null;
    });
  }

  function openModal(service) {
    if (!modal) return;
    lastModalFocus = document.activeElement;
    modal.hidden = false;
    body.classList.add('modal-open');
    if (service) {
      var select = modal.querySelector('[data-service-select]');
      if (select) {
        Array.prototype.forEach.call(select.options, function (option) {
          if (option.value === service) select.value = service;
        });
      }
    }
    var focusable = getFocusable(modal);
    var firstField = modal.querySelector('input:not([type="hidden"]):not(.hp)');
    if (firstField) firstField.focus();
    else if (focusable[0]) focusable[0].focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    body.classList.remove('modal-open');
    if (lastModalFocus && typeof lastModalFocus.focus === 'function') lastModalFocus.focus();
  }

  document.querySelectorAll('[data-open-modal]').forEach(function (button) {
    button.addEventListener('click', function () {
      openModal(button.getAttribute('data-service') || '');
    });
  });

  if (modal) {
    modal.querySelectorAll('[data-close-modal]').forEach(function (button) {
      button.addEventListener('click', closeModal);
    });
    modal.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeModal();
        return;
      }
      if (event.key !== 'Tab') return;
      var focusable = getFocusable(modal);
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeMenu();
      closeModal();
    }
  });

  /* ---------- Маска телефона ---------- */
  function formatPhone(value) {
    var digits = value.replace(/\D/g, '');
    if (!digits) return '';
    if (digits.charAt(0) === '8') digits = '7' + digits.slice(1);
    if (digits.charAt(0) !== '7') digits = '7' + digits;
    digits = digits.slice(0, 11);
    var result = '+7';
    if (digits.length > 1) result += ' (' + digits.slice(1, 4);
    if (digits.length >= 4) result += ') ' + digits.slice(4, 7);
    if (digits.length >= 7) result += '-' + digits.slice(7, 9);
    if (digits.length >= 9) result += '-' + digits.slice(9, 11);
    return result;
  }

  document.querySelectorAll('input[data-phone]').forEach(function (input) {
    input.addEventListener('focus', function () {
      if (!input.value) input.value = '+7 (';
    });
    input.addEventListener('input', function () {
      input.value = formatPhone(input.value);
      input.classList.remove('is-error');
    });
    input.addEventListener('blur', function () {
      if (input.value === '+7 (' || input.value === '+7') input.value = '';
    });
  });

  /* ---------- Формы заявок ---------- */
  function showStatus(form, type, message) {
    var status = form.querySelector('.form-status');
    if (!status) return;
    status.className = 'form-status is-' + type;
    status.textContent = message;
  }

  function validateForm(form) {
    var phone = form.querySelector('[name="phone"]');
    var consent = form.querySelector('[name="consent"]');
    var honeypot = form.querySelector('[name="company"]');
    var valid = true;

    if (honeypot && honeypot.value) return false;

    if (phone) {
      var digits = phone.value.replace(/\D/g, '');
      if (digits.length !== 11) {
        phone.classList.add('is-error');
        phone.focus();
        valid = false;
      }
    }
    if (consent && !consent.checked) {
      showStatus(form, 'error', 'Подтвердите согласие на обработку персональных данных.');
      valid = false;
    }
    return valid;
  }

  document.querySelectorAll('[data-lead-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var status = form.querySelector('.form-status');
      if (status) {
        status.className = 'form-status';
        status.textContent = '';
      }
      if (!validateForm(form)) return;

      var button = form.querySelector('[type="submit"]');
      var initialText = button ? button.textContent : '';
      if (button) {
        button.disabled = true;
        button.textContent = 'Отправляем...';
      }

      var endpoint = form.getAttribute('action') || '';
      var whatsapp = form.getAttribute('data-whatsapp') || '79509302929';
      var data = new FormData(form);

      function sendToWhatsApp() {
        var parts = ['Заявка с сайта ' + (location.host || '')];
        [['name', 'Имя'], ['phone', 'Телефон'], ['service', 'Услуга']].forEach(function (pair) {
          var value = String(data.get(pair[0]) || '').trim();
          if (value) parts.push(pair[1] + ': ' + value);
        });
        window.open('https://wa.me/' + whatsapp + '?text=' + encodeURIComponent(parts.join('\n')), '_blank', 'noopener');
        showStatus(form, 'success', 'Открыли WhatsApp — нажмите «Отправить» в чате, и мы сразу перезвоним.');
        trackGoal('lead_form');
        form.reset();
      }

      if (!/^https?:\/\//.test(endpoint)) {
        sendToWhatsApp();
        if (button) {
          button.disabled = false;
          button.textContent = initialText;
        }
        return;
      }

      fetch(endpoint, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      })
        .then(function (response) {
          return response.json().catch(function () {
            throw new Error('Сервер вернул некорректный ответ');
          });
        })
        .then(function (json) {
          if (!json || json.ok === false) throw new Error((json && json.message) || 'Ошибка отправки');
          showStatus(form, 'success', json.message || 'Заявка принята. Перезвоним в течение 1 минуты.');
          trackGoal('lead_form');
          form.reset();
        })
        .catch(function () {
          sendToWhatsApp();
        })
        .finally(function () {
          if (button) {
            button.disabled = false;
            button.textContent = initialText;
          }
        });
    });
  });

  /* ---------- Калькулятор ---------- */
  var calculator = document.querySelector('[data-calculator]');
  if (calculator) {
    var services = {
      door: { label: 'Вскрытие двери или квартиры', prices: [1000, 1500, 2500] },
      auto: { label: 'Вскрытие автомобиля', prices: [1000, 1500, 2500] },
      safe: { label: 'Вскрытие сейфа', prices: [1500, 2500, 4000] },
      garage: { label: 'Вскрытие гаража', prices: [1200, 1800, 2800] },
      replacement: { label: 'Замена или установка замка', prices: [1000, 1800, 3000] },
      repair: { label: 'Ремонт замка', prices: [800, 1200, 2000] }
    };
    var serviceSelect = calculator.querySelector('[data-calc-service]');
    var levelSelect = calculator.querySelector('[data-calc-level]');
    var timeSelect = calculator.querySelector('[data-calc-time]');
    var result = calculator.querySelector('[data-calc-result]');
    var resultLabel = calculator.querySelector('[data-calc-label]');
    var cta = calculator.querySelector('[data-calc-cta]');

    function formatMoney(value) {
      return new Intl.NumberFormat('ru-RU').format(Math.round(value / 100) * 100) + ' ₽';
    }

    function updateCalculator() {
      if (!serviceSelect || !levelSelect || !timeSelect || !result) return;
      var service = services[serviceSelect.value] || services.door;
      var level = Number(levelSelect.value) || 0;
      var isNight = timeSelect.value === 'night';
      var base = service.prices[level] || service.prices[0];
      var min = base;
      var max = Math.round((base * (level === 2 ? 1.35 : 1.2)) / 100) * 100;
      if (isNight) {
        min = Math.round((min * 1.2) / 100) * 100;
        max = Math.round((max * 1.2) / 100) * 100;
      }
      result.textContent = formatMoney(min) + ' — ' + formatMoney(max);
      if (resultLabel) resultLabel.textContent = service.label;
      if (cta) cta.setAttribute('data-service', service.label);
    }

    [serviceSelect, levelSelect, timeSelect].forEach(function (select) {
      if (select) select.addEventListener('change', updateCalculator);
    });
    updateCalculator();
  }

  /* ---------- Показ блоков при скролле ---------- */
  var revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealItems.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  /* ---------- Cookie ---------- */
  var cookieBanner = document.getElementById('cookie-banner');
  var cookieButton = document.querySelector('[data-cookie-accept]');
  var cookieKey = 'zamok24_cookie_accepted';

  function showCookie() {
    if (!cookieBanner) return;
    try {
      if (localStorage.getItem(cookieKey) === '1') return;
    } catch (error) {
      /* localStorage может быть недоступен */
    }
    cookieBanner.hidden = false;
  }

  if (cookieButton) {
    cookieButton.addEventListener('click', function () {
      try {
        localStorage.setItem(cookieKey, '1');
      } catch (error) {
        /* ignore */
      }
      if (cookieBanner) cookieBanner.hidden = true;
    });
  }
  window.setTimeout(showCookie, 900);

  /* ---------- Активный пункт меню ---------- */
  var current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link[href]').forEach(function (link) {
    var raw = link.getAttribute('href');
    if (raw.indexOf('#') !== -1) return;
    if (raw === current) link.classList.add('is-active');
  });
  document.querySelectorAll('.nav__item--menu').forEach(function (item) {
    var toggle = item.querySelector('.nav__link--btn');
    if (!toggle) return;
    var match = item.querySelector('.nav__dropdown a[href="' + current + '"]');
    if (match) toggle.classList.add('is-active');
  });

  /* ---------- Плавный скролл с учётом шапки ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var id = link.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      var top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: top, behavior: 'smooth' });
      history.replaceState(null, '', id);
    });
  });

  /* ---------- Отзывы ---------- */
  var reviewsSection = document.querySelector('[data-reviews]');

  if (reviewsSection) {
    var reviewsList = reviewsSection.querySelector('[data-reviews-list]');
    var reviewsEmpty = reviewsSection.querySelector('[data-reviews-empty]');
    var reviewForm = reviewsSection.querySelector('[data-review-form]');
    var reviewOpen = reviewsSection.querySelector('[data-review-open]');
    var reviewCancel = reviewsSection.querySelector('[data-review-cancel]');
    var reviewsEndpoint = reviewsSection.getAttribute('data-endpoint') || 'data/reviews.json';

    function reviewStars(rating) {
      var wrap = document.createElement('div');
      wrap.className = 'review__stars';
      wrap.setAttribute('role', 'img');
      wrap.setAttribute('aria-label', 'Оценка ' + rating + ' из 5');
      for (var i = 0; i < 5; i++) {
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'icon');
        svg.setAttribute('aria-hidden', 'true');
        var use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', '#i-star');
        svg.appendChild(use);
        if (i >= rating) svg.style.opacity = '0.22';
        wrap.appendChild(svg);
      }
      return wrap;
    }

    function reviewInitials(name) {
      return String(name || 'К')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(function (part) { return part.charAt(0).toUpperCase(); })
        .join('');
    }

    function reviewDate(iso) {
      var date = new Date(iso);
      if (isNaN(date.getTime())) return '';
      try {
        return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
      } catch (error) {
        return '';
      }
    }

    function renderReviews(items) {
      if (!reviewsList) return;
      reviewsList.querySelectorAll('.review').forEach(function (node) { node.remove(); });
      if (!items.length) {
        if (reviewsEmpty) reviewsEmpty.hidden = false;
        return;
      }
      if (reviewsEmpty) reviewsEmpty.hidden = true;
      items.forEach(function (item) {
        var rating = Math.max(1, Math.min(5, parseInt(item.rating, 10) || 5));
        var card = document.createElement('article');
        card.className = 'review';

        card.appendChild(reviewStars(rating));

        var text = document.createElement('p');
        text.className = 'review__text';
        text.textContent = '«' + item.text + '»';
        card.appendChild(text);

        var author = document.createElement('div');
        author.className = 'review__author';

        var avatar = document.createElement('span');
        avatar.className = 'review__avatar';
        avatar.textContent = reviewInitials(item.name);

        var meta = document.createElement('span');
        var strong = document.createElement('strong');
        strong.textContent = item.name || 'Клиент';
        meta.appendChild(strong);

        var details = [item.city, item.service].filter(Boolean).join(' · ');
        if (details) {
          var small = document.createElement('small');
          small.textContent = details;
          meta.appendChild(small);
        }

        author.appendChild(avatar);
        author.appendChild(meta);

        var dateText = reviewDate(item.date);
        if (dateText) {
          var date = document.createElement('span');
          date.className = 'review__date';
          date.textContent = dateText;
          author.appendChild(date);
        }

        card.appendChild(author);
        reviewsList.appendChild(card);
      });
    }

    function loadReviews() {
      fetch(reviewsEndpoint + '?action=list', { headers: { Accept: 'application/json' } })
        .then(function (response) {
          if (!response.ok) throw new Error('bad response');
          return response.json();
        })
        .then(function (json) {
          if (!json || json.ok === false) throw new Error('bad payload');
          renderReviews(json.reviews || []);
          if (reviewOpen) reviewOpen.hidden = !json.enabled;
          if (!json.enabled && reviewForm) reviewForm.hidden = true;
        })
        .catch(function () {
          if (reviewOpen) reviewOpen.hidden = true;
        });
    }

    if (reviewOpen && reviewForm) {
      reviewOpen.addEventListener('click', function () {
        reviewForm.hidden = false;
        reviewForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        var first = reviewForm.querySelector('[name="name"]');
        if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 350);
      });
    }

    if (reviewCancel && reviewForm) {
      reviewCancel.addEventListener('click', function () {
        reviewForm.hidden = true;
        var status = reviewForm.querySelector('.form-status');
        if (status) {
          status.className = 'form-status';
          status.textContent = '';
        }
      });
    }

    if (reviewForm) {
      reviewForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var status = reviewForm.querySelector('.form-status');
        var button = reviewForm.querySelector('[type="submit"]');
        var rating = reviewForm.querySelector('input[name="rating"]:checked');
        var data = {
          name: reviewForm.querySelector('[name="name"]').value.trim(),
          city: reviewForm.querySelector('[name="city"]').value.trim(),
          service: reviewForm.querySelector('[name="service"]').value,
          rating: rating ? Number(rating.value) : 5,
          text: reviewForm.querySelector('[name="text"]').value.trim(),
          consent: reviewForm.querySelector('[name="consent"]').checked,
          company: reviewForm.querySelector('[name="company"]').value
        };

        function fail(message) {
          if (!status) return;
          status.className = 'form-status is-error';
          status.textContent = message;
        }

        if (data.company) {
          if (status) {
            status.className = 'form-status is-success';
            status.textContent = 'Спасибо! Отзыв отправлен.';
          }
          reviewForm.reset();
          return;
        }
        if (data.name.length < 2) return fail('Укажите имя — хотя бы 2 символа.');
        if (data.text.length < 20) return fail('Расскажите подробнее: минимум 20 символов.');
        if (!data.consent) return fail('Подтвердите согласие с политикой конфиденциальности.');

        var initialText = button ? button.textContent : '';
        if (button) {
          button.disabled = true;
          button.textContent = 'Отправляем...';
        }
        if (status) {
          status.className = 'form-status';
          status.textContent = '';
        }

        fetch(reviewsEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        })
          .then(function (response) {
            return response.json().catch(function () {
              throw new Error('Сервер вернул некорректный ответ');
            });
          })
          .then(function (json) {
            if (!json || json.ok === false) throw new Error((json && json.message) || 'Не удалось отправить отзыв');
            if (status) {
              status.className = 'form-status is-success';
              status.textContent = json.message || 'Спасибо! Отзыв отправлен.';
            }
            reviewForm.reset();
            loadReviews();
          })
          .catch(function (error) {
            if (status) {
              status.className = 'form-status is-error';
              status.textContent = error.message || 'Не удалось отправить отзыв. Попробуйте позже или позвоните нам.';
            }
          })
          .finally(function () {
            if (button) {
              button.disabled = false;
              button.textContent = initialText;
            }
          });
      });
    }

    loadReviews();
  }
})();
