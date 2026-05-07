import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { JournalEntry, JournalTemplate } from '../../types/journal';

interface JournalState {
  entries: JournalEntry[];
  templates: JournalTemplate[];
  isLoading: boolean;
  error: string | null;
}

type JournalAction =
  | { type: 'SET_ENTRIES'; payload: JournalEntry[] }
  | { type: 'ADD_ENTRY'; payload: JournalEntry }
  | { type: 'UPDATE_ENTRY'; payload: JournalEntry }
  | { type: 'DELETE_ENTRY'; payload: string }
  | { type: 'SET_TEMPLATES'; payload: JournalTemplate[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string };

const defaultTemplates: JournalTemplate[] = [
  {
    id: '1',
    name: 'Workout Reflection',
    prompts: [
      'What workout did you complete today?',
      'How did you feel during the workout?',
      'What went well?',
      'What could be improved?',
    ],
    icon: 'barbell',
  },
  {
    id: '2',
    name: 'Progress Check',
    prompts: [
      'What progress have you noticed?',
      'How are you feeling about your fitness journey?',
      'What are your goals for next week?',
    ],
    icon: 'trending-up',
  },
  {
    id: '3',
    name: 'Daily Reflection',
    prompts: [
      'How was your energy today?',
      'What did you eat?',
      'How are you feeling mentally and physically?',
    ],
    icon: 'sunny',
  },
];

const initialState: JournalState = {
  entries: [],
  templates: defaultTemplates,
  isLoading: false,
  error: null,
};

const JournalContext = createContext<{
  state: JournalState;
  dispatch: React.Dispatch<JournalAction>;
} | null>(null);

function journalReducer(state: JournalState, action: JournalAction): JournalState {
  switch (action.type) {
    case 'SET_ENTRIES':
      return { ...state, entries: action.payload };
    case 'ADD_ENTRY':
      return { 
        ...state, 
        entries: [action.payload, ...state.entries].sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        )
      };
    case 'UPDATE_ENTRY':
      return {
        ...state,
        entries: state.entries.map((entry) =>
          entry.id === action.payload.id ? action.payload : entry
        ),
      };
    case 'DELETE_ENTRY':
      return {
        ...state,
        entries: state.entries.filter((entry) => entry.id !== action.payload),
      };
    case 'SET_TEMPLATES':
      return { ...state, templates: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

export function JournalProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(journalReducer, initialState);

  useEffect(() => {
    const loadSavedData = async () => {
      try {
        dispatch({ type: 'SET_LOADING', payload: true });

        const savedEntries = await AsyncStorage.getItem('journal_entries');
        if (savedEntries) {
          dispatch({ type: 'SET_ENTRIES', payload: JSON.parse(savedEntries) });
        }

        const savedTemplates = await AsyncStorage.getItem('journal_templates');
        if (savedTemplates) {
          dispatch({ type: 'SET_TEMPLATES', payload: JSON.parse(savedTemplates) });
        }
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load journal data' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    loadSavedData();
  }, []);

  useEffect(() => {
    const saveData = async () => {
      try {
        await AsyncStorage.setItem('journal_entries', JSON.stringify(state.entries));
        await AsyncStorage.setItem('journal_templates', JSON.stringify(state.templates));
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to save journal data' });
      }
    };

    saveData();
  }, [state.entries, state.templates]);

  return (
    <JournalContext.Provider value={{ state, dispatch }}>
      {children}
    </JournalContext.Provider>
  );
}

export function useJournal() {
  const context = useContext(JournalContext);
  if (!context) {
    throw new Error('useJournal must be used within a JournalProvider');
  }
  return context;
}
