/**
 * GEO replacement for Elementor counter
 * ------------------------
 * Animates numbers when they enter the viewport. Created because AI doesnt read properly Elementors counters and thinks their data is equal to zero
 * 
 * HTML usage:
 * <div class="elementor-widget elementor-widget-counter">
 *    <div class="elementor-counter">
 *        <div class="elementor-counter-number-wrapper">
 *            <span class="elementor-counter-number-prefix"></span>
 *
 *            <span
 *                class="elementor-counter-number scroll-counter"
 *                style="color: #006B34; font-size: 50px; font-family: 'Raleway', sans-serif; font-weight: 400;"
 *                data-target="93633"
 *                data-duration="2000"
 *                data-delay="0"
 *                data-separator="."
 *                data-threshold="0.3"
 *            >93.633</span>
 *
 *            <span class="elementor-counter-number-suffix"></span>
 *        </div>
 *    </div>
 * </div>
 */

(function () {
    'use strict';

    const DEFAULTS = {
        duration: 2000,
        delay: 0,
        separator: '.',
        threshold: 0.3
    };

    /**
     * Formats a number using the specified separator.
     */
    function formatNumber(number, separator) {
        const rounded = Math.round(number);

        return rounded.toString().replace(
            /\B(?=(\d{3})+(?!\d))/g,
            separator
        );
    }

    /**
     * Animates an individual counter.
     */
    function animateCounter(counter) {
        if (counter.dataset.animated === 'true') return;

        counter.dataset.animated = 'true';

        const target = Number(counter.dataset.target);

        if (!Number.isFinite(target)) return;

        const duration = Math.max(
            0,
            Number(counter.dataset.duration) || DEFAULTS.duration
        );

        const delay = Math.max(
            0,
            Number(counter.dataset.delay) || 0
        );

        const separator = counter.dataset.separator ?? DEFAULTS.separator;

        function startAnimation() {
            if (duration === 0) {
                counter.textContent = formatNumber(target, separator);
                return;
            }

            const start = performance.now();

            counter.textContent = formatNumber(0, separator);

            function update(now) {
                const progress = Math.min(
                    (now - start) / duration,
                    1
                );

                // Ease-out cubic
                const eased = 1 - Math.pow(1 - progress, 3);

                counter.textContent = formatNumber(
                    target * eased,
                    separator
                );

                if (progress < 1) {
                    requestAnimationFrame(update);
                } else {
                    counter.textContent = formatNumber(
                        target,
                        separator
                    );
                }
            }

            requestAnimationFrame(update);
        }

        if (delay > 0) {
            setTimeout(startAnimation, delay);
        } else {
            startAnimation();
        }
    }

    /**
     * Initializes all counters on the page.
     */
    function initScrollCounters() {
        const counters = document.querySelectorAll(
            '.scroll-counter[data-target]'
        );

        if (!('IntersectionObserver' in window)) {
            counters.forEach(animateCounter);
            return;
        }

        counters.forEach(function (counter) {
            if (counter.dataset.animated === 'true') return;

            const threshold = Math.min(
                1,
                Math.max(
                    0,
                    Number(counter.dataset.threshold) ||
                    DEFAULTS.threshold
                )
            );

            const observer = new IntersectionObserver(
                function (entries, observer) {
                    entries.forEach(function (entry) {
                        if (entry.isIntersecting) {
                            observer.unobserve(counter);
                            animateCounter(counter);
                        }
                    });
                },
                {
                    threshold: threshold
                }
            );

            observer.observe(counter);
        });
    }

    /**
     * Initialize when the DOM is ready.
     */
    if (document.readyState === 'loading') {
        document.addEventListener(
            'DOMContentLoaded',
            initScrollCounters
        );
    } else {
        initScrollCounters();
    }

})();