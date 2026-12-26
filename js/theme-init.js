(() => {
    'use strict';

    if (history.scrollRestoration) {
        history.scrollRestoration = 'manual';
    }

    try {
        const saved = localStorage.getItem('minelacs-theme');
        if (saved === 'dark' || saved === 'light') {
            document.documentElement.setAttribute('data-theme', saved);
        }
    } catch (_) {
        // Storage may be unavailable in restricted browser modes
    }
})();
