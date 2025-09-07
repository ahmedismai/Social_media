
import type{ NextFunction, Response } from 'express';
import { Request } from 'express';
import{ z, type ZodError, type ZodType } from 'zod';
import { BadRequestException } from '../utils/response/error.response';

type ValidationErrorType = Array<{
    key:KeyReqType,
    issues:Array<{
        message : string,
        path: string | number | symbol | undefined
    }>
}>
type KeyReqType = keyof Request
type SchemaType = Partial<Record<KeyReqType,ZodType>>
export const validation = (schema:SchemaType)=>{
    return (req:Request, res:Response  , next:NextFunction):NextFunction=>{
        const validationError: ValidationErrorType= []
        for (const key of Object.keys(schema) as KeyReqType[]) {
            if (!schema[key] ) continue;


            const validationResult = schema[key]?.safeParse(req[key])
            if (!validationResult?.success) {
                const errors = validationResult?.error as ZodError
                validationError.push({
                    key,
                    issues:errors.issues.map((issue)=>{
                        return {message: issue.message, path:issue.path[0]}
                    })
                })
            }
        }
        if (validationError.length) {
            throw new BadRequestException("Validation error", {
                validationError
            })
        }

        return next() as unknown as NextFunction
    }
}



export const generalFelid = {
    
        username: z.string().min(2).max(20),
        email:z.email(),
        otp:z.string().regex(/^\d{6}$/),
        password:z.string().regex(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/),
        confirmPassword:z.string()
}