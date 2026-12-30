// Script para crear o actualizar un usuario administrador
// Uso:
//   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='...' node create-admin.js
//   node create-admin.js --email admin@example.com --password '...'
//   node create-admin.js admin@example.com '...'

import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import pool from './config/db.js';

dotenv.config();

function readFlag(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1) {
    return undefined;
  }
  return process.argv[index + 1];
}

function printUsage() {
  console.error('Uso:');
  console.error("  ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='tu-password' node create-admin.js");
  console.error("  node create-admin.js --email admin@example.com --password 'tu-password'");
  console.error("  node create-admin.js admin@example.com 'tu-password'");
  console.error('');
  console.error('También puedes definir ADMIN_EMAIL y ADMIN_PASSWORD en el archivo .env.');
}

const positional = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
const correo = (
  readFlag('--email') ||
  readFlag('-e') ||
  process.env.ADMIN_EMAIL ||
  positional[0] ||
  ''
).trim();
const password =
  readFlag('--password') ||
  readFlag('-p') ||
  process.env.ADMIN_PASSWORD ||
  positional[1] ||
  '';

if (!correo || !password) {
  console.error('❌ Faltan ADMIN_EMAIL y/o ADMIN_PASSWORD.');
  printUsage();
  process.exit(1);
}

const adminData = {
  nombre_completo: process.env.ADMIN_NAME || 'Administrador',
  correo,
  telefono: process.env.ADMIN_PHONE || '0000-0000',
  rol: 'Admin',
  password,
  estado: 'activo'
};

async function createAdmin() {
  let connection;
  try {
    connection = await pool.getConnection();

    const [existing] = await connection.query(
      'SELECT usuario_id, correo FROM Usuarios WHERE correo = ?',
      [adminData.correo]
    );

    const password_hash = await bcrypt.hash(adminData.password, 10);

    if (existing.length > 0) {
      console.log('⚠️  El administrador ya existe. Actualizando contraseña...');

      await connection.query(
        'UPDATE Usuarios SET password_hash = ?, estado = ? WHERE correo = ?',
        [password_hash, adminData.estado, adminData.correo]
      );

      console.log('✅ Contraseña del administrador actualizada');
    } else {
      const [result] = await connection.query(
        `INSERT INTO Usuarios (nombre_completo, correo, telefono, rol, password_hash, estado) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [adminData.nombre_completo, adminData.correo, adminData.telefono, adminData.rol, password_hash, adminData.estado]
      );

      console.log('✅ Administrador creado exitosamente');
      console.log('   ID:', result.insertId);
    }

    console.log('\n📝 Acceso:');
    console.log('   Correo:', adminData.correo);
    console.log('   Usa la contraseña definida en ADMIN_PASSWORD o en los argumentos del comando.');
    console.log('\n🔗 Ruta de login:');
    console.log('   POST http://localhost:4000/auth/login');
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exitCode = 1;
  } finally {
    if (connection) connection.release();
    await pool.end();
  }
}

createAdmin();
