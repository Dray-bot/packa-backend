// controllers/shipmentController.js

import { supabase } from "../config/supabase.js";

export const createShipment = async (req, res) => {
  const {
    senderName,
    senderPhone,
    receiverName,
    receiverPhone,
    pickupAddress,
    dropoffAddressb
  } = req.body;

  const trackingId = "TRK-" + Date.now();

  const { data, error } = await supabase
    .from("shipments")
    .insert([
      {
        tracking_id: trackingId,
        sender_name: senderName,
        sender_phone: senderPhone,
        receiver_name: receiverName,
        receiver_phone: receiverPhone,
        pickup_address: pickupAddress,
        dropoff_address: dropoffAddress,
        status: "PENDING",
        created_by: req.userId
      }
    ])
    .select();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json(data[0]);
};

export const getShipments = async (req, res) => {
  const { data, error } = await supabase
    .from("shipments")
    .select("*");

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json(data);
};