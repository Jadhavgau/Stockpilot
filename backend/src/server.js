import 'dotenv/config'
import express from 'express'
import cookies from 'cookie-parser'
import {connect} from './config/db.js'
import api from './routes/index.js'
import {errors} from './middleware/error.js'
const {MONGO_URI,JWT_SECRET,PORT=5000}=process.env
if(!MONGO_URI||!JWT_SECRET){console.error('Missing MONGO_URI or JWT_SECRET. Copy .env.example to .env.');process.exit(1)}
const app=express()
app.use(express.json({limit:'100kb'}),cookies())
app.use((req,res,next)=>{req.body??={};next()})
app.use('/api',api)
app.use(errors)
await connect(MONGO_URI)
app.listen(PORT,()=>console.log('API http://localhost:'+PORT))
