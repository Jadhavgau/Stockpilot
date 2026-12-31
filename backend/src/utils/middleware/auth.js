import jwt from 'jsonwebtoken'
import {fail} from '../utils/validate.js'
export const auth=(req,res,next)=>{try{req.user=jwt.verify(req.cookies.token,process.env.JWT_SECRET,{algorithms:['HS256']}).id}catch{fail(401,'Please log in')}next()}
