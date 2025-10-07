export interface User {
  id: string;
  username: string;
  fullName: string;
  age: number;
  createdAt: string;
}

export interface Medicine {
  id: string;
  userId: string;
  name: string;
  expiryDate: string;
  qrData: string;
  createdAt: string;
}

export interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string, fullName: string, age: number) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}
