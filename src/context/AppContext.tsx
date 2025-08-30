import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Project, Distribution, VestingSchedule, StakingPool } from '../types';

interface AppState {
  projects: Project[];
  distributions: Distribution[];
  vestingSchedules: VestingSchedule[];
  stakingPools: StakingPool[];
  currentProject: Project | null;
  isLoading: boolean;
  error: string | null;
}

type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADD_PROJECT'; payload: Project }
  | { type: 'UPDATE_PROJECT'; payload: Project }
  | { type: 'SET_CURRENT_PROJECT'; payload: Project | null }
  | { type: 'ADD_DISTRIBUTION'; payload: Distribution }
  | { type: 'ADD_VESTING_SCHEDULE'; payload: VestingSchedule }
  | { type: 'ADD_STAKING_POOL'; payload: StakingPool };

const initialState: AppState = {
  projects: [],
  distributions: [],
  vestingSchedules: [],
  stakingPools: [],
  currentProject: null,
  isLoading: false,
  error: null,
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'ADD_PROJECT':
      return { ...state, projects: [...state.projects, action.payload] };
    case 'UPDATE_PROJECT':
      return {
        ...state,
        projects: state.projects.map(p =>
          p.projectId === action.payload.projectId ? action.payload : p
        ),
        currentProject: state.currentProject?.projectId === action.payload.projectId 
          ? action.payload 
          : state.currentProject,
      };
    case 'SET_CURRENT_PROJECT':
      return { ...state, currentProject: action.payload };
    case 'ADD_DISTRIBUTION':
      return { ...state, distributions: [...state.distributions, action.payload] };
    case 'ADD_VESTING_SCHEDULE':
      return { ...state, vestingSchedules: [...state.vestingSchedules, action.payload] };
    case 'ADD_STAKING_POOL':
      return { ...state, stakingPools: [...state.stakingPools, action.payload] };
    default:
      return state;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}