import express from "express";
import { syncUser } from "../controllers/authController.js";
import { supabase } from "../config/supabase.js";

const router = express.Router();

/*
  SYNC USER (Clerk → Supabase)
*/
router.post("/sync", syncUser);

/*
  GET ALL USERS (ADMIN)
*/
router.get("/users", async (req, res) => {
  try {
    const { data, error } = await supabase.from("users").select("*");

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/*
  APPLY FOR RIDER
*/
router.post("/apply-rider", async (req, res) => {
  try {
    const { clerkId } = req.body;

    if (!clerkId) {
      return res.status(400).json({ message: "Missing clerkId" });
    }

    const { data: user, error } = await supabase
      .from("users")
      .select("*")
      .eq("clerk_id", clerkId)
      .single();

    if (error || !user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role !== "customer") {
      return res.status(400).json({
        message: "Only customers can apply",
      });
    }

    const { data: updated, error: updateError } = await supabase
      .from("users")
      .update({
        rider_status: "pending",
      })
      .eq("clerk_id", clerkId)
      .select()
      .single();

    if (updateError) {
      return res.status(500).json({ error: updateError.message });
    }

    res.json({
      message: "Rider application submitted",
      user: updated,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;