import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Habit, HabitCompletion, HabitStreak, HabitStats } from '../../types/habits';

interface HabitState {
  habits: Habit[];
  completions: HabitCompletion[];
  streaks: HabitStreak[];
  stats: HabitStats[];
  isLoading: boolean;
  error: string | null;
}

type HabitAction =
  | { type: 'SET_HABITS'; payload: Habit[] }
  | { type: 'ADD_HABIT'; payload: Habit }
  | { type: 'UPDATE_HABIT'; payload: Habit }
  | { type: 'DELETE_HABIT'; payload: string }
  | { type: 'TOGGLE_COMPLETION'; payload: { habitId: string; date: string; notes?: string; mood?: 'great' | 'good' | 'neutral' | 'poor' } }
  | { type: 'SET_COMPLETIONS'; payload: HabitCompletion[] }
  | { type: 'UPDATE_STREAKS'; payload: HabitStreak[] }
  | { type: 'SET_STATS'; payload: HabitStats[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string };

const initialState: HabitState = {
  habits: [],
  completions: [],
  streaks: [],
  stats: [],
  isLoading: false,
  error: null,
};

const HabitContext = createContext<{
  state: HabitState;
  dispatch: React.Dispatch<HabitAction>;
} | null>(null);

function habitReducer(state: HabitState, action: HabitAction): HabitState {
  switch (action.type) {
    case 'SET_HABITS':
      return { ...state, habits: action.payload };
    case 'ADD_HABIT':
      return { ...state, habits: [...state.habits, action.payload] };
    case 'UPDATE_HABIT':
      return {
        ...state,
        habits: state.habits.map((habit) =>
          habit.id === action.payload.id ? action.payload : habit
        ),
      };
    case 'DELETE_HABIT':
      return {
        ...state,
        habits: state.habits.filter((habit) => habit.id !== action.payload),
        completions: state.completions.filter((c) => c.habitId !== action.payload),
        streaks: state.streaks.filter((s) => s.habitId !== action.payload),
        stats: state.stats.filter((s) => s.habitId !== action.payload),
      };
    case 'TOGGLE_COMPLETION': {
      const { habitId, date, notes, mood } = action.payload;
      const existingIndex = state.completions.findIndex(
        (c) => c.habitId === habitId && c.date === date
      );

      let newCompletions: HabitCompletion[];
      if (existingIndex >= 0) {
        newCompletions = state.completions.map((c, i) =>
          i === existingIndex ? { ...c, completed: !c.completed, notes, mood } : c
        );
      } else {
        newCompletions = [
          ...state.completions,
          {
            id: Date.now().toString(),
            habitId,
            date,
            completed: true,
            notes,
            mood,
          },
        ];
      }
      return { ...state, completions: newCompletions };
    }
    case 'SET_COMPLETIONS':
      return { ...state, completions: action.payload };
    case 'UPDATE_STREAKS':
      return { ...state, streaks: action.payload };
    case 'SET_STATS':
      return { ...state, stats: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function HabitProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(habitReducer, initialState);

  useEffect(() => {
    const loadSavedData = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });

        const savedHabits = await AsyncStorage.getItem('habits');
        if (savedHabits) {
          dispatch({ type: 'SET_HABITS', payload: JSON.parse(savedHabits) });
        }

        const savedCompletions = await AsyncStorage.getItem('habit_completions');
        if (savedCompletions) {
          dispatch({ type: 'SET_COMPLETIONS', payload: JSON.parse(savedCompletions) });
        }

        const savedStreaks = await AsyncStorage.getItem('habit_streaks');
        if (savedStreaks) {
          dispatch({ type: 'UPDATE_STREAKS', payload: JSON.parse(savedStreaks) });
        }

        const savedStats = await AsyncStorage.getItem('habit_stats');
        if (savedStats) {
          dispatch({ type: 'SET_STATS', payload: JSON.parse(savedStats) });
        }
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load habit data' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    loadSavedData();
  }, []);

  useEffect(() => {
    const saveData = async () => {
      try {
        await AsyncStorage.setItem('habits', JSON.stringify(state.habits));
        await AsyncStorage.setItem('habit_completions', JSON.stringify(state.completions));
        await AsyncStorage.setItem('habit_streaks', JSON.stringify(state.streaks));
        await AsyncStorage.setItem('habit_stats', JSON.stringify(state.stats));
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to save habit data' });
      }
    };

    saveData();
  }, [state.habits, state.completions, state.streaks, state.stats]);

  return (
    <HabitContext.Provider value={{ state, dispatch }}>
      {children}
    </HabitContext.Provider>
  );
}

export function useHabits() {
  const context = useContext(HabitContext);
  if (!context) {
    throw new Error('useHabits must be used within a HabitProvider');
  }
  return context;
}
