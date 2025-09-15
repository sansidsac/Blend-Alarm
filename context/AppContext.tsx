import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useReducer } from 'react';
import { Alarm, AppState, Group, PunishmentTask, User } from '../types';

type AppAction = 
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_GROUPS'; payload: Group[] }
  | { type: 'ADD_GROUP'; payload: Group }
  | { type: 'SET_ALARMS'; payload: Alarm[] }
  | { type: 'ADD_ALARM'; payload: Alarm }
  | { type: 'UPDATE_ALARM'; payload: Alarm }
  | { type: 'SET_PUNISHMENT'; payload: PunishmentTask | null }
  | { type: 'SET_AUTHENTICATED'; payload: boolean }
  | { type: 'RESET_STATE' };

const initialState: AppState = {
  user: null,
  groups: [],
  alarms: [],
  currentPunishment: null,
  isAuthenticated: false,
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_GROUPS':
      return { ...state, groups: action.payload };
    case 'ADD_GROUP':
      return { ...state, groups: [...state.groups, action.payload] };
    case 'SET_ALARMS':
      return { ...state, alarms: action.payload };
    case 'ADD_ALARM':
      return { ...state, alarms: [...state.alarms, action.payload] };
    case 'UPDATE_ALARM':
      return { 
        ...state, 
        alarms: state.alarms.map(alarm => 
          alarm.id === action.payload.id ? action.payload : alarm
        ) 
      };
    case 'SET_PUNISHMENT':
      return { ...state, currentPunishment: action.payload };
    case 'SET_AUTHENTICATED':
      return { ...state, isAuthenticated: action.payload };
    case 'RESET_STATE':
      return initialState;
    default:
      return state;
  }
};

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  createGroup: (name: string) => Promise<Group>;
  joinGroup: (code: string) => Promise<boolean>;
  createAlarm: (groupId: string, name: string, time: string, days: number[]) => Promise<Alarm>;
  dismissAlarm: (alarmId: string) => Promise<void>;
  startPunishment: (type: PunishmentTask['type']) => Promise<PunishmentTask>;
  completePunishment: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    loadPersistedData();
  }, []);

  const loadPersistedData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const groupsData = await AsyncStorage.getItem('groups');
      const alarmsData = await AsyncStorage.getItem('alarms');
      
      if (userData) {
        const user = JSON.parse(userData);
        dispatch({ type: 'SET_USER', payload: user });
        dispatch({ type: 'SET_AUTHENTICATED', payload: true });
      }
      
      if (groupsData) {
        dispatch({ type: 'SET_GROUPS', payload: JSON.parse(groupsData) });
      }
      
      if (alarmsData) {
        dispatch({ type: 'SET_ALARMS', payload: JSON.parse(alarmsData) });
      }
    } catch (error) {
      console.error('Error loading persisted data:', error);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    // Mock authentication
    const mockUser: User = {
      id: '1',
      name: email.split('@')[0],
      email,
      reliabilityScore: 85,
      punishmentCount: 3,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
    };
    
    await AsyncStorage.setItem('user', JSON.stringify(mockUser));
    dispatch({ type: 'SET_USER', payload: mockUser });
    dispatch({ type: 'SET_AUTHENTICATED', payload: true });
    return true;
  };

  const logout = async (): Promise<void> => {
    await AsyncStorage.multiRemove(['user', 'groups', 'alarms']);
    dispatch({ type: 'RESET_STATE' });
  };

  const createGroup = async (name: string): Promise<Group> => {
    const group: Group = {
      id: Date.now().toString(),
      name,
      code: Math.random().toString(36).substring(2, 8).toUpperCase(),
      members: state.user ? [state.user] : [],
      createdBy: state.user?.id || '',
      createdAt: new Date(),
    };
    
    const updatedGroups = [...state.groups, group];
    await AsyncStorage.setItem('groups', JSON.stringify(updatedGroups));
    dispatch({ type: 'ADD_GROUP', payload: group });
    return group;
  };

  const joinGroup = async (code: string): Promise<boolean> => {
    // Mock joining a group
    const mockGroup: Group = {
      id: Date.now().toString(),
      name: 'Early Birds',
      code: code.toUpperCase(),
      members: [
        state.user!,
        {
          id: '2',
          name: 'Alice',
          email: 'alice@example.com',
          reliabilityScore: 92,
          punishmentCount: 1,
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice',
        },
        {
          id: '3',
          name: 'Bob',
          email: 'bob@example.com',
          reliabilityScore: 78,
          punishmentCount: 7,
          avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',
        },
      ],
      createdBy: '2',
      createdAt: new Date(Date.now() - 86400000), // Yesterday
    };
    
    const updatedGroups = [...state.groups, mockGroup];
    await AsyncStorage.setItem('groups', JSON.stringify(updatedGroups));
    dispatch({ type: 'ADD_GROUP', payload: mockGroup });
    return true;
  };

  const createAlarm = async (groupId: string, name: string, time: string, days: number[]): Promise<Alarm> => {
    const alarm: Alarm = {
      id: Date.now().toString(),
      groupId,
      name,
      time,
      days,
      isActive: true,
      createdAt: new Date(),
    };
    
    const updatedAlarms = [...state.alarms, alarm];
    await AsyncStorage.setItem('alarms', JSON.stringify(updatedAlarms));
    dispatch({ type: 'ADD_ALARM', payload: alarm });
    return alarm;
  };

  const dismissAlarm = async (alarmId: string): Promise<void> => {
    // Mock alarm dismissal logic
    console.log('Dismissing alarm:', alarmId);
  };

  const startPunishment = async (type: PunishmentTask['type']): Promise<PunishmentTask> => {
    const punishment: PunishmentTask = {
      id: Date.now().toString(),
      type,
      difficulty: Math.floor(Math.random() * 3) + 1, // 1-3
      completed: false,
      startedAt: new Date(),
    };
    
    dispatch({ type: 'SET_PUNISHMENT', payload: punishment });
    return punishment;
  };

  const completePunishment = async (): Promise<void> => {
    if (state.currentPunishment) {
      const updatedPunishment = {
        ...state.currentPunishment,
        completed: true,
        completedAt: new Date(),
      };
      
      // Update user punishment count
      if (state.user) {
        const updatedUser = {
          ...state.user,
          punishmentCount: state.user.punishmentCount + 1,
        };
        await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
        dispatch({ type: 'SET_USER', payload: updatedUser });
      }
    }
    
    dispatch({ type: 'SET_PUNISHMENT', payload: null });
  };

  const value: AppContextType = {
    state,
    dispatch,
    login,
    logout,
    createGroup,
    joinGroup,
    createAlarm,
    dismissAlarm,
    startPunishment,
    completePunishment,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};