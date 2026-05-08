const express=require("express");
const session=require("express-session");  //This middleware adds session support
const path=require("path")

const app=express();

app.use(express.urlencoded({ extended: true }));

app.use(
    session({
        secret:"mysecret",
        resave:false,
        saveUninitialized:false,
        cookie:{
            maxAge: 1000*60*60 
        }
    })
);


app.get("/",(req,res)=>{
    res.sendFile(path.join(__dirname,"login.html"));
})

app.post("/login",(req,res)=>{
    const {username,password}=req.body;

    if(username==="admin" && password=="admin"){
        req.session.user=username;
        res.send(`
            <h1>Login Successful</h1>
            <a href="/dashboard">Go to Dashboard</a>
            `)
    }else{
        res.send("<h1>Invalid Credentials</h1>");
    }
});


app.get("/dashboard",(req,res)=>{
    if(req.session.user){
        res.send(`
            <h1>Welcome ${req.session.user}</h1>
            <a href="/logout">Logout</a>
        `);
    }else{
        res.send(`
            <h1>Please login first</h1>
            <a href="/">Login</a>
        `);
    }
});

app.get("/logout",(req,res)=>{
    req.session.destroy((err)=>{
        if(err){
            return res.send("Error logging out");
        }
        res.send(`
            <h1>Logged Out</h1>
            <a href="/">Login Again</a>
        `);
    });
});

app.listen(3000,()=>{
    console.log("Server running on http://localhost:3000");
});