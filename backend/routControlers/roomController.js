import bcryptjs from 'bcryptjs';
import Message from '../Models/messageSchema.js';
import Room from '../Models/roomModel.js';

function verifyRoomPassword(storedHash, plainPassword) {
    if (!storedHash) return false;
    if (storedHash.startsWith('$2')) {
        return bcryptjs.compareSync(plainPassword, storedHash);
    }
    return storedHash === plainPassword;
}

export const createRoom = async (req, res) => {
    try {
        const { name, password } = req.body;
        const currentUserID = req.user._id;

        if (!name?.trim()) {
            return res.status(400).send({ success: false, message: 'Room name is required' });
        }

        const isPasswordProtected = !!(password && password.trim().length > 0);

        const newRoom = await Room.create({
            name: name.trim(),
            password: isPasswordProtected ? bcryptjs.hashSync(password.trim(), 10) : '',
            isPasswordProtected,
            participants: [currentUserID],
            creator: currentUserID,
        });

        res.status(201).send({
            _id: newRoom._id,
            name: newRoom.name,
            isPasswordProtected: newRoom.isPasswordProtected,
            participants: newRoom.participants,
            creator: newRoom.creator,
        });
    } catch (error) {
        res.status(500).send({ success: false, message: error.message });
        console.log(error);
    }
};

export const getRooms = async (req, res) => {
    try {
        const rooms = await Room.find({}).select('-password').sort({ updatedAt: -1 });
        res.status(200).send(rooms);
    } catch (error) {
        res.status(500).send({ success: false, message: error.message });
        console.log(error);
    }
};

export const joinRoom = async (req, res) => {
    try {
        const { roomId } = req.params;
        const { password } = req.body;
        const currentUserID = req.user._id;

        const room = await Room.findById(roomId);
        if (!room) {
            return res.status(404).send({ success: false, message: 'Room not found' });
        }

        if (room.participants.some((p) => p.toString() === currentUserID.toString())) {
            return res.status(200).send({
                success: true,
                message: 'Already joined',
                room: {
                    _id: room._id,
                    name: room.name,
                    isPasswordProtected: room.isPasswordProtected,
                    participants: room.participants,
                    creator: room.creator,
                },
            });
        }

        if (room.isPasswordProtected) {
            if (!verifyRoomPassword(room.password, password || '')) {
                return res.status(401).send({ success: false, message: 'Incorrect password' });
            }
        }

        room.participants.push(currentUserID);
        await room.save();

        res.status(200).send({
            success: true,
            room: {
                _id: room._id,
                name: room.name,
                isPasswordProtected: room.isPasswordProtected,
                participants: room.participants,
                creator: room.creator,
            },
        });
    } catch (error) {
        res.status(500).send({ success: false, message: error.message });
        console.log(error);
    }
};

export const deleteRoom = async (req, res) => {
    try {
        const { roomId } = req.params;
        const currentUserID = req.user._id;

        const room = await Room.findById(roomId);
        if (!room) {
            return res.status(404).send({ success: false, message: 'Room not found' });
        }

        if (room.creator.toString() !== currentUserID.toString()) {
            return res.status(403).send({ success: false, message: 'Only the room creator can delete this room' });
        }

        await Message.deleteMany({ roomId: room._id });
        await Room.findByIdAndDelete(room._id);

        res.status(200).send({ success: true, message: 'Room deleted' });
    } catch (error) {
        res.status(500).send({ success: false, message: error.message });
        console.log(error);
    }
};
