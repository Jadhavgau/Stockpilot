import {useState} from 'react'
import {api,msg,money,when,csv} from '../api'
import {useData,useToast,State,Table,Modal,Field} from '../components/ui'
export default function Sales(){
 const products=useData('/products',{limit:10000,sort:'name'}),sales=useData('/sales'),toast=useToast()
 const blank={productId:'',quantity:1},[lines,setLines]=useState([blank]),[customer,setCustomer]=useState(''),[view,setView]=useState(null),[busy,setBusy]=useState(false)
 const all=products.data?.items||[], sub=l=>(all.find(p=>p._id===l.productId)?.sellingPrice||0)*l.quantity
 const set=(i,k,v)=>setLines(lines.map((l,j)=>j===i?{...l,[k]:v}:l))
 const submit=async e=>{e.preventDefault();setBusy(true);try{await api.post('/sales',{customer,items:lines});setLines([blank]);setCustomer('');toast('Sale recorded')}catch(x){toast(msg(x))}setBusy(false);sales.reload();products.reload()}
 return <><h1>Sales</h1><form className="card" onSubmit={submit}><h2>New sale</h2><Field label="Customer (optional)" value={customer} onChange={e=>setCustomer(e.target.value)}/>
 {lines.map((l,i)=><div className="filters" key={i}><select aria-label="Product" required value={l.productId} onChange={e=>set(i,'productId',e.target.value)}><option value="">Select product</option>{all.map(p=><option key={p._id} value={p._id} disabled={!p.quantity}>{p.name} ({p.quantity} available)</option>)}</select>
 <input aria-label="Quantity" type="number" min="1" max={all.find(p=>p._id===l.productId)?.quantity} required value={l.quantity} onChange={e=>set(i,'quantity',e.target.value)}/><span>Subtotal {money(sub(l))}</span>{lines.length>1&&<button type="button" className="plain bad" onClick={()=>setLines(lines.filter((_,j)=>j!==i))}>Remove</button>}</div>)}
 <div className="actions"><button type="button" className="alt" onClick={()=>setLines([...lines,blank])}>Add product</button><button disabled={busy}>Complete sale · {money(lines.reduce((a,l)=>a+sub(l),0))}</button></div></form>
 <section className="card"><h2>Sales history</h2><State q={sales}>{d=><><button className="alt" onClick={()=>csv('sales.csv',d.map(s=>({id:s._id,date:s.createdAt,customer:s.customer,items:s.items.map(i=>`${i.name} x${i.quantity}`).join('; '),total:s.total})))}>Export CSV</button><Table head={['Date','Customer','Items','Total','']} empty="No sales yet." rows={d.map(s=><tr key={s._id}><td>{when(s.createdAt)}</td><td>{s.customer||'Walk-in'}</td><td>{s.items.length}</td><td>{money(s.total)}</td><td><button className="plain" onClick={()=>setView(s)}>View</button></td></tr>)}/></>}</State></section>
 {view&&<Modal title={'Sale of '+when(view.createdAt)} close={()=>setView(null)}><Table head={['Product','Price','Qty','Subtotal']} rows={view.items.map(i=><tr key={i.sku}><td>{i.name}</td><td>{money(i.price)}</td><td>{i.quantity}</td><td>{money(i.lineTotal)}</td></tr>)}/><h2>Total {money(view.total)}</h2></Modal>}</>
}
