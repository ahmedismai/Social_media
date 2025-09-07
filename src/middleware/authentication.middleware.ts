import type{ NextFunction,Response,Request } from "express"
import { HUserDocument } from "../DB/model/User.model"
import { JwtPayload } from "jsonwebtoken"
import { BadRequestException } from "../utils/response/error.response"
import { decodeToken } from "../utils/security/token.security"


interface IAuthReq extends Request {
    user:HUserDocument,
    decoded:JwtPayload
}
export const authentication = () =>{
    return async (req:IAuthReq , res:Response , next:NextFunction)=>{

        if (!req.headers.authorization) {
            throw new BadRequestException("Validation error", {
                key:"headers",
                issues:[{path:"authorization", message:"missing authorization"}]
            })
        }

        const {decoded , user} = await decodeToken({authorization:req.headers.authorization})
        req.user = user;
        req.decoded=decoded
        next()
    }
}