// profile.js is like a data fetcher — it talks to the outside world and brings the info back.


const EventEmitter = require("events").EventEmitter; //lets your code send signals (like “done!” or “error!”). Example: “Hey! I’ve finished downloading data!”
const https = require("https"); //lets your code connect to other websites securely (like the JSON API).
const http = require("http"); //gives you useful HTTP info (like the meaning of status codes — 404 = Not Found, 200 = OK).
const util = require("util"); //helps one object “inherit” features from another.

/**
 * EventEmitter that fetches a user profile from JSONPlaceholder API.
 * 
    *This function is called whenever your code wants to fetch data for a specific user.
    *   For example:
    *
    *   new Profile(1);
    *
    *   will fetch data from https://jsonplaceholder.typicode.com/users/1.
 * @param userId
 * @constructor
 */
function Profile(userId) {
    EventEmitter.call(this);
    const profileEmitter = this;

    // Connect to the API URL (https://jsonplaceholder.typicode.com/users/:id)
    const url = `https://jsonplaceholder.typicode.com/users/${userId}`;

    const request = https.get(url, function (response) { //“Hey API, please give me info about this user!”
        let body = ""; //We make an empty box (a string) named body. We’ll keep putting little pieces of data into it as they arrive from the website.


        //Its job is: “It failed, let’s not continue.”
        if (response.statusCode !== 200) { //If the response does not have status code 200, it means something went wrong.(200 = “everything’s fine”)
            request.destroy(); //So we stop (abort) the request.
            //Status Code Error
            profileEmitter.emit(
                "error",
                new Error(
                    `Error getting profile for ID ${userId}. (${http.STATUS_CODES[response.statusCode]})`
                )
            );
            return;
            }

            // Collect data chunks
            //“Keep adding each small piece of the puzzle until it’s complete.”
            response.on("data", function (chunk) {
            body += chunk;
            });


            //When data fully received

            response.on('end', function () {            
            try {
                const profile = JSON.parse(body); //We take the body (which is just a long text of JSON). JSON.parse(body) converts it into an object we can use in JavaScript.
                profileEmitter.emit("end", profile); //Then we emit an "end" event to say: “✅ The data’s ready! Here it is!”

            } catch (error) { //If something goes wrong while parsing, we send an “error” event instead.
                profileEmitter.emit("error", error);
            }
            });
        });

          // Handle network errors
          //If the internet connection fails or something unexpected happens — we also emit an “error” event. So nothing crashes, we just report it properly.
            request.on("error", function (error) {
                profileEmitter.emit("error", error);
            });
        }

//This line makes our Profile object act like an EventEmitter — meaning it can use .on("end", ...) and .on("error", ...). So others can “listen” for when the data is ready or when something fails.
util.inherits( Profile, EventEmitter );

//This allows other files (like router.js) to use this Profile function.
module.exports = Profile;