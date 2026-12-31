// Run with the API started. Creates two throwaway users in the configured database.
import assert from 'node:assert/strict'
const base=process.env.API_URL||'http://localhost:5000/api'
const client=()=>{let cookie='';return async(method,path,body)=>{const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',cookie},body:body&&JSON.stringify(body)});const set=r.headers.get('set-cookie');if(set)cookie=set.split(';')[0];return {status:r.status,body:r.status===204?null:await r.json()}}}
const a=client(),b=client(),stamp=Date.now(),check=async(label,req,status)=>{const r=await req;assert.equal(r.status,status,label+' '+JSON.stringify(r.body));console.log('ok',label);return r.body}
await check('protected route',a('GET','/dashboard'),401)
for(const [c,n] of [[a,'a'],[b,'b']])await check('register '+n,c('POST','/auth/register',{name:n,email:n+stamp+'@test.dev',password:'password123'}),201)
await check('duplicate email',a('POST','/auth/register',{name:'x',email:'a'+stamp+'@test.dev',password:'password123'}),409)
await check('wrong password',client()('POST','/auth/login',{email:'a'+stamp+'@test.dev',password:'nope'}),401)
const item={name:'Pen',sku:'p1',category:'Office',purchasePrice:5,sellingPrice:10.5,quantity:10,minStock:2}
const p=await check('create product',a('POST','/products',item),201)
await check('negative price',a('POST','/products',{...item,sku:'p2',purchasePrice:-1}),400)
await check('duplicate sku',a('POST','/products',item),409)
assert.equal((await check('edit',a('PUT','/products/'+p._id,{...item,name:'Blue pen',quantity:999}),200)).quantity,10)
await check('other user edit',b('PUT','/products/'+p._id,item),404)
await check('other user sale',b('POST','/sales',{items:[{productId:p._id,quantity:1}]}),409)
assert.equal((await b('GET','/products')).body.items.length,0)
await check('stock in',a('POST','/movements',{productId:p._id,type:'in',quantity:5}),201)
await check('stock out too much',a('POST','/movements',{productId:p._id,type:'out',quantity:16}),409)
const q=await check('second product',a('POST','/products',{...item,sku:'p3',quantity:1}),201)
await check('oversell rolls back',a('POST','/sales',{items:[{productId:p._id,quantity:2},{productId:q._id,quantity:2}]}),409)
const qty=async()=>(await a('GET','/products?search=Blue')).body.items[0].quantity
assert.equal(await qty(),15)
const s=await check('sale',a('POST','/sales',{items:[{productId:p._id,quantity:3}]}),201)
assert.equal(s.total,31.5);assert.equal(await qty(),12)
await check('sale detail',a('GET','/sales/'+s._id),200)
await check('other user sale detail',b('GET','/sales/'+s._id),404)
const race=await Promise.all([1,2].map(()=>a('POST','/sales',{items:[{productId:q._id,quantity:1}]})))
assert.deepEqual(race.map(r=>r.status).sort(),[201,409]);console.log('ok concurrent sales cannot oversell')
const d=await check('dashboard',a('GET','/dashboard'),200);assert.equal(d.revenue,42);assert.equal(d.totalProducts,2)
await check('delete',a('DELETE','/products/'+q._id),204)
await check('logout',a('POST','/auth/logout'),204)
await check('after logout',a('GET','/auth/me'),401)
console.log('ALL API TESTS PASSED')
