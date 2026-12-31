export class ApiError extends Error{constructor(status,message){super(message);this.status=status}}
export const fail=(s,m)=>{throw new ApiError(s,m)}
export const text=(v,label,max=100)=>{if(typeof v!=='string'||!v.trim()||v.length>max)fail(400,`${label} is required (max ${max} characters)`);return v.trim()}
export const number=(v,label,{int=false,min=0}={})=>{const n=Number(v);if(v===''||v==null||!Number.isFinite(n)||n<min||n>1e9||(int&&!Number.isInteger(n)))fail(400,`${label} must be ${int?'a whole number':'a number'} of at least ${min}`);return n}
export const round=n=>Math.round(n*100)/100
