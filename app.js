import dotenv from 'dotenv';
dotenv.config();  
import express from 'express'
import authRouter from './routes/auth.routes.js';
import cookieParser from 'cookie-parser';
import cors from 'cors'
import customErrorHandlerMiddleware from './middlewares/errorhandler.middleware.js';
import routeNotFound from './middlewares/notFound.middleware.js';
import userRouter from './routes/user.routes.js';
import adminRouter from './routes/admin.routes.js';
import labRouter from './routes/lab.routes.js';
import morgan from 'morgan';


const app = express();
app.set('trust proxy', 1)
const basePath = process.env.BASE_URL

app.get('/', (req, res) => {
    res.send('Hello World!');
});

//middlewares
app.use(cors({
    origin:true,
    credentials:true
}))
app.use(morgan('dev')); 
app.use(express.json({ limit: '10kb' }))
app.use(cookieParser(process.env.COOKIE_SECRET))
app.use(express.urlencoded({ extended: false, limit: '10kb' }))

//routers
app.use(`/${basePath}/auth`, authRouter);
app.use(`/${basePath}/user`, userRouter);
app.use(`/${basePath}/admin`, adminRouter);
app.use(`/${basePath}/labs`, labRouter);


app.use(customErrorHandlerMiddleware)
app.use(routeNotFound)

export default app;