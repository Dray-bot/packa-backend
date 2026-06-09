import express from "express";
import { supabase } from "../config/supabase.js";

const router = express.Router();

/* =========================================
UTIL: TRACKING ID GENERATOR
========================================= */
const generateTrackingId = () => {
  const time = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TRK-NG-${time}-${rand}`;
};

/* =========================================
CREATE SHIPMENT (CLEAN + REAL WORLD READY)
========================================= */
router.post("/create", async (req, res) => {
  try {
    const { title, pickup, dropoff, createdBy } = req.body;

    if (!title || !pickup || !dropoff || !createdBy) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const trackingId = generateTrackingId();

    const { data, error } = await supabase
      .from("shipments")
      .insert([
        {
          title,
          pickup_location: pickup,
          dropoff_location: dropoff,
          created_by: createdBy,
          tracking_id: trackingId,
          status: "pending",
          current_location: pickup,
          rider_id: null,
        },
      ])
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Shipment created successfully",
      shipment: data,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

/* =========================================
GET USER SHIPMENTS (HISTORY FIXED)
========================================= */
router.get("/user/:clerkId", async (req, res) => {
  try {
    const { clerkId } = req.params;

    if (!clerkId) {
      return res.status(400).json({
        success: false,
        message: "Missing clerkId",
      });
    }

    const { data, error } = await supabase
      .from("shipments")
      .select("*")
      .eq("created_by", clerkId)
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      shipments: data || [],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

/* =========================================
TRACK SHIPMENT (REAL WORLD TRACKING READY)
========================================= */
router.get("/track/:trackingId", async (req, res) => {
  try {
    const { trackingId } = req.params;

    const { data, error } = await supabase
      .from("shipments")
      .select("*")
      .eq("tracking_id", trackingId)
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: "Shipment not found",
      });
    }

    return res.json({
      success: true,
      shipment: data,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

/* =========================================
GET RIDER JOBS (FIXED + SAFE)
========================================= */
router.get("/rider", async (req, res) => {
  try {
    const clerkId = req.headers["x-clerk-id"];

    if (!clerkId) {
      return res.status(401).json({
        success: false,
        message: "Missing rider id",
      });
    }

    const { data, error } = await supabase
      .from("shipments")
      .select("*")
      .eq("rider_id", clerkId)
      .order("created_at", { ascending: false });

    if (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      jobs: data || [],
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

/* =========================================
UPDATE STATUS (REALISTIC FLOW)
========================================= */
router.post("/update-status", async (req, res) => {
  try {
    const { shipmentId, status } = req.body;

    if (!shipmentId || !status) {
      return res.status(400).json({
        success: false,
        message: "Missing data",
      });
    }

    const { data, error } = await supabase
      .from("shipments")
      .update({
        status,
      })
      .eq("id", shipmentId)
      .select()
      .single();

    if (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      shipment: data,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

/* =========================================
ADMIN ASSIGN RIDER (CORE UPGRADE FEATURE)
========================================= */
router.post("/assign-rider", async (req, res) => {
  try {
    const { shipmentId, riderId } = req.body;

    if (!shipmentId || !riderId) {
      return res.status(400).json({
        success: false,
        message: "Missing shipment or rider id",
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
        success: false,
        message: error.message,
      });
    }

    return res.json({
      success: true,
      message: "Rider assigned successfully",
      shipment: data,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
});

export default router;