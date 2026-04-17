// const express = require("express");

// const app = express();

// app.get("/", (req, res) => {
//     res.send("Backend is running 🚀");
// });

// app.listen(5000, () => {
//     console.log("Server running on port 5000");
// });


require("dotenv").config()

const express = require("express")
const cors = require("cors")

const authRoutes = require("./routes/authRoutes")
const workerRoutes = require("./routes/workerRoutes")
const jobRoutes = require("./routes/jobRoutes")

const app = express()

app.use(cors())
app.use(express.json())

app.use("/auth", authRoutes)
app.use("/workers", workerRoutes)
app.use("/jobs", jobRoutes)

app.get("/", (req, res) => {
    res.send("Event Staffing Backend Running 🚀")
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})