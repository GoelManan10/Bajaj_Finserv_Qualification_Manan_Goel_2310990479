import express from "express";
import dotenv from "dotenv";
dotenv.config();

import axios from "axios";
import fetch from "node-fetch";


const app = express();
app.use(express.json());

const EMAIL = "manan0479.be23@chitkara.edu.in";

function fib(n) {
  let a = 0, b = 1, arr = [];
  for (let i = 0; i < n; i++) {
    arr.push(a);
    [a, b] = [b, a + b];
  }
  return arr;
}

function isPrime(x) {
  if (x < 2) return false;
  for (let i = 2; i * i <= x; i++) if (x % i === 0) return false;
  return true;
}

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function lcm(arr) {
  return arr.reduce((a, b) => (a * b) / gcd(a, b));
}

async function askGemini(question) {
  try {
    const url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;
    
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: question }]
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API Error Response:", data);
      return data.error?.message || "API Error";
    }

    // Response structure check
    if (data.candidates && data.candidates[0].content) {
      return data.candidates[0].content.parts[0].text;
    }
    
    return "No valid response from AI";

  } catch (err) {
    console.error("Detailed Error:", err);
    return "AI error: Connection failed";
  }
}

app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;

    if (body.fibonacci) {
      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: fib(body.fibonacci)
      });
    }

    if (body.prime) {
      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: body.prime.filter(isPrime)
      });
    }

    if (body.lcm) {
      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: lcm(body.lcm)
      });
    }

    if (body.hcf) {
      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: body.hcf.reduce(gcd)
      });
    }

    if (body.AI) {
      const ans = await askGemini(body.AI);
      return res.json({
        is_success: true,
        official_email: EMAIL,
        data: ans
      });
    }

    res.status(400).json({ is_success: false, error: "Invalid key" });

  } catch (e) {
    console.log(e);
    res.status(500).json({ is_success: false, error: "Server error" });
  }
});

app.get("/health", (req, res) => {
  res.json({ is_success: true, official_email: EMAIL });
});

app.listen(3000, () => console.log("Server running on port 3000"));
