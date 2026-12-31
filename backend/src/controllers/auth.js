import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import {User} from '../models/index.js'
import {text,fail} from '../utils/validate.js'
const opts={httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production'}
const view=u=>({name:u.name,email:u.email})
const session=(res,u,status=200)=>res.status(status).cookie('token',jwt.sign({id:u.id},process.env.JWT_SECRET,{expiresIn:'7d'}),{...opts,maxAge:6048e5}).json(view(u))
export async function register(req,res){
 const name=text(req.body.name,'Name'),email=text(req.body.email,'Email'),pw=text(req.body.password,'Password',72)
 if(!/^\S+@\S+\.\S+$/.test(email))fail(400,'Enter a valid email')
 if(pw.length<8||Buffer.byteLength(req.body.password)>72)fail(400,'Password must be 8 to 72 characters')
 session(res,await User.create({name,email,password:await bcrypt.hash(req.body.password,12)}),201)
}
export async function login(req,res){
 const u=await User.findOne({email:String(req.body.email||'').trim().toLowerCase()}).select('+password')
 if(!u||!await bcrypt.compare(String(req.body.password||''),u.password))fail(401,'Wrong email or password')
 session(res,u)
}
export const logout=(req,res)=>res.clearCookie('token',opts).status(204).end()
export async function me(req,res){const u=await User.findById(req.user);if(!u)fail(401,'Please log in');res.json(view(u))}
export async function update(req,res){res.json(view(await User.findByIdAndUpdate(req.user,{name:text(req.body.name,'Name')},{returnDocument:'after'})))}
// Public: returns the logged-in user or null, so a first visit is not an error
export async function current(req,res){
 let u=null;try{u=await User.findById(jwt.verify(req.cookies.token,process.env.JWT_SECRET,{algorithms:['HS256']}).id)}catch{}
 res.json({user:u&&view(u)})
}
