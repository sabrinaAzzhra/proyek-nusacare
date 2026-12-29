import { Role, Permission, Scope } from "./role";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  role: Role;
  permissions: Permission[];
  scopes: Scope[];
  profileArea?: string;
  volunteerProfile?: {
    skills: string[];
    experience: string;
    availability: string;
    preferredTasks: string[];
    certifications?: string[];
  };
  isActive: boolean;
}

export interface AuthState {
  user: UserProfile | null;
  role: Role;
  isAuthenticated: boolean;
  isLoading: boolean;
  activeScope?: Scope;
}
