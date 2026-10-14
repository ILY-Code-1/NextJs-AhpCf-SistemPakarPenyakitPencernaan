import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type Unsubscribe,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { getAuthClient } from './client';

export function signIn(email: string, password: string): Promise<UserCredential> {
  return signInWithEmailAndPassword(getAuthClient(), email, password);
}

export function signOutUser(): Promise<void> {
  return signOut(getAuthClient());
}

export function onAuthChange(callback: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(getAuthClient(), callback);
}
