
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

if (
    !process.env.RESEND_API_KEY ||
    !process.env.RECEIVER_EMAIL ||
    !process.env.FROM_EMAIL
) {
    console.error("Missing Resend settings. Check your backend .env file.");
    process.exit(1);
}

// Load Resend using dynamic import for compatibility with CommonJS.
const resendClientPromise = import("resend").then(({ Resend }) => {
    return new Resend(process.env.RESEND_API_KEY);
});

app.get("/", (req, res) => {
    res.send("Welcome to GVM Backend! Server is running.");
});

app.post("/api/contact", async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            business,
            service,
            budget,
            timeline,
            message
        } = req.body;

        if (!name || !email || !phone || !service || !message) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        const resend = await resendClientPromise;

        const { data, error } = await resend.emails.send({
            from: process.env.FROM_EMAIL,
            to: [process.env.RECEIVER_EMAIL],
            replyTo: email,
            subject: "New GVM Website Enquiry",
            text: `
NEW ENQUIRY FROM GVM WEBSITE

Name: ${name}
Email: ${email}
Phone: ${phone}
Business: ${business || "Not provided"}
Service: ${service}
Budget: ${budget || "Not provided"}
Timeline: ${timeline || "Not provided"}

Project Details:
${message}
            `
        });

        if (error) {
            console.error("Resend API Error:", error);
            return res.status(500).json({
                success: false,
                message: "Unable to send your enquiry. Please try again later."
            });
        }

        console.log("New GVM enquiry successfully sent.", data.id);

        return res.status(200).json({
            success: true,
            message: "Thank you! Your enquiry has been sent successfully."
        });

    } catch (error) {
        console.error("GVM Email Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to send your enquiry. Please try again later."
        });
    }
});

app.listen(PORT, () => {
    console.log(`GVM Backend running at http://localhost:${PORT}`);
});
