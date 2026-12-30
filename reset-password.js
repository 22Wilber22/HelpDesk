// Script para resetear la contraseña de un usuario
// Uso:
//   node reset-password.js correo@ejemplo.com nuevaContraseña
//   RESET_EMAIL=correo@ejemplo.com RESET_PASSWORD='...' node reset-password.js

import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import pool from './config/db.js';

dotenv.config();

function printUsage() {
  console.error('Uso:');
  console.error("  node reset-password.js correo@ejemplo.com 'nuevaContraseña'");
  console.error("  RESET_EMAIL=correo@ejemplo.com RESET_PASSWORD='nuevaContraseña' node reset-password.js");
}

const correo = (process.argv[2] || process.env.RESET_EMAIL || '').trim();
const nuevaPassword = process.argv[3] || process.env.RESET_PASSWORD || '';

if (!correo || !nuevaPassword) {
  printUsage();
  process.exit(1);
}

async function resetPassword() {
  let connection;
  try {
    connection = await pool.getConnection();

    const [rows] = await connection.query(
      'SELECT usuario_id, correo, nombre_completo FROM Usuarios WHERE correo = ?',
      [correo]
    );

    if (rows.length === 0) {
      console.error('❌ Usuario no encontrado con el correo:', correo);
      process.exitCode = 1;
      return;
    }

    const user = rows[0];
    console.log('✅ Usuario encontrado:', user.nombre_completo, `(${user.correo})`);

    const password_hash = await bcrypt.hash(nuevaPassword, 10);

    await connection.query(
      'UPDATE Usuarios SET password_hash = ? WHERE correo = ?',
      [password_hash, correo]
    );

    console.log('✅ Contraseña actualizada exitosamente');
    console.log('   Correo:', correo);
    console.log('   Inicia sesión con la nueva contraseña. No se muestra en consola.');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exitCode = 1;
  } finally {
    if (connection) connection.release();
    await pool.end();
  }
}

resetPassword();
