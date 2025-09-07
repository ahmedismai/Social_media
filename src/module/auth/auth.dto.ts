// export interface ISignupBodyInputDTO { 
//     username: string ,
//     email: string,
//     password : string
// }


import * as validators from "./auth.validation"
import {z} from "zod"
export type ISignupBodyInputDTO = z.infer<typeof validators.signup.body>
export type IConfirmEmailBodyInputDTO = z.infer<typeof validators.confirmEmail.body>
export type ILoginBodyInputDTO = z.infer<typeof validators.login.body>