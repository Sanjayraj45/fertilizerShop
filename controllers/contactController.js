const Contact = require("../models/contactModel");
const {
    normalizeString,
    normalizeEmail,
    validateContact
} = require("../utils/validators");

async function createMessage(req, res) {
    try {
        const validationError = validateContact(req.body);
        if (validationError) {
            return res.status(400).json({ success: false, message: validationError });
        }

        const message = await Contact.createMessage({
            name: normalizeString(req.body.name),
            email: normalizeEmail(req.body.email),
            subject: normalizeString(req.body.subject),
            message: normalizeString(req.body.message)
        });

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: message
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to send message"
        });
    }
}

async function getMessages(req, res) {
    try {
        const messages = await Contact.getMessages();

        return res.json({
            success: true,
            data: messages
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to load messages"
        });
    }
}

module.exports = {
    createMessage,
    getMessages
};
