import express from 'express'
 import { Pool } from "pg";
 import bcrypt from "bcrypt";
 import flash from 'express-flash';
 import session from 'express-session';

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

app.get("/contact", contact)
app.post("/contact", handleContact);
app.get("/home", home);
app.get("/porto/:id", portofolioDetail)

app.get("/login", login);
app.post("/login", handleLogin);



app.post("/register", handleRegister)
app.get("/register",register);


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
});

 async function home(req, res) {
  const query = 'SELECT * FROM project1'
  const result = await db.query(query);

  let userData
  if (req.session.user) {
    userData = req.session.user.name;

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
  let {name, eimail, password} = req.body;

  const isRegistered = await  db.query(
  `SELECT * FROM public.userr WHERE eimail= '${eimail}'`
     );

 console.log(isRegistered.rows);
  
  if (isRegistered) {
   // req.flash('eror', 'eimail sudah terdaftar')
   return res.redirect("/register")
    
  }

 const hashedPassword = await bcrypt.hash(password,10)

 const query = `INSERT INTO public.userr (name,eimail,password) VALUES ('${name}','${eimail}','${hashedPassword}')`;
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
}
res.redirect("/home")
}

 app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.log(err);
    } else {
      res.redirect('/login');
    }
  });
}); 
