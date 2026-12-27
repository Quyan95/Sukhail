// Reviews slider (About block)
(function () {
    var root = document.querySelector('.about__reviews');
    if (!root) return;

    var slides = root.querySelectorAll('.about__reviews-text p');
    if (!slides.length) return;

    var counter = root.querySelector('.about__reviews-counter');
    var dotsBox = root.querySelector('.about__reviews-dots');
    var prev = root.querySelector('.about__reviews-prev');
    var next = root.querySelector('.about__reviews-next');
    var current = 0;

    function pad(n) {
        return n < 10 ? '0' + n : String(n);
    }

    // dots
    var dots = [];
    for (var i = 0; i < slides.length; i++) {
        (function (index) {
            var dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'about__reviews-dot';
            dot.setAttribute('aria-label', 'Отзыв ' + (index + 1));
            dot.addEventListener('click', function () {
                show(index);
            });
            dotsBox.appendChild(dot);
            dots.push(dot);
        })(i);
    }

    function show(index) {
        current = (index + slides.length) % slides.length; // loops around
        for (var i = 0; i < slides.length; i++) {
            var active = i === current;
            slides[i].classList.toggle('is-active', active);
            slides[i].setAttribute('aria-hidden', active ? 'false' : 'true');
            dots[i].classList.toggle('is-active', active);
        }
        counter.textContent = pad(current + 1) + ' / ' + pad(slides.length);
    }

    prev.addEventListener('click', function () {
        show(current - 1);
    });
    next.addEventListener('click', function () {
        show(current + 1);
    });

    // swipe on touch screens
    var startX = null;
    root.addEventListener('touchstart', function (e) {
        startX = e.touches[0].clientX;
    }, { passive: true });
    root.addEventListener('touchend', function (e) {
        if (startX === null) return;
        var diff = e.changedTouches[0].clientX - startX;
        if (Math.abs(diff) > 50) show(diff < 0 ? current + 1 : current - 1);
        startX = null;
    });

    show(0);
})();

// Keep the page visible without JavaScript or motion support.
(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || !('IntersectionObserver' in window)) return;

    function countUp(element) {
        const original = element.textContent;
        const goal = parseInt(original, 10);
        if (!Number.isFinite(goal)) return;
        const years = new Intl.PluralRules('ru');
        const start = performance.now() + 290;
        element.setAttribute('aria-label', original);
        function update(now) {
            const t = Math.max(0, (now - start) / 1000);
            if (t >= 1 || reduced.matches) {
                element.textContent = original;
                return;
            }
            const value = Math.floor(goal * (1 - (1 - t) ** 3));
            if (original.endsWith(' лет')) {
                const unit = {one:'год', few:'года', many:'лет'}[years.select(value)];
                element.textContent = value + ' ' + unit;
            } else {
                element.textContent = original.replace(/^\d+/, value);
            }
            requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    const observer = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
            if (!isIntersecting) continue;
            observer.unobserve(target);
            if (reduced.matches) continue;
            if (target.matches('.stats')) {
                target.querySelectorAll('b').forEach(countUp);
            } else {
                target.classList.add('revealed');
            }
        }
    });
    document.querySelectorAll(
        '.stats, h2, .infoblock__items > div, .infoblock__brands, .about__flex > div, ' +
        '.skills__card, .guide li, .contacts__list'
    ).forEach(element => {
        if (element.matches('.skills__card')) {
            element.style.setProperty('--delay', element.matches(':first-child') ? '0ms' :
                element.matches(':last-child') ? '160ms' : '80ms');
        }
        observer.observe(element);
    });
})();

// Prepare a local draft. Only the visitor can send it.
(() => {
    const form = document.querySelector('.callback');
    if (!form) return;
    const [person, phone, time] = form.querySelectorAll('input');
    const draft = form.querySelector('.draft');
    const message = draft.querySelector('p');
    const sms = draft.querySelector('a');
    const status = draft.querySelector('small');
    const recipient = document.querySelector('.contacts__list-phone a').href.slice(4);
    const submit = form.querySelector('[type=submit]');
    form.addEventListener('input', () => {
        phone.setCustomValidity('');
        draft.hidden = true;
        submit.hidden = false;
        sms.removeAttribute('href');
        status.textContent = '';
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        const number = phone.value.trim();
        if (!/^\+?[\d ()-]+$/.test(number) || !/^\d{10,15}$/.test(number.replace(/\D/g, ''))) {
            phone.setCustomValidity('Введите номер телефона из 10–15 цифр.');
            phone.reportValidity();
            return;
        }
        const when = time.value.trim();
        const text = 'Здравствуйте! Меня зовут ' + person.value.trim() +
            '. Перезвоните мне, пожалуйста, по номеру ' + number +
            (when ? '. Удобное время — ' + when : '') + '.';
        message.textContent = text;
        sms.href = 'sms:' + recipient + '?body=' + encodeURIComponent(text);
        draft.hidden = false;
        submit.hidden = true;
        sms.focus();
    });
    draft.querySelector('button').addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(message.textContent);
            status.textContent = 'Текст скопирован. Вставьте его в сообщение и отправьте.';
        } catch {
            status.textContent = 'Выделите текст выше и скопируйте вручную.';
        }
    });
    submit.disabled = false;
})();
