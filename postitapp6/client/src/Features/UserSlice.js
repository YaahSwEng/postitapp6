// Importing example user data (not used in this version but shown as a reference)
// This could be a static list of users for testing purposes

// Importing Redux Toolkit functions to create thunks and slices
// `createAsyncThunk` helps handle asynchronous actions (like API calls)
// `createSlice` helps define state, reducers, and actions in one place
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// Importing `axios` to make HTTP requests (like POST requests to your backend server)
import axios from "axios";

// Defining the initial state for the user-related part of the Redux store
// The state is an object that holds information about the user and the status of API calls
const initialState = {
  user: {}, // Stores the logged-in user's data (e.g., name, email)
  isLoading: false, // Tracks if an API call is in progress
  isSuccess: false, // Tracks if an API call was successful
  isError: false, // Tracks if an API call failed
};

// --- Understanding Thunks ---
// A **thunk** is a special kind of Redux action that can handle asynchronous logic (like fetching data from a server).
// Normally, Redux actions are simple objects (e.g., { type: "ADD_USER", payload: data }).
// But for tasks like API calls, which take time, we need something more powerful.
// A **thunk** is a function that wraps asynchronous code and dispatches actions at different stages (e.g., when the request starts, succeeds, or fails).
// Redux Toolkit's `createAsyncThunk` simplifies this by automatically creating three action types for each thunk:
//   1. **pending**: When the async operation starts (e.g., API call begins).
//   2. **fulfilled**: When the async operation succeeds (e.g., API call returns data).
//   3. **rejected**: When the async operation fails (e.g., API call encounters an error).
// In a MERN app, thunks are commonly used to communicate with your Express.js backend (e.g., to register or log in a user).

// --- Creating a Thunk for Registering a User ---
// `createAsyncThunk` takes two arguments:
// 1. A string "action type" (e.g., "users/registerUser") that identifies the action.
// 2. An async function (payloadCreator) that contains the async logic (e.g., API call) and returns data (the payload).
export const registerUser = createAsyncThunk(
  "users/registerUser", // Action type prefix for this thunk
  async (userData) => {
    // `userData` is the data passed when the thunk is called (e.g., { name, email, password })
    try {
      // Sending a POST request to the backend server (Express.js) at "http://localhost:3001/registerUser"
      // The request body contains the user's name, email, and password
      const response = await axios.post("http://localhost:3001/registerUser", {
        name: userData.name,
        email: userData.email,
        password: userData.password,
      });

      // Logging the response for debugging (you can see the server's response in the console)
      console.log(response);

      // Extracting the user data from the server's response (e.g., the newly created user)
      const user = response.data.user;

      // Returning the user data as the "payload" for the `fulfilled` action
      // This payload will be available in the Redux store to update the state
      return user;
    } catch (error) {
      // If the API call fails (e.g., server is down or invalid data), log the error
      console.log(error);
      // Note: You might want to throw an error here to trigger the `rejected` action
      // e.g., throw new Error("Registration failed");
    }
  },
);

// --- Creating a Thunk for Logging In a User ---
// Similar to `registerUser`, this thunk handles user login
export const login = createAsyncThunk("users/login", async (userData) => {
  try {
    // Sending a POST request to the backend server at "http://localhost:3001/login"
    // The request body contains the user's email and password
    const response = await axios.post("http://localhost:3001/login", {
      email: userData.email,
      password: userData.password,
    });

    // Extracting the user data from the server's response (e.g., the authenticated user)
    const user = response.data.user;

    // Logging the response for debugging
    console.log(response);

    // Returning the user data as the payload for the `fulfilled` action
    return user;
  } catch (error) {
    // If the login fails (e.g., wrong email/password), show an alert to the user
    const errorMessage = "Invalid credentials";
    alert(errorMessage);

    // Throwing an error to trigger the `rejected` action
    // This lets the Redux store know the login failed
    throw new Error(errorMessage);
  }
});

// --- Creating a Thunk for Logging Out a User ---
// This thunk handles user logout
export const logout = createAsyncThunk("users/logout", async () => {
  try {
    // Sending a POST request to the backend server at "http://localhost:3001/logout"
    // This might clear a session or token on the server
    const response = await axios.post("http://localhost:3001/logout");
    // Note: The response isn't used here, but you could return data if needed
  } catch (error) {
    // Log any errors for debugging
    console.log(error);
    throw error;
  }
});

export const updateUserProfile = createAsyncThunk(
  "user/updateUserProfile", // Action type string for Redux
  async (userData) => {
    try {
      // Log the user data being sent for debugging purposes
      // console.log(userData);

      // Send a PUT request to the server to update the user profile
      const response = await axios.put(
        `http://localhost:3001/updateUserProfile/${userData.email}`, // API endpoint for updating user profile
        {
          // Request payload with user data to be updated
          email: userData.email,
          name: userData.name,
          password: userData.password,
          profilePic: userData.profilePic,
        },
      );

      // Extract the updated user data from the server response
      const user = response.data.user;

      // Return the updated user data, which will be used by Redux to update the state
      return user;
    } catch (error) {
      // Log any errors that occur during the request
      console.log(error);
      throw error;
    }
  },
);

// --- Creating a Redux Slice for User Management ---
// A **slice** is a collection of Redux state, reducers, and actions for a specific feature (e.g., user management).
// `createSlice` simplifies defining all of these in one place.
export const userSlice = createSlice({
  name: "users", // Name of the slice (used to identify it in the Redux store)
  initialState, // The initial state defined earlier (user, isLoading, isSuccess, isError)

  // --- Reducers ---
  // Reducers are functions that handle **synchronous** updates to the state.
  // They take the current state and an action, and return the updated state.
  reducers: {},

  // --- Extra Reducers ---
  // `extraReducers` handle **asynchronous** actions, like those from thunks.
  // We use a "builder" to define how the state changes for each thunk's lifecycle (pending, fulfilled, rejected).
  extraReducers: (builder) => {
    // --- Register User Thunk ---
    // When the `registerUser` thunk is pending (API call starts)
    builder.addCase(registerUser.pending, (state) => {
      state.isLoading = true; // Set loading to true to show a spinner in the UI
      state.isError = false; // Reset error state
      state.isSuccess = false; // Reset success state
    });

    // When the `registerUser` thunk is fulfilled (API call succeeds)
    builder.addCase(registerUser.fulfilled, (state, action) => {
      state.isLoading = true; // Bug: This should probably be `false` since the request is done
      // Note: The user data (`action.payload`) isn't stored here. You might want to add:
      // state.user = action.payload;
      state.isSuccess = true; // Mark the registration as successful
      state.isLoading = false; // Stop loading
    });

    // When the `registerUser` thunk is rejected (API call fails)
    builder.addCase(registerUser.rejected, (state) => {
      state.isLoading = false; // Stop loading
      state.isError = true; // Show an error message
    });

    // --- Login Thunk ---
    // When the `login` thunk is pending
    builder.addCase(login.pending, (state) => {
      state.isLoading = true; // Show loading spinner
      state.isError = false; // Reset error state
      state.isSuccess = false; // Reset success state
    });

    // When the `login` thunk is fulfilled
    builder.addCase(login.fulfilled, (state, action) => {
      state.user = action.payload; // Store the logged-in user data in the state
      state.isLoading = false; // Stop loading
      state.isSuccess = true; // Mark the login as successful
      state.isError = false; // Reset error state
    });

    // When the `login` thunk is rejected
    builder.addCase(login.rejected, (state) => {
      state.isLoading = false; // Stop loading
      state.isError = true; // Show an error in the UI
      state.isSuccess = false; // Reset success state
    });

    // --- Logout Thunk ---
    // When the `logout` thunk is pending
    builder.addCase(logout.pending, (state) => {
      state.isLoading = true; // Show loading spinner
      state.isError = false; // Reset error state
      state.isSuccess = false; // Reset success state
    });

    // When the `logout` thunk is fulfilled
    builder.addCase(logout.fulfilled, (state) => {
      state.user = {}; // Clear the user data
      state.isLoading = false; // Stop loading
      state.isSuccess = false; // Reset success status
      state.isError = false; // Reset error status
    });

    // When the `logout` thunk is rejected
    builder.addCase(logout.rejected, (state) => {
      state.isLoading = false; // Stop loading
      state.isError = true; // Show an error
      state.isSuccess = false; // Reset success status
    });

    // --- Update User Profile Thunk ---
    builder.addCase(updateUserProfile.pending, (state) => {
      state.isLoading = true; // Show loading spinner
      state.isError = false; // Reset error state
      state.isSuccess = false; // Reset success state
    });
    builder.addCase(updateUserProfile.fulfilled, (state, action) => {
      state.user = action.payload; // Update the user data in the state
      state.isLoading = false; // Stop loading
      state.isSuccess = true; // Mark the update as successful
      state.isError = false; // Reset error state
    });
    builder.addCase(updateUserProfile.rejected, (state) => {
      state.isLoading = false; // Stop loading
      state.isError = true; // Show an error
      state.isSuccess = false; // Reset success state
    });
  },
});

// Exporting the synchronous actions (not used in this async version but included)
//export const { addUser, deleteUser, updateUser } = userSlice.actions;

// Exporting the reducer to be used in the Redux store
export default userSlice.reducer;
