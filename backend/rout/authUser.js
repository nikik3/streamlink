import express from 'express';
import isLogin from '../middleware/isLogin.js';
import { getMe, userLogOut, userLogin, userRegister } from '../routControlers/userroutControler.js';

const router = express.Router();

router.post('/register', userRegister);
router.post('/login', userLogin);
router.get('/me', isLogin, getMe);
router.post('/logout', isLogin, userLogOut);

export default router;
