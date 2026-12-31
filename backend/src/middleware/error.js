export const errors=(e,req,res,next)=>{
 const status=e.status||(e.code===11000?409:e.name==='CastError'?400:500)
 if(status===500)console.error(e)
 res.status(status).json({message:e.code===11000?'That email or SKU already exists':e.name==='CastError'?'Invalid id':status===500?'Something went wrong':e.message})
}
