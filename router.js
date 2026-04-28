/*
*router.js is the decision maker: it looks at the URL the browser asked for, 
*chooses whether to show the home page or a user profile, asks profile.js to fetch user data, 
*and then uses renderer.js to build the HTML to send back.
*/

const Profile = require("./profile.js");    //a module that works as the data-fetcher.
var renderer = require("./renderer.js");    //a helper that supplies templates (header, profile, footer) into HTML.
var querystring = require("querystring");   //a tiny Node helper to read POST body data (like the username submitted from a form).
var commonHeaders = {'Content-Type': 'text/html'};    //a header we reuse to tell the browser "this is HTML" — so we don’t repeat it.

//Purpose: show the homepage (search form) on GET, and handle form submits on POST.
function home(request, response) {  // Handler

   if(request.url === "/") {  // Executer

    //GET requests (when someone opens the page normally): we send the search page.
    if(request.method.toLowerCase() === "get") {

      response.writeHead(200, commonHeaders);   // "OK, here comes HTML!"

    /* The renderer is a helper that knows how to show HTML templates, taken from 'view' function.
     *  The {} means “no extra data to fill in right now.” */

      renderer.view("header", {}, response);
      renderer.view("search", {}, response);
      renderer.view("footer", {}, response);
      response.end();   //Close the connection.

    } else { //If request wasn't GET...

    //POST requests (when someone submits the search form): the username they typed is in the request body.
      //Read the body (data)
      request.on("data", function(postBody) {

        //Parse it to get query.username, to access it.
        var query = querystring.parse(postBody.toString());

        //Redirect the browser (303) to /<username>, so the user() function handles it next.
        response.writeHead(303, {"Location": "/" + query.username});
        response.end();
      });
      
    }
  }
}


//Purpose: Handle requests like /<username> — fetch that user's data and show their profile.
function user(request, response) {
  const userId = request.url.replace("/", "").trim();   //Extract username from URL like /3.
  if (userId === "" || userId === "favicon.ico") return;    //Ignore unwanted requests.

  //Start response with HTML header
  response.writeHead(200, commonHeaders);
  renderer.view("header", {}, response);

  //Ask Profile to fetch user data.
  const profile = new Profile(userId);


  //When data arrives successfully...
  profile.on("end", function (profileJSON) {
    const values = {
      name: profileJSON.name,
      username: profileJSON.username,
      email: profileJSON.email,
      city: profileJSON.address.city,

    // 💡 Generate a unique robot avatar using the username
    avatarUrl: `https://robohash.org/${profileJSON.username}.png?size=300x300`
    };

    //Render the profile page with the user's info
    renderer.view("profile", values, response);
    renderer.view("footer", {}, response);
    response.end();
  });

/*

*When data arrives (end event):

*Pull a few fields from the JSON (name, username, email, city) and pack them into values.

*Render/Provide the profile template with those values.

*Render/Supply footer and end the response.

*/



  ////If an error happens, show an error message, footer, then end.

  profile.on("error", function (error) {
    renderer.view("error", {errorMessage: error.message}, response);
    renderer.view("search", {}, response);
    renderer.view("footer", {}, response);
    response.end();

  });
}

//These two lines export (share) your functions (tools) so other files can import (use) them.
module.exports.home = home;
module.exports.user = user;

/* Here’s what happens step by step in router.js:

1. The main server (app.js) sends every browser request here.

2. If the user visits "/" (the homepage):
   - For GET: show the search form (header + search + footer).
   - For POST: read the username they typed, then redirect to "/<username>".

3. If the user visits "/<username>":
   - Check if it’s a real user or just a stray request (like favicon.ico).
   - Create a Profile to fetch that user’s data from the API.
   - When the data is ready, render the profile page with their info.
   - If there’s an error (like user not found), show an error message instead.
   - Close everything neatly with the footer.

4. Finally, both functions (home and user) are exported so app.js can use them.
*/
