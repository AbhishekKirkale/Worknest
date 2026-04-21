const service = require("./workspace.service");
const pool = require("../../config/db");

// ✅ Create Workspace
exports.createWorkspace = async (req, res) => {
  try {
    const workspace = await service.createWorkspace(
      req.body,
      req.user
    );

    return res.status(201).json({
      success: true,
      data: workspace
    });

  } catch (error) {
    if (error.code === "23505") {
      return res.status(400).json({
        success: false,
        message: "Workspace already exists"
      });
    }

    console.error("Workspace Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ Get Workspaces
exports.getWorkspaces = async (req, res) => {
  try {
    const data = await service.getWorkspaces(req.user);

    return res.status(200).json({
      success: true,
      data
    });

  } catch (error) {
    console.error("Get Workspaces Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ Get Workspace Types
exports.getWorkspaceTypes = async (req, res) => {
  try {
    const data = await service.getWorkspaceTypes();

    res.json({
      success: true,
      data
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ Delete Workspace
exports.deleteWorkspace = async (req, res) => {
  try {
    await service.deleteWorkspace(
      req.params.id,
      req.user
    );

    res.json({
      success: true,
      message: "Workspace deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ Toggle Status
exports.toggleWorkspaceStatus = async (req, res) => {
  try {
    await service.toggleWorkspaceStatus(
      req.params.id,
      req.user
    );

    res.json({
      success: true,
      message: "Workspace status updated"
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ Update Workspace
exports.updateWorkspace = async (req, res) => {
  try {
    const updated = await service.updateWorkspace(
      req.params.id,
      req.body,
      req.user
    );

    res.json({
      success: true,
      data: updated
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ✅ My Workspaces (Role Aware with Counts)
exports.getMyWorkspaces = async (req, res) => {
  try {
    const { userId, role, companyId } = req.user;
    
    let baseQuery = `
      SELECT 
        w.*,
        (SELECT COUNT(*) FROM projects p WHERE p.workspace_id = w.id) as project_count,
        (SELECT COUNT(*) FROM workspace_users wu WHERE wu.workspace_id = w.id) as member_count
      FROM workspaces w
    `;
    
    let query;
    let values;

    if (role === "SUPER_ADMIN") {
      query = baseQuery + " ORDER BY w.created_at DESC";
      values = [];
    } else if (role === "ADMIN") {
      query = baseQuery + " WHERE w.company_id = $1 ORDER BY w.created_at DESC";
      values = [companyId];
    } else if (role === "PROJECT_MANAGER") {
      query = baseQuery + " WHERE (w.manager_id = $1 OR w.company_id = $2) ORDER BY w.created_at DESC";
      values = [userId, companyId];
    } else {
      query = baseQuery + " WHERE w.company_id = $1 ORDER BY w.created_at DESC";
      values = [companyId];
    }

    const result = await pool.query(query, values);

    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });

  } catch (error) {
    console.error("GET MY WORKSPACES ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};