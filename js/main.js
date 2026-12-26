(() => {
    'use strict';

    const app = window.MineLacs;
    if (!app) return;

    function initHeaderScroll() {
        const header = document.getElementById('header');
        const hero = document.getElementById('hero');
        if (!header || !hero || typeof IntersectionObserver === 'undefined') return;

        new IntersectionObserver(entries => {
            entries.forEach(entry => {
                header.classList.toggle('header--scrolled', !entry.isIntersecting);
            });
        }, { threshold: 0.15 }).observe(hero);
    }

    function initHeroParallax() {
        const logo = document.querySelector('.hero__logo');
        const slogan = document.querySelector('.hero__slogan');
        const buttons = document.querySelector('.hero__buttons');
        const glow = document.querySelector('.hero__glow');
        const hero = document.getElementById('hero');
        if (!logo || !hero) return;

        let ticking = false;

        function update() {
            const scrollY = window.scrollY;
            const heroHeight = hero.offsetHeight;
            if (!heroHeight) {
                ticking = false;
                return;
            }
            if (scrollY <= heroHeight) {
                const ratio = scrollY / heroHeight;
                logo.style.transform = `translateY(${0.12 * scrollY}px) scale(${1 - 0.1 * ratio})`;
                logo.style.opacity = String(1 - 0.9 * ratio);
                if (slogan) {
                    slogan.style.transform = `translateY(${0.25 * scrollY}px)`;
                    slogan.style.opacity = String(1 - 0.95 * ratio);
                }
                if (buttons) {
                    buttons.style.transform = `translateY(${0.38 * scrollY}px)`;
                    buttons.style.opacity = String(1 - ratio);
                }
                if (glow) {
                    glow.style.transform = `translate(-50%, -50%) scale(${1 + 0.4 * ratio})`;
                    glow.style.opacity = String(1 - 0.7 * ratio);
                }
            }
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(update);
                ticking = true;
            }
        }, { passive: true });
    }

    function initHeroScrollHint() {
        const btn = document.getElementById('heroScrollHint');
        if (!btn) return;
        btn.addEventListener('click', () => {
            const target = document.getElementById('why-us');
            if (!target) return;
            target.scrollIntoView({ behavior: 'smooth' });
        });
    }

    function initFAQ() {
        const items = Array.from(document.querySelectorAll('.faq-item'));

        function openItem(target) {
            items.forEach(other => {
                const isTarget = other === target;
                other.classList.toggle('faq-item--open', isTarget);
                const otherBtn = other.querySelector('.faq-question');
                if (otherBtn) otherBtn.setAttribute('aria-expanded', String(isTarget));
            });
        }

        items.forEach(item => {
            const btn = item.querySelector('.faq-question');
            if (!btn) return;
            btn.addEventListener('click', () => {
                const isOpen = item.classList.contains('faq-item--open');
                if (isOpen) {
                    item.classList.remove('faq-item--open');
                    btn.setAttribute('aria-expanded', 'false');
                } else {
                    openItem(item);
                }
            });
        });

        function openFromHash() {
            const hash = window.location.hash;
            if (!hash || hash.length < 2) return;
            let id = hash.slice(1);
            try {
                id = decodeURIComponent(id);
            } catch (_) {
                return;
            }
            const target = items.find(el => el.id === id);
            if (target) {
                openItem(target);
            }
        }

        openFromHash();
        window.addEventListener('hashchange', openFromHash);
    }

    function initCopyChips() {
        const chips = Array.from(document.querySelectorAll('.copy-chip[data-copy]'));
        if (!chips.length) return;

        let toastEl = null;
        let toastTimer = null;

        function showToast(text) {
            if (!toastEl) {
                toastEl = document.createElement('div');
                toastEl.className = 'copy-toast';
                toastEl.setAttribute('role', 'status');
                toastEl.setAttribute('aria-live', 'polite');
                document.body.appendChild(toastEl);
            }
            toastEl.textContent = `Скопировано: ${text}`;
            toastEl.classList.add('copy-toast--visible');
            if (toastTimer) clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                toastEl.classList.remove('copy-toast--visible');
            }, 1900);
        }

        function copyText(text) {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
            }
            return Promise.resolve(fallbackCopy(text));
        }

        function fallbackCopy(text) {
            const area = document.createElement('textarea');
            area.value = text;
            area.setAttribute('readonly', '');
            area.style.position = 'fixed';
            area.style.top = '-9999px';
            area.style.opacity = '0';
            document.body.appendChild(area);
            area.select();
            try {
                document.execCommand('copy');
            } catch (_) {
                // Ignore copy errors in restricted environments.
            }
            area.remove();
        }

        chips.forEach(chip => {
            let chipTimer = null;
            chip.addEventListener('click', () => {
                const value = chip.dataset.copy;
                if (!value) return;
                copyText(value).then(() => {
                    chip.classList.add('copy-chip--copied');
                    const display = chip.querySelector('.copy-chip__text')?.textContent?.trim() || value;
                    showToast(display);
                    if (chipTimer) clearTimeout(chipTimer);
                    chipTimer = setTimeout(() => {
                        chip.classList.remove('copy-chip--copied');
                    }, 1800);
                });
            });
        });
    }

    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', e => {
                const hash = link.getAttribute('href');
                if (!hash || hash === '#') return;
                let id = hash.slice(1);
                try {
                    id = decodeURIComponent(id);
                } catch (_) {
                    return;
                }
                const target = document.getElementById(id);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }

    function initTeamAvatars() {
        const VALID_NICK = /^[a-zA-Z0-9_]{1,16}$/;
        document.querySelectorAll('.team-card[data-nickname]').forEach(card => {
            const img = card.querySelector('.team-card__avatar');
            if (!img) return;
            const nickname = (card.dataset.nickname || '').trim();
            if (!VALID_NICK.test(nickname)) return;

            let stage = 0;
            img.addEventListener('error', () => {
                stage += 1;
                if (stage === 1) {
                    img.src = `https://mc-heads.net/avatar/${encodeURIComponent(nickname)}/160`;
                } else {
                    const fallback = document.createElement('div');
                    fallback.className = 'team-card__fallback';
                    fallback.setAttribute('role', 'img');
                    fallback.setAttribute('aria-label', `Аватар ${nickname}`);
                    const glyph = document.createElement('span');
                    glyph.setAttribute('aria-hidden', 'true');
                    glyph.textContent = '👤';
                    fallback.appendChild(glyph);
                    img.replaceWith(fallback);
                }
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        app.initPreloader();
        app.initThemeToggle();
        app.initDropdowns();
        initHeaderScroll();
        initHeroParallax();
        initHeroScrollHint();
        app.initMobileMenu();
        app.initScrollReveal();
        initFAQ();
        initCopyChips();
        initSmoothScroll();
        app.initBackToTop();
        app.setCurrentYear();
        initTeamAvatars();
    });
})();
