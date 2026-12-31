import axios from 'axios'
export const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'/api',withCredentials:true})
export const msg=e=>e.response?.data?.message||'Cannot reach the server'
export const money=n=>'₹'+Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2})
export const when=d=>new Date(d).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})
export function csv(name,rows){
 if(!rows.length)return
 const cell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
 const body=[Object.keys(rows[0]),...rows.map(Object.values)].map(r=>r.map(cell).join(',')).join('\n')
 const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob(['\ufeff'+body],{type:'text/csv'})),download:name});a.click();URL.revokeObjectURL(a.href)
}
