export interface AuthResult {
  success: boolean;
  user?: any;
  error?: string;
}

export interface AuthContextType {
  user: any;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
}

