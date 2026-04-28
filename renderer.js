//renderer.js is your HTML builder. It reads template files, inserts data, and delivers complete pages to the browser.

var fs = require("fs");   //lets you read and write files (read HTML files from views folder).


/*
*   mergeValues() - “fills in the data into blanks ( placeholders )”.
*   values is an object ({x:"a", y:"b"}) that holds data ({key="name", key="city"}) you want to fill in,
*   content is your raw HTML text (with tags like '<h1>Hello!</h1>' ).
*   "{{" + key + "}}" → joins strings together to make something like "{{name}}".
*   The + signs glue text parts together (not add numbers).
*/
function mergeValues(values, content) {

  //Cycle over the keys
  for(var key in values) {

    //Replace all {{key}} with *data from the values object
    content = content.replace("{{" + key + "}}", values[key]);
  }
  //returns the finished HTML (merged content).
  return content;
}

/* Template files = views/header.html or views/profile.html
*  The {encoding: "utf8"} makes sure it’s read as plain text.
*  readFileSync = Synchronously reads the entire contents of a file.
*/


function view(templateName, values, reponse) {

  //Read from the template file
  var fileContents = fs.readFileSync('./views/' + templateName + '.html', {encoding: "utf8"});

  //Insert values in to the content
  fileContents = mergeValues(values, fileContents);

  //Write, and send the finished HTML straight to the user’s browser as part of the webpage.
  reponse.write(fileContents);
}

//makes the view() function available to other files (like router.js), to render HTML.
module.exports.view = view;