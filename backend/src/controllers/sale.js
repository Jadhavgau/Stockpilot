import mongoose from 'mongoose'
import {Product,Sale,StockMovement} from '../models/index.js'
import {number,round,fail} from '../utils/validate.js'
export const list=async(req,res)=>res.json(await Sale.find({user:req.user}).sort('-createdAt').limit(10000))
export async function one(req,res){const s=await Sale.findOne({_id:req.params.id,user:req.user});if(!s)fail(404,'Sale not found');res.json(s)}
export async function create(req,res){
 const lines=req.body.items
 if(!Array.isArray(lines)||!lines.length||lines.length>50)fail(400,'Add between 1 and 50 products')
 const wanted=new Map()
 for(const l of lines){const id=String(l?.productId||'');wanted.set(id,(wanted.get(id)||0)+number(l?.quantity,'Quantity',{int:true,min:1}))}
 // one transaction: every line succeeds or nothing changes
 const sale=await mongoose.connection.transaction(async session=>{
  const items=[]
  for(const [id,quantity] of wanted){
   const p=await Product.findOneAndUpdate({_id:id,user:req.user,quantity:{$gte:quantity}},{$inc:{quantity:-quantity}},{returnDocument:'after',session})
   if(!p)fail(409,'A product is missing or does not have enough stock. No sale was recorded.')
   items.push({product:p._id,name:p.name,sku:p.sku,price:p.sellingPrice,quantity,lineTotal:round(p.sellingPrice*quantity)})
  }
  const [s]=await Sale.create([{user:req.user,customer:String(req.body.customer||'').slice(0,100),items,total:round(items.reduce((a,i)=>a+i.lineTotal,0))}],{session})
  await StockMovement.create(items.map(i=>({user:req.user,product:i.product,productName:i.name,type:'out',quantity:i.quantity,note:'Sale'})),{session,ordered:true})
  return s})
 res.status(201).json(sale)
}
