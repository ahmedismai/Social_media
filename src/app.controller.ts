import {resolve} from"node:path"
import {config} from 'dotenv'
config({path:resolve("./config/.env.development")})
import express from "express"
import type{ Express,Request,Response}  from "express"
import cors from "cors"
import helmet from "helmet"
import {rateLimit} from "express-rate-limit"
import authController from "./module/auth/auth.controller"  
import userController from "./module/user/user.controller" 
import { globalErrorHandling } from "./utils/response/error.response"
import connectDB from "./DB/conncetion.DB"

const limiter = rateLimit({
    windowMs:60*60000,
    limit:2000,
    message:{error:"Too many request please try again later "},
    statusCode:429
    
})
const bootstrap =async ():Promise<void>=>{
    const port:number | string = process.env.PORT || 5000
    const app:Express = express()
    app.use(cors(),helmet(),express.json(),limiter)
    app.get("/", (req:Request, res:Response)=>{
       return res.json({message:`Welcome to ${process.env.APPLICATION_NAME} backend landing page`})
    })
    app.use("/auth", authController)
    app.use("/user", userController)
    app.get("{/*dummy}", (req:Request, res:Response)=>{
        return res.status(404).json({message:"In-valid application routing please check the method and url "})
    })
    app.use(globalErrorHandling)

    await connectDB()
    app.listen(port, ()=>{

        console.log(`Server is running on port :::${port} `);
    })
    
}
export default bootstrap