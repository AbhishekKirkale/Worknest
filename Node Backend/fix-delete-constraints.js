require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

async function updateConstraints() {
  try {
    console.log('⏳ Updating database constraints to allow user deletion...');

    // Workspaces
    await pool.query('ALTER TABLE workspaces DROP CONSTRAINT IF EXISTS workspaces_manager_id_fkey');
    await pool.query('ALTER TABLE workspaces ADD CONSTRAINT workspaces_manager_id_fkey FOREIGN KEY (manager_id) REFERENCES users(id) ON DELETE SET NULL');
    
    await pool.query('ALTER TABLE workspaces DROP CONSTRAINT IF EXISTS workspaces_created_by_fkey');
    await pool.query('ALTER TABLE workspaces ADD CONSTRAINT workspaces_created_by_fkey FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL');

    // Projects
    await pool.query('ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_owner_id_fkey');
    await pool.query('ALTER TABLE projects ADD CONSTRAINT projects_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL');

    await pool.query('ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_created_by_fkey');
    await pool.query('ALTER TABLE projects ADD CONSTRAINT projects_created_by_fkey FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL');

    // Tasks
    await pool.query('ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_assigned_to_fkey');
    await pool.query('ALTER TABLE tasks ADD CONSTRAINT tasks_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL');

    await pool.query('ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_created_by_fkey');
    await pool.query('ALTER TABLE tasks ADD CONSTRAINT tasks_created_by_fkey FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL');

    console.log('✅ Constraints updated successfully! Users can now be deleted.');

  } catch (err) {
    console.error('❌ Error updating constraints:', err.message);
  } finally {
    await pool.end();
  }
}

updateConstraints();
