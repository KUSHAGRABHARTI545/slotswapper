const Event = require('../models/Event');

// Create a new event
exports.createEvent = async (req, res) => {
    const { title, startTime, endTime } = req.body;
    try {
        const event = new Event({
            title,
            startTime,
            endTime,
            owner: req.user._id,
        });
        const createdEvent = await event.save();
        res.status(201).json(createdEvent);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get all events for the logged-in user
exports.getMyEvents = async (req, res) => {
    try {
        const events = await Event.find({ owner: req.user._id });
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update an event's status (e.g., make it swappable)
exports.updateEventStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const event = await Event.findById(req.params.id);

        if (event && event.owner.toString() === req.user._id.toString()) {
            event.status = status;
            const updatedEvent = await event.save();
            res.json(updatedEvent);
        } else {
            res.status(404).json({ message: 'Event not found or user not authorized' });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};