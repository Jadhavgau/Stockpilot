import mongoose from 'mongoose'
import {Product,StockMovement} from '../models/index.js'
import {number,fail} from '../utils/validate.js'
export const history=async(req,res)=>res.json(await StockMovement.find({user:req.user}).sort('-createdAt').limit(100))
export async function move(req,res){
 const {type,productId}=req.body
 if(!['in','out'].includes(type))fail(400,'Type must be in or out')
 const quantity=number(req.body.quantity,'Quantity',{int:true,min:1}), id=String(productId||'')
 const m=await mongoose.connection.transaction(async session=>{
  const p=await Product.findOneAndUpdate({_id:id,user:req.user,...(type==='out'&&{quantity:{$gte:quantity}})},{$inc:{quantity:type==='in'?quantity:-quantity}},{returnDocument:'after',session})
  if(!p)fail(409,'Product not found or not enough stock')
  const [m]=await StockMovement.create([{user:req.user,product:p._id,productName:p.name,type,quantity,note:String(req.body.note||'').slice(0,200)}],{session})
  return m})
 res.status(201).json(m)
}
