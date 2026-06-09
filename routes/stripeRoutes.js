import express from "express";
import Stripe from "stripe";

const router = express.Router();

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/*
CREATE CHECKOUT SESSION
*/
router.post("/create-checkout-session", async (req, res) => {
  try {
    const { title } = req.body;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: title || "Shipment Delivery",
            },
            unit_amount: 500, // $5 default (change later)
          },
          quantity: 1,
        },
      ],
      success_url: "http://localhost:3000/dashboard?success=true",
      cancel_url: "http://localhost:3000/dashboard?cancelled=true",
    });

    return res.json({ url: session.url });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
});

export default router;