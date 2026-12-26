(() => {
    'use strict';

    const app = window.MineLacs;
    const gh = app?.GitHub;
    if (!app || !gh) return;

    const GITHUB_REPO = 'OneLacs-Project/minelacspages';
    const CACHE_KEY = 'minelacs-release-cache';
    const CACHE_TTL = 600000;
    const IGNORED_EXTENSIONS = new Set([
        '.blockmap', '.sha256', '.sha512', '.md5', '.sig', '.asc', '.yml', '.yaml',
    ]);

    let isLoading = false;

    function createDownloadIcon() {
        return gh.createSvg(18, 18, {
            fill: 'none',
            stroke: 'currentColor',
            'stroke-width': '2',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
        }, [
            ['path', { d: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' }],
            ['polyline', { points: '7 10 12 15 17 10' }],
            ['line', { x1: '12', y1: '15', x2: '12', y2: '3' }],
        ]);
    }

    function createActionBtn(asset, ext, isPrimary) {
        const a = document.createElement('a');
        a.href = asset.browser_download_url;
        a.className = isPrimary ? 'action-btn' : 'action-btn action-btn--secondary';
        a.rel = 'noopener noreferrer';

        const title = {
            '.zip': 'ZIP',
            '.mrpack': 'MRPACK',
        }[ext] || asset.name;

        a.appendChild(createDownloadIcon());
        a.appendChild(document.createTextNode(title));

        const metaSpan = document.createElement('span');
        metaSpan.className = 'action-btn__meta';
        metaSpan.textContent = ext
            ? `${ext} · ${gh.formatSize(asset.size)}`
            : gh.formatSize(asset.size);
        a.appendChild(metaSpan);
        return a;
    }

    function renderRelease(data, isStale) {
        const nameEl = document.getElementById('releaseName');
        const dateEl = document.getElementById('releaseDate');
        const dateText = document.getElementById('releaseDateText');
        const downloadsText = document.getElementById('releaseDownloadsText');
        const staleEl = document.getElementById('releaseStale');
        const container = document.getElementById('releaseDownloadBtns');
        const hintEl = document.getElementById('releaseHint');

        if (nameEl) nameEl.textContent = data.name || data.tag_name || 'Последний релиз';
        if (staleEl) staleEl.hidden = !isStale;

        const formattedDate = gh.formatDate(data.published_at);
        if (dateEl && dateText) {
            dateText.textContent = formattedDate;
            dateEl.hidden = !formattedDate;
        }

        const visibleAssets = data.assets.filter(asset => !IGNORED_EXTENSIONS.has(gh.getExt(asset.name)));
        const totalDownloads = visibleAssets.reduce((sum, item) => sum + item.download_count, 0);
        if (downloadsText) {
            downloadsText.textContent = gh.formatDownloads(totalDownloads);
        }

        if (!container) return;
        container.replaceChildren();

        if (!visibleAssets.length) {
            if (hintEl) hintEl.hidden = true;
            container.appendChild(gh.createEmptyState(
                'Файлы сборки пока недоступны в последнем релизе.',
                data.html_url
            ));
            return;
        }

        const order = { '.mrpack': 0, '.zip': 1 };
        const sorted = visibleAssets
            .slice()
            .sort((a, b) => (order[gh.getExt(a.name)] ?? 2) - (order[gh.getExt(b.name)] ?? 2));

        sorted.forEach((asset, idx) => {
            container.appendChild(createActionBtn(asset, gh.getExt(asset.name), idx === 0));
        });

        if (hintEl) {
            const parts = [];
            if (sorted.some(a => gh.getExt(a.name) === '.mrpack')) {
                parts.push('MRPACK — Modrinth / Prism');
            }
            if (sorted.some(a => gh.getExt(a.name) === '.zip')) {
                parts.push('ZIP — ручная установка');
            }
            hintEl.textContent = parts.join(' · ');
            hintEl.hidden = parts.length === 0;
        }
    }

    async function loadRelease() {
        if (isLoading) return;
        const elLoading = document.getElementById('releaseLoading');
        const elError = document.getElementById('releaseError');
        const elContent = document.getElementById('releaseContent');
        const retryBtn = document.getElementById('retryBtn');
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
            renderRelease(data, isStale);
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

    function initReleasePage() {
        const retryBtn = document.getElementById('retryBtn');
        if (retryBtn) {
            retryBtn.addEventListener('click', loadRelease);
        }
        loadRelease();
    }

    document.addEventListener('DOMContentLoaded', () => {
        app.initPreloader();
        app.initThemeToggle();
        app.initDropdowns();
        app.initMobileMenu();
        app.initBackToTop();
        app.initScrollReveal();
        app.setCurrentYear();
        initReleasePage();
    });
})();
