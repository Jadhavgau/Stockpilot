import {useState} from 'react'
import {Pencil,Trash2} from 'lucide-react'
import {api,msg,money,csv} from '../api'
import {useData,useToast,State,Table,Badge,Modal,Field} from '../components/ui'
const fields=[['name','Name'],['sku','SKU'],['category','Category'],['purchasePrice','Purchase price','number'],['sellingPrice','Selling price','number'],['quantity','Quantity','number'],['minStock','Minimum stock','number']]
export default function Products(){
 const [f,setF]=useState({search:'',category:'',sort:'-createdAt',page:1}),[edit,setEdit]=useState(null),[err,setErr]=useState('')
 const q=useData('/products',f),cats=useData('/categories'),toast=useToast()
 const change=(k,v)=>setF({...f,page:1,[k]:v})
 const save=async e=>{e.preventDefault();const body=Object.fromEntries(new FormData(e.target));try{edit._id?await api.put('/products/'+edit._id,body):await api.post('/products',body);setEdit(null);toast('Product saved');q.reload();cats.reload()}catch(x){setErr(msg(x))}}
 const del=async p=>{if(!confirm(`Delete ${p.name}? This cannot be undone.`))return;try{await api.delete('/products/'+p._id);toast('Product deleted');if(q.data.items.length===1&&f.page>1)setF({...f,page:f.page-1});else q.reload()}catch(x){toast(msg(x))}}
 const exportAll=async()=>{try{const {data}=await api.get('/products',{params:{limit:10000}});csv('products.csv',data.items.map(({name,sku,category,purchasePrice,sellingPrice,quantity,minStock,description})=>({name,sku,category,purchasePrice,sellingPrice,quantity,minStock,description})))}catch(x){toast(msg(x))}}
 return <><h1>Products</h1><div className="actions"><button onClick={()=>{setEdit({});setErr('')}}>Add product</button><button className="alt" onClick={exportAll}>Export CSV</button></div>
 <section className="card"><div className="filters"><input aria-label="Search" placeholder="Search name or SKU" value={f.search} onChange={e=>change('search',e.target.value)}/>
 <select aria-label="Category" value={f.category} onChange={e=>change('category',e.target.value)}><option value="">All categories</option>{cats.data?.map(c=><option key={c}>{c}</option>)}</select>
 <select aria-label="Sort" value={f.sort} onChange={e=>change('sort',e.target.value)}>{[['-createdAt','Newest'],['name','Name A–Z'],['quantity','Lowest stock'],['-quantity','Highest stock'],['-sellingPrice','Highest price']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>
 <State q={q}>{d=><><Table head={['Product','SKU','Category','Cost','Price','Qty','Status','Actions']} empty="No products found." rows={d.items.map(p=><tr key={p._id}><td title={p.description}>{p.name}</td><td>{p.sku}</td><td>{p.category}</td><td>{money(p.purchasePrice)}</td><td>{money(p.sellingPrice)}</td><td>{p.quantity}</td><td><Badge p={p}/></td><td><button className="plain" aria-label={'Edit '+p.name} onClick={()=>{setEdit(p);setErr('')}}><Pencil size={16}/></button><button className="plain bad" aria-label={'Delete '+p.name} onClick={()=>del(p)}><Trash2 size={16}/></button></td></tr>)}/>
 <div className="pager"><button className="alt" disabled={d.page<=1} onClick={()=>setF({...f,page:f.page-1})}>Previous</button><span>Page {d.page} of {d.pages}</span><button className="alt" disabled={d.page>=d.pages} onClick={()=>setF({...f,page:f.page+1})}>Next</button></div></>}</State></section>
 {edit&&<Modal title={edit._id?'Edit product':'Add product'} close={()=>setEdit(null)}><form className="grid" onSubmit={save}>{fields.filter(([n])=>!(edit._id&&n==='quantity')).map(([n,l,t])=><Field key={n} label={l} name={n} type={t} min={t&&0} step={n.endsWith('Price')?'0.01':t&&1} defaultValue={edit[n]} required/>)}<Field as="textarea" label="Description" name="description" defaultValue={edit.description} maxLength={500}/>{err&&<p className="bad" role="alert">{err}</p>}<button>Save product</button></form></Modal>}</>
}
