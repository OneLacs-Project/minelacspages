(() => {
    'use strict';

    const app = window.MineLacs || {};
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const ALLOWED_ASSET_HOSTS = new Set([
        'objects.githubusercontent.com',
        'release-assets.githubusercontent.com',
    ]);

    function safeGet(key) {
        if (typeof app.safeStorageGet === 'function') return app.safeStorageGet(key);
        try { return localStorage.getItem(key); } catch (_) { return null; }
    }

    function safeSet(key, value) {
        if (typeof app.safeStorageSet === 'function') return app.safeStorageSet(key, value);
        try { localStorage.setItem(key, value); return true; } catch (_) { return false; }
    }

    function isSafeDownloadUrl(rawUrl, repo) {
        if (typeof rawUrl !== 'string' || !rawUrl) return false;
        try {
            const parsed = new URL(rawUrl);
            if (parsed.protocol !== 'https:') return false;
            const host = parsed.hostname.toLowerCase();
            if (host === 'github.com') {
                const expectedPrefix = `/${String(repo).toLowerCase()}/releases/download/`;
                return parsed.pathname.toLowerCase().startsWith(expectedPrefix);
            }
            return ALLOWED_ASSET_HOSTS.has(host);
        } catch (_) {
            return false;
        }
    }

    function isSafeReleasePageUrl(rawUrl, repo) {
        if (typeof rawUrl !== 'string' || !rawUrl) return false;
        try {
            const parsed = new URL(rawUrl);
            if (parsed.protocol !== 'https:') return false;
            return parsed.hostname.toLowerCase() === 'github.com'
                && parsed.pathname.toLowerCase().startsWith(`/${String(repo).toLowerCase()}/releases/`);
        } catch (_) {
            return false;
        }
    }

    function getExt(name) {
        if (typeof name !== 'string') return '';
        const match = name.match(/(\.[a-zA-Z0-9]+)$/);
        return match ? match[1].toLowerCase() : '';
    }

    function formatSize(bytes) {
        if (!Number.isFinite(bytes) || bytes < 0) return '—';
        if (bytes < 1024) return `${bytes} Б`;
        if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} КБ`;
        if (bytes < 1073741824) return `${(bytes / 1048576).toFixed(1)} МБ`;
        return `${(bytes / 1073741824).toFixed(2)} ГБ`;
    }

    function formatDownloads(count) {
        const safeCount = Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
        const abs = Math.abs(safeCount) % 100;
        const last = abs % 10;
        let word = 'скачиваний';
        if (abs < 11 || abs > 19) {
            if (last === 1) word = 'скачивание';
            else if (last >= 2 && last <= 4) word = 'скачивания';
        }
        return `${safeCount.toLocaleString('ru-RU')} ${word}`;
    }

    function formatDate(iso) {
        if (!iso) return '';
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) return '';
        return date.toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    }

    function createSvg(width, height, attrs, children) {
        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', String(width));
        svg.setAttribute('height', String(height));
        svg.setAttribute('aria-hidden', 'true');
        if (attrs) {
            Object.entries(attrs).forEach(([key, value]) => {
                svg.setAttribute(key, String(value));
            });
        }
        if (Array.isArray(children)) {
            children.forEach(([tag, childAttrs]) => {
                const el = document.createElementNS(SVG_NS, tag);
                Object.entries(childAttrs).forEach(([key, value]) => {
                    el.setAttribute(key, String(value));
                });
                svg.appendChild(el);
            });
        }
        return svg;
    }

    function sanitizeRelease(raw, repo) {
        if (!raw || typeof raw !== 'object') return null;
        const assets = Array.isArray(raw.assets)
            ? raw.assets
                .filter(item => item && typeof item.name === 'string' && isSafeDownloadUrl(item.browser_download_url, repo))
                .map(item => ({
                    name: item.name,
                    size: Number.isFinite(item.size) && item.size >= 0 ? item.size : 0,
                    download_count: Number.isFinite(item.download_count) && item.download_count >= 0 ? item.download_count : 0,
                    browser_download_url: item.browser_download_url,
                }))
            : [];

        return {
            name: typeof raw.name === 'string' ? raw.name : '',
            tag_name: typeof raw.tag_name === 'string' ? raw.tag_name : '',
            published_at: typeof raw.published_at === 'string' ? raw.published_at : '',
            html_url: isSafeReleasePageUrl(raw.html_url, repo)
                ? raw.html_url
                : `https://github.com/${repo}/releases/latest`,
            assets,
        };
    }

    function readCache(cacheKey, repo) {
        try {
            const raw = safeGet(cacheKey);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || !Number.isFinite(parsed.timestamp)) return null;
            const data = sanitizeRelease(parsed.data, repo);
            if (!data) return null;
            return { timestamp: parsed.timestamp, data };
        } catch (_) {
            return null;
        }
    }

    async function fetchLatestRelease({ repo, cacheKey, cacheTtl = 600000, timeoutMs = 10000 }) {
        const cached = readCache(cacheKey, repo);
        if (cached && Date.now() - cached.timestamp < cacheTtl) {
            return { data: cached.data, isStale: false };
        }

        const apiUrl = `https://api.github.com/repos/${repo}/releases/latest`;
        const controller = typeof AbortController === 'function' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

        let freshData = null;
        try {
            const res = await fetch(apiUrl, {
                headers: { Accept: 'application/vnd.github+json' },
                signal: controller ? controller.signal : undefined,
            });
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }
            const json = await res.json();
            freshData = sanitizeRelease(json, repo);
            if (!freshData) {
                throw new Error('Invalid release payload');
            }
        } catch (err) {
            if (cached) {
                return { data: cached.data, isStale: true };
            }
            throw err;
        } finally {
            if (timer !== null) clearTimeout(timer);
        }

        // Persist outside the network try/catch so storage errors never discard fresh API data
        try {
            safeSet(cacheKey, JSON.stringify({ timestamp: Date.now(), data: freshData }));
        } catch (_) {
            // Ignore serialization/quota errors
        }

        return { data: freshData, isStale: false };
    }

    function createEmptyState(message, releaseUrl) {
        const wrap = document.createElement('div');
        wrap.className = 'release-empty';

        const p = document.createElement('p');
        p.textContent = message;
        wrap.appendChild(p);

        if (releaseUrl) {
            const link = document.createElement('a');
            link.href = releaseUrl;
            link.className = 'release-empty__link';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = 'Открыть на GitHub';
            wrap.appendChild(link);
        }
        return wrap;
    }

    window.MineLacs = Object.assign(app, {
        GitHub: {
            isSafeDownloadUrl,
            isSafeReleasePageUrl,
            getExt,
            formatSize,
            formatDownloads,
            formatDate,
            createSvg,
            fetchLatestRelease,
            createEmptyState,
        },
    });
})();
