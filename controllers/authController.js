import { supabase } from "../config/supabase.js";

export const syncUser = async (req, res) => {
  const { clerkId, email } = req.body;

  if (!clerkId || !email) {
    return res.status(400).json({ message: "Missing data" });
  }

  // check user
  const { data: existingUser } = await supabase
    .from("users")
    .select("*")
    .eq("clerk_id", clerkId)
    .single();

  if (existingUser) {
    return res.json({
      role: existingUser.role,
      user: existingUser,
    });
  }

  // create user properly
  const { data: newUser, error } = await supabase
    .from("users")
    .insert([
      {
        clerk_id: clerkId,
        email,
        role: "customer",
        rider_status: "none",
      },
    ])
    .select()
    .single();

  if (error) {
    return res.status(500).json({ message: error.message });
  }

  return res.json({
    role: newUser.role,
    user: newUser,
  });
};