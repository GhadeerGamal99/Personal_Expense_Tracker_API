require('./src/db/mongoose')
const express=require("express")
const app=express()

app.use(express.json())
const userRouter=require("./src/routes/user")
app.use(userRouter)
const port=process.env.port||3000

app.listen(port,()=>{
    console.log("server is running")
})