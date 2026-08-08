import jwt from 'jsonwebtoken';

export const cookieOptions = () => {
    const isProduction = process.env.NODE_ENV === 'production';
    return {
        maxAge: 30 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        sameSite: isProduction ? 'strict' : 'lax',
        secure: isProduction,
    };
};

const jwtToken = (userId, res) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
    res.cookie('jwt', token, cookieOptions());
};

export default jwtToken;
