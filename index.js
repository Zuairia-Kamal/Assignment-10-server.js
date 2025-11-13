const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const admin = require("firebase-admin");
require("dotenv").config();
const serviceAccount = require("./serviceKey.json");
const app = express();
const port = 3000;

// app.use(cors({
//   origin: ["http://localhost:5173", "https://krishilink-client.vercel.app"],
//   methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//   allowedHeaders: ["Content-Type", "Authorization"]
// }));
app.use(cors());
app.use(express.json());


admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
const uri = `mongodb+srv://${process.env.DB_USERNAME}:${process.env.DB_PASSWORD}@cluster0.tyuvzez.mongodb.net/${process.env.DB_NAME}?retryWrites=true&w=majority&appName=Cluster0`;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});


const verifyToken = async (req, res, next) => {
  const authorization = req.headers.authorization;
  if (!authorization)
    return res.status(401).send({ message: "Unauthorized. Token missing!" });

  const token = authorization.split(" ")[1];
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).send({ message: "Invalid or expired token." });
  }
};
async function run() {
  try {
    
    // await client.connect();
    // const cline.db('admin').command({ping:1})
    console.log("Connected to MongoDB successfully!");

    const db = client.db("krishilink");
    const cropsCollection = db.collection("crops");
    const decorCollection = db.collection("decor");
    const postCollection= db.collection("posts");
    const usersCollection = client.db("krishilink").collection("users");
    const interestsCollection = db.collection("interests");
    //const usersCollection = db.collection("users");

    
    app.get("/crops", async (req, res) => {
    const result = await cropsCollection.find().toArray();
    res.send(result);
    console.log(result);
});

app.get("/my-posts", async (req, res) => {
  const crops = req.params.crops;
  console.log("Fetching my-posts for:", email);
  // const crops = await cropsCollection.find({ userEmail: email }).toArray();
  res.json(crops);
});

    app.get("/crops/:id", async (req, res) => {
  const { id } = req.params;
  const crop = await cropsCollection.findOne({ _id: new ObjectId(id) });
  res.send(crop);
});

app.get("/decor", async (req, res) => {
  const result = await decorCollection.find().toArray();
  res.send(result);
  console.log("Fetched decor:", result.length);
});

app.get("/decor/:id", async (req, res) => {
  const { id } = req.params;
  const decor = await decorCollection.findOne({ _id: new ObjectId(id) });
  res.send(decor);
  console.log("Fetched decor item:", decor?._id);
});


    // app.post("/crops", verifyToken, async (req, res) => {
    //   try {
    //     const crop = req.body;
    //     crop.owner = {
    //       ownerId: req.user.uid,
    //       ownerName: req.user.name || "Unknown",
    //       ownerEmail: req.user.email,
    //     };
    //     crop.interests = [];
    //     crop.createdAt = new Date();
    //     crop.updatedAt = new Date();

    //     const result = await cropsCollection.insertOne(crop);
    //     res.send({ success: true, result });
    //   } catch (err) {
    //     console.error("Failed to add crop:", err);
    //     res.status(500).send({ message: "Failed to add crop" });
    //   }
    // });
//     app.post("/crops", async (req, res) => {
//   const data = req.body;
//   const result = await cropsCollection.insertOne(data);
//   res.send({ success: true, result });
// });
// app.put("/crops/:id", verifyToken, async (req, res) => {
//   try {
//     const { id } = req.params;
//     const updateData = req.body;

//     if (!ObjectId.isValid(id)) {
//       return res.status(400).json({ message: "Invalid ID" });
//     }
//     const result = await cropsCollection.findOneAndUpdate(
//       { _id: new ObjectId(id), "owner.ownerId": req.user.uid },
//       { $set: { ...updateData, updatedAt: new Date() } },
//       { returnDocument: "after" }
//     );
//     if (!result.value) {
//       return res.status(404).json({ message: "Crop not found or not authorized" });
//     }

//     res.json(result.value);
//   } catch (err) {
//     console.error("Update failed:", err);
//     res.status(500).json({ message: "Update failed" });
//   }
// });
app.post("/crops", async (req, res) => {
  try {
    console.log("Received data:", req.body);

    const { name, description, image, owner } = req.body;

    if (!name || !description || !image) {
      return res.status(400).json({ message: "Missing required fields." });
    }
    const crop = {
      name,
      description,
      image,
      owner: owner || { ownerName: "Anonymous", ownerEmail: "N/A" },
      createdAt: new Date(),
    };

    const result = await cropsCollection.insertOne(crop);
    res.status(201).json({ success: true, result });
  } catch (err) {
    console.error("Error adding crop:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
});



app.put("/crops/:id", async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  const result = await cropsCollection.updateOne({ _id: new ObjectId(id) }, { $set: data });
  res.send({ success: true, result });
});


 
    app.delete("/crops/:id", async (req, res) => {
  const { id } = req.params;
  const result = await cropsCollection.deleteOne({ _id: new ObjectId(id) });
  res.send({ success: true, result });
});

//  app.post("/crops/:id/interests", async (req, res) => {
//   const cropId = req.params.id;
//   const interest = { cropId, ...req.body };
//   const result = await db.collection("interests").insertOne(interest);
//   res.json({ interest: result });
// });

// app.get("/user/interests", async (req, res) => {
//   const userEmail = req.user.email; 
//   const interests = await db.collection("userInterests").find({ userEmail }).toArray();
//   res.json(interests);
// });

app.post("/crops/:id/interests", async (req, res) => {
  const cropId = req.params.id;
  const { userEmail } = req.body;
  const crop = await db.collection("crops").findOne({ _id: new ObjectId(cropId) });
  if (!crop) return res.status(404).json({ message: "Crop not found" });
  const interest = {
    userEmail,
    cropId,
    cropName: crop.name,
    cropImage: crop.image,
    cropDescription: crop.description,
    createdAt: new Date(),
  };
  const result = await db.collection("interests").insertOne(interest);
  res.json(interest);
});




   app.get("/api/user/profile", async (req, res) => {
  try {
    const email = req.query.email; 
    if (!email) return res.status(400).json({ message: "Email required" });

    const user = await usersCollection.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

app.put("/api/user/profile", async (req, res) => {
  try {
    const { name, email, photo } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    await usersCollection.updateOne(
      { email },
      { $set: { name, photo } },
      { upsert: true }
    );

    res.json({ name, email, photo });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});



    app.get("/search", async (req, res) => {
      try {
        const searchText = req.query.q || "";
        const crops = await cropsCollection
          .find({ name: { $regex: searchText, $options: "i" } })
          .toArray();
        res.send(crops);
      } catch (err) {
        console.error("Search failed:", err);
        res.status(500).send({ message: "Search failed" });
      }
    });
  } catch (err) {
    console.error("MongoDB connection failed:", err);
  }
}

run().catch(console.dir);
//krishilink
//8ySoEsHBknc6VDW4
app.get("/", (req, res) => {
  res.send("KrishiLink server is running fine!");
});
app.listen(port, () => {
  console.log(`KrishiLink server listening at http://localhost:${port}`);
});
