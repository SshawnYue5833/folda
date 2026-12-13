"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockAuthenticationService = void 0;
// MockAuthenticationService — local-only demo session; no network.
const storage_1 = require("./storage");
const KEY = "folda_session";
class MockAuthenticationService {
    getSession() {
        return (0, storage_1.getJSON)(KEY, null);
    }
    async login() {
        const session = { userId: "demo-user", name: "Folda" };
        (0, storage_1.setJSON)(KEY, session);
        return session;
    }
    logout() {
        (0, storage_1.removeKey)(KEY);
    }
}
exports.MockAuthenticationService = MockAuthenticationService;
