// ================= AUTH CONTROLLER =================
// HTTP handling only

const LoginDto = require('./dto/login.dto');
const AuthService = require('./auth.service');
const jwt = require("jsonwebtoken");
const UserRepository = require('../user/user.repository');
const TokenRepository = require('./token.repository');
const JwtUtil = require('./utils/jwt.util');
const RoleRepository = require('../role/role.repository');
const db = require('../../config/db');


class AuthController {

  // ================= LOGIN =================
  async login(req, res) {
  
    try {

      const dto = LoginDto(req.body);

      const result = await AuthService.login(dto);

      // Save refresh token in HTTP-only cookie
      res.cookie('refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: false, // change to true in production
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
      });

      return res.status(200).json({
        success: true,
        accessToken: result.accessToken,
        user: result.user
      });

    } catch (err) {
      console.error('LOGIN CONTROLLER ERROR:', err);

      return res.status(401).json({
        success: false,
        message: err.message || 'Login failed'
      });
    }
  }

  // ================= REGISTER =================
  async registerUser(req, res) {
   
    try {
      return res.status(201).json({
        success: true,
        message: 'Register user controller working'
      });

    } catch (err) {
      console.error('REGISTER CONTROLLER ERROR:', err);

      return res.status(400).json({
        success: false,
        message: err.message || 'Registration failed'
      });
    }
  }

  // ================= REFRESH TOKEN =================
  async refreshToken(req, res) {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "No refresh token"
      });
    }

    try {
      // 1️⃣ Verify token signature
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

      // 2️⃣ Check token exists in DB
      const storedToken = await TokenRepository.findValidToken(refreshToken);
      if (!storedToken) {
        return res.status(403).json({
          success: false,
          message: "Invalid refresh token"
        });
      }

      // 3️⃣ Check if user is still active in DB
      const user = await UserRepository.findById(decoded.userId);
      if (!user || user.status !== 'ACTIVE') {
        return res.status(403).json({
          success: false,
          message: "Account is deactivated or not found"
        });
      }

      // 4️⃣ Fetch user with role for signing new token
      // We need more info for the access token payload (role, priority, companyId)
      // Since findById only returns id and status, we might need a more complete fetch
      const fullUser = await UserRepository.findByEmail(decoded.email || ""); // Wait, decoded might not have email
      // Actually, decoded has userId. Let's add a proper getUserWithRole to repository if needed.
      // For now, let's just use what we have in login.
      
      const dbUser = await db.query(
        `SELECT u.id, u.role, u.company_id, r.priority 
         FROM users u 
         JOIN roles r ON u.role = r.role_code 
         WHERE u.id = $1`, 
        [decoded.userId]
      );
      
      const userDetails = dbUser.rows[0];

      if (!userDetails) {
        return res.status(403).json({
          success: false,
          message: "User details not found"
        });
      }

      // 5️⃣ Generate new access token
      const newAccessToken = JwtUtil.signAccessToken({
        userId: userDetails.id,
        role: userDetails.role,
        priority: userDetails.priority,
        companyId: userDetails.company_id
      });

      return res.status(200).json({
        success: true,
        accessToken: newAccessToken
      });

    } catch (err) {
      console.error('REFRESH TOKEN ERROR:', err);
      return res.status(403).json({
        success: false,
        message: "Invalid or expired refresh token"
      });
    }
  }

}

module.exports = new AuthController();
