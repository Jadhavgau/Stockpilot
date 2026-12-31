import mongoose from 'mongoose'
import {Product,Sale,StockMovement} from '../models/index.js'
export default async function(req,res){
 const match={$match:{user:new mongoose.Types.ObjectId(req.user)}}
 const by=format=>Sale.aggregate([match,{$group:{_id:{$dateToString:{format,date:'$createdAt',timezone:'Asia/Kolkata'}},total:{$sum:'$total'}}},{$sort:{_id:-1}},{$limit:format.length>5?30:12},{$sort:{_id:1}}])
 const [products,daily,monthly,top,sum,recent]=await Promise.all([Product.find({user:req.user}),by('%Y-%m-%d'),by('%Y-%m'),
  Sale.aggregate([match,{$unwind:'$items'},{$group:{_id:'$items.name',units:{$sum:'$items.quantity'}}},{$sort:{units:-1}},{$limit:5}]),
  Sale.aggregate([match,{$group:{_id:null,total:{$sum:'$total'},count:{$sum:1}}}]),
  StockMovement.find({user:req.user}).sort('-createdAt').limit(6)])
 const stock={};products.forEach(p=>stock[p.category]=(stock[p.category]||0)+p.quantity)
 res.json({totalProducts:products.length,inventoryValue:products.reduce((a,p)=>a+p.quantity*p.purchasePrice,0),revenue:sum[0]?.total||0,salesCount:sum[0]?.count||0,
  low:products.filter(p=>p.quantity<=p.minStock),stock:Object.entries(stock).map(([name,value])=>({name,value})),daily,monthly,top,recent})
}
