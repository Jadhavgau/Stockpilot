import {useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {BrowserRouter,Routes,Route,NavLink,Navigate} from 'react-router-dom'
import {LayoutDashboard,Package,Boxes,Receipt,BarChart3,Settings,LogOut,Menu} from 'lucide-react'
import {api,msg} from './api'
import {Toast,Field} from './components/ui'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Inventory from './pages/Inventory'
import Sales from './pages/Sales'
import './styles.css'
const nav=[['/','Dashboard',LayoutDashboard],['/products','Products',Package],['/inventory','Inventory',Boxes],['/sales','Sales',Receipt],['/analytics','Analytics',BarChart3],['/settings','Settings',Settings]]
function App(){
 const [user,setUser]=useState(),[open,setOpen]=useState(false),[toast,setToast]=useState('')
 useEffect(()=>{api.get('/auth/session').then(r=>setUser(r.data.user)).catch(()=>setUser(null));const id=api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401&&!e.config.url.startsWith('/auth'))setUser(null);return Promise.reject(e)});return()=>api.interceptors.response.eject(id)},[])
 useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(''),3500);return()=>clearTimeout(t)}},[toast])
 if(user===undefined)return <p className="empty">Loading…</p>
 if(!user)return <Auth done={setUser}/>
 const logout=async()=>{try{await api.post('/auth/logout');setUser(null)}catch(e){setToast(msg(e))}}
 const rename=async e=>{e.preventDefault();try{setUser((await api.put('/auth/me',{name:e.target.name.value})).data);setToast('Profile saved')}catch(x){setToast(msg(x))}}
 return <Toast.Provider value={setToast}><header className="top"><button className="plain" aria-label="Menu" onClick={()=>setOpen(!open)}><Menu/></button><b>StockPilot</b></header>
 <aside className={open?'open':''}><b>StockPilot</b>{nav.map(([to,l,I])=><NavLink key={to} to={to} end onClick={()=>setOpen(false)}><I size={18}/>{l}</NavLink>)}<button onClick={logout}><LogOut size={18}/>Log out</button></aside>
 <main className="page"><Routes><Route path="/" element={<Dashboard/>}/><Route path="/analytics" element={<Dashboard analytics/>}/><Route path="/products" element={<Products/>}/><Route path="/inventory" element={<Inventory/>}/><Route path="/sales" element={<Sales/>}/>
 <Route path="/settings" element={<><h1>Profile settings</h1><form className="card grid" onSubmit={rename}><Field label="Name" name="name" defaultValue={user.name} required/><Field label="Email" value={user.email} disabled/><button>Save profile</button></form></>}/><Route path="*" element={<Navigate to="/"/>}/></Routes></main>
 {toast&&<div className="toast" role="status">{toast}</div>}</Toast.Provider>
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>)
