import express from "express";
import { supabase } from "../config/supabase.js";

const router = express.Router();

/*
==================================================
PENDING RIDER REQUESTS
==================================================
*/
router.get("/rider-requests", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("rider_status", "pending");

    if (error) {
      return res.status(500).json({
        message: error.message,
      });
    }

    res.json(data || []);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

/*
==================================================
APPROVE RIDER
==================================================
*/
router.post("/approve-rider", async (req, res) => {
  try {
    const { clerkId } = req.body;

    const { data, error } = await supabase
      .from("users")
      .update({
        role: "rider",
        rider_status: "approved",
      })
      .eq("clerk_id", clerkId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        message: error.message,
      });
    }

    res.json({
      message: "Rider approved",
      user: data,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

/*
==================================================
REJECT RIDER
==================================================
*/
router.post("/reject-rider", async (req, res) => {
  try {
    const { clerkId } = req.body;

    const { data, error } = await supabase
      .from("users")
      .update({
        rider_status: "rejected",
      })
      .eq("clerk_id", clerkId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        message: error.message,
      });
    }

    res.json({
      message: "Rider rejected",
      user: data,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

/*
==================================================
GET APPROVED RIDERS
==================================================
*/
router.get("/riders", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("role", "rider")
      .eq("rider_status", "approved");

    if (error) {
      return res.status(500).json({
        message: error.message,
      });
    }

    res.json(data || []);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

/*
==================================================
UNASSIGNED SHIPMENTS
==================================================
*/
router.get("/unassigned-shipments", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("shipments")
      .select("*")
      .is("rider_id", null)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      return res.status(500).json({
        message: error.message,
      });
    }

    res.json(data || []);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

/*
==================================================
ASSIGNED SHIPMENTS
==================================================
*/
router.get("/assigned-shipments", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("shipments")
      .select("*")
      .not("rider_id", "is", null)
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      return res.status(500).json({
        message: error.message,
      });
    }

    res.json(data || []);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

/*
==================================================
ASSIGN RIDER TO SHIPMENT
==================================================
*/
router.post("/assign-rider", async (req, res) => {
  try {
    const { shipmentId, riderId } = req.body;

    if (!shipmentId || !riderId) {
      return res.status(400).json({
        message: "Missing shipment or rider",
      });
    }

    const { data, error } = await supabase
      .from("shipments")
      .update({
        rider_id: riderId,
        status: "assigned",
      })
      .eq("id", shipmentId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        message: error.message,
      });
    }

    res.json({
      message: "Rider assigned successfully",
      shipment: data,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});

export default router;