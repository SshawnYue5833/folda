// MockAuthenticationService — local-only demo session; no network.
import { getJSON, setJSON, removeKey } from "./storage";
import type { AuthenticationService } from "./interfaces";

const KEY = "folda_session";

export class MockAuthenticationService implements AuthenticationService {
  getSession(): { userId: string; name: string } | null {
    return getJSON<{ userId: string; name: string } | null>(KEY, null);
  }

  async login(): Promise<{ userId: string; name: string }> {
    const session = { userId: "demo-user", name: "Folda" };
    setJSON(KEY, session);
    return session;
  }

  logout(): void {
    removeKey(KEY);
  }
}
