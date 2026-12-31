import mongoose,{Schema,model} from 'mongoose'
const user={type:Schema.Types.ObjectId,ref:'User',required:true}, str={type:String,required:true,trim:true}, num={type:Number,required:true,min:0}
const make=(name,def,...idx)=>{const s=new Schema(def,{timestamps:true});idx.forEach(([i,o])=>s.index(i,o));return model(name,s)}
export const User=make('User',{name:str,email:{...str,lowercase:true,unique:true},password:{...str,select:false}})
export const Category=make('Category',{user,name:str},[{user:1,name:1},{unique:true}])
export const Product=make('Product',{user,name:str,sku:{...str,uppercase:true},category:str,purchasePrice:num,sellingPrice:num,quantity:num,minStock:num,description:{type:String,default:''}},[{user:1,sku:1},{unique:true}])
export const StockMovement=make('StockMovement',{user,product:{type:Schema.Types.ObjectId,ref:'Product'},productName:str,type:{type:String,enum:['in','out']},quantity:num,note:String},[{user:1,createdAt:-1}])
export const Sale=make('Sale',{user,customer:String,items:[{product:Schema.Types.ObjectId,name:String,sku:String,price:Number,quantity:Number,lineTotal:Number}],total:num},[{user:1,createdAt:-1}])
