const companyService = require("./company.service");
const pool = require("../../config/db"); // apna actual db file path check karo

exports.createCompany = async (req, res) => {
  try {
    const { name, email, contact, review } = req.body;

    const result = await pool.query(
      "INSERT INTO companies (name, email, contact, review) VALUES ($1, $2, $3, $4) RETURNING *",
      [name, email, contact, review]
    );

    res.status(201).json({
      success: true,
      company: result.rows[0]
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getAllCompanies = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM companies ORDER BY id DESC");

    res.json({
      success: true,
      companies: result.rows
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM companies WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Company not found" });
    }

    res.json({
      success: true,
      company: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, contact, review } = req.body;

    const result = await pool.query(
      "UPDATE companies SET name = $1, email = $2, contact = $3, review = $4 WHERE id = $5 RETURNING *",
      [name, email, contact, review, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: "Company not found" });
    }

    res.json({
      success: true,
      company: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};