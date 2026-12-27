# Подготовка «Живое избранное» для Google Play и других магазинов Android

Приложение уже настроено как полноэкранное PWA с манифестом (`/manifest.webmanifest`), сервис-воркером, офлайн-кэшем, страницей политики конфиденциальности (`/privacy`) и готовыми иконками:
- `public/pwa-192x192.png`
- `public/pwa-512x512.png`
- `public/pwa-maskable-512x512.png`
- `public/apple-touch-icon.png`

Кнопка установки из браузера удалена из интерфейса, чтобы приложение соответствовало требованиям магазинов.

## 1. Публикация веб-версии
1. Опубликуйте проект на постоянном HTTPS-домене.
2. В Firebase Console → **Authentication → Settings → Authorized domains** добавьте итоговый домен (иначе вход через Google не сработает).

## 2. Сборка Android-пакета (TWA)
### Вариант А — PWABuilder (быстрый)
1. Откройте `https://www.pwabuilder.com/` и укажите публичный URL приложения.
2. Перейдите в **Package for stores → Android**.
3. Укажите Package ID (например, `app.yourdomain.livingfavorites`), имя `Живое избранное` и скачайте архив с:
   - `.aab` (для Google Play)
   - `.apk` (для RuStore, AppGallery, Galaxy Store)
   - `signing.keystore` (сохраните ключ в безопасном месте!)
   - `assetlinks.json`

### Вариант Б — Bubblewrap CLI
```bash
npx @bubblewrap/cli init --manifest https://ВАШ_ДОМЕН/manifest.webmanifest
npx @bubblewrap/cli build
```

## 3. Подтверждение домена (`assetlinks.json`)
Чтобы приложение открывалось без адресной строки Chrome:
1. Скопируйте `public/.well-known/assetlinks.json.example` в `public/.well-known/assetlinks.json`.
2. Подставьте ваш `package_name` и **SHA-256** отпечаток сертификата подписи (для Google Play берите из *Play Console → Setup → App signing*).
3. Пересоберите и опубликуйте веб-версию.

## 4. Площадки публикации
- **Google Play**: загрузите `.aab`, укажите ссылку на политику конфиденциальности (`https://ВАШ_ДОМЕН/privacy`), иконку `512×512`, баннер `1024×500`, скриншоты и заполните раздел *Data safety* (хранятся email, имя и личные записи пользователя). Для нового личного аккаунта потребуется закрытое тестирование (12 тестировщиков, 14 дней).
- **RuStore / Huawei AppGallery / Samsung Galaxy Store**: используйте подписанный `.apk` или `.aab` с тем же ключом подписи, добавьте описание и ссылку на `/privacy`. При публикации на RuStore и AppGallery убедитесь, что в Firebase добавлены нужные отпечатки SHA-1 / SHA-256 Android-приложения.
