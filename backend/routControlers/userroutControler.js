import User from '../Models/userModels.js';
import bcryptjs from 'bcryptjs';
import jwtToken, { cookieOptions } from '../utils/jwtwebToken.js';

const publicUserFields = (user) => ({
    _id: user._id,
    fullname: user.fullname,
    username: user.username,
    profilepic: user.profilepic,
    email: user.email,
});

export const userRegister = async (req, res) => {
    try {
        const { fullname, username, email, password, confpassword, profilepic } = req.body;

        if (!fullname?.trim() || !username?.trim() || !email?.trim() || !password) {
            return res.status(400).send({ success: false, message: 'All fields are required' });
        }

        if (password !== confpassword) {
            return res.status(400).send({ success: false, message: "Passwords don't match" });
        }

        if (password.length < 6) {
            return res.status(400).send({ success: false, message: 'Password must be at least 6 characters' });
        }

        const existing = await User.findOne({
            $or: [{ username: username.trim() }, { email: email.trim().toLowerCase() }],
        });
        if (existing) {
            return res.status(409).send({ success: false, message: 'Username or email already exists' });
        }

        const hashPassword = bcryptjs.hashSync(password, 10);

        const newUser = await User.create({
            fullname: fullname.trim(),
            username: username.trim(),
            email: email.trim().toLowerCase(),
            password: hashPassword,
            ...(profilepic ? { profilepic } : {}),
        });

        jwtToken(newUser._id, res);

        return res.status(201).send(publicUserFields(newUser));
    } catch (error) {
        const message =
            error.code === 11000 ? 'Username or email already exists' : error.message || 'Registration failed';
        res.status(500).send({ success: false, message });
        console.log(error);
    }
};

export const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email?.trim() || !password) {
            return res.status(400).send({ success: false, message: 'Email and password are required' });
        }

        const user = await User.findOne({ email: email.trim().toLowerCase() });
        if (!user) {
            return res.status(401).send({
                success: false,
                code: 'USER_NOT_FOUND',
                message: "No account with this email. Please register first.",
            });
        }

        const comparePasss = bcryptjs.compareSync(password, user.password || '');
        if (!comparePasss) {
            return res.status(401).send({ success: false, message: 'Incorrect email or password' });
        }

        jwtToken(user._id, res);

        res.status(200).send({
            ...publicUserFields(user),
            message: 'Succesfully LogIn',
        });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: error.message || 'Login failed',
        });
        console.log(error);
    }
};

export const getMe = async (req, res) => {
    res.status(200).send({
        success: true,
        user: publicUserFields(req.user),
    });
};

export const userLogOut = async (req, res) => {
    try {
        res.clearCookie('jwt', cookieOptions());
        res.status(200).send({ success: true, message: 'User LogOut' });
    } catch (error) {
        res.status(500).send({
            success: false,
            message: error.message || 'Logout failed',
        });
        console.log(error);
    }
};
