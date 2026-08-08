import 'dotenv/config';
import bcryptjs from 'bcryptjs';
import mongoose from 'mongoose';
import dbConnect from '../DB/dbConnect.js';
import Message from '../Models/messageSchema.js';
import Room from '../Models/roomModel.js';
import User from '../Models/userModels.js';

const SEED_USERS = [
    { username: 'cses_admin', fullname: 'CSES Admin', email: 'cses_admin@nitwerse.seed' },
    { username: 'freshie_dev', fullname: 'Aanya Sharma', email: 'aanya@nitwerse.seed' },
    { username: 'hack_curious', fullname: 'Rohan Mehta', email: 'rohan@nitwerse.seed' },
    { username: 'blaze_lead', fullname: 'Blaze Lead', email: 'blaze_lead@nitwerse.seed' },
    { username: 'arduino_fan', fullname: 'Karthik Reddy', email: 'karthik@nitwerse.seed' },
    { username: 'rahul_v', fullname: 'Rahul V', email: 'rahul_v@nitwerse.seed' },
    { username: 'dwdm_senior', fullname: 'Priya Nair', email: 'priya@nitwerse.seed' },
    { username: 'ml_notes', fullname: 'Arjun K', email: 'arjun@nitwerse.seed' },
    { username: 'data_mine', fullname: 'Sneha Das', email: 'sneha@nitwerse.seed' },
    { username: 'jam_host', fullname: 'Jam Host', email: 'jam_host@nitwerse.seed' },
    { username: 'star_gazer', fullname: 'Meera Iyer', email: 'meera@nitwerse.seed' },
    { username: 'acoustic_soul', fullname: 'Dev Patel', email: 'dev@nitwerse.seed' },
];

async function ensureUser({ username, fullname, email }) {
    let user = await User.findOne({ username });
    if (user) return user;

    user = await User.create({
        username,
        fullname,
        email,
        password: bcryptjs.hashSync('seedpass123', 10),
    });
    return user;
}

async function createRoomWithMessages({ name, password, messages }) {
    const creator = messages[0].sender;
    const isPasswordProtected = Boolean(password);
    const participants = [...new Set(messages.map((m) => m.sender._id.toString()))].map(
        (id) => new mongoose.Types.ObjectId(id)
    );

    const room = await Room.create({
        name,
        password: password ? bcryptjs.hashSync(password, 10) : '',
        isPasswordProtected,
        participants,
        creator: creator._id,
        messages: [],
    });

    for (const entry of messages) {
        const msg = await Message.create({
            senderId: entry.sender._id,
            message: entry.text,
            roomId: room._id,
        });
        room.messages.push(msg._id);
    }

    await room.save();
    return room;
}

async function seed() {
    await dbConnect();

    const oldNames = ['kill', 'sd'];
    const oldRooms = await Room.find({ name: { $in: oldNames } } });
    for (const room of oldRooms) {
        await Message.deleteMany({ roomId: room._id });
        await Room.findByIdAndDelete(room._id);
        console.log(`Deleted old room: ${room.name}`);
    }

    const existingRooms = await Room.find({});
    for (const room of existingRooms) {
        await Message.deleteMany({ roomId: room._id });
    }
    await Room.deleteMany({});

    const users = {};
    for (const spec of SEED_USERS) {
        users[spec.username] = await ensureUser(spec);
    }

    const rooms = [
        {
            name: 'CSES noobathon',
            password: 'cinema',
            messages: [
                {
                    sender: users.cses_admin,
                    text: 'Noobathon kicks off 18th July 9 PM through 19th July 4 PM at C301 — a webdev hackathon for freshers who just joined campus. Save the slot!',
                },
                {
                    sender: users.freshie_dev,
                    text: "Can't wait to join — already got my prep going and a rough project idea lined up!",
                },
                {
                    sender: users.hack_curious,
                    text: 'Noobathon? Sounds strange, but looking forward to seeing massive participation from the first-years.',
                },
            ],
        },
        {
            name: 'Blaze RCNITW discussion',
            password: 'shoot',
            messages: [
                {
                    sender: users.blaze_lead,
                    text: 'Webdev team — we need a reactive real-time website wired to Arduino circuits for a live multi-shooter game. Who is in?',
                },
                {
                    sender: users.arduino_fan,
                    text: 'Hey @rahul_v — can you put together 3D visuals with blood and gore so the final leaderboard looks wild and fun?',
                },
            ],
        },
        {
            name: 'DWDM class recaps',
            password: null,
            messages: [
                {
                    sender: users.dwdm_senior,
                    text: 'Quick recap: star schema vs snowflake — star is faster for OLAP reads, snowflake saves storage with normalized dims.',
                },
                {
                    sender: users.ml_notes,
                    text: 'For mining unit: Apriori needs multiple passes but is easy to explain; FP-Growth is better when itemsets get huge.',
                },
                {
                    sender: users.data_mine,
                    text: 'ETL tip from today — always profile nulls before building the warehouse fact table or your aggregates will lie.',
                },
            ],
        },
        {
            name: 'Under The Stars- Jam Night',
            password: null,
            messages: [
                {
                    sender: users.jam_host,
                    text: 'Drop song picks for Jam Night at TS — one line on why it hits for you and why it fits the vibe.',
                },
                {
                    sender: users.star_gazer,
                    text: 'Mad World — the stripped piano version. Felt honest during my first lonely week here; would land well under the stars.',
                },
                {
                    sender: users.acoustic_soul,
                    text: 'Riptide — upbeat but nostalgic; everyone can hum along and it keeps the night light before the slow songs.',
                },
                {
                    sender: users.ml_notes,
                    text: 'Fix You — not flashy, but the build gives that collective goosebumps moment a jam night needs.',
                },
            ],
        },
    ];

    for (const spec of rooms) {
        const room = await createRoomWithMessages(spec);
        console.log(`Created room: ${room.name}${spec.password ? ' (password protected)' : ''}`);
    }

    console.log('Seed complete — 4 rooms with messages.');
    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
});
