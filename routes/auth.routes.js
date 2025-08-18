import express from 'express';

//Middlewares for security and validations
import { isLoggedIn } from '../middlewares/isLoggedIn.js';
import { handleValidationErrors } from '../middlewares/handleValidations.js';

//User controllers
import { loginController, logoutController, signupController } from '../controllers/auth.controller.js';

//Validations for each route
import { loginValidation, signupValidation } from '../validations/userValidations.js';

const router = express.Router();

router.post('/signup', signupValidation, handleValidationErrors, signupController);
router.post('/login', loginValidation, handleValidationErrors, loginController);
router.get("/logout", isLoggedIn, handleValidationErrors, logoutController);

export default router;