import {Router} from 'express'
import {auth} from '../middleware/auth.js'
import * as a from '../controllers/auth.js'
import * as p from '../controllers/product.js'
import * as st from '../controllers/stock.js'
import * as s from '../controllers/sale.js'
import dashboard from '../controllers/dashboard.js'
const r=Router()
r.post('/auth/register',a.register).post('/auth/login',a.login).post('/auth/logout',a.logout)
r.get('/auth/session',a.current)
r.use(auth)
r.get('/auth/me',a.me).put('/auth/me',a.update)
r.get('/categories',p.categories).get('/products',p.list).post('/products',p.create).put('/products/:id',p.update).delete('/products/:id',p.remove)
r.get('/movements',st.history).post('/movements',st.move)
r.get('/sales',s.list).post('/sales',s.create).get('/sales/:id',s.one)
r.get('/dashboard',dashboard)
export default r
