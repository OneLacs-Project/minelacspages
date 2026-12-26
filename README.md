# MineLacs Website

![Website](https://img.shields.io/website?url=https%3A%2F%2Fminelacs.online%2F&up_message=%D0%90%D0%BA%D1%82%D0%B8%D0%B2%D0%B5%D0%BD&down_message=%D0%9D%D0%B5%20%D0%90%D0%BA%D1%82%D0%B8%D0%B2%D0%B5%D0%BD&style=for-the-badge&label=%D0%A1%D0%B0%D0%B9%D1%82&link=https%3A%2F%2Fminelacs.online%2F)

Статический сайт проекта **MineLacs** и лаунчера **OneLauncher**, размещаемый на GitHub Pages.

## Адреса и ресурсы

- Основной сайт (канонический домен из `CNAME`): https://minelacs.online/
- Зеркало GitHub Pages: https://onelacs-project.github.io/minelacspages/
- Страница сборки модов: https://minelacs.online/download/
- Страница OneLauncher: https://minelacs.online/onelauncher/
- Вики проекта: https://wiki.minelacs.online/
- Магазин проекта: https://shop.minelacs.online/
- GitHub организация: https://github.com/OneLacs-Project

## Структура проекта

```text
.
├── index.html          # Главная страница (hero, преимущества, команда с 3D-скинами, FAQ, ссылки)
├── 404.html            # Страница ошибки 404
├── CNAME               # Пользовательский домен для GitHub Pages (minelacs.online)
├── robots.txt          # Инструкции для поисковых роботов
├── sitemap.xml         # Карта сайта
├── site.webmanifest    # Манифест веб-приложения
├── css/
│   ├── style.css       # Общая дизайн-система, темы, сетки и компоненты
│   └── 404.css         # Стили страницы 404
├── js/
│   ├── theme-init.js   # Ранняя инициализация темы и scrollRestoration (без FOUC)
│   ├── common.js       # Общий layout, доступное меню, dropdown, preloader, marquee, reveal
│   ├── github-release.js # Общий клиент GitHub Releases API с кэшем, таймаутом и валидацией URL
│   └── main.js         # Интерактив главной страницы и аватары команды
├── download/           # Страница загрузки сборки (.zip / .mrpack)
├── onelauncher/        # Страница загрузки лаунчера OneLauncher (Windows / Linux)
└── images/             # Оптимизированные PNG/WebP/SVG ассеты
```

## Локальный просмотр

Сборщик не требуется — достаточно любого статического HTTP-сервера:

```bash
python -m http.server 8000
```

После запуска откройте `http://localhost:8000/`.

## Деплой и политика доменов

- Сайт публикуется через **GitHub Pages** из корневой директории репозитория.
- Канонический домен для `CNAME`, `canonical`, Open Graph, JSON-LD, `robots.txt` и `sitemap.xml` — **`minelacs.online`**.
- Все поддомены проекта (включая **Вики** `wiki.minelacs.online` и **Магазин** `shop.minelacs.online`) используют единый домен **`minelacs.online`**.
- При обновлении `lastmod` в `sitemap.xml` актуализируйте дату последнего изменения контента.
- Релизы сборки и лаунчера запрашиваются напрямую из GitHub Releases API (`OneLacs-Project/minelacspages` и `OneLacs-Project/onelauncher`).
