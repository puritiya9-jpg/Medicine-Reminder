

const express = require("express");
const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const dataFile = path.join(__dirname, "medicines.json");
const appointmentFile = path.join(__dirname, "appointments.json");

app.use(express.json());
app.use(express.static(__dirname));

// MEDICINE REMINDERS

app.get("/api/medicines", (req, res) => {
    try {
        const medicines = JSON.parse(fs.readFileSync(dataFile, "utf8"));
        res.json(medicines);
    } catch (error) {
        res.status(500).json({ message: "Could not read medicines." });
    }
});

app.post("/api/medicines", (req, res) => {
    const { name, time, days, phone, consent } = req.body;

    if (!name || !time || !days || !phone || consent !== true) {
        return res.status(400).json({
            message: "Please provide all details and permission."
        });
    }

    if (!/^\+?[0-9]{10,15}$/.test(phone)) {
        return res.status(400).json({
            message: "Please enter a valid mobile number."
        });
    }

    try {
        const medicines = JSON.parse(fs.readFileSync(dataFile, "utf8"));

        const medicine = {
            id: Date.now(),
            name,
            time,
            days,
            phone,
            consent,
            createdAt: new Date().toISOString()
        };

        medicines.push(medicine);
        fs.writeFileSync(dataFile, JSON.stringify(medicines, null, 2));

        res.status(201).json({
            message: "Medicine reminder saved successfully!",
            medicine
        });
    } catch (error) {
        res.status(500).json({ message: "Could not save medicine." });
    }
});

// DOCTOR APPOINTMENTS

app.get("/api/appointments", (req, res) => {
    try {
        const appointments = JSON.parse(
            fs.readFileSync(appointmentFile, "utf8")
        );
        res.json(appointments);
    } catch (error) {
        res.status(500).json({
            message: "Could not read appointments."
        });
    }
});

app.post("/api/appointments", (req, res) => {
    const { name, doctor, date } = req.body;

    const allowedDoctors = ["Dr. Sharma", "Dr. Patel", "Dr. Khan"];

    if (!name || !doctor || !date || !allowedDoctors.includes(doctor)) {
        return res.status(400).json({
            message: "Please enter valid appointment details."
        });
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(Date.parse(date))) {
        return res.status(400).json({
            message: "Please enter a valid appointment date."
        });
    }

    try {
        const appointments = JSON.parse(
            fs.readFileSync(appointmentFile, "utf8")
        );

        const appointment = {
            id: Date.now(),
            name,
            doctor,
            date,
            status: "Pending",
            createdAt: new Date().toISOString()
        };

        appointments.push(appointment);

        fs.writeFileSync(
            appointmentFile,
            JSON.stringify(appointments, null, 2)
        );

        res.status(201).json({
            message: "Appointment booked successfully!",
            appointment
        });
    } catch (error) {
        res.status(500).json({
            message: "Could not save appointment."
        });
    }
});

// ACCEPT OR REJECT APPOINTMENTS

app.patch("/api/appointments/:id", (req, res) => {
    const { status } = req.body;

    if (!["Accepted", "Rejected"].includes(status)) {
        return res.status(400).json({
            message: "Invalid appointment status."
        });
    }

    try {
        const appointments = JSON.parse(
            fs.readFileSync(appointmentFile, "utf8")
        );

        const appointment = appointments.find(
            item => item.id === Number(req.params.id)
        );

        if (!appointment) {
            return res.status(404).json({
                message: "Appointment not found."
            });
        }

        appointment.status = status;

        fs.writeFileSync(
            appointmentFile,
            JSON.stringify(appointments, null, 2)
        );

        res.json({
            message: "Appointment updated successfully.",
            appointment
        });
    } catch (error) {
        res.status(500).json({
            message: "Could not update appointment."
        });
    }
});

// START SERVER

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
