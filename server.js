import express from 'express';
import session from 'express-session';
import dotenv from 'dotenv';
import expressEjsLayouts from 'express-ejs-layouts';
import router from './routes/appRoutes.js';
import authRoutes from './routes/authRoutes.js';
import methodOverride from 'method-override';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));
app.use("/uploads", express.static('uploads'));
app.use(methodOverride('_method'));

app.use(
    session({
        secret: process.env.SESSION_SECRET || 'secret',
        resave: false,
        saveUninitialized: false
    })
);

app.set('view engine', 'ejs');
app.set('views', './views');

app.use(expressEjsLayouts);
app.set('layout', 'layouts/main');

app.use('/', router);
app.use('/auth', authRoutes);

app.listen(PORT, () => {
    console.log(`Server running on port http://localhost:${PORT}`);
});