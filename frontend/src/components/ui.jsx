import {useState,useEffect,useCallback,createContext,useContext} from 'react'
import {X} from 'lucide-react'
import {api,msg} from '../api'
export const Toast=createContext()
export const useToast=()=>useContext(Toast)
export function useData(url,params){
 const [s,set]=useState({loading:true}),key=JSON.stringify(params)
 const load=useCallback(()=>api.get(url,{params:key?JSON.parse(key):{}}).then(r=>set({data:r.data})).catch(e=>set({error:msg(e)})),[url,key])
 useEffect(()=>{load()},[load])
 return {...s,reload:load}
}
export const State=({q,children})=>q.loading?<p className="empty">Loading…</p>:q.error?<p className="empty bad" role="alert">{q.error}</p>:children(q.data)
export const Table=({head,rows,empty})=>rows.length?<div className="scroll"><table><thead><tr>{head.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows}</tbody></table></div>:<p className="empty">{empty}</p>
export const Modal=({title,close,children})=><div className="shade"><div className="card modal" role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button className="plain" onClick={close} aria-label="Close"><X/></button></header>{children}</div></div>
export const Badge=({p})=>p.quantity===0?<span className="badge red">Out of stock</span>:p.quantity<=p.minStock?<span className="badge amber">Low stock</span>:<span className="badge">In stock</span>
export const Field=({label,as:El='input',children,...p})=><label>{label}<El {...p}>{children}</El></label>
