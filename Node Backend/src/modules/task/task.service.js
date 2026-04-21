const pool = require("../../config/db");

// ✅ Create Task (Company Safe)
exports.createTask = async (data, loggedInUser) => {

  const { title, description, project_id, assigned_to, due_date } = data;

  if (!title || !project_id) {
    throw new Error("Title and Project are required");
  }

  // 🔎 Normalize company id
  let companyId = loggedInUser.companyId;

  // 🔐 Ensure project belongs to same company
  const projectCheck = await pool.query(
    "SELECT company_id FROM projects WHERE id = $1",
    [project_id]
  );

  if (projectCheck.rows.length === 0) {
    throw new Error("Project not found");
  }

  const projectCompanyId = projectCheck.rows[0].company_id;

  // 🛡️ If SUPER_ADMIN, allow any project and adopt its company_id
  if (loggedInUser.role === "SUPER_ADMIN") {
    companyId = projectCompanyId;
  }

  if (Number(projectCompanyId) !== Number(companyId)) {
    throw new Error("Project does not belong to your company");
  }

  const result = await pool.query(
    `INSERT INTO tasks
     (title, description, project_id, assigned_to, due_date, created_by, company_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      title,
      description || null,
      project_id,
      assigned_to || null,
      due_date || null,
      loggedInUser.userId,
      companyId
    ]
  );

  return result.rows[0];
};


// ✅ Get Tasks By Project (Company Safe)
exports.getTasksByProject = async (projectId, loggedInUser) => {
  const role = loggedInUser.role?.toUpperCase();

  let query = `
     SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.due_date,
        u.name AS assigned_name
     FROM tasks t
     LEFT JOIN users u ON t.assigned_to = u.id
     WHERE t.project_id = $1`;
     
  const values = [projectId];

  if (role !== "SUPER_ADMIN") {
    query += ` AND t.company_id = $2`;
    values.push(loggedInUser.companyId);
  }

  const result = await pool.query(query, values);
  return result.rows;
};


// ✅ Update Task (Company Safe)
exports.updateTask = async (taskId, data, loggedInUser) => {
  const role = loggedInUser.role?.toUpperCase();
  const { status, priority } = data;

  let query = `
    UPDATE tasks
    SET status = $1,
        priority = $2
    WHERE id = $3`;
  
  const values = [status, priority, taskId];

  if (role === "EMPLOYEE") {
    // Employees can update tasks assigned to them
    query += ` AND assigned_to = $4`;
    values.push(loggedInUser.userId);
  } else if (role !== "SUPER_ADMIN") {
    // Admins/Managers can update tasks in their company
    query += ` AND company_id = $4`;
    values.push(loggedInUser.companyId);
  }

  const result = await pool.query(`${query} RETURNING *`, values);

  if (result.rows.length === 0) {
    throw new Error("Task not found or access denied");
  }

  return result.rows[0];
};


// ✅ Delete Task (Company Safe)
exports.deleteTask = async (taskId, loggedInUser) => {
  const role = loggedInUser.role?.toUpperCase();

  let query = `DELETE FROM tasks WHERE id = $1`;
  const values = [taskId];

  if (role !== "SUPER_ADMIN") {
    query += ` AND company_id = $2`;
    values.push(loggedInUser.companyId);
  }

  const result = await pool.query(`${query} RETURNING *`, values);

  if (result.rows.length === 0) {
    throw new Error("Task not found or access denied");
  }
};


// ✅ Get My Tasks (Company Safe)
exports.getMyTasks = async (loggedInUser) => {
  const role = loggedInUser.role?.toUpperCase();

  let query = `
     SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.due_date,
        p.name AS project_name
     FROM tasks t
     LEFT JOIN projects p ON t.project_id = p.id
     WHERE t.assigned_to = $1`;
     
  const values = [loggedInUser.userId];

  // 🛡️ Security: For non-admins, 'assigned_to' is the master security filter.
  // We only apply company filter for managers/admins to ensure data isolation.
  if (role !== "SUPER_ADMIN" && role !== "EMPLOYEE" && loggedInUser.companyId) {
    query += ` AND t.company_id = $2`;
    values.push(loggedInUser.companyId);
  }

  const result = await pool.query(query, values);
  return result.rows;
};


// ✅ Task Summary (Company Safe / Global for Super Admin)
exports.getTaskSummary = async (loggedInUser) => {
  const role = loggedInUser.role?.toUpperCase();
  
  let query = `
    SELECT
      COUNT(*)::INT AS total,
      COUNT(CASE WHEN status = 'DONE' THEN 1 END)::INT AS completed,
      COUNT(CASE WHEN status = 'IN_PROGRESS' THEN 1 END)::INT AS in_progress,
      COUNT(CASE WHEN status = 'TODO' THEN 1 END)::INT AS todo,
      COUNT(CASE WHEN status != 'DONE' AND due_date < NOW() THEN 1 END)::INT AS overdue
    FROM tasks
    WHERE (is_deleted IS FALSE OR is_deleted IS NULL)`;
     
  const values = [];
  let paramCount = 1;

  // 🛡️ Access Control Logic
  if (role === "EMPLOYEE") {
    // Employees see THEIR OWN statistics (based on assignment)
    query += ` AND assigned_to = $${paramCount++}`;
    values.push(loggedInUser.userId);
  } else if (role !== "SUPER_ADMIN") {
    // Admins/Managers see company-wide analytics
    query += ` AND company_id = $${paramCount++}`;
    values.push(loggedInUser.companyId);
  }

  const result = await pool.query(query, values);
  return result.rows[0];
};

// ✅ Get All Company Tasks (For Admins/Managers)
exports.getAllCompanyTasks = async (loggedInUser) => {
  let query = `
     SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.due_date,
        p.name AS project_name,
        u.name AS assigned_name,
        c.name AS company_name
     FROM tasks t
     LEFT JOIN projects p ON t.project_id = p.id
     LEFT JOIN users u ON t.assigned_to = u.id
     LEFT JOIN companies c ON t.company_id = c.id`;

  const values = [];
  
  // 🛡️ If not SUPER_ADMIN, filter by company_id
  if (loggedInUser.role !== "SUPER_ADMIN") {
    query += ` WHERE t.company_id = $1`;
    values.push(loggedInUser.companyId);
  }

  query += ` ORDER BY t.created_at DESC`;

  const result = await pool.query(query, values);
  return result.rows;
};