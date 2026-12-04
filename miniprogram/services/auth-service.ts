import { DemoUser } from '../models/index';
import { addDaysKey, todayKey } from '../utils/dates';
import { AuthenticationService } from './interfaces';
import { STORAGE_KEYS, readStorage, removeStorage, writeStorage } from './storage';

function createDemoUser(): DemoUser {
  const joinedKey = addDaysKey(todayKey(), -84);
  return {
    id: 'demo_user_folda',
    name: 'Lin',
    handle: '@lin',
    avatarUrl: '/assets/images/avatar.png',
    joinedAt: `${joinedKey}T09:30:00.000Z`,
    isDemo: true,
  };
}

export class MockAuthenticationService implements AuthenticationService {
  ensureSession(): DemoUser | null {
    if (this.isLoggedOut()) return null;
    const existing = this.getCurrentUser();
    if (existing) return existing;
    return this.signInDemo();
  }

  getCurrentUser(): DemoUser | null {
    return readStorage<DemoUser | null>(STORAGE_KEYS.session, null);
  }

  signInDemo(): DemoUser {
    const existing = this.getCurrentUser();
    const user = existing || createDemoUser();
    writeStorage(STORAGE_KEYS.session, user);
    writeStorage(STORAGE_KEYS.loggedOut, false);
    return user;
  }

  logout(): void {
    removeStorage(STORAGE_KEYS.session);
    writeStorage(STORAGE_KEYS.loggedOut, true);
  }

  isLoggedOut(): boolean {
    return readStorage<boolean>(STORAGE_KEYS.loggedOut, false) === true;
  }
}
