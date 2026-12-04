// ------------------------------------------------------------
// routes/auth.ts
// Contains POST /api/signup, POST /api/login, PUT /api/profile, and DELETE /api/account.
// ------------------------------------------------------------

import { Router, type Request, type Response } from "express";
import { Types } from "mongoose";
import User from "../models/User";
import type {
  ApiResponse,
  DeleteAccountBody,
  LoginBody,
  SignupBody,
  UpdateProfileBody,
} from "../../shared/types";

declare const Bun: {
  password: {
    hash(password: string): Promise<string>;
    verify(password: string, hash: string): Promise<boolean>;
  };
};

const router = Router();

// Request<{}, ApiResponse, SignupBody> means:
//   {}          -> no URL params
//   ApiResponse -> the type of data we send back
//   SignupBody  -> the type of data in req.body
// Now TypeScript knows req.body.name exists, and checks what we send in res.json()

// ===================== SIGNUP =====================
router.post(
  "/signup",
  async (req: Request<{}, ApiResponse, Partial<SignupBody>>, res: Response<ApiResponse>) => {
    try {
      // Partial<> = fields might be missing, because the browser could send anything
      const { name, email, dept, password } = req.body;

      // 1. Check that all fields are filled
      if (!name || !email || !dept|| !password) {
        res.status(400).json({ message: "Please fill in all fields." });
        return;
      }
      if (password.length < 6) {
        res.status(400).json({ message: "Password must be at least 6 characters." });
        return;
      }

      // 2. Check if the email is already registered
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        res.status(400).json({ message: "This email is already registered. Please login." });
        return;
      }

      // 3. Hash (scramble) the password before saving it
      //    Bun.password is built into Bun - it uses the strong "argon2" algorithm
      const hashedPassword = await Bun.password.hash(password);

      // 4. Save the new user in MongoDB
      const user = await User.create({ name, email, dept, password: hashedPassword });

      // 5. Send a success reply (never send the password back!)
      res.status(201).json({
        message: "Signup successful! You can now login.",
        user: { id: user._id.toString(), name: user.name, email: user.email, dept: user.dept },
      });
    } catch (err) {
      console.error("Signup error:", err);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

// ===================== LOGIN =====================
router.post(
  "/login",
  async (req: Request<{}, ApiResponse, Partial<LoginBody>>, res: Response<ApiResponse>) => {
    try {
      const { email, password } = req.body;

      // 1. Check that both fields are filled
      if (!email || !password) {
        res.status(400).json({ message: "Please enter email and password." });
        return;
      }

      // 2. Find the user by email
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      // 3. Compare the typed password with the saved hash
      const isMatch = await Bun.password.verify(password, user.password);
      if (!isMatch) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      // 4. Success!
      res.json({
        message: `Welcome back, ${user.name}!`,
        user: { id: user._id.toString(), name: user.name, email: user.email, dept: user.dept },
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

// ===================== UPDATE PROFILE =====================
router.put(
  "/profile",
  async (req: Request<{}, ApiResponse, Partial<UpdateProfileBody>>, res: Response<ApiResponse>) => {
    try {
      const { id, name, email, dept, password } = req.body;

      if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
        res.status(400).json({ message: "Invalid account details. Please log in again." });
        return;
      }
      if (typeof password !== "string" || !password) {
        res.status(400).json({ message: "Please enter your password to update your profile." });
        return;
      }
      if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof email !== "string" ||
        !email.trim() ||
        typeof dept !== "string" ||
        !dept.trim()
      ) {
        res.status(400).json({ message: "Please fill in your name, email, and department." });
        return;
      }

      const user = await User.findById(id);
      if (!user || !(await Bun.password.verify(password, user.password))) {
        res.status(401).json({ message: "Invalid account credentials." });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existingUser = await User.findOne({ email: normalizedEmail, _id: { $ne: id } });
      if (existingUser) {
        res.status(400).json({ message: "This email is already registered." });
        return;
      }

      const updatedUser = await User.findByIdAndUpdate(
        id,
        { name: name.trim(), email: normalizedEmail, dept: dept.trim() },
        { new: true, runValidators: true }
      );
      if (!updatedUser) {
        res.status(404).json({ message: "Account not found. Please log in again." });
        return;
      }

      res.json({
        message: "Your profile has been updated.",
        user: {
          id: updatedUser._id.toString(),
          name: updatedUser.name,
          email: updatedUser.email,
          dept: updatedUser.dept,
        },
      });
    } catch (err) {
      console.error("Profile update error:", err);
      res.status(500).json({ message: "Could not update your profile. Please try again." });
    }
  }
);

// ===================== DELETE ACCOUNT =====================
router.delete(
  "/account",
  async (req: Request<{}, ApiResponse, Partial<DeleteAccountBody>>, res: Response<ApiResponse>) => {
    try {
      const { id, password } = req.body;

      if (typeof id !== "string" || !Types.ObjectId.isValid(id)) {
        res.status(400).json({ message: "Invalid account details. Please log in again." });
        return;
      }
      if (typeof password !== "string" || !password) {
        res.status(400).json({ message: "Please enter your password to delete your account." });
        return;
      }

      const user = await User.findById(id);
      if (!user || !(await Bun.password.verify(password, user.password))) {
        res.status(401).json({ message: "Invalid account credentials." });
        return;
      }

      await user.deleteOne();
      res.json({ message: "Your account and stored profile data have been deleted." });
    } catch (err) {
      console.error("Account deletion error:", err);
      res.status(500).json({ message: "Could not delete your account. Please try again." });
    }
  }
);

export default router;
