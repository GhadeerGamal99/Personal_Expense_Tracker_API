const express=require("express")
const router=express.Router()
const User=require("../models/user")
const auth = require("../middleware/auth")
router.post("/user",async(req,res)=>{
    try{
        const user= new User(req.body)
        const token=await user.generateToken()
        await user.save()
        res.status(200).send({user,token})
    }
    catch(e){
        res.status(400).send(e)
    }
})
router.post("/login",async (req,res)=>{
    try{
      const user=await User.findByCredentials(req.body.email,req.body.password)
        res.status(200).send({user})
    }
    catch(e){
        res.status(400).send(e.message)
    }
})

router.get("/profile",auth,async(req,res)=>{
   
        res.status(200).send(req.user)
   
})

router.patch("/profile", auth, async (req, res) => {
    const allowedUpdates = ["username", "email", "password", "age", "monthlyBudget"];
    const updates = Object.keys(req.body);
    const isValidOperation = updates.every((field) => allowedUpdates.includes(field));

    if (!isValidOperation) {
        return res.status(400).send({ error: "Invalid updates!" });
    }

    try {
        updates.forEach((field) => {
            req.user[field] = req.body[field];
        });

        await req.user.save();
        res.status(200).send(req.user);
    } catch (e) {
        if (e.code === 11000) {
            return res.status(400).send({ error: "Email already exists" });
        }
        res.status(400).send({ error: e.message });
    }
});

router.delete("/profile",auth, async (req, res) => {
    try {
       
        console.log(req.user)
        await req.user.deleteOne();
        res.status(200).send({ message: "Account deleted successfully" });
    } catch (e) {
        res.status(500).send({ error: e.message });
    }
});

router.delete("/logout",auth,async (req,res)=>{
    try{
        req.user.tokens= req.user.tokens.filter((el)=>{
            return el !== req.token
        })
        await req.user.save()
        res.send()
    }
    catch(e){
        res.status(500).send(e)
    }
})
router.delete("/logoutAll",auth,async (req,res)=>{
    try{
       
        req.user.tokens= []
        await req.user.save()
        res.send()
    }
    catch(e){
        res.status(500).send(e)
    }
})
module.exports=router