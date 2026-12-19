# Структура проекта

## Слои и правило зависимостей

| Слой | Назначение | Может импортировать |
|---|---|---|
| `app/` | Композиционный корень: создание стора, выбор реализаций сервисов (DI), провайдеры, маршрутизация, каркас страницы | pages, features, shared |
| `pages/` | Страница = набор фич под конкретный маршрут. Логики нет | features (только через `index.ts`), shared |
| `features/` | Независимые бизнес-модули | shared; типизированные хуки из `app/hooks` (только типы стора) |
| `shared/` | Инфраструктура без бизнес-логики | ничего из слоёв выше |

Фича не импортирует другую фичу. Связь между фичами идёт через страницу (общий `projectId` из URL)
или через доменные события в `shared/events`.

## Каталог `src/`

```
src/
├── main.tsx                      точка входа
├── styles.css                    глобальные стили, CSS-переменные светлой и тёмной темы
├── app/
│   ├── App.tsx                   создаёт зависимости и роутер
│   ├── AppProviders.tsx          Redux Provider, ThemeProvider, ApiContext, восстановление сессии
│   ├── dependencies.ts           DI: мок-транспорт или fetch-транспорт (VITE_API_URL)
│   ├── store.ts                  makeStore(deps): combineReducers, thunk.extraArgument, listenerMiddleware
│   ├── listenerMiddleware.ts     тип AppStartListening для регистрации подписок фич
│   ├── hooks.ts                  useAppDispatch / useAppSelector
│   ├── ApiContext.tsx            доступ к зависимостям из React-дерева
│   ├── router.tsx                маршруты, RequireAuth, ленивая загрузка дашборда
│   └── layout/AppLayout.tsx      шапка: навигация, колокольчик, меню пользователя, тосты
├── pages/                        DashboardPage, ProjectsPage, ProjectPage, ProfilePage, SettingsPage, LoginPage, NotFoundPage
├── features/
│   ├── auth/                     authSlice (login, restoreSession, logout, updateProfile), useAuth,
│   │                             LoginForm/ProfileForm (presenters), RequireAuth, UserMenu
│   ├── projects/                 projectsSlice (entityAdapter), useProjects, ProjectList/ProjectCard/ProjectForm
│   ├── tasks/                    tasksSlice (оптимистичные обновления), filters.ts (чистая логика),
│   │                             useProjectTasks, TaskBoard/TaskCard/TaskForm/TaskFilterBar
│   ├── dashboard/                dashboardSlice (stale-инвалидация), useDashboard, StatTiles, Charts
│   ├── notifications/            notificationsSlice, listeners.ts (подписки на события), колокольчик, тосты
│   └── settings/                 settingsSlice + listener, настраивающий мок-сервер; форма настроек
├── shared/
│   ├── api/
│   │   ├── contracts.ts          DTO: User, Project, Task, AnalyticsSummary …
│   │   ├── apiClient.ts          интерфейс ApiClient, ApiError, fetch-транспорт
│   │   ├── thunkExtra.ts         тип внедряемых зависимостей, createAppAsyncThunk
│   │   └── mock/                 in-memory REST-сервер с задержкой и имитацией сбоев, seed-данные
│   ├── events/domainEvents.ts    доменные события — контракт общения фич
│   ├── ui/                       Button, Card, Badge, Avatar, Spinner, ErrorState, AsyncBoundary, ThemeContext
│   ├── hooks/                    useDebouncedValue, useClickOutside, useDocumentTitle
│   ├── lib/                      tokenStorage, форматирование дат
│   └── model/requestStatus.ts    единый тип RequestStatus для всех slice'ов
└── test/                         утилиты (изолированный стор), интеграционные и UI-тесты
```

## Внутреннее устройство фичи

![Устройство фичи](diagrams/feature-anatomy.png)

| Папка | Ответственность | Знает о Redux | Знает о HTTP |
|---|---|---|---|
| `api/` | Функции запросов, принимают `ApiClient` | нет | да (через интерфейс) |
| `model/` | Slice, thunk'и, селекторы, чистые функции | да | нет (получает `extra.api`) |
| `hooks/` | Фасад: загрузка при монтировании, мемоизация, колбэки | да | нет |
| `containers/` | Берут данные из хуков и передают в presenters | нет (через хуки) | нет |
| `ui/` | Presenters: разметка, только props и локальное состояние полей | нет | нет |
| `index.ts` | Публичный API | — | — |

## Асинхронный поток данных

![Асинхронный поток](diagrams/async-flow.png)

## REST API (мок)

| Метод | Путь | Описание |
|---|---|---|
| POST | `/auth/login` | вход, возвращает `{ token, user }` |
| GET | `/auth/me` | текущий пользователь по токену |
| PATCH | `/users/me` | изменить имя |
| GET / POST | `/projects` | список / создание проекта |
| DELETE | `/projects/:id` | удалить проект и его задачи |
| GET | `/tasks?projectId=` | задачи проекта |
| POST | `/tasks` | создать задачу |
| PATCH / DELETE | `/tasks/:id` | изменить / удалить задачу |
| GET | `/analytics/summary` | агрегаты для дашборда |
