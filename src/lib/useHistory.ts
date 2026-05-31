import { useState, useCallback } from 'react';

interface HistoryState<T> {
  stack: T[];
  index: number;
}

export function useHistory<T>(initialState: T) {
  const [state, setStateInternal] = useState<HistoryState<T>>({
    stack: [initialState],
    index: 0,
  });

  const setState = useCallback((action: T | ((prev: T) => T)) => {
    setStateInternal(prev => {
      const current = prev.stack[prev.index];
      const next = typeof action === 'function' ? (action as (p: T) => T)(current) : action;
      if (JSON.stringify(next) === JSON.stringify(current)) return prev;
      const newStack = prev.stack.slice(0, prev.index + 1);
      newStack.push(next);
      const finalStack = newStack.length > 50 ? newStack.slice(newStack.length - 50) : newStack;
      return { stack: finalStack, index: finalStack.length - 1 };
    });
  }, []);

  const undo = useCallback(() =>
    setStateInternal(p => ({ ...p, index: Math.max(0, p.index - 1) })), []);

  const redo = useCallback(() =>
    setStateInternal(p => ({ ...p, index: Math.min(p.stack.length - 1, p.index + 1) })), []);

  return {
    state: state.stack[state.index],
    setState,
    undo,
    redo,
    canUndo: state.index > 0,
    canRedo: state.index < state.stack.length - 1,
  };
}
