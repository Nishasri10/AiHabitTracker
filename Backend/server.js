import "dotenv/config";
import express from "express";
import cors from "cors";
import {connectDB} from "./config/db.js";
import authRoutes from "./routes/auth.js"
import {notFound,errorHandler} from "./middleware/errorHandler.js";
const app =express();

const allowedOrigins=(process.env.CLIENT_URL || "")
.split(",")
.map((s)=> s.trim())
.filter(Boolean);

const corsOptions={
    //origin = "http://localhost:5173";
    origin(origin, cb){
        //Allow request with no origin like mobile apps or curl requests
        if(!origin) return cb(null,true);
        //Allow any localhost origin[Formatting issue ]
if (/^http(s?):\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return cb(null, true);
}   
//Allow anything explicity listed in Client uri
if(allowedOrigins.includes(origin)){
    return cb(null,true);}
    //To reject Unknown origins
    return cb(new Error(`Origin ${origin} not allowed by CORS`));
},
credentials:true,
methods: ["GET","POST","PUT","DELETE","OPTIONS"],
allowedHeaders: ["Content-Type", "Authorization"],       
};  
  app.use(cors(corsOptions));

// Handle preflight requests
app.options("*", cors(corsOptions));

// Parse JSON body
app.use(express.json({ limit: "1mb" }));

app.get("/api/health",
(req,res)=>{
    res.json({status: "ok",time: new Date().toISOString()});
});

// Routes first
app.use("/api/auth", authRoutes);

// Error handlers LAST
app.use(notFound);
app.use(errorHandler);
//To start the server, we need to connect to the database first
const PORT = process.env.PORT || 5000;
connectDB()
.then(()=>{
    app.listen(PORT,()=>{
        console.log(`Server is running on port ${PORT}`);
    });
})