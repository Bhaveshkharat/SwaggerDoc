const { signup, login, forgetPass, getAllUsers, getUserById } = require('../Controllers/AuthController');
const { signupValidation, loginValidation, forgetPasswordValidation } = require('../Middlewares/AuthValidation');


const router = require('express').Router();

router.post('/login', loginValidation, login);
router.post('/signup', signupValidation, signup);
router.post('/forget-password', forgetPasswordValidation, forgetPass);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);

module.exports = router;