const express = require("express");
const dotenv = require("dotenv");
const { MongoClient, ObjectId, ServerApiVersion } = require("mongodb");
const admin = require("firebase-admin");

const serviceAccount = require("./smart-deal-key.json");

const cors = require("cors");

dotenv.config();

const app = express();
const port = process.env.port || 4000;

// const port = process.env.PORT || 4000;
//medal wordl

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

app.use(cors());
app.use(express.json());

const uri =
  `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@dream.gcatzqm.mongodb.net/?appName=Dream`;

// Create a MongoClient with a MongoClientOptions
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
// veryfyTooken funtion
const tooken = async (req, res, nex) => {
  const authorize = req.headers.authorization;
  if (!authorize) {
    return res.status(404).send({ message: "not fined your token" });
  }
  const token = authorize.split(" ")[1];
  try {
    await admin.auth().verifyIdToken(token);

    nex();
  } catch (err) {
    res.status(404).send({ message: "not fined your token" });
  }
};

async function run() {
  try {
    // await client.connect();   commit for vercel---1

    // in this here write API

    const db = client.db("concepUser");
    const modelsCollection = db.collection("models");
    // get Method find one fined/fineone
    app.get("/models", async (req, res) => {
      const result = await modelsCollection.find().toArray();
      res.send(result);
    });

    app.get("/Latest-models", async (req, res) => {
      const result = await modelsCollection
        .find()
        .sort({ created_at: "asc" })
        .limit(6)
        .toArray(); //asc or desc
      res.send(result);
    });

    app.get("/models/:id", async (req, res) => {
      const { id } = req.params;

      const query = { _id: new ObjectId(id) };
      const result = await modelsCollection.findOne(query);
      res.send(result);
    });
    app.get("/Mymodel", tooken, async (req, res) => {
      const email = req.query.email;
      const result = await modelsCollection
        .find({ created_by: email })
        .toArray();
      res.send(result);
    });
    app.get("/search", async (req, res) => {
      const search = req.query.search;
      const result = await modelsCollection
        .find({ name: { $regex: search, $options: "i" } })
        .toArray();
      res.send(result);
    });

    //post method /inserOne/inserMany
    app.post("/models", async (req, res) => {
      const quer = req.body;
      console.log("quer body", quer);
      const result = await modelsCollection.insertOne(quer);
      res.send(result);
    });

    // patch method
    app.patch("/models/:id", async (req, res) => {
      const { id } = req.params;
      const query = { _id: new ObjectId(id) };
      const updateData = req.body;
      const updateDoc = {
        $set: updateData,
      };
      const result = await modelsCollection.updateOne(query, updateDoc);
      res.send(result);
    });
    //delet mathoe
    app.delete("/models/:id", async (req, res) => {
      const id = req.params.id;

      const email = req.query.email;

      if (!email) {
        return res.status(400).send({ message: "Email is required" });
      }

      const query = { _id: new ObjectId(id), created_by: email };

      const result = await modelsCollection.deleteOne(query);
      res.send(result);
    });

    // await client.db("admin").command({ ping: 1 });  commit for vercel---2
    console.log(
      "Pinged your deployment. commo successfully connected to MongoDB!"
    );
  } finally {
    // await client.close(); commit for --vercel------3
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("server is  runing");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
