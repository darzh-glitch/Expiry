import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthContextType } from '../types';
import { requestNotificationPermissions, scheduleExpiryNotifications } from '../utils/notifications';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface StoredUser extends User {
  password: string;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (user) {
      // Request permissions and schedule notifications
      requestNotificationPermissions().then(granted => {
        if (granted) {
          scheduleExpiryNotifications(user.id);
        }
      });
    }
  }, [user]);

  const register = async (username: string, password: string, fullName: string, age: number): Promise<boolean> => {
    const users: StoredUser[] = JSON.parse(localStorage.getItem('users') || '[]');

    if (users.find(u => u.username === username)) {
      return false;
    }

    const newUser: StoredUser = {
      id: crypto.randomUUID(),
      username,
      password,
      fullName,
      age,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    const userWithoutPassword: User = {
      id: newUser.id,
      username: newUser.username,
      fullName: newUser.fullName,
      age: newUser.age,
      createdAt: newUser.createdAt
    };

    setUser(userWithoutPassword);
    localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
    return true;
  };

  const login = async (username: string, password: string): Promise<boolean> => {
    const users: StoredUser[] = JSON.parse(localStorage.getItem('users') || '[]');
    const foundUser = users.find(u => u.username === username && u.password === password);

    if (!foundUser) {
      return false;
    }

    const userWithoutPassword: User = {
      id: foundUser.id,
      username: foundUser.username,
      fullName: foundUser.fullName,
      age: foundUser.age,
      createdAt: foundUser.createdAt
    };

    setUser(userWithoutPassword);
    localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
