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
