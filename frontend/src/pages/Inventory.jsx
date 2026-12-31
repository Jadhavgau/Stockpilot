import {api,msg,when} from '../api'
import {useData,useToast,State,Table,Field} from '../components/ui'
export default function Inventory(){
 const products=useData('/products',{limit:10000,sort:'name'}),history=useData('/movements'),toast=useToast()
 const submit=async e=>{e.preventDefault();const form=e.target;try{await api.post('/movements',Object.fromEntries(new FormData(form)));form.reset();toast('Stock updated');history.reload();products.reload()}catch(x){toast(msg(x))}}
 return <><h1>Inventory</h1><State q={products}>{d=><>
 {d.items.filter(p=>p.quantity<=p.minStock).map(p=><p className={'alert '+(p.quantity?'':'out')} key={p._id}>{p.name}: {p.quantity?`low stock, ${p.quantity} left`:'out of stock'}</p>)}
 <form className="card grid" onSubmit={submit}><Field as="select" label="Product" name="productId" required><option value="">Select</option>{d.items.map(p=><option key={p._id} value={p._id}>{p.name} ({p.quantity})</option>)}</Field><Field as="select" label="Type" name="type"><option value="in">Stock in</option><option value="out">Stock out</option></Field><Field label="Quantity" name="quantity" type="number" min="1" required/><Field label="Note" name="note"/><button>Record movement</button></form></>}</State>
 <section className="card"><h2>Movement history (latest 100)</h2><State q={history}>{d=><Table head={['Date','Product','Type','Quantity','Note']} empty="No movements yet." rows={d.map(m=><tr key={m._id}><td>{when(m.createdAt)}</td><td>{m.productName}</td><td>Stock {m.type}</td><td>{m.quantity}</td><td>{m.note}</td></tr>)}/>}</State></section></>
}
