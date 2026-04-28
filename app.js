//Think of app.js as the brain , traffic cop — it receives all cars (requests) and directs them (after deciding) to the right lane (home or user).

const PORT = process.env.PORT || 3000;

//require() means “go get me that tool or file.”

var fs = require('fs');   //fs → stands for File System. Lets us read or write files (images) on your computer.
var path = require('path');   //path → helps us safely build file paths
var router = require("./router.js");    //router → we’re pulling in router.js, which handles “where should this request go?”

// “Hey Node, bring me my toolbox (fs, path, home, user) and also my helper (router.js) who knows how to route cars.”


//Problem: 
//Solution:

//Create a web server
var http = require('http'); //This pulls in Node’s built-in “http” module, which lets us: create web servers, listens requests and send responses from the browser.
http.createServer(function (request, response) { // → creates a web server. Inside the parentheses, we give it a function that will run every time someone visits our server. Example: If you open http://localhost:3000 in your browser — this function runs.

/*That function has two arguments:

*request → info about what the user wants.

*response → info we’ll send back to the user.*/



// Serve static files from /img

/*request.url → The part of the URL after your domain.
*Example: http://localhost:3000/img/pic.png → /img/pic.png */

  if (request.url.startsWith('/img/')) {    //It checks if the user is asking for something from the /img folder.
    const filePath = path.join(__dirname, request.url);   //→ Builds the correct path (safely!) to that image on your computer.
    fs.readFile(filePath, function (err, data) {    //→ Opens the image file from your disk.
      if (err) {
        response.writeHead(404, { 'Content-Type': 'text/plain' });    //Status : Not Found
        response.end('Image not found');    //Text message
      } else {
        response.writeHead(200, { 'Content-Type': 'image/png' });   //Status : OK
        response.end(data);   //Data : Image
      }
    });
    return; // stop here, don’t run the rest of the router
  }

//“Hey router.js, handle this request and decide what to send back!”
  router.home(request, response);   // handles the home page.
  router.user(request, response);   // handles profile pages.

}).listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 


//SUMMARY

/*This file is basically your main entry point — it:

Loads your tools (fs, path, and router.js).

Creates a web server.

Uses the router to handle different pages (home/user).

Runs on port 3000.

Logs a message when ready. */




