import express from "express";
import { supabase } from "../config/supabase.js";

const router = express.Router();

/*
  ADMIN DASHBOARD STATS
*/
router.get("/stats", async (req, res) => {
  try {
    const { data: shipments } = await supabase
      .from("shipments")
      .select("*");

    const { data: users } = await supabase
      .from("users")
      .select("*");

    const totalShipments = shipments?.length || 0;

    const pending = shipments?.filter(s => s.status === "pending").length || 0;
    const delivered = shipments?.filter(s => s.status === "delivered").length || 0;

    const riders = users?.filter(u => u.role === "rider").length || 0;

    const earnings = delivered * 5; // replace later with real pricing logic

    res.json({
      totalShipments,
      pending,
      delivered,
      riders,
      earnings
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/*
  RIDER PERFORMANCE
*/
router.get("/riders", async (req, res) => {
  try {
    const { data } = await supabase
      .from("users")
      .select("*")
      .eq("role", "rider");

    const { data: shipments } = await supabase
      .from("shipments")
      .select("*");

    const enriched = data.map(rider => {
      const assigned = shipments.filter(s => s.rider_id === rider.clerk_id);
      const delivered = assigned.filter(s => s.status === "delivered");

      return {
        ...rider,
        totalAssigned: assigned.length,
        delivered: delivered.length,
        successRate: assigned.length
          ? Math.round((delivered.length / assigned.length) * 100)
          : 0
      };
    });

    res.json(enriched);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;