
const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.RECEIVER_EMAIL) {
    console.error("Missing email settings. Check your backend .env file.");
    process.exit(1);
}

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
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

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.RECEIVER_EMAIL,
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
        };

        await transporter.sendMail(mailOptions);

        console.log("New GVM enquiry successfully sent.");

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