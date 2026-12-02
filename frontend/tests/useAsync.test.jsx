import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { useAsync } from '../src/hooks/useAsync.js';

describe('useAsync', () => {
  it('começa carregando e depois entrega os dados', async () => {
    const { result } = renderHook(() => useAsync(() => Promise.resolve('ok')));
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toBe('ok');
  });

  it('expõe o erro', async () => {
    const { result } = renderHook(() => useAsync(() => Promise.reject(new Error('falhou'))));
    await waitFor(() => expect(result.current.error?.message).toBe('falhou'));
    expect(result.current.data).toBeNull();
  });

  it('roda de novo quando a chave muda', async () => {
    const fn = vi.fn((id) => Promise.resolve(`item ${id}`));
    const { result, rerender } = renderHook(({ id }) => useAsync(() => fn(id), id), { initialProps: { id: 1 } });
    await waitFor(() => expect(result.current.data).toBe('item 1'));

    rerender({ id: 2 });
    await waitFor(() => expect(result.current.data).toBe('item 2'));
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('reload busca de novo mantendo os dados antigos enquanto isso', async () => {
    let n = 0;
    const { result } = renderHook(() => useAsync(() => Promise.resolve(++n)));
    await waitFor(() => expect(result.current.data).toBe(1));

    act(() => result.current.reload());
    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBe(1);
    await waitFor(() => expect(result.current.data).toBe(2));
  });
});
