import express from 'express'
 import { Pool } from "pg";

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

app.get("/contact", contact)
app.post("/contact", handleContact);
app.get("/home", home);
app.get("/porto/:id", portofolioDetail)



app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
});

 async function home(req, res) {
  const query = 'SELECT * FROM project1'
  const result = await db.query(query)
 res.render("index", { result });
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