# Pet Adoption

SPA-застосунок для дослідження порід собак, збереження обраних порід, керування оголошеннями про тварин для усиновлення та подання заявок на усиновлення.

**Deployed version:** https://pet-adoption-sigma-six.vercel.app/

---

## Склад команди та зони відповідальності

Команда №5 (3 учасники):

| Учасник | Роль | Слайси FSD та зона відповідальності |
| --- | --- | --- |
| **Діана Слєсарчук** | Team Lead | Каркас проєкту (`app`, router, Pinia, PrimeVue, CI/CD, ESLint, Husky, Commitlint), `shared/ui`, `shared/lib` (`useAsyncState`), `entities/breed` (`breedRepository`, DTO/мапери, `BreedCard`), `widgets/header`, `features/theme-toggle`, `features/toggle-favorite`, `pages/favorites`, `pages/not-found`, автооновлення статусів заявок, дизайн-система та анімації переходів |
| **Сергій Тарнавський** | Frontend Developer | `entities/pet` (типи, `usePetStore` CRUD із persistence, `PetCard`), `features/pet-form` (`PetForm` із VeeValidate + Zod), `pages/pets` (керування оголошеннями, фільтр за статусом, діалоги), `pages/breed-details` (деталі породи та група), рефакторинг FSD-залежностей (`app/App.vue`) та очищення структури проєкту |
| **Артем Поштаренко** | Frontend Developer | `entities/group` (`groupRepository`, DTO/мапери), `pages/catalog` (пошук, фільтр за групою, сортування, пагінація, синхронізація з `route.query`, фото порід), `entities/application`, `features/adoption-form`, `pages/adoption` (форма заявки, dirty-state, navigation guard, відновлення таймерів, скасування заявок при видаленні тварини) |

---

## Предметна область та API

- **Тема:** №5 — Pet Adoption.
- **Зовнішнє API:** [Dog API v2](https://dogapi.dog/docs/api-v2) (`https://dogapi.dog/api/v2`), не потребує API-ключа.
- **Пов'язані server-side сутності:**
    - **Породи** (`/breeds`, `/breeds/:id`) — опис, тривалість життя, вага самців і самок, гіпоалергенність, належність до групи, зображення породи.
    - **Групи порід** (`/groups`) — категорії порід для фільтрації та відображення на сторінці деталей.
- **Особливості роботи з API:**
    - Оскільки Dog API v2 не підтримує пошук і сортування на сервері, `breedRepository.getAllBreeds()` завантажує всі сторінки (`page[number]`, `page[size]`) та кешує результат у пам'яті. Пошук за назвою (з debounce), фільтрація за групою, сортування та пагінація (12 карток на сторінку) виконуються на клієнті із синхронізацією з `route.query`.
    - Тварини для усиновлення та заявки реалізовані як client-owned сутності з повним CRUD у Pinia та збереженням у `localStorage`.

---

## Технологічний стек

- **Core:** Vue 3.5 (`<script setup lang="ts">`), TypeScript (strict mode), Vite 8
- **Роутинг і стан:** Vue Router 5, Pinia 4 + `pinia-plugin-persistedstate`
- **UI та стилізація:** PrimeVue 5 (кастомний пресет на базі Aura), PrimeIcons, Tailwind CSS 4
- **Форми та валідація:** VeeValidate + Zod
- **HTTP:** Axios
- **Якість коду та CI:** ESLint, `vue-tsc`, Husky, Commitlint (Conventional Commits), GitHub Actions

---

## Інструкція запуску
### Вимоги
- Node.js `>= 22.22` (у CI використовується Node.js `24`)
- npm

### Змінні оточення
Змінні оточення не використовуються — базовий URL Dog API v2 (`https://dogapi.dog/api/v2`) налаштований у `src/shared/api/httpClient.ts`, авторизація не потрібна.

### Локальний запуск

```bash
git clone https://github.com/sliesarchukDiana/pet-adoption.git

cd pet-adoption

npm install

npm run dev
```

### Доступні скрипти

| Команда | Призначення |
| --- | --- |
| `npm run dev` | Запуск локального сервера розробки |
| `npm run build` | Перевірка типів (`vue-tsc -b`) та production-збірка |
| `npm run preview` | Локальний перегляд production-збірки |
| `npm run lint` | Перевірка коду за допомогою ESLint |
| `npm run type-check` | Перевірка типів TypeScript (`vue-tsc --noEmit`) |

### Deployment
Застосунок розгорнуто на **Vercel**. Для коректної роботи Vue Router у history mode налаштовано перенаправлення всіх маршрутів на `/index.html` у файлі `vercel.json`.

---

## Архітектура (Feature-Sliced Design)

Проєкт організовано за методологією **FSD** із дотриманням напрямку імпортів зверху вниз та ізоляцією кожного слайсу через публічний API (`index.ts`):

```text
src/
├── app/          # Ініціалізація застосунку, роутер, провайдери (Pinia, PrimeVue), глобальні стилі, App.vue
├── pages/        # Сторінки, прив'язані до маршрутів
│   ├── catalog/        # '/' — каталог порід, пошук, фільтр за групою, сортування, пагінація
│   ├── breed-details/  # '/breeds/:id' — детальна інформація про породу
│   ├── pets/           # '/pets' — CRUD оголошень про тварин, фільтр за статусом
│   ├── adoption/       # '/adoption' — подання, перегляд і скасування заявок на усиновлення
│   ├── favorites/      # '/favorites' — список обраних порід
│   └── not-found/      # '/:pathMatch(.*)*' — сторінка 404
├── widgets/      # Самостійні композиційні блоки
│   └── header/         # AppHeader — навігація, лічильник обраного, перемикач теми, мобільне меню
├── features/     # Користувацькі сценарії з бізнес-цінністю
│   ├── adoption-form/  # Форма заявки на усиновлення + стан незбережених змін (adoptionFormDirty)
│   ├── pet-form/       # Форма створення/редагування тварини з вибором породи
│   ├── toggle-favorite/# Додавання/видалення породи з обраного + toast-сповіщення
│   └── theme-toggle/   # Перемикання світлої/темної теми
├── entities/     # Предметні сутності (API-репозиторії, мапери, моделі, стори, картки)
│   ├── breed/          # breedRepository, DTO → модель, BreedCard
│   ├── group/          # groupRepository, DTO → модель
│   ├── pet/            # usePetStore (CRUD), PetCard
│   └── application/    # useApplicationStore (заявки та імітація розгляду)
└── shared/       # Повторно використовуваний код без прив'язки до предметної області
    ├── api/            # Налаштований екземпляр Axios (httpClient)
    ├── lib/            # Composables: useAsyncState, useDebounce
    └── ui/             # AsyncStateWrapper, EmptyState, ErrorRetry, PageHeader
```

---

## Розподіл Server State та Client/UI State

### Server State
- **Джерело даних:** Dog API v2 (породи та групи порід).
- **Доступ до даних:** ізольований у шарі `entities` через репозиторії (`breedRepository`, `groupRepository`), які використовують спільний `shared/api/httpClient`. Компоненти не викликають Axios напряму.
- **Перетворення даних:** формати API (DTO) перетворюються на внутрішні доменні моделі через мапери (`mapBreedDtoToModel`, `mapGroupDtoToModel`) на рівні `entities/*/api`.
- **Асинхронний стан:** стани `data`, `loading`, `error` та механізм повтору `retry` інкапсульовані в composable `useAsyncState` (із захистом від race conditions). Каталог порід кешується на рівні `breedRepository` без дублювання в Pinia.

### Client/UI State
- Зберігається у **Pinia setup stores** із персистентністю в `localStorage` через `pinia-plugin-persistedstate`:
    - `usePetStore` — власні оголошення про тварин (CRUD, стартові записи, статуси `available` / `reserved` / `adopted`).
    - `useApplicationStore` — заявки на усиновлення, статуси та таймери розгляду.
    - `useFavoritesStore` — обрані породи та їх лічильник.
    - `useThemeStore` — активна тема (`isDark`) та керування класом `.app-dark`.
- **Стан URL:** параметри пошуку, фільтрації, сортування та пагінації синхронізуються з `route.query` (каталог порід і фільтр статусу тварин).
- **Стан форми:** прапорець незбережених змін (`adoptionFormDirty`) використовується navigation guard перед виходом зі сторінки `/adoption`.

---

## Реалізовані розширення

1. **Валідація форм через VeeValidate + Zod** — типізовані схеми валідації для форми тварини (`PetForm.vue`) та форми заявки на усиновлення (`AdoptionApplicationForm.vue`) із повідомленнями біля кожного поля та блокуванням некоректної відправки.
2. **Lazy routes** — динамічне завантаження компонентів усіх сторінок (`() => import(...)`) у `src/app/router/index.ts`.
3. **Navigation guard із `route.meta`** — маршрут `/adoption` має `meta: { confirmOnLeave: true }`; глобальний guard `router.beforeEach` попереджає про незбережені дані форми при спробі переходу.
4. **Анімації переходів через `<Transition>`** — плавна анімація перемикання сторінок (`<Transition name="page" mode="out-in">`) у `src/app/App.vue`.
5. **Темна тема з persistence** — перемикач теми (`ThemeToggle.vue` + `useThemeStore`), узгоджена палітра для PrimeVue і Tailwind CSS та збереження вибору в `localStorage`.
6. **Client-owned workflow життєвого циклу заявок** — подання заявки автоматично переводить тварину у статус `reserved` і запускає асинхронну імітацію розгляду (5–10 с) з переходом у `approved` (`adopted`) або `rejected` (`available`); активні таймери відновлюються після перезавантаження сторінки (`afterHydrate`), а видалення тварини автоматично скасовує її активні заявки.