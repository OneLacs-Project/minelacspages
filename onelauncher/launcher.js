(() => {
    'use strict';

    const app = window.MineLacs;
    const gh = app?.GitHub;
    if (!app || !gh) return;

    const GITHUB_REPO = 'OneLacs-Project/onelauncher';
    const CACHE_KEY = 'minelacs-launcher-cache';
    const CACHE_TTL = 600000;

    let isLoading = false;

    function createWindowsIcon() {
        return gh.createSvg(18, 18, { fill: 'currentColor' }, [
            ['path', { d: 'M3 5.548l7.065-.966v6.818H3V5.548zm0 12.904l7.065.966V12.6H3v5.852zm7.865 1.08L21 21V12.6H10.865v6.932zm0-14.064V12.4H21V3L10.865 5.468z' }],
        ]);
    }

    function createLinuxIcon() {
        return gh.createSvg(18, 18, { fill: 'currentColor' }, [
            ['path', { d: 'M12.5 2C10.3 2 8.5 3.8 8.5 6c0 1.4.7 2.6 1.8 3.3-.4.3-.7.7-1 1.1-.5.8-.8 1.7-.9 2.6h-.1c-1.1 0-2.2.4-3.1 1.1-.8.7-1.4 1.6-1.6 2.7-.1.5 0 1 .2 1.5.2.4.5.8.9 1 .4.3.8.4 1.3.5h.4c.3 0 .6 0 .8-.1.4-.1.8-.3 1.1-.5.3-.2.6-.5.8-.8.1-.1.1-.2.2-.3 0 .1.1.1.1.2.2.3.5.6.8.8.3.2.7.4 1.1.5.3.1.5.1.8.1h.4c.5 0 .9-.2 1.3-.5.4-.2.7-.6.9-1 .2-.5.3-1 .2-1.5-.2-1.1-.8-2-1.6-2.7-.9-.7-2-1.1-3.1-1.1h-.1c-.1-.9-.4-1.8-.9-2.6-.3-.4-.6-.8-1-1.1 1.1-.7 1.8-1.9 1.8-3.3 0-2.2-1.8-4-4-4zm-2.3 4c0-1.3 1-2.3 2.3-2.3s2.3 1 2.3 2.3-1 2.3-2.3 2.3-2.3-1-2.3-2.3zm5.7 10.7c.1.3 0 .5-.1.7-.1.2-.3.3-.5.5-.2.1-.5.2-.7.2h-.2c-.2 0-.4 0-.5-.1-.3-.1-.5-.2-.7-.4-.2-.2-.4-.4-.5-.6l-.2-.4-.6 1c-.2.3-.4.5-.7.6-.3.2-.5.3-.8.3h-.2c-.3 0-.5-.1-.7-.2-.2-.2-.4-.3-.5-.5-.1-.2-.2-.4-.1-.7.1-.7.5-1.3 1.1-1.8.6-.5 1.3-.7 2-.7s1.5.2 2 .7c.7.5 1.1 1.1 1.2 1.8z' }],
        ]);
    }

    function createChevronIcon() {
        return gh.createSvg(14, 14, {
            class: 'btn-arrow',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '2.5',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
        }, [
            ['polyline', { points: '6 9 12 15 18 9' }],
        ]);
    }

    function createFileIcon() {
        return gh.createSvg(16, 16, {
            class: 'dropdown-item-icon',
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '2.2',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
        }, [
            ['path', { d: 'M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z' }],
            ['polyline', { points: '14 2 14 8 20 8' }],
        ]);
    }

    function createPlatformBtn({ href, icon, label, size, primary }) {
        const a = document.createElement('a');
        a.href = href;
        a.className = primary ? 'action-btn' : 'action-btn action-btn--secondary';
        a.rel = 'noopener noreferrer';

        a.appendChild(icon);
        a.appendChild(document.createTextNode(label));

        const sizeSpan = document.createElement('span');
        sizeSpan.className = 'action-btn__meta';
        sizeSpan.textContent = size;
        a.appendChild(sizeSpan);
        return a;
    }

    function createLinuxItem(asset, ext, label) {
        const a = document.createElement('a');
        a.href = asset.browser_download_url;
        a.className = 'platform-dropdown__item';
        a.rel = 'noopener noreferrer';

        const titleSpan = document.createElement('span');
        titleSpan.className = 'platform-dropdown__item-title';
        titleSpan.appendChild(createFileIcon());
        titleSpan.appendChild(document.createTextNode(`${ext} (${label})`));

        const sizeSpan = document.createElement('span');
        sizeSpan.className = 'platform-dropdown__item-size';
        sizeSpan.textContent = gh.formatSize(asset.size);

        a.appendChild(titleSpan);
        a.appendChild(sizeSpan);
        return a;
    }

    function bindPlatformDropdown(dropdown, trigger) {
        function setOpen(open) {
            dropdown.classList.toggle('platform-dropdown--open', open);
            trigger.setAttribute('aria-expanded', String(open));
        }

        trigger.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(!dropdown.classList.contains('platform-dropdown--open'));
        });

        dropdown.addEventListener('keydown', e => {
            if (e.key === 'Escape' && dropdown.classList.contains('platform-dropdown--open')) {
                setOpen(false);
                trigger.focus();
            }
        });

        document.addEventListener('click', e => {
            if (!dropdown.contains(e.target)) {
                setOpen(false);
            }
        });
    }

    function renderLauncher(data, isStale) {
        const nameEl = document.getElementById('launcherName');
        const dateEl = document.getElementById('launcherDate');
        const dateText = document.getElementById('launcherDateText');
        const downloadsText = document.getElementById('launcherDownloadsText');
        const staleEl = document.getElementById('launcherStale');
        const container = document.getElementById('launcherButtons');

        if (nameEl) nameEl.textContent = data.name || data.tag_name || 'Последний релиз';
        if (staleEl) staleEl.hidden = !isStale;

        const formattedDate = gh.formatDate(data.published_at);
        if (dateEl && dateText) {
            dateText.textContent = formattedDate;
            dateEl.hidden = !formattedDate;
        }

        const totalDownloads = data.assets.reduce((sum, item) => sum + item.download_count, 0);
        if (downloadsText) {
            downloadsText.textContent = gh.formatDownloads(totalDownloads);
        }

        if (!container) return;
        container.replaceChildren();

        const exeAsset = data.assets.find(a => {
            const lower = a.name.toLowerCase();
            return lower.endsWith('.exe') && !lower.endsWith('.blockmap');
        });
        const debAsset = data.assets.find(a => a.name.toLowerCase().endsWith('.deb'));
        const appImage = data.assets.find(a => a.name.toLowerCase().endsWith('.appimage'));

        if (!exeAsset && !debAsset && !appImage) {
            container.appendChild(gh.createEmptyState(
                'Установочные файлы пока недоступны в последнем релизе.',
                data.html_url
            ));
            return;
        }

        if (exeAsset) {
            container.appendChild(createPlatformBtn({
                href: exeAsset.browser_download_url,
                icon: createWindowsIcon(),
                label: 'Windows',
                size: `.exe · ${gh.formatSize(exeAsset.size)}`,
                primary: true,
            }));
        }

        if (debAsset || appImage) {
            const dropdown = document.createElement('div');
            dropdown.className = 'platform-dropdown';

            const trigger = document.createElement('button');
            trigger.type = 'button';
            trigger.className = 'action-btn action-btn--secondary';
            trigger.setAttribute('aria-haspopup', 'true');
            trigger.setAttribute('aria-expanded', 'false');
            trigger.setAttribute('aria-controls', 'linuxPlatformMenu');
            trigger.appendChild(createLinuxIcon());
            trigger.appendChild(document.createTextNode(' Linux '));
            trigger.appendChild(createChevronIcon());
            dropdown.appendChild(trigger);

            const menuEl = document.createElement('div');
            menuEl.className = 'platform-dropdown__menu';
            menuEl.id = 'linuxPlatformMenu';
            if (debAsset) menuEl.appendChild(createLinuxItem(debAsset, '.deb', 'Ubuntu/Debian'));
            if (appImage) menuEl.appendChild(createLinuxItem(appImage, '.AppImage', 'Портативный'));

            dropdown.appendChild(menuEl);
            bindPlatformDropdown(dropdown, trigger);
            container.appendChild(dropdown);
        }
    }

    async function loadLauncherRelease() {
        if (isLoading) return;
        const elLoading = document.getElementById('launcherLoading');
        const elError = document.getElementById('launcherError');
        const elContent = document.getElementById('launcherContent');
        const retryBtn = document.getElementById('launcherRetry');
        if (!elLoading || !elError || !elContent) return;

        isLoading = true;
        if (retryBtn) retryBtn.disabled = true;
        elError.hidden = true;
        elContent.hidden = true;
        elLoading.hidden = false;

        try {
            const { data, isStale } = await gh.fetchLatestRelease({
                repo: GITHUB_REPO,
                cacheKey: CACHE_KEY,
                cacheTtl: CACHE_TTL,
            });
            renderLauncher(data, isStale);
            elLoading.hidden = true;
            elContent.hidden = false;
        } catch (_) {
            elLoading.hidden = true;
            elError.hidden = false;
        } finally {
            isLoading = false;
            if (retryBtn) retryBtn.disabled = false;
        }
    }

    function initLauncherPage() {
        const retryBtn = document.getElementById('launcherRetry');
        if (retryBtn) {
            retryBtn.addEventListener('click', loadLauncherRelease);
        }
        loadLauncherRelease();
    }

    document.addEventListener('DOMContentLoaded', () => {
        app.initPreloader();
        app.initThemeToggle();
        app.initDropdowns();
        app.initMobileMenu();
        app.initBackToTop();
        app.initScrollReveal();
        app.setCurrentYear();
        initLauncherPage();
    });
})();
