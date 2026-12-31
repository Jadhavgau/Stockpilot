import {useState} from 'react'
import {api,msg} from '../api'
import {Field} from '../components/ui'
export default function Auth({done}){
 const [reg,setReg]=useState(false),[err,setErr]=useState(''),[busy,setBusy]=useState(false)
 const submit=async e=>{e.preventDefault();setBusy(true);setErr('');try{done((await api.post('/auth/'+(reg?'register':'login'),Object.fromEntries(new FormData(e.target)))).data)}catch(x){setErr(msg(x))}setBusy(false)}
 return <main className="auth"><section><h1>StockPilot</h1><p>Know what is in stock, what sold, and what to reorder.</p></section>
 <form className="card" onSubmit={submit}><h2>{reg?'Create account':'Log in'}</h2>
 {reg&&<Field label="Name" name="name" required/>}<Field label="Email" name="email" type="email" required/><Field label="Password" name="password" type="password" minLength={reg?8:undefined} required/>
 {err&&<p className="bad" role="alert">{err}</p>}<button disabled={busy}>{reg?'Register':'Log in'}</button>
 <button type="button" className="plain" onClick={()=>{setReg(!reg);setErr('')}}>{reg?'I already have an account':'Create a new account'}</button></form></main>
}
