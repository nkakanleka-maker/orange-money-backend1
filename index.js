const express = require("express");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.json());

// 🔐 Variables sécurisées
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const MERCHANT_KEY = process.env.MERCHANT_KEY;

// 🔑 1. Obtenir le token Orange
async function getToken() {
  const response = await axios.post(
    "https://api.orange.com/oauth/v3/token",
    "grant_type=client_credentials",
    {
      headers: {
        Authorization:
          "Basic " +
          Buffer.from(CLIENT_ID + ":" + CLIENT_SECRET).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }
  );
  return response.data.access_token;
}

// 💳 2. Lancer un paiement
app.post("/pay", async (req, res) => {
  try {
    const { amount, order_id } = req.body;

    const token = await getToken();

    const response = await axios.post(
      "https://api.orange.com/orange-money-webpay/dev/v1/webpayment",
      {
        merchant_key: MERCHANT_KEY,
        currency: "XAF", // adapte selon ton pays
        order_id: order_id,
        amount: amount,
        return_url: "https://tonsite.com/success",
        cancel_url: "https://tonsite.com/cancel",
        notif_url: "https://tonsite.com/notify",
        lang: "fr",
        reference: "Paiement app",
      },
      {
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
      }
    );

    res.json(response.data);
  } catch (error) {
    console.log(error.response?.data || error.message);
    res.status(500).json({ error: "Erreur paiement" });
  }
});

// 🔔 3. Recevoir confirmation Orange
app.post("/notify", (req, res) => {
  console.log("Notification reçue:", req.body);

  // 👉 Ici tu peux mettre à jour le wallet utilisateur

  res.sendStatus(200);
});

// 🚀 Lancer serveur
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Serveur lancé sur port " + PORT);
});
