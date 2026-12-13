"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateId = generateId;
let counter = 0;
function generateId() {
    counter += 1;
    return `${Date.now().toString(36)}-${counter.toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 8)}`;
}
