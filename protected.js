const fs = require("fs");
const path = require("path");

const SUPABASE_URL = "https://vqymagldumebhqpbrmbn.supabase.co";
const SUPABASE_KEY = "sb_publishable_JagmGjTYsz6ZaX78jCXVRg_KvmTgvHq";

function bearer(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7).trim() : "";
}

async function validToken(token) {
  if (!token) return false;
  const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
    headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + token }
  });
  return response.ok;
}

module.exports = async function handler(req, res) {
  try {
    if (req.url === "/app-logo.png") {
      res.setHeader("Content-Type", "image/png");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.status(200).send(fs.readFileSync(path.join(process.cwd(), "app-logo.png")));
      return;
    }
    const token = bearer(req);
    if (await validToken(token)) {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Cache-Control", "private, no-store");
      res.status(200).send(fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8"));
      return;
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.status(200).send(fs.readFileSync(path.join(process.cwd(), "login.html"), "utf8"));
  } catch (error) {
    console.error("Protected course delivery failed:", error);
    res.status(500).send("Unable to load the protected learning hub.");
  }
};
