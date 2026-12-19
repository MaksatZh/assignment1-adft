import { ApiError, type ApiRequest, type Transport } from '../apiClient';
import type { AnalyticsSummary, LoginCredentials, NewProject, NewTask, TaskPatch, TaskStatus, User } from '../contracts';
import { createSeed, type MockDb } from './seed';
import { uid } from '../../lib/format';

/**
 * In-memory REST-сервер. Имитирует сетевую задержку и случайные ошибки,
 * чтобы в интерфейсе можно было увидеть состояния loading / success / error.
 */
export interface MockConfig {
  latencyMs: number;
  failureRate: number; // 0..1
}

export interface MockControl {
  configure(patch: Partial<MockConfig>): void;
  getConfig(): MockConfig;
  reset(): void;
}

type Params = Record<string, string>;
type Handler = (ctx: { params: Params; query: URLSearchParams; body: unknown; user: User | null }) => unknown;

interface Route {
  method: ApiRequest['method'];
  pattern: RegExp;
  keys: string[];
  auth: boolean;
  handler: Handler;
}

const STORAGE_KEY = 'taskflow.mockdb';

export function createMockTransport(
  options: Partial<MockConfig> & { persist?: boolean; random?: () => number } = {},
): { transport: Transport; control: MockControl } {
  const config: MockConfig = { latencyMs: options.latencyMs ?? 500, failureRate: options.failureRate ?? 0 };
  const random = options.random ?? Math.random;
  const persist = options.persist ?? false;

  const load = (): MockDb => {
    if (persist) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw) as MockDb;
      } catch {
        /* повреждённые данные — используем seed */
      }
    }
    return createSeed();
  };
  let db = load();
  const save = () => {
    if (persist) localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  };

  const routes: Route[] = [];
  const route = (method: Route['method'], path: string, handler: Handler, auth = true) => {
    const keys: string[] = [];
    const pattern = new RegExp(
      '^' + path.replace(/:(\w+)/g, (_, k: string) => (keys.push(k), '([^/]+)')) + '$',
    );
    routes.push({ method, pattern, keys, auth, handler });
  };
  const publicUser = (u: MockDb['users'][number]): User => {
    const { password: _password, ...rest } = u;
    void _password;
    return rest;
  };
  const notFound = (what: string) => new ApiError(`${what} не найден(а)`, 404);

  // ---------- auth ----------
  route(
    'POST',
    '/auth/login',
    ({ body }) => {
      const { email, password } = body as LoginCredentials;
      const user = db.users.find((u) => u.email === email.trim().toLowerCase() && u.password === password);
      if (!user) throw new ApiError('Неверный email или пароль', 401);
      const token = uid('tok');
      db.sessions[token] = user.id;
      save();
      return { token, user: publicUser(user) };
    },
    false,
  );
  route('GET', '/auth/me', ({ user }) => user);
  route('PATCH', '/users/me', ({ user, body }) => {
    const target = db.users.find((u) => u.id === user!.id)!;
    const { name } = body as { name?: string };
    if (name !== undefined) {
      if (!name.trim()) throw new ApiError('Имя не может быть пустым', 422);
      target.name = name.trim();
    }
    save();
    return publicUser(target);
  });

  // ---------- projects ----------
  route('GET', '/projects', () => db.projects);
  route('POST', '/projects', ({ body }) => {
    const input = body as NewProject;
    if (!input.name?.trim()) throw new ApiError('Название проекта обязательно', 422);
    const project = { ...input, name: input.name.trim(), id: uid('p'), createdAt: new Date().toISOString() };
    db.projects.push(project);
    save();
    return project;
  });
  route('DELETE', '/projects/:id', ({ params }) => {
    if (!db.projects.some((p) => p.id === params.id)) throw notFound('Проект');
    db.projects = db.projects.filter((p) => p.id !== params.id);
    db.tasks = db.tasks.filter((t) => t.projectId !== params.id);
    save();
    return { id: params.id };
  });

  // ---------- tasks ----------
  route('GET', '/tasks', ({ query }) => {
    const projectId = query.get('projectId');
    return projectId ? db.tasks.filter((t) => t.projectId === projectId) : db.tasks;
  });
  route('POST', '/tasks', ({ body }) => {
    const input = body as NewTask;
    if (!input.title?.trim()) throw new ApiError('Название задачи обязательно', 422);
    if (!db.projects.some((p) => p.id === input.projectId)) throw notFound('Проект');
    const task = {
      ...input,
      title: input.title.trim(),
      id: uid('t'),
      status: 'todo' as TaskStatus,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    db.tasks.push(task);
    save();
    return task;
  });
  route('PATCH', '/tasks/:id', ({ params, body }) => {
    const task = db.tasks.find((t) => t.id === params.id);
    if (!task) throw notFound('Задача');
    const patch = body as TaskPatch;
    if (patch.status && patch.status !== task.status) {
      task.completedAt = patch.status === 'done' ? new Date().toISOString() : null;
    }
    Object.assign(task, patch);
    save();
    return task;
  });
  route('DELETE', '/tasks/:id', ({ params }) => {
    if (!db.tasks.some((t) => t.id === params.id)) throw notFound('Задача');
    db.tasks = db.tasks.filter((t) => t.id !== params.id);
    save();
    return { id: params.id };
  });

  // ---------- analytics ----------
  route('GET', '/analytics/summary', (): AnalyticsSummary => {
    const today = new Date(new Date().toDateString()).getTime();
    const byStatus: Record<TaskStatus, number> = { todo: 0, in_progress: 0, done: 0 };
    db.tasks.forEach((t) => byStatus[t.status]++);
    const completedByDay = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today - (6 - i) * 86_400_000);
      const key = d.toDateString();
      return {
        date: d.toISOString(),
        count: db.tasks.filter((t) => t.completedAt && new Date(t.completedAt).toDateString() === key).length,
      };
    });
    return {
      totals: {
        projects: db.projects.length,
        tasks: db.tasks.length,
        done: byStatus.done,
        overdue: db.tasks.filter((t) => t.status !== 'done' && new Date(t.dueDate).getTime() < today).length,
      },
      byStatus,
      byProject: db.projects.map((p) => {
        const tasks = db.tasks.filter((t) => t.projectId === p.id);
        return {
          projectId: p.id,
          name: p.name,
          color: p.color,
          total: tasks.length,
          done: tasks.filter((t) => t.status === 'done').length,
        };
      }),
      completedByDay,
    };
  });

  const transport: Transport = async ({ method, path, body, token }) => {
    await new Promise((r) => setTimeout(r, config.latencyMs * (0.5 + random())));
    const [pathname, search = ''] = path.split('?');
    if (pathname !== '/auth/login' && random() < config.failureRate) {
      throw new ApiError('Сервер временно недоступен (имитация сбоя)', 503);
    }
    for (const r of routes) {
      if (r.method !== method) continue;
      const m = r.pattern.exec(pathname);
      if (!m) continue;
      const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
      let user: User | null = null;
      if (r.auth) {
        const userId = token ? db.sessions[token] : undefined;
        const found = db.users.find((u) => u.id === userId);
        if (!found) throw new ApiError('Требуется авторизация', 401);
        user = publicUser(found);
      }
      // structuredClone — чтобы клиент не мутировал «серверные» данные по ссылке
      return structuredClone(r.handler({ params, query: new URLSearchParams(search), body, user }));
    }
    throw new ApiError(`Маршрут ${method} ${pathname} не найден`, 404);
  };

  const control: MockControl = {
    configure: (patch) => Object.assign(config, patch),
    getConfig: () => ({ ...config }),
    reset: () => {
      db = createSeed();
      save();
    },
  };

  return { transport, control };
}
