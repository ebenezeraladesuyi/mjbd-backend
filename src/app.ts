import express from "express";

const app = express();

app.use(express.json())

// app.use("/profile" ,profileRouter)



export default app;