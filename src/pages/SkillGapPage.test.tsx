import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider } from '../context/AppContext';

vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: 600, height: 240 }}>{children}</div>
    ),
  };
});
import { Toast } from '../components/Toast';
import { defaultState } from '../data/initialData';
import { SkillGapPage } from './SkillGapPage';

const STORAGE_KEY = 'signal_app_state_v2';

function createLocalStorageMock() {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => (key in store ? store[key] : null)),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
  };
}

describe('SkillGapPage integration', () => {
  let storageMock: ReturnType<typeof createLocalStorageMock>;

  beforeEach(() => {
    storageMock = createLocalStorageMock();
    Object.defineProperty(window, 'localStorage', {
      value: storageMock,
      configurable: true,
    });
  });

  it('displays 100% fulfillment and On target for a zero-target skill', () => {
    storageMock.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...defaultState,
        skills: [
          {
            ...defaultState.skills[0],
            id: 'zero-skill',
            name: 'Zero Target Baseline',
            currentLevel: 0,
            targetLevel: 0,
            gap: 0,
            priority: 'Aligned',
          },
        ],
      })
    );

    render(
      <AppProvider>
        <SkillGapPage />
      </AppProvider>
    );

    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('On target')).toBeInTheDocument();
  });

  it('keeps the Add Skill modal open and shows error feedback on duplicate skill submission', () => {
    render(
      <AppProvider>
        <SkillGapPage />
        <Toast />
      </AppProvider>
    );

    fireEvent.click(screen.getByRole('button', { name: /add skill/i }));
    const nameInput = screen.getByPlaceholderText(/FlashAttention/i);
    fireEvent.change(nameInput, { target: { value: '  pytorch & autograd internals  ' } });

    const submitButton = screen.getAllByRole('button', { name: /add skill/i }).pop()!;
    fireEvent.click(submitButton);

    expect(screen.getByText(/already exists in your Skill Matrix/i)).toBeInTheDocument();
    expect(screen.getByText('Add Skill to Matrix')).toBeInTheDocument();
  });
});
