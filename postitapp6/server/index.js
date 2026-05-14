// Importing required libraries (like tools we need for our project)
// 'express' is a framework that helps us create a web server easily
import express from "express";
// 'mongoose' is a library that helps us connect and work with MongoDB (our database)
import mongoose from "mongoose";
// 'cors' allows our frontend (like a React app) to talk to our backend server without security issues
import cors from "cors";

// Importing the UserModel, which defines the structure of a user in our database (like a blueprint)
import UserModel from "./Models/UserModel.js";
import PostModel from "./Models/Posts.js";
// 'bcrypt' is a library used to securely hash (encrypt) passwords so they aren't stored as plain text
import bcrypt from "bcrypt";

// Creating an instance of the Express app (think of it as our web server)
const app = express();

// Middleware: These are functions that process requests before they reach our routes
// This middleware allows our server to understand JSON data sent in requests (like form data)
app.use(express.json());

// This middleware enables CORS so our frontend (e.g., running on localhost:3000) can communicate with our backend
app.use(cors());

// Database connection
// This is the connection string to our MongoDB database hosted online (MongoDB Atlas in this case)
// It includes the username, password, and database name
const connectString ="mongodb://admin:admin123@ac-prjb1xm-shard-00-00.gzxoxom.mongodb.net:27017,ac-prjb1xm-shard-00-01.gzxoxom.mongodb.net:27017,ac-prjb1xm-shard-00-02.gzxoxom.mongodb.net:27017/PostITDb?ssl=true&replicaSet=atlas-74ag6q-shard-0&authSource=admin&appName=PostITCluster";
  //"mongodb+srv://admin:Muscat123@postitcluster.rjk7gw9.mongodb.net/userInfos?appName=PostITCluster";
  
// Starting the server
// The server listens on port 3001 (you can access it at http://localhost:3001)
app.listen(3001, () => {
  // This message appears in the terminal when the server starts successfully
  console.log("You are connected to web server");
});
// Connecting to the MongoDB database using mongoose
mongoose.connect(connectString).then(() => {
  console.log("Web Server connected to mongodb");
});

// Route: POST /registerUser
// This handles user registration (e.g., when someone signs up with name, email, and password)
app.post("/registerUser", async (req, res) => {
  // 'async' means this function can handle tasks that take time (like database operations)
  try {
    // Extracting name, email, and password from the request body (data sent by the user)
    const name = req.body.name;
    const email = req.body.email;
    const password = req.body.password;

    // Hashing the password for security using bcrypt
    // The number 10 is the "salt rounds" (higher means more secure but slower)
    const hashedpassword = await bcrypt.hash(password, 10);

    // Creating a new user based on the UserModel blueprint
    const user = new UserModel({
      name: name, // Assigning the name
      email: email, // Assigning the email
      password: hashedpassword, // Storing the hashed password (not the plain one!)
    });

    // Saving the user to the database (this talks to MongoDB)
    await user.save();

    // Sending a response back to the client (frontend) with the user data and a success message
    res.send({ user: user, msg: "Added." });
  } catch (error) {
    // If something goes wrong (e.g., database error), log it and send an error response
    console.log(error);
    res.status(500).json({ error: "An error occurred" });
  }
});

// Route: POST /login
// This handles user login (checking if the email and password are correct)
app.post("/login", async (req, res) => {
  try {
    // Destructuring: A shortcut to extract email and password from req.body
    const { email, password } = req.body;

    // Searching the database for a user with the provided email
    const user = await UserModel.findOne({ email: email });

    // If no user is found with that email, send an error response
    if (!user) {
      return res.status(500).json({ error: "User not found." });
    }

    // Logging the user for debugging (you can see this in your terminal)
    console.log(user);

    // Comparing the provided password with the hashed password in the database
    const passwordMatch = await bcrypt.compare(password, user.password);

    // If the passwords don't match, send an authentication error
    if (!passwordMatch) {
      return res.status(401).json({ error: "Authentication failed" });
    }

    // If everything is correct, send a success response with the user data
    res.status(200).json({ user, message: "Success." });
  } catch (err) {
    // If an error occurs (e.g., database issue), send an error response with the error message
    res.status(500).json({ error: err.message });
  }
});

// Route: POST /logout
// This handles user logout (in this case, it just sends a success message)
app.post("/logout", async (req, res) => {
  // Note: This is a simple logout. In a real app, you might invalidate a token or session
  res.status(200).json({ message: "Logged out successfully" });
});
/*APIs for Messages */
//POST API - savePost
app.post("/savePost", async (req, res) => {
    try {
      const postMsg = req.body.postMsg;
      const email = req.body.email;
  
      const post = new PostModel({
        postMsg: postMsg,
        email: email,
      });
  
      await post.save();
      res.send({ post: post, msg: "Added." });
    } catch (error) {
      res.status(500).json({ error: "An error occurred" });
    }
  });
  //GET API - getPost Get all posts from the database and send them to the client
app.get("/getPosts", async (req, res) => {
    try {
      // Fetch all posts from the "PostModel" collection, sorted by createdAt in descending order
      const posts = await PostModel.find({}).sort({ createdAt: -1 });
  
      const countPost = await PostModel.countDocuments({});
  
      res.send({ posts: posts, count: countPost });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "An error occurred" });
    }
});
  
//PUT API - likePost

app.put("/likePost/:postId/", async (req, res) => {
    const postId = req.params.postId;// because the user clicks the like button 
    const userId = req.body.userId;
  
    try {
      //search the postId if it exists
      const postToUpdate = await PostModel.findOne({ _id: postId });
  
      if (!postToUpdate) {
        return res.status(404).json({ msg: "Post not found." });
      }
  
      //Search the user Id from the array of users who liked the post.many users can like the post so we have an array of userIds in the post document. We will check if the userId is already in that array or not.
      const userIndex = postToUpdate.likes.users.indexOf(userId);
  
      //indexOf method returns the index of the first occurrence of a specified value in an array.
      //If the value is not found, it returns -1.
  
      //This code will toogle from like to unlike and vice versa. If the user has already liked the post, it will unlike it and if the user hasn't liked the post, it will like it.
      if (userIndex !== -1) {
        // User has already liked the post, so unlike it by removing the userId from the users array and decrementing the like count
        const udpatedPost = await PostModel.findOneAndUpdate(
          { _id: postId },/*  */
          {
            $inc: { "likes.count": -1 }, // $inc is a MongoDB operator that increments (or decrements) the value of a field. Here, we are decrementing the like count by 1.
            $pull: { "likes.users": userId }, // $pull is a MongoDB operator that removes all instances of a value from an array. Here, we are removing the userId from the users array.
          },
          { new: true } // This option tells MongoDB to return the modified document rather than the original. By default, findOneAndUpdate returns the document as it was before the update was applied. Setting new: true changes this behavior so that it returns the document after the update has been applied, which is useful when you want to see the updated state of the document immediately after making changes. 
        );
  
        res.json({ post: udpatedPost, msg: "Post unliked." });// Send the updated post back to the client with a message
      } else {
        // User hasn't liked the post, so like it
        const updatedPost = await PostModel.findOneAndUpdate(
          { _id: postId },
          {
            $inc: { "likes.count": 1 }, // $inc is a MongoDB operator that increments (or decrements) the value of a field. Here, we are incrementing the like count by 1.
            $addToSet: { "likes.users": userId }, // $addToSet is a MongoDB operator that adds a value to an array only if it doesn't already exist. Here, we are adding the userId to the users array if not already present.
          },
          { new: true } // This option tells MongoDB to return the modified document rather than the original. By default, findOneAndUpdate returns the document as it was before the update was applied. Setting new: true changes this behavior so that it returns the document after the update has been applied, which is useful when you want to see the updated state of the document immediately after making changes. 
        );
  
        res.json({ post: updatedPost, msg: "Post liked." });
      }
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "An error occurred" });
    }
  });

app.put("/updateUserProfile/:email/", async (req, res) => {
  //Retrieve the value from the route
  const email = req.params.email;
    const name = req.body.name;
  const password = req.body.password;

  try {
    // Search for the user that will be updated using the findOne method
    const userToUpdate = await UserModel.findOne({ email: email });

    // Check if the user was found
    if (!userToUpdate) {
      return res.status(404).json({ error: "User not found" });
    }
    // Update the user's name
    userToUpdate.name = name;

    //if the user changed the password, change the password in the Db to the new hashed password
    if (password !== userToUpdate.password) {
      const hashedpassword = await bcrypt.hash(password, 10);
      userToUpdate.password = hashedpassword;
    } else {
      //if the user did not change the password
      userToUpdate.password = password;
    }

    // Save the updated user
    await userToUpdate.save(); // Make sure to save the changes

    // Return the updated user as a response
    res.send({ user: userToUpdate, msg: "Updated." });
  } catch (err) {
    // Handle errors, including database or validation issues
    res.status(500).json({ error: err.message }); // Send a more descriptive error message
  }
});
