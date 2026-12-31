import mongoose from 'mongoose'
import {Product,Category,StockMovement} from '../models/index.js'
import {text,number,fail} from '../utils/validate.js'
const read=b=>({name:text(b.name,'Name'),sku:text(b.sku,'SKU',40),category:text(b.category,'Category',60),purchasePrice:number(b.purchasePrice,'Purchase price'),sellingPrice:number(b.sellingPrice,'Selling price'),minStock:number(b.minStock,'Minimum stock',{int:true}),description:String(b.description||'').slice(0,500)})
const remember=(user,name)=>Category.updateOne({user,name},{},{upsert:true})
export async function list(req,res){
 const {search='',category='',sort='-createdAt'}=req.query, filter={user:req.user}
 if(search){const rx=new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i');filter.$or=[{name:rx},{sku:rx}]}
 if(category)filter.category=String(category)
 const page=Math.max(1,parseInt(req.query.page)||1), limit=Math.min(10000,Math.max(1,parseInt(req.query.limit)||8))
 const order=['name','-name','quantity','-quantity','sellingPrice','-sellingPrice','-createdAt'].includes(sort)?sort:'-createdAt'
 const [items,count]=await Promise.all([Product.find(filter).sort(order+' _id').skip((page-1)*limit).limit(limit),Product.countDocuments(filter)])
 res.json({items,page,pages:Math.ceil(count/limit)||1})
}
export async function create(req,res){
 const data={...read(req.body),quantity:number(req.body.quantity,'Quantity',{int:true}),user:req.user}
 const p=await mongoose.connection.transaction(async session=>{
  const [p]=await Product.create([data],{session})
  if(p.quantity)await StockMovement.create([{user:req.user,product:p._id,productName:p.name,type:'in',quantity:p.quantity,note:'Opening stock'}],{session})
  return p})
 await remember(req.user,p.category);res.status(201).json(p)
}
export async function update(req,res){
 const p=await Product.findOneAndUpdate({_id:req.params.id,user:req.user},read(req.body),{returnDocument:'after',runValidators:true})
 if(!p)fail(404,'Product not found')
 await remember(req.user,p.category);res.json(p)
}
export async function remove(req,res){if(!await Product.findOneAndDelete({_id:req.params.id,user:req.user}))fail(404,'Product not found');res.status(204).end()}
export const categories=async(req,res)=>res.json((await Category.find({user:req.user}).sort('name')).map(c=>c.name))
