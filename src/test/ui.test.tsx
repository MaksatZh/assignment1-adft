import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Dashboard } from '@/features/dashboard';
import { TaskBoard } from '@/features/tasks';
import { AsyncBoundary } from '@/shared/ui';
import { createTestStore, loginAsDemo, renderWithApp } from './utils';

describe('UI', () => {
  it('AsyncBoundary показывает loading, error и данные', () => {
    const onRetry = vi.fn();
    const { rerender } = render(<AsyncBoundary status="loading" error={null}>данные</AsyncBoundary>);
    expect(screen.getByRole('status')).toBeInTheDocument();
    rerender(<AsyncBoundary status="failed" error="Упало" onRetry={onRetry}>данные</AsyncBoundary>);
    fireEvent.click(screen.getByText('Повторить'));
    expect(onRetry).toHaveBeenCalled();
    rerender(<AsyncBoundary status="succeeded" error={null}>данные</AsyncBoundary>);
    expect(screen.getByText('данные')).toBeInTheDocument();
  });

  it('доска задач загружает задачи проекта и двигает карточку', async () => {
    const { store, deps } = createTestStore();
    await loginAsDemo(store);
    renderWithApp(<TaskBoard projectId="p1" />, { store, deps });

    expect(await screen.findByText('Офлайн-режим')).toBeInTheDocument();
    const card = screen.getByTestId('task-t3');
    fireEvent.click(card.querySelector('[aria-label="Вперёд"]')!);
    await vi.waitFor(() => expect(store.getState().tasks.entities.t3.status).toBe('in_progress'));
  });

  it('дашборд показывает ошибку и восстанавливается по кнопке «Повторить»', async () => {
    const { store, deps } = createTestStore();
    await loginAsDemo(store);
    deps.mock!.configure({ failureRate: 1 });
    renderWithApp(<Dashboard />, { store, deps });
    const retry = await screen.findByText('Повторить');
    deps.mock!.configure({ failureRate: 0 });
    fireEvent.click(retry);
    expect(await screen.findByText('Проекты')).toBeInTheDocument();
  });
});
