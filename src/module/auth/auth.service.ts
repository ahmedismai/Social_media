import type{ Request, Response } from 'express';
import { IConfirmEmailBodyInputDTO, ILoginBodyInputDTO, ISignupBodyInputDTO } from './auth.dto';
 import {  UserModel } from '../../DB/model/User.model';
import { BadRequestException, ConflictException, NotFoundException } from '../../utils/response/error.response';
import { UserRepository } from '../../DB/repository/user.repository';
import { compareHash, generateHash } from '../../utils/security/hash.security';
import { emailEvent } from '../../utils/events/email.event';
import { generateNumberOtp } from '../../utils/otp';
import { createLoginCredentials } from '../../utils/security/token.security';

class AuthenticationService {
    private userModel = new UserRepository(UserModel)
    constructor(){}
    signup =async (req:Request, res:Response)=>{
        let {username , email, password }:ISignupBodyInputDTO=req.body

        const CheckUserExist = await this.userModel.findOne({
            filter:{email},
            select:"email",
            options:{
                lean:false
            }
        })
        if (CheckUserExist) {
            throw new ConflictException("Email exist")
        }
        const otp =generateNumberOtp()
        const user = await this.userModel.createUser({
            data:[{username , email, password:await generateHash(password), confirmEmailOtp:await generateHash(String(otp))}],
        })
        if (!user) {
            throw new BadRequestException("Fail to signup this user data ")
        }
        emailEvent.emit("confirmEmail", {to:email, otp})
        return res.status(201).json({ message:"Done" , data:{user}})
    }
    login = async(req:Request, res:Response):Promise<Response>=>{
        const {email , password} : ILoginBodyInputDTO = req.body
        const user = await this.userModel.findOne({filter:{email}})
        if (!user) {
            throw new NotFoundException("In-valid login data")
        }
        if (!user.confirmedAt) {
            throw new BadRequestException("Verify your account first")
        }
        if (!await compareHash(password, user.password)) {
            throw new NotFoundException("In-valid login data")
        }
        const credentials = await createLoginCredentials(user)
        return res.status(200).json({success:true , message:"Done", data:{credentials}})
    }

    confirmEmail = async(req:Request, res:Response):Promise<Response>=>{
        const {email , otp}:IConfirmEmailBodyInputDTO= req.body
        const user = await this.userModel.findOne({
            filter:{email, confirmEmailOtp:{$exists:true} , confirmedAt:{$exists:false}}
        })
        if (!user) {
            throw new NotFoundException("In-valid account ")
        }
        if (!await compareHash(otp , user.confirmEmailOtp as string) ) {
            throw new ConflictException("In-valid confirmation code")
        }

        await this.userModel.updateOne({filter:{email}, update:{confirmedAt:new Date(), $unset:{confirmEmailOtp:1}}})
        return res.status(200).json({success:true , message:"Done"})
    }
}
export default new AuthenticationService()