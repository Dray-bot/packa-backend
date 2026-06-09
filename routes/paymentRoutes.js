import express from "express";
import Stripe from "stripe";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/* =========================
CREATE CHECKOUT SESSION
========================= */
router.post("/create-checkout-session", async (req, res) => {
  try {
    const { title, pickup, dropoff, createdBy } = req.body;

    if (!title || !pickup || !dropoff || !createdBy) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",

      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: title,
              description: `${pickup} → ${dropoff}`,
            },
            unit_amount: 500, // $5.00 (change later)
          },
          quantity: 1,
        },
      ],

      success_url: "http://localhost:3000/dashboard?success=true",
      cancel_url: "http://localhost:3000/dashboard?cancel=true",

      metadata: {
        createdBy,
        title,
        pickup,
        dropoff,
      },
    });

    return res.json({ url: session.url });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
});

export default router;