import express from 'express'
 import { Pool } from "pg";
 import bcrypt from "bcrypt";
 import flash from 'express-flash';
 import session from 'express-session';
 import multer from 'multer';
 import path from 'path';
 import { log, profile } from 'console';

const db = new Pool({
  user: 'postgres',
  password: 'ampon123',
  host: 'localhost',
  port: 5432,
  database: 'belajar-data-base',
  max:20,
});


const app = express();
const port = 3000;


app.set("view engine" ,"hbs");
app.set("views" ,"src/assets/views");

app.use(express.static("src/assets"));
app.use(express.urlencoded({ extended: false}));

app.use(session({
  secret: 'secretkey',
  resave: false,
  saveUninitialized: true,
 
}));

app.use(flash());

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./src/assets/uploads")
  },
  filename: function (req, file, cb) {
    
    cb(null, file.fieldname + Date.now() + path.extname
    (file.originalname))
  },
})

const upload = multer({ storage: storage })

app.get("/contact", contact)
app.post("/contact", handleContact);
app.get("/home", home);
app.get("/porto/:id", portofolioDetail)

app.get("/login", login);
app.post("/login", handleLogin);
app.get("/logout", logout)


app.post("/register",upload.single("profile"), handleRegister)
app.get("/register" ,register);


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
});

 async function home(req, res) {
   let userData; 
  if (req.session.user) {
    
  
  const query = `SELECT profile FROM public.userr WHERE eimail=
  '${req.session.user.eimail}'`;
  const result = await db.query(query);


  //console.log(result.rows);
  userData = {name: req.session.user.name,
    eimail: req.session.user.eimail,
    profile: result.rows[0].profile}

  }
  
 res.render("index", { userData });
}
function contact(req, res) {
  const phoneNumber = 83345678;
 res.render("contact", { phoneNumber });
}
let accounts =[];
 async function handleContact(req, res){
 // console.log(req.body);
 let {name, description} = req.body;

 console.log(name,description);
 
  
  let accounts = {
    name,
    description,
  };
  const query = `INSERT INTO project1 (name,description) VALUES ('${accounts.name}','${accounts.description}')`;
//const query =`SELECT * FROM project1`
const result = await db.query(query);
console.log(result);

  res.redirect("/home")
  
}
function portofolioDetail(req, res) {
  let { id } = req.params;

 //let result = data.find((element) => element.id == id);
 // console.log(result);
  
  res.render("porto", { id});
  
}
function register(req ,res) {
  res.render("register", { massage: req.flash("erorr")})
};
 async function handleRegister(req, res) {
  let {name, eimail, password,} = req.body;

 //return console.log(req.file);
  const isRegistered = await  db.query(

  `SELECT * FROM public.userr WHERE eimail= '${eimail}'`
     );

     console.log(isRegistered.rows);
     
  
  if (isRegistered.rows.length > 0) {
    req.flash('eror', 'eimail sudah terdaftar')
   return res.redirect("/register")
    
  }
 

 const hashedPassword = await bcrypt.hash(password,10)

 const query = `INSERT INTO public.userr (name,eimail,password,profile)
  VALUES ('${name}','${eimail}','${hashedPassword}','${req.file.filename}')`;
  const result = await db.query(query);
  res.redirect("/login");
};

function login(req,res) {
res.render("login", { massage: req.flash('erorr')})
  
};
 async function handleLogin(req,res) {
  const {eimail, password} = req.body

   const isRegistered = await  db.query(
    `SELECT * FROM public.userr WHERE eimail= '${eimail}'`
      );

const isMatch = await bcrypt.compare(password, isRegistered.rows[0].password)
//console.log(isMatch);

if (!isMatch) {
  req.flash("erorr", "password salah");
 return res.redirect("/login")
}
req.session.user = {
  name :isRegistered.rows[0].name,
  eimail :isRegistered.rows[0].eimail
}
res.redirect("/home")
}

function logout(req, res) {
  req.session.destroy()
  res.redirect("/home")
  
}
