const Event = require('../models/Event');
const SwapRequest = require('../models/SwapRequest');

// Get all swappable slots from other users
exports.getSwappableSlots = async (req, res) => {
    try {
        const slots = await Event.find({
            status: 'SWAPPABLE',
            owner: { $ne: req.user._id }, // $ne means "not equal"
        }).populate('owner', 'name email'); // Populate owner info
        res.json(slots);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create a new swap request
exports.createSwapRequest = async (req, res) => {
    const { mySlotId, theirSlotId } = req.body;
    try {
        const mySlot = await Event.findById(mySlotId);
        const theirSlot = await Event.findById(theirSlotId);

        // Validations
        if (!mySlot || mySlot.owner.toString() !== req.user._id.toString() || mySlot.status !== 'SWAPPABLE') {
            return res.status(400).json({ message: 'Your slot is not valid for a swap.' });
        }
        if (!theirSlot || theirSlot.owner.toString() === req.user._id.toString() || theirSlot.status !== 'SWAPPABLE') {
            return res.status(400).json({ message: 'Their slot is not valid for a swap.' });
        }

        // Create the request
        const swapRequest = await SwapRequest.create({
            requester: req.user._id,
            responder: theirSlot.owner,
            requesterSlot: mySlotId,
            responderSlot: theirSlotId,
        });

        // Update both slots to be pending
        mySlot.status = 'SWAP_PENDING';
        theirSlot.status = 'SWAP_PENDING';
        await mySlot.save();
        await theirSlot.save();

        res.status(201).json(swapRequest);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Respond to a swap request
exports.respondToSwapRequest = async (req, res) => {
    const { accept } = req.body; // true or false
    const { requestId } = req.params;

    try {
        const request = await SwapRequest.findById(requestId);
        if (!request || request.responder.toString() !== req.user._id.toString()) {
            return res.status(4404).json({ message: 'Request not found or you are not authorized.' });
        }
        if (request.status !== 'PENDING') {
            return res.status(400).json({ message: 'This request has already been actioned.' });
        }

        const requesterSlot = await Event.findById(request.requesterSlot);
        const responderSlot = await Event.findById(request.responderSlot);

        if (accept) {
            // THE SWAP HAPPENS!
            request.status = 'ACCEPTED';
            
            // Exchange owners
            const tempOwner = requesterSlot.owner;
            requesterSlot.owner = responderSlot.owner;
            responderSlot.owner = tempOwner;

            // Set status back to BUSY
            requesterSlot.status = 'BUSY';
            responderSlot.status = 'BUSY';

            await requesterSlot.save();
            await responderSlot.save();

        } else {
            // REJECTED
            request.status = 'REJECTED';
            // Set status back to SWAPPABLE
            requesterSlot.status = 'SWAPPABLE';
            responderSlot.status = 'SWAPPABLE';
            await requesterSlot.save();
            await responderSlot.save();
        }
        
        await request.save();
        res.json({ message: `Request has been ${accept ? 'accepted' : 'rejected'}` });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get incoming and outgoing swap requests for the logged-in user
exports.getSwapRequests = async (req, res) => {
    try {
        const incoming = await SwapRequest.find({ responder: req.user._id, status: 'PENDING' })
            .populate('requester', 'name')
            .populate('requesterSlot')
            .populate('responderSlot');
            
        const outgoing = await SwapRequest.find({ requester: req.user._id, status: 'PENDING' })
            .populate('responder', 'name')
            .populate('requesterSlot')
            .populate('responderSlot');

        res.json({ incoming, outgoing });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};