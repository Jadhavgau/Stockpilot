import {Link} from 'react-router-dom'
import {ResponsiveContainer,AreaChart,Area,BarChart,Bar,PieChart,Pie,Cell,XAxis,YAxis,Tooltip} from 'recharts'
import {money,when} from '../api'
import {useData,State,Table,Badge} from '../components/ui'
const colors=['#1d4ed8','#0b1b45','#60a5fa','#f59e0b','#14b8a6','#8b5cf6']
const Chart=({title,data,children})=><section className="card"><h2>{title}</h2>{data.length?<ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer>:<p className="empty">No data yet.</p>}</section>
const Trend=({title,data})=><Chart title={title} data={data}><AreaChart data={data}><XAxis dataKey="_id" fontSize={12}/><YAxis fontSize={12}/><Tooltip formatter={money}/><Area dataKey="total" name="Sales" stroke="#1d4ed8" fill="#dbeafe" dot/></AreaChart></Chart>
export default function Dashboard({analytics}){
 const q=useData('/dashboard')
 return <><h1>{analytics?'Analytics':'Dashboard'}</h1><State q={q}>{d=><>
 <div className="stats">{[['Total products',d.totalProducts],['Inventory value (cost)',money(d.inventoryValue)],['Total sales',money(d.revenue),d.salesCount+' transactions'],['Low or out of stock',d.low.length]].map(([l,v,s])=><div className="card" key={l}><span>{l}</span><strong>{v}</strong><small>{s}</small></div>)}</div>
 {!analytics&&<div className="actions"><Link className="btn" to="/products">Manage products</Link><Link className="btn" to="/inventory">Move stock</Link><Link className="btn" to="/sales">New sale</Link></div>}
 <div className="two"><Trend title="Daily sales (last 30 selling days)" data={d.daily}/>
 {analytics?<><Trend title="Monthly revenue" data={d.monthly}/><Chart title="Top-selling products" data={d.top}><BarChart data={d.top}><XAxis dataKey="_id" fontSize={12}/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="units" fill="#1d4ed8" radius={[8,8,0,0]}/></BarChart></Chart></>:null}
 <Chart title="Stock by category" data={d.stock.filter(s=>s.value)}><PieChart><Pie data={d.stock.filter(s=>s.value)} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} label>{d.stock.map((_,i)=><Cell key={i} fill={colors[i%6]}/>)}</Pie><Tooltip/></PieChart></Chart></div>
 {analytics?<section className="card"><h2>Low-stock report</h2><Table head={['Product','SKU','Quantity','Minimum','Status']} empty="Everything is above its minimum." rows={d.low.map(p=><tr key={p._id}><td>{p.name}</td><td>{p.sku}</td><td>{p.quantity}</td><td>{p.minStock}</td><td><Badge p={p}/></td></tr>)}/></section>
 :<section className="card"><h2>Recent stock transactions</h2><Table head={['Product','Type','Quantity','Date']} empty="No transactions yet. Add a product to begin." rows={d.recent.map(m=><tr key={m._id}><td>{m.productName}</td><td>Stock {m.type}</td><td>{m.quantity}</td><td>{when(m.createdAt)}</td></tr>)}/></section>}
 </>}</State></>
}
