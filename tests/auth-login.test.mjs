import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveClienteIdForTicketCreation } from '../src/Controllers/ticket.controllers.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';

const { comparePassword } = await import('../config/jwt.js');

test('comparePassword returns false when hash is null or missing', async () => {
  assert.equal(await comparePassword('cualquier-password', null), false);
  assert.equal(await comparePassword('cualquier-password', undefined), false);
});

test('resolveClienteIdForTicketCreation auto-selects the only client available', () => {
  const id = resolveClienteIdForTicketCreation({
    rol: 'Admin',
    cliente_id: undefined,
    clientes: [{ cliente_id: 7 }],
  });

  assert.equal(id, 7);
});
