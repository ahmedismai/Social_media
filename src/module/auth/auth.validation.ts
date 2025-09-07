import {z} from "zod"
import { generalFelid } from "../../middleware/validation.middleware"

export const login = {
    body:z.strictObject({
        email:generalFelid.email,
        password:generalFelid.password,
    })}
export const signup = {
    body:login.body.extend({
        username: generalFelid.username,
        confirmPassword:generalFelid.confirmPassword
    }).superRefine((data,ctx)=>{
        if(data.confirmPassword !== data.password){
            ctx.addIssue({
                code:"custom",
                path:["confirmEmail"],
                message:"password misMatch confirmPassword"
            })
        }
    })
}
export const confirmEmail = {
    body:z.strictObject({
        email: generalFelid.email,
        otp:generalFelid.otp
    })
}