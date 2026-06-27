const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../database/db');

const JWT_SECRET = process.env.JWT_SECRET || 'querymind-jwt-secret-key-9876';

class AuthController {
  static async register(req, res) {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    try {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ success: false, error: 'User with this email already exists.' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name
        }
      });

      const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: '7d' });

      return res.status(201).json({
        success: true,
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name
        }
      });
    } catch (error) {
      console.error('Registration error:', error);
      return res.status(500).json({ success: false, error: 'Internal server error during registration.' });
    }
  }

  static async login(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    try {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return res.status(401).json({ success: false, error: 'Invalid email or password.' });
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({ success: false, error: 'Invalid email or password.' });
      }

      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

      return res.status(200).json({
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      return res.status(500).json({ success: false, error: 'Internal server error during login.' });
    }
  }

  static async getProfile(req, res) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: { id: true, email: true, name: true, createdAt: true }
      });

      if (!user) {
        return res.status(404).json({ success: false, error: 'User profile not found.' });
      }

      return res.status(200).json({ success: true, user });
    } catch (error) {
      console.error('Get profile error:', error);
      return res.status(500).json({ success: false, error: 'Internal server error fetching profile.' });
    }
  }

  static async updateProfile(req, res) {
    const { name, currentPassword, newPassword } = req.body;

    try {
      const user = await prisma.user.findUnique({ where: { id: req.user.id } });
      if (!user) {
        return res.status(404).json({ success: false, error: 'User not found.' });
      }

      const updateData = {};
      if (name) updateData.name = name;

      if (newPassword) {
        if (!currentPassword) {
          return res.status(400).json({ success: false, error: 'Current password is required to set a new password.' });
        }

        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isPasswordValid) {
          return res.status(401).json({ success: false, error: 'Incorrect current password.' });
        }

        updateData.password = await bcrypt.hash(newPassword, 10);
      }

      const updatedUser = await prisma.user.update({
        where: { id: req.user.id },
        data: updateData,
        select: { id: true, email: true, name: true }
      });

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully.',
        user: updatedUser
      });
    } catch (error) {
      console.error('Update profile error:', error);
      return res.status(500).json({ success: false, error: 'Internal server error updating profile.' });
    }
  }

  static async deleteAccount(req, res) {
    try {
      await prisma.user.delete({ where: { id: req.user.id } });
      return res.status(200).json({ success: true, message: 'Account deleted successfully.' });
    } catch (error) {
      console.error('Delete account error:', error);
      return res.status(500).json({ success: false, error: 'Internal server error deleting account.' });
    }
  }
}

module.exports = AuthController;
