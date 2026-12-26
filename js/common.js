(() => {
    'use strict';

    function safeStorageGet(key) {
        try {
            return localStorage.getItem(key);
        } catch (_) {
            return null;
        }
    }

    function safeStorageSet(key, value) {
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (_) {
            return false;
        }
    }

    function prefersReducedMotion() {
        return typeof window.matchMedia === 'function'
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    function detectPage() {
        const declared = document.body?.dataset?.page;
        if (declared === 'home' || declared === 'download' || declared === 'launcher') {
            return declared;
        }
        const path = window.location.pathname;
        if (/(?:^|\/)download(?:\/|$)/i.test(path)) return 'download';
        if (/(?:^|\/)onelauncher(?:\/|$)/i.test(path)) return 'launcher';
        return 'home';
    }

    function initThemeToggle() {
        const btn = document.getElementById('themeToggle');
        const root = document.documentElement;
        const saved = safeStorageGet('minelacs-theme');
        if (saved === 'dark' || saved === 'light') {
            root.setAttribute('data-theme', saved);
        }
        if (!btn) return;
        btn.addEventListener('click', () => {
            const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            safeStorageSet('minelacs-theme', next);
        });
    }

    function initDropdowns() {
        const dropdowns = Array.from(document.querySelectorAll('.nav__dropdown'));
        if (!dropdowns.length) return;

        function setOpen(dropdown, isOpen) {
            dropdown.classList.toggle('nav__dropdown--open', isOpen);
            const toggle = dropdown.querySelector('.nav__dropdown-toggle');
            if (toggle) toggle.setAttribute('aria-expanded', String(isOpen));
        }

        function closeAll(except) {
            dropdowns.forEach(d => {
                if (d !== except) setOpen(d, false);
            });
        }

        dropdowns.forEach(dropdown => {
            const toggle = dropdown.querySelector('.nav__dropdown-toggle');
            if (toggle) {
                toggle.addEventListener('click', e => {
                    e.preventDefault();
                    e.stopPropagation();
                    const willOpen = !dropdown.classList.contains('nav__dropdown--open');
                    closeAll(dropdown);
                    setOpen(dropdown, willOpen);
                });
            }

            dropdown.querySelectorAll('.dropdown__link').forEach(link => {
                link.addEventListener('click', () => setOpen(dropdown, false));
            });

            dropdown.addEventListener('keydown', e => {
                if (e.key === 'Escape' && dropdown.classList.contains('nav__dropdown--open')) {
                    setOpen(dropdown, false);
                    toggle?.focus();
                }
            });
        });

        document.addEventListener('click', e => {
            if (!e.target.closest('.nav__dropdown')) {
                closeAll(null);
            }
        });
    }

    function initMobileMenu() {
        const burger = document.getElementById('burgerMenu');
        const menu = document.getElementById('mobileMenu');
        const overlay = document.getElementById('mobileOverlay');
        if (!burger || !menu) return;

        const links = Array.from(menu.querySelectorAll('.mobile-menu__link'));

        function isOpen() {
            return menu.classList.contains('mobile-menu--open');
        }

        function setMenuState(open, restoreFocus) {
            menu.classList.toggle('mobile-menu--open', open);
            menu.setAttribute('aria-hidden', String(!open));
            burger.classList.toggle('burger-menu--open', open);
            burger.setAttribute('aria-expanded', String(open));
            document.body.classList.toggle('body--menu-open', open);

            if (open && links.length) {
                links[0].focus();
            } else if (!open && restoreFocus) {
                burger.focus();
            }
        }

        burger.addEventListener('click', () => {
            setMenuState(!isOpen(), isOpen());
        });

        if (overlay) {
            overlay.addEventListener('click', () => setMenuState(false, true));
        }

        links.forEach(link => {
            link.addEventListener('click', () => setMenuState(false, false));
        });

        document.addEventListener('keydown', e => {
            if (!isOpen()) return;

            if (e.key === 'Escape') {
                e.preventDefault();
                setMenuState(false, true);
                return;
            }

            if (e.key === 'Tab') {
                const focusables = [burger, ...links].filter(el => el && el.offsetParent !== null);
                if (!focusables.length) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });

        if (typeof window.matchMedia === 'function') {
            const desktopMq = window.matchMedia('(min-width: 769px)');
            const onDesktop = e => {
                if (e.matches && isOpen()) {
                    setMenuState(false, false);
                }
            };
            if (desktopMq.addEventListener) {
                desktopMq.addEventListener('change', onDesktop);
            } else if (desktopMq.addListener) {
                desktopMq.addListener(onDesktop);
            }
        }
    }

    function setCurrentYear() {
        const el = document.getElementById('currentYear');
        if (el) el.textContent = String(new Date().getFullYear());
    }

    function initPreloader() {
        const loader = document.getElementById('preloader');
        if (!loader) return;

        let hidden = false;
        function hide() {
            if (hidden) return;
            hidden = true;
            const fadeDelay = 250;
            const removeDelay = 750;
            setTimeout(() => loader.classList.add('preloader--hidden'), fadeDelay);
            setTimeout(() => loader.remove(), removeDelay);
        }

        if (document.readyState === 'complete') {
            hide();
        } else {
            window.addEventListener('load', hide, { once: true });
            setTimeout(hide, 4000);
        }
    }

    function initBackToTop() {
        const btn = document.getElementById('backToTop');
        if (!btn) return;
        window.addEventListener('scroll', () => {
            btn.classList.toggle('back-to-top--visible', window.scrollY > 500);
        }, { passive: true });
        btn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    function initScrollReveal() {
        const items = document.querySelectorAll('.reveal');
        if (!items.length) return;

        if (typeof IntersectionObserver === 'undefined') {
            items.forEach(el => el.classList.add('active'));
            return;
        }

        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

        items.forEach(el => observer.observe(el));
    }

    function initInteractiveDots() {
        if (document.querySelector('.dot-bg')) return;
        const canvas = document.createElement('canvas');
        canvas.className = 'dot-bg';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.prepend(canvas);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            canvas.remove();
            return;
        }

        const SPACING = 18;
        const BASE_RADIUS = 0.65;
        const MAX_CURSOR_RADIUS = 2.2;
        const MAX_OUTLINE_RADIUS = 2.65;
        const CURSOR_INFLUENCE = 140;
        const PEAK_OFFSET = 6;
        const OUTLINE_FALLOFF = 30;
        const WAVE_FEATHER = 120;
        const CURSOR_SPEED = 24;
        const STRENGTH_SPEED = 14;
        const BOX_IN_SPEED = 10;
        const SPREAD_SPEED = 4.2;
        const FADE_OUT_SPEED = 6.5;
        const TAU = Math.PI * 2;

        const TARGET_SELECTOR = [
            '.hero__btn',
            '.back-to-top',
            '.team-card',
            '.link-card',
            '.faq-item',
            '.faq-support',
            '.feature-card',
            '.install-step',
            '.release-card',
            '.launcher-tip',
            '.error-page__btn',
        ].join(', ');

        let width = 0;
        let height = 0;
        let dpr = 1;
        let rafId = null;
        let lastFrameTime = 0;

        let targetX = -9999;
        let targetY = -9999;
        let curX = -9999;
        let curY = -9999;
        let targetStrength = 0;
        let curStrength = 0;

        let hoveredEl = null;
        let hoveredRadius = 0;
        let curBox = null;
        let targetBox = null;
        let boxStrength = 0;
        let targetBoxStrength = 0;
        let spreadProgress = 0;
        let targetSpread = 0;
        let originRelX = 0;
        let originRelY = 0;

        let lastScrollY = window.scrollY;
        let pointerDirty = false;
        let scrollDirty = false;
        let needsDraw = true;
        let palette = null;
        let basePattern = null;

        function readBox(el, cachedRadius) {
            if (!el || !el.isConnected) return null;
            const r = el.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) return null;
            const rawRadius = typeof cachedRadius === 'number'
                ? cachedRadius
                : (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0);
            return {
                x: r.left,
                y: r.top,
                w: r.width,
                h: r.height,
                r: Math.min(rawRadius, r.width * 0.5, r.height * 0.5),
            };
        }

        function getPalette() {
            const isLight = document.documentElement.getAttribute('data-theme') === 'light';
            return isLight
                ? { rgb: '20, 20, 22', br: 20, bg: 20, bb: 22, baseAlpha: 0.14, cursorAlpha: 0.30, peakAlpha: 0.58 }
                : { rgb: '255, 255, 255', br: 255, bg: 255, bb: 255, baseAlpha: 0.16, cursorAlpha: 0.34, peakAlpha: 0.68 };
        }

        function rebuildBasePattern() {
            palette = getPalette();
            const tilePx = Math.max(1, Math.round(SPACING * dpr));
            const tile = document.createElement('canvas');
            tile.width = tilePx;
            tile.height = tilePx;
            const tctx = tile.getContext('2d');
            if (!tctx) {
                basePattern = null;
                return;
            }
            const scale = tilePx / SPACING;
            tctx.fillStyle = `rgba(${palette.rgb}, ${palette.baseAlpha})`;
            tctx.beginPath();
            tctx.arc(tilePx * 0.5, tilePx * 0.5, BASE_RADIUS * scale, 0, TAU);
            tctx.fill();

            const pat = ctx.createPattern(tile, 'repeat');
            if (pat && typeof pat.setTransform === 'function' && typeof DOMMatrix === 'function') {
                pat.setTransform(new DOMMatrix().scale(SPACING / tilePx));
            }
            basePattern = pat;
        }

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            rebuildBasePattern();
            needsDraw = true;
            schedule();
        }

        function setHoveredFromPoint(x, y) {
            const topEl = document.elementFromPoint(x, y);
            const match = topEl ? topEl.closest(TARGET_SELECTOR) : null;
            if (match !== hoveredEl) {
                hoveredEl = match;
                if (hoveredEl) {
                    hoveredRadius = parseFloat(getComputedStyle(hoveredEl).borderTopLeftRadius) || 0;
                    const b = readBox(hoveredEl, hoveredRadius);
                    if (b) {
                        targetBox = b;
                        curBox = { ...b };
                        originRelX = x - b.x;
                        originRelY = y - b.y;
                        spreadProgress = 0;
                        targetSpread = 1;
                        boxStrength = Math.max(boxStrength, 0.15);
                        targetBoxStrength = 1;
                    }
                } else {
                    hoveredRadius = 0;
                    targetBoxStrength = 0;
                    targetSpread = 0;
                }
            } else if (hoveredEl) {
                const b = readBox(hoveredEl, hoveredRadius);
                if (b) {
                    targetBox = b;
                    curBox = b;
                    originRelX += ((x - b.x) - originRelX) * 0.12;
                    originRelY += ((y - b.y) - originRelY) * 0.12;
                }
            }
        }

        function draw(now) {
            rafId = null;
            if (document.visibilityState === 'hidden') {
                lastFrameTime = 0;
                return;
            }

            const dt = lastFrameTime > 0
                ? Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001))
                : 1 / 60;
            lastFrameTime = now;

            const scrollY = window.scrollY;
            const scrolled = scrollY !== lastScrollY;

            // Run hit-testing at most once per frame instead of on every mousemove/pointermove
            if ((pointerDirty || scrollDirty || scrolled) && targetX !== -9999 && targetStrength > 0) {
                setHoveredFromPoint(targetX, targetY);
            } else if (hoveredEl) {
                const fresh = readBox(hoveredEl, hoveredRadius);
                if (fresh) {
                    targetBox = fresh;
                    curBox = fresh;
                } else {
                    hoveredEl = null;
                    hoveredRadius = 0;
                    targetBoxStrength = 0;
                    targetSpread = 0;
                }
            } else if (curBox && targetBox && scrolled) {
                const dy = lastScrollY - scrollY;
                curBox.y += dy;
                targetBox.y += dy;
            }
            pointerDirty = false;
            scrollDirty = false;

            const cursorAlphaStep = 1 - Math.exp(-CURSOR_SPEED * dt);
            const strengthStep = 1 - Math.exp(-STRENGTH_SPEED * dt);
            const boxInStep = 1 - Math.exp(-BOX_IN_SPEED * dt);
            const spreadStep = 1 - Math.exp(-SPREAD_SPEED * dt);
            const fadeOutStep = 1 - Math.exp(-FADE_OUT_SPEED * dt);

            if ((curX === -9999 || curStrength < 0.01) && targetX !== -9999) {
                curX = targetX;
                curY = targetY;
            } else {
                curX += (targetX - curX) * cursorAlphaStep;
                curY += (targetY - curY) * cursorAlphaStep;
            }
            curStrength += (targetStrength - curStrength) * strengthStep;

            boxStrength += (targetBoxStrength - boxStrength) * (targetBoxStrength > boxStrength ? boxInStep : fadeOutStep);
            spreadProgress += (targetSpread - spreadProgress) * (targetSpread > spreadProgress ? spreadStep : fadeOutStep);

            const offsetY = -(((scrollY % SPACING) + SPACING) % SPACING);
            const startX = (width % SPACING) * 0.5;
            if (!palette) rebuildBasePattern();
            const { br, bg, bb, baseAlpha, cursorAlpha, peakAlpha } = palette;

            ctx.clearRect(0, 0, width, height);

            // 1. Base dot grid in a single GPU fillRect via cached CanvasPattern
            if (basePattern) {
                const patX = startX - SPACING * 0.5;
                const patY = offsetY - SPACING * 0.5;
                ctx.save();
                ctx.translate(patX, patY);
                ctx.fillStyle = basePattern;
                ctx.fillRect(-patX, -patY, width, height);
                ctx.restore();
            }

            const cols = Math.ceil(width / SPACING) + 2;
            const rows = Math.ceil(height / SPACING) + 2;
            const cursorInfSq = CURSOR_INFLUENCE * CURSOR_INFLUENCE;
            const hasCursor = curStrength > 0.01;
            const hasBox = Boolean(curBox && boxStrength > 0.01 && spreadProgress > 0.005);
            const pad = OUTLINE_FALLOFF + PEAK_OFFSET + 6;

            // 2. Active dots only: cursor swell + organic mycelium outline creeping from cursor
            if (hasCursor || hasBox) {
                let minCol = cols;
                let maxCol = -1;
                let minRow = rows;
                let maxRow = -1;

                if (hasCursor) {
                    minCol = Math.min(minCol, Math.max(0, Math.floor((curX - CURSOR_INFLUENCE - startX) / SPACING) + 1));
                    maxCol = Math.max(maxCol, Math.min(cols - 1, Math.ceil((curX + CURSOR_INFLUENCE - startX) / SPACING) + 1));
                    minRow = Math.min(minRow, Math.max(0, Math.floor((curY - CURSOR_INFLUENCE - offsetY) / SPACING)));
                    maxRow = Math.max(maxRow, Math.min(rows - 1, Math.ceil((curY + CURSOR_INFLUENCE - offsetY) / SPACING)));
                }
                if (hasBox) {
                    minCol = Math.min(minCol, Math.max(0, Math.floor((curBox.x - pad - startX) / SPACING) + 1));
                    maxCol = Math.max(maxCol, Math.min(cols - 1, Math.ceil((curBox.x + curBox.w + pad - startX) / SPACING) + 1));
                    minRow = Math.min(minRow, Math.max(0, Math.floor((curBox.y - pad - offsetY) / SPACING)));
                    maxRow = Math.max(maxRow, Math.min(rows - 1, Math.ceil((curBox.y + curBox.h + pad - offsetY) / SPACING)));
                }

                const isLight = br < 128;
                const seedX = hasBox ? curBox.x + originRelX : 0;
                const seedY = hasBox ? curBox.y + originRelY : 0;
                const boxHw = hasBox ? curBox.w * 0.5 : 0;
                const boxHh = hasBox ? curBox.h * 0.5 : 0;
                const boxCx = hasBox ? curBox.x + boxHw : 0;
                const boxCy = hasBox ? curBox.y + boxHh : 0;
                const boxR = hasBox ? Math.min(curBox.r, boxHw, boxHh) : 0;
                const boxInnerW = boxHw - boxR;
                const boxInnerH = boxHh - boxR;
                const boxMinX = hasBox ? curBox.x - pad : 0;
                const boxMaxX = hasBox ? curBox.x + curBox.w + pad : 0;
                const boxMinY = hasBox ? curBox.y - pad : 0;
                const boxMaxY = hasBox ? curBox.y + curBox.h + pad : 0;
                const maxSpan = hasBox ? Math.sqrt(curBox.w * curBox.w + curBox.h * curBox.h) + pad + WAVE_FEATHER * 0.6 : 1;
                const invMaxSpan = 1 / maxSpan;
                const invGradSpan = 1 / Math.max(1, maxSpan * 0.82);
                const waveRadius = spreadProgress * maxSpan;
                const invCursorInf = 1 / CURSOR_INFLUENCE;
                const invFalloff = 1 / OUTLINE_FALLOFF;
                const invWaveFeather = 1 / WAVE_FEATHER;

                for (let r = minRow; r <= maxRow; r++) {
                    const y = r * SPACING + offsetY;
                    const inBoxY = hasBox && y >= boxMinY && y <= boxMaxY;
                    const docY = y + scrollY;

                    for (let c = minCol; c <= maxCol; c++) {
                        const x = startX + (c - 1) * SPACING;

                        let cEased = 0;
                        if (hasCursor) {
                            const dx = x - curX;
                            const dy = y - curY;
                            const d2 = dx * dx + dy * dy;
                            if (d2 < cursorInfSq) {
                                const t = 1 - Math.sqrt(d2) * invCursorInf;
                                cEased = t * t * (3 - 2 * t) * curStrength;
                            }
                        }

                        let oEased = 0;
                        let gradPos = 0.5;
                        if (inBoxY && x >= boxMinX && x <= boxMaxX) {
                            const qx = Math.abs(x - boxCx) - boxInnerW;
                            const qy = Math.abs(y - boxCy) - boxInnerH;
                            const ox = qx > 0 ? qx : 0;
                            const oy = qy > 0 ? qy : 0;
                            const inside = qx > qy ? qx : qy;
                            const dist = Math.sqrt(ox * ox + oy * oy) + (inside < 0 ? inside : 0) - boxR;
                            const dFromPeak = dist >= 0
                                ? Math.abs(dist - PEAK_OFFSET)
                                : Math.abs(dist) + PEAK_OFFSET * 0.7;

                            if (dFromPeak < OUTLINE_FALLOFF) {
                                const t = 1 - dFromPeak * invFalloff;
                                const edgeEase = t * t * (3 - 2 * t);

                                const sdx = x - seedX;
                                const sdy = y - seedY;
                                const seedDist = Math.sqrt(sdx * sdx + sdy * sdy);
                                const organicWarp = Math.sin(x * 0.055 + docY * 0.08) * 26
                                    + Math.cos(docY * 0.065 - x * 0.045) * 18;
                                const wRaw = (waveRadius - (seedDist + organicWarp)) * invWaveFeather;
                                if (wRaw > 0) {
                                    const wClamped = wRaw < 1 ? wRaw : 1;
                                    const waveFactor = wClamped * wClamped * (3 - 2 * wClamped);
                                    const distFade = 0.62 + 0.38 * Math.max(0, 1 - seedDist * invMaxSpan);
                                    const vein = 0.86 + 0.14 * Math.sin(x * 0.12 - docY * 0.09);

                                    oEased = edgeEase * waveFactor * distFade * vein * boxStrength;
                                    gradPos = Math.min(1, seedDist * invGradSpan);
                                }
                            }
                        }

                        if (cEased === 0 && oEased === 0) continue;

                        const radius = Math.max(
                            BASE_RADIUS + (MAX_CURSOR_RADIUS - BASE_RADIUS) * cEased,
                            BASE_RADIUS + (MAX_OUTLINE_RADIUS - BASE_RADIUS) * oEased
                        );
                        const alpha = Math.max(
                            baseAlpha + (cursorAlpha - baseAlpha) * cEased,
                            baseAlpha + (peakAlpha - baseAlpha) * oEased
                        );

                        const colorMix = Math.min(1, oEased * 1.15 + cEased * 0.25);
                        const targetG = isLight
                            ? Math.round(115 + 65 * gradPos)
                            : Math.round(140 + 75 * gradPos);
                        const cr = Math.round(br + (255 - br) * colorMix);
                        const cg = Math.round(bg + (targetG - bg) * colorMix);
                        const cb = Math.round(bb * (1 - colorMix));

                        ctx.clearRect(x - 1.5, y - 1.5, 3, 3);
                        ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(2)})`;
                        ctx.beginPath();
                        ctx.arc(x, y, radius, 0, TAU);
                        ctx.fill();
                    }
                }
            }

            const distSq = (targetX - curX) * (targetX - curX) + (targetY - curY) * (targetY - curY);
            const stillMoving = distSq > 0.09
                || Math.abs(targetStrength - curStrength) > 0.005
                || Math.abs(targetBoxStrength - boxStrength) > 0.005
                || Math.abs(targetSpread - spreadProgress) > 0.004
                || scrolled;
            lastScrollY = scrollY;
            needsDraw = false;

            if (stillMoving) {
                schedule();
            } else {
                lastFrameTime = 0;
            }
        }

        function schedule() {
            if (rafId !== null || document.visibilityState === 'hidden') return;
            rafId = requestAnimationFrame(draw);
        }

        window.addEventListener('resize', resize, { passive: true });
        window.addEventListener('scroll', () => {
            scrollDirty = true;
            needsDraw = true;
            schedule();
        }, { passive: true });

        function onPointerMove(x, y) {
            if (x === targetX && y === targetY && targetStrength === 1) return;
            targetX = x;
            targetY = y;
            targetStrength = 1;
            pointerDirty = true;
            schedule();
        }

        window.addEventListener('mousemove', e => {
            onPointerMove(e.clientX, e.clientY);
        }, { passive: true });

        window.addEventListener('pointermove', e => {
            if (e.pointerType === 'touch') return;
            onPointerMove(e.clientX, e.clientY);
        }, { passive: true });

        document.documentElement.addEventListener('mouseleave', () => {
            targetStrength = 0;
            hoveredEl = null;
            hoveredRadius = 0;
            targetBoxStrength = 0;
            targetSpread = 0;
            schedule();
        });

        window.addEventListener('blur', () => {
            targetStrength = 0;
            hoveredEl = null;
            hoveredRadius = 0;
            targetBoxStrength = 0;
            targetSpread = 0;
            schedule();
        });

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && needsDraw) {
                lastFrameTime = 0;
                schedule();
            }
        });

        if (typeof MutationObserver === 'function') {
            new MutationObserver(() => {
                rebuildBasePattern();
                needsDraw = true;
                schedule();
            }).observe(document.documentElement, {
                attributes: true,
                attributeFilter: ['data-theme'],
            });
        }

        resize();
    }

    function insertLayout() {
        const activePage = detectPage();
        const pathPrefix = activePage === 'home' ? '' : '../';
        const homeHref = activePage === 'home' ? '#hero' : pathPrefix;

        const header = document.getElementById('header');
        if (header) {
            const headerLogoClass = activePage === 'home' ? 'header__logo' : 'header__logo header__logo--visible';
            header.innerHTML = `
                <div class="header__container">
                    <a href="${homeHref}" class="${headerLogoClass}" id="headerLogo" aria-label="MineLacs — на главную">
                        <img src="${pathPrefix}images/logo.png" alt="MineLacs" width="44" height="24">
                    </a>
                    <nav class="header__nav" id="headerNav" aria-label="Основная навигация">
                        <a href="${pathPrefix}onelauncher/" class="nav__item nav__link ${activePage === 'launcher' ? 'nav__link--active' : ''}"${activePage === 'launcher' ? ' aria-current="page"' : ''}>Лаунчер</a>
                        <div class="nav__item nav__dropdown">
                            <div class="nav__dropdown-trigger">
                                <a href="${homeHref}" class="nav__link ${activePage === 'home' ? 'nav__link--active' : ''}"${activePage === 'home' ? ' aria-current="page"' : ''}>Главная</a>
                                <button type="button" class="nav__dropdown-toggle" aria-haspopup="true" aria-expanded="false" aria-controls="homeDropdownMenu" aria-label="Разделы главной страницы">
                                    <svg class="nav__arrow" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>
                                </button>
                            </div>
                            <div class="dropdown__menu" id="homeDropdownMenu">
                                <a href="${activePage === 'home' ? '#why-us' : pathPrefix + '#why-us'}" class="dropdown__link">Почему мы?</a>
                                <a href="${activePage === 'home' ? '#team' : pathPrefix + '#team'}" class="dropdown__link">Команда</a>
                                <a href="${activePage === 'home' ? '#faq' : pathPrefix + '#faq'}" class="dropdown__link">Частые вопросы</a>
                                <a href="${activePage === 'home' ? '#links' : pathPrefix + '#links'}" class="dropdown__link">Наши ссылки</a>
                            </div>
                        </div>
                        <a href="${pathPrefix}download/" class="nav__item nav__link ${activePage === 'download' ? 'nav__link--active' : ''}"${activePage === 'download' ? ' aria-current="page"' : ''}>Сборка</a>
                    </nav>
                    <div class="header__actions">
                        <button type="button" class="theme-toggle" id="themeToggle" aria-label="Переключить тему">
                            <svg class="theme-icon theme-icon--moon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                            </svg>
                            <svg class="theme-icon theme-icon--sun" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <circle cx="12" cy="12" r="5"/>
                                <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                                <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                            </svg>
                        </button>
                        <button type="button" class="burger-menu" id="burgerMenu" aria-label="Открыть меню" aria-expanded="false" aria-controls="mobileMenu">
                            <span></span><span></span><span></span>
                        </button>
                    </div>
                </div>
            `;
        }

        const mobileMenu = document.getElementById('mobileMenu');
        if (mobileMenu) {
            mobileMenu.setAttribute('role', 'dialog');
            mobileMenu.setAttribute('aria-modal', 'true');
            mobileMenu.setAttribute('aria-label', 'Меню навигации');
            mobileMenu.setAttribute('aria-hidden', 'true');
            mobileMenu.innerHTML = `
                <div class="mobile-menu__overlay" id="mobileOverlay"></div>
                <div class="mobile-menu__panel">
                    <nav class="mobile-menu__nav" aria-label="Мобильная навигация">
                        <a href="${homeHref}" class="mobile-menu__link">Главная</a>
                        <a href="${activePage === 'home' ? '#why-us' : pathPrefix + '#why-us'}" class="mobile-menu__link">Почему мы?</a>
                        <a href="${activePage === 'home' ? '#team' : pathPrefix + '#team'}" class="mobile-menu__link">Команда</a>
                        <a href="${activePage === 'home' ? '#faq' : pathPrefix + '#faq'}" class="mobile-menu__link">Частые вопросы</a>
                        <a href="${activePage === 'home' ? '#links' : pathPrefix + '#links'}" class="mobile-menu__link">Наши ссылки</a>
                        <div class="mobile-menu__divider"></div>
                        <a href="${pathPrefix}onelauncher/" class="mobile-menu__link">Лаунчер</a>
                        <a href="${pathPrefix}download/" class="mobile-menu__link">Сборка</a>
                    </nav>
                </div>
            `;
        }

        const footer = document.querySelector('.footer');
        if (footer) {
            footer.innerHTML = `
                <div class="container">
                    <div class="footer__top">
                        <img src="${pathPrefix}images/logo.png" alt="MineLacs" class="footer__logo" width="48" height="26" loading="lazy">
                        <p class="footer__brand"><span class="footer__brand-name">MineLacs</span>, 2023-<span id="currentYear"></span></p>
                    </div>
                    <p class="footer__copyright">© Все права защищены.</p>
                    <p class="footer__disclaimer">Not an official Minecraft product. We are in no way affiliated with or endorsed by Mojang Synergies AB, Microsoft Corporation or other rightsholders.</p>
                </div>
            `;
        }
    }

    window.MineLacs = Object.assign(window.MineLacs || {}, {
        safeStorageGet,
        safeStorageSet,
        prefersReducedMotion,
        initThemeToggle,
        initDropdowns,
        initMobileMenu,
        initPreloader,
        initBackToTop,
        initScrollReveal,
        setCurrentYear,
    });

    insertLayout();
    initInteractiveDots();
})();
