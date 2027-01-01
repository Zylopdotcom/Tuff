import { q, type LessonBook } from './types'

const book: LessonBook = {
  // ---------- HTML & CSS basics ----------
  '0:1': {
    say: `HTML is the language every web page is built with. It describes what is on the page: this is a heading, this is a paragraph, this is a picture.

You do that with tags, which are words inside angle brackets. Most come in pairs: an opening tag, the content, then a closing tag with a slash. The browser reads the tags and shows the page.`,
    code: `<!DOCTYPE html>
<html>
  <head>
    <title>Luna's page</title>
  </head>
  <body>
    <h1>My cat Luna</h1>
    <p>She sleeps all day.</p>
  </body>
</html>`,
    tip: `Everything visitors see goes inside <body>. <h1> is the biggest heading, <p> is a paragraph. Close every tag you open.`,
    quiz: [
      q('What is the job of HTML?', ['Describing what is on a web page', 'Choosing the colors and fonts', 'Saving the visitors in a database', 'Making the computer run faster'], 'HTML describes the content and structure. Colors and fonts are the job of CSS.'),
      q('Which one is a correct paragraph?', ['<p>Hello</p>', '<p>Hello<p>', '<p Hello>', '(p)Hello(/p)'], 'A pair opens with <p> and closes with </p>. The slash marks the closing tag.'),
      q('Where do you put the things visitors see?', ['Inside <body>', 'Inside <title>', 'Inside <head>', 'Above <!DOCTYPE html>'], '<body> holds the visible page. <head> holds information about the page, such as its title.'),
    ],
  },
  '0:2': {
    say: `A handful of tags covers most pages. Headings go from <h1> (the main title) down to <h6>. <p> is a paragraph. A list is <ul> (bullets) or <ol> (numbers), with each item inside its own <li>.

A link is <a>. It needs extra information, the address to open, so it has an attribute: href="...". Attributes go inside the opening tag and tell the browser more about that element.`,
    code: `<h2>Things I like</h2>
<ul>
  <li>Football</li>
  <li>Music</li>
</ul>
<img src="cat.jpg" alt="A black cat">
<a href="https://wikipedia.org">Open Wikipedia</a>`,
    tip: `Put every <li> inside the <ul>. For the link, the address goes in href and the words people click go between <a> and </a>.`,
    quiz: [
      q('Which tag makes one item of a list?', ['<li>', '<ul>', '<item>', '<list>'], '<ul> is the whole list. Each item inside it is an <li>.'),
      q('In <a href="https://site.com">Visit</a>, what does the visitor click on?', ['Visit', 'href', 'https://site.com', '<a>'], 'The text between the tags is shown. href is the hidden address it opens.'),
      q('What is the alt text on an image for?', ['Describing the image if it cannot be seen', 'Setting the size of the image', 'Linking the image to a page', 'Adding a border around the image'], 'Screen readers read it aloud, and it appears when the image fails to load.'),
    ],
  },
  '0:3': {
    say: `HTML says what is on the page. CSS says how it looks: colors, fonts, sizes and spacing.

A CSS rule has two parts. First the selector, which elements you mean. Then, in curly brackets, the declarations: a property, a colon, a value and a semicolon. Put your rules in a <style> tag in the page's <head>.`,
    code: `<style>
  body {
    font-family: Arial, sans-serif;
    background: #f0f8ff;
  }
  h1 {
    color: darkblue;
    font-size: 40px;
    margin-bottom: 20px;
  }
</style>
<h1>Hello in blue</h1>`,
    tip: `color changes the text, background changes what is behind it. padding is space inside an element, margin is space outside it.`,
    quiz: [
      q('Which line makes paragraph text red?', ['p { color: red; }', 'p = color red', '<p color: red>', 'color p { red }'], 'Selector first (p), then property: value; inside curly brackets.'),
      q('What is the difference between padding and margin?', ['Padding is inside the element, margin is outside', 'Padding is for text, margin is for images', 'Margin is inside the element, padding is outside', 'They are two names for the same thing'], 'Think of a parcel: padding is the bubble wrap inside the box, margin is the gap to the next box.'),
      q('What does h1 { font-size: 40px; } do?', ['Makes every h1 text 40 pixels tall', 'Adds 40 pixels around every h1', 'Creates 40 headings', 'Makes the first 40 letters bigger'], 'The selector h1 matches every <h1> on the page, and font-size sets the size of its letters.'),
    ],
  },
  '0:4': {
    say: `Writing p { ... } styles every paragraph. Often you want only some of them, so you give elements a name.

A class can be used on many elements: class="note" in the HTML, .note (with a dot) in the CSS. An id is for one single element: id="logo" in the HTML, #logo (with a hash) in the CSS.`,
    code: `<style>
  .note { background: lightyellow; padding: 8px; }
  #welcome { color: green; }
  .menu a { text-decoration: none; }
</style>

<h1 id="welcome">Hi!</h1>
<p class="note">Remember to save.</p>
<p>A normal paragraph.</p>
<p class="note">Take a break.</p>`,
    tip: `Dot for class, hash for id. In the HTML you write the name without the dot or hash: class="note".`,
    quiz: [
      q('How do you select class="card" in CSS?', ['.card', '#card', 'card', '*card'], 'A dot means class. A hash means id.'),
      q('Three boxes should look the same. What should you give them?', ['The same class', 'The same id', 'Three different ids', 'The same <title>'], 'A class can be shared by many elements. An id should appear only once on a page.'),
      q('What does .menu a { color: red; } select?', ['Links inside an element with class "menu"', 'Every link on the page', 'An element called "menu a"', 'Every element that is a link or has class "menu"'], 'A space means "inside": an <a> somewhere within .menu.'),
    ],
  },
  '0:5': {
    say: `By default, blocks stack from top to bottom. Flexbox lets a parent arrange its children: in a row, in a column, centered, or spread out.

Put display: flex on the parent. justify-content then places the children along the main direction (left to right in a row), and align-items places them across it (top to bottom). To center vertically, the parent needs some height.`,
    code: `<style>
  .bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: 60px;
    background: #222;
    color: white;
  }
</style>

<div class="bar">
  <b>My Site</b>
  <span>Login</span>
</div>`,
    tip: `To center something both ways: display: flex, justify-content: center, align-items: center, and a height such as 100vh (the full height of the window) on the parent.`,
    quiz: [
      q('Where do you write display: flex?', ['On the parent of the items', 'On every item', 'On the <head>', 'On the first item in the row'], 'The parent becomes the flex container and arranges its direct children.'),
      q('Which property centers items left to right in a flex row?', ['justify-content: center', 'align-items: center', 'text-size: center', 'float: center'], 'justify-content works along the row. align-items works across it.'),
      q('align-items: center seems to do nothing. What is the likely reason?', ['The parent has no extra height', 'The items have no class', 'Flexbox only works in rows', 'The page has no heading'], 'If the parent is exactly as tall as its items, there is no space to center in. Give it a height.'),
    ],
  },

  // ---------- JavaScript fundamentals ----------
  '1:1': {
    say: `A variable is a labelled box: you put a value in, and use the label to get it back later.

Use const when the value won't change, and let when it will. You'll see var in old code; it does the same job with confusing rules, so avoid it. Text goes in quotes, numbers don't. console.log() prints a value so you can see it.`,
    code: `const city = "Cairo";   // never changes
let score = 10;         // will change

score = score + 5;

console.log(city);      // Cairo
console.log(score);     // 15`,
    tip: `Write let or const only the first time. Your name and color are text, so they need quotes. Your age is a number, so it doesn't.`,
    quiz: [
      q('Which keyword is for a value that will change?', ['let', 'const', 'fixed', 'log'], 'let allows a new value later. Changing a const gives an error.'),
      q('What does this print?\n\nlet a = 3;\na = a + 2;\nconsole.log(a);', ['5', '3', 'a + 2', '32'], 'a starts as 3, then becomes 3 + 2.'),
      q('What is wrong with const name = Sara;', ['The text needs quotes: "Sara"', 'const cannot hold text', 'The name must be in capitals', 'Nothing is wrong'], 'Without quotes, JavaScript looks for a variable called Sara.'),
    ],
  },
  '1:2': {
    say: `Every value has a type. Strings are text in quotes. Numbers are written plainly. Booleans are true or false.

Two types hold many values. An array is an ordered list in square brackets, and you get an item by its position, counting from 0. An object describes one thing with named properties in curly brackets, and you get a value with a dot and its name.`,
    code: `const colors = ["red", "green", "blue"];
console.log(colors[0]);      // red

const movie = {
  title: "Inception",
  year: 2010,
  watched: true,
};
console.log(movie.title);    // Inception
movie.year = 2011;           // change a property`,
    tip: `In an object each line is name: value, and a comma ends the line. Mix the types: a string for your name, a number for your age, true or false for something like isStudent.`,
    quiz: [
      q('const pets = ["cat", "dog", "fish"];\nWhat is pets[1]?', ['"dog"', '"cat"', '"fish"', 'undefined'], 'Positions start at 0: cat is 0, dog is 1, fish is 2.'),
      q('How do you read the age from const user = { name: "Ali", age: 20 }?', ['user.age', 'user[age]', 'age.user', 'user->age'], 'Object, dot, property name. (user["age"] with quotes works too.)'),
      q('Which value is a boolean?', ['true', '"true"', '1.5', '[true]'], 'A boolean is true or false without quotes. "true" in quotes is a string.'),
    ],
  },
  '1:3': {
    say: `A function is a recipe: you write the steps once, give them a name, and run them whenever you want by calling that name.

Most functions take ingredients, called parameters, in the round brackets. return hands a result back to whoever called the function. Code after return doesn't run.`,
    code: `function greet(name) {
  return "Hello, " + name + "!";
}

const message = greet("Mona");
console.log(message);          // Hello, Mona!
console.log(greet("Omar"));    // Hello, Omar!`,
    tip: `Two inputs are separated by a comma: function something(a, b). Use return, not only console.log, so the result can be used elsewhere. Then call your function to test it.`,
    quiz: [
      q('What does this print?\n\nfunction double(n) {\n  return n * 2;\n}\nconsole.log(double(4));', ['8', '4', 'n * 2', 'undefined'], 'n becomes 4, and the function returns 4 * 2.'),
      q('What happens if a function has no return?', ['Calling it gives undefined', 'It returns 0', 'It cannot be called', 'It returns its name'], 'Without return there is no result to hand back, so you get undefined.'),
      q('How do you run a function called start?', ['start();', 'run start;', 'function start;', 'start;'], 'The round brackets call it. Without them you only mention the function.'),
    ],
  },
  '1:4': {
    say: `Programs make decisions with if. You give a condition in round brackets; if it's true, the code in the curly brackets runs. else if checks another condition, and else catches everything that's left.

Compare with > and <, >= and <=, and === for "exactly equal". One equals sign stores a value, three compare.`,
    code: `function ticketPrice(age) {
  if (age < 6) {
    return "free";
  } else if (age < 18) {
    return "half price";
  } else {
    return "full price";
  }
}

console.log(ticketPrice(4));    // free
console.log(ticketPrice(30));   // full price`,
    tip: `There are three cases, so you need if, else if and else. Test your function with a number for each case, including 0.`,
    quiz: [
      q('What does this print?\n\nconst x = 7;\nif (x > 10) {\n  console.log("big");\n} else {\n  console.log("small");\n}', ['small', 'big', 'big and small', 'nothing'], '7 is not greater than 10, so the else part runs.'),
      q('Which one checks whether a equals 5?', ['if (a === 5)', 'if (a = 5)', 'if a equals 5', 'if (a => 5)'], 'One = stores a value. === compares.'),
      q('When does else run?', ['When none of the conditions above were true', 'Always, after the if', 'When the first condition was true', 'Only when there is an error'], 'else is the "otherwise" case.'),
    ],
  },
  '1:5': {
    say: `A loop repeats code so you don't have to write it many times. A for loop has three parts: where to start, how long to keep going, and what to do after each round.

A while loop has only the condition: it repeats as long as that stays true. Make sure something changes inside it, or it never stops.`,
    code: `for (let i = 1; i <= 3; i++) {
  console.log("Lap " + i);
}
// Lap 1, Lap 2, Lap 3

let battery = 30;
while (battery > 0) {
  console.log(battery + "%");
  battery = battery - 10;
}`,
    tip: `i++ means "add 1 to i". Check the edges: with i <= 10 the last round is 10, with i < 10 it is 9.`,
    quiz: [
      q('How many times does this print?\n\nfor (let i = 0; i < 4; i++) {\n  console.log(i);\n}', ['4', '3', '5', 'Forever'], 'i is 0, 1, 2 and 3: four rounds.'),
      q('What does i++ do?', ['Adds 1 to i', 'Doubles i', 'Compares i with 1', 'Ends the loop'], 'It is short for i = i + 1.'),
      q('Why does this loop never end?\n\nlet n = 1;\nwhile (n < 5) {\n  console.log(n);\n}', ['n never changes', 'n starts at 1', 'while needs three parts', 'console.log stops it'], 'n stays 1, so n < 5 is always true. Add n++ inside the loop.'),
    ],
  },
  '1:6': {
    say: `When a page loads, the browser turns its HTML into objects JavaScript can change. This is called the DOM.

First find an element with document.querySelector, using a CSS selector. Then change it, for example its textContent. To react to a click, add an event listener: "when this is clicked, run this function".`,
    code: `<p id="status">Lights are off</p>
<button id="switch">Turn on</button>

<script>
  const status = document.querySelector("#status");
  const button = document.querySelector("#switch");

  button.addEventListener("click", () => {
    status.textContent = "Lights are on!";
    status.style.color = "orange";
  });
</script>`,
    tip: `Put the <script> after the elements it uses, otherwise querySelector finds nothing. Use # for an id, just like in CSS.`,
    quiz: [
      q('What does document.querySelector("#title") do?', ['Finds the element with id "title"', 'Creates an element called title', 'Changes the title of the page', 'Deletes the title'], 'It takes a CSS selector and returns the first element that matches.'),
      q('Which line changes the text of el?', ['el.textContent = "New";', 'el.text("New");', 'el = "New";', 'el.print("New");'], 'textContent is the text inside the element. Giving it a new value updates the page.'),
      q('When does the function in addEventListener("click", fn) run?', ['Each time the element is clicked', 'Once, when the page loads', 'Only the first time it is clicked', 'After a few seconds'], 'The listener waits, and runs the function on every click.'),
    ],
  },

  // ---------- React framework ----------
  '2:1': {
    say: `React is a JavaScript library for building pages out of small pieces called components. Without it, you find each element and change it yourself. With React, you describe what the page should look like, and React updates it when your data changes.

A component is a function that returns something that looks like HTML. That mix is called JSX. Component names start with a capital letter.`,
    code: `function Welcome() {
  return (
    <div>
      <h1>Good morning!</h1>
      <p>Today is a good day to code.</p>
    </div>
  );
}

export default function App() {
  return <Welcome />;
}`,
    tip: `A component returns one outer element, so wrap several in a <div>. Use it like a tag: <Welcome />. To run React on your computer, use "npm create vite@latest" and choose React.`,
    quiz: [
      q('What is a React component?', ['A function that returns part of the page', 'A file full of CSS', 'A type of database', 'A ready-made website you download from npm'], 'Each component describes one piece of the page, and you combine them.'),
      q('Which component name is written correctly?', ['function UserCard() { ... }', 'function userCard() { ... }', 'function user-card() { ... }', 'component UserCard { ... }'], 'Names start with a capital letter, so React can tell them apart from normal HTML tags.'),
      q('Why use React rather than changing the DOM yourself?', ['React updates the page for you when the data changes', 'Browsers can only show pages that were made with React', 'React replaces HTML in the browser', 'The DOM does not work in phones'], 'You describe the result, and React works out what to change on the page.'),
    ],
  },
  '2:2': {
    say: `Components are like cookie cutters: write the shape once, use it many times. What changes from one use to the next comes in through props.

Props look like HTML attributes when you use the component, and arrive as one object in the function. Inside JSX, curly brackets mean "put the value of this JavaScript here".`,
    code: `function Product({ name, price }) {
  return (
    <div className="product">
      <h3>{name}</h3>
      <p>{price} EGP</p>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Product name="Notebook" price={40} />
      <Product name="Pen" price={10} />
    </>
  );
}`,
    tip: `Use the same names in both places: if you write title="..." when using the component, read it with { title }. In JSX you write className instead of class.`,
    quiz: [
      q('What do curly brackets do inside JSX?', ['Insert the value of JavaScript code', 'Start a new component inside this one', 'Write a comment', 'Close the component'], '<h3>{name}</h3> shows whatever is stored in name.'),
      q('How do you show the same component twice?', ['<Card /><Card />', '<Card x2 />', 'Card(); Card();', 'Copy its code and rename it'], 'Use its tag as often as you like. Each use can have different props.'),
      q('Why is it className in JSX and not class?', ['class already means something in JavaScript', 'React styles need different names from CSS styles', 'className is faster', 'It is only a style choice'], 'JSX is JavaScript, where class is a reserved word.'),
    ],
  },
  '2:3': {
    say: `Props pass data down, from a parent component to its child. The child can read them but must not change them: they belong to the parent.

Strings can go in quotes. Everything else, like numbers, booleans, arrays and objects, goes in curly brackets. You can give a prop a default value for when it's missing.`,
    code: `function Badge({ user, size = 48 }) {
  return (
    <div>
      <img src={user.photo} alt={user.name} width={size} />
      <b>{user.name}</b>
    </div>
  );
}

const player = { name: "Salma", photo: "/salma.png" };

export default function App() {
  return <Badge user={player} size={64} />;
}`,
    tip: `age={25} sends a number, age="25" sends text. For the avatar use <img src={avatar} alt={name} />: you can use any image address.`,
    quiz: [
      q('Which way do props travel?', ['From parent to child', 'From child to parent', 'Between any two components', 'From the page to the server'], 'The parent gives them, the child reads them.'),
      q('How do you pass the number 5 as a prop?', ['<Box size={5} />', '<Box size="5px" />', '<Box size=5 />', '<Box {size: 5} />'], 'Anything that is not a plain string goes in curly brackets.'),
      q('What should a child do with its props?', ['Only read them', 'Change them directly', 'Delete them after use', 'Save them in a file'], 'Props belong to the parent. For values that change inside a component, use state.'),
    ],
  },
  '2:4': {
    say: `Props come from outside. State is a component's own memory, for things that change while it's on screen, like a counter or the text in a box.

useState gives you two things: the current value, and a function to change it. Always use that function. When you call it, React runs the component again and updates the page.`,
    code: `import { useState } from "react";

export default function Lamp() {
  const [on, setOn] = useState(false);

  return (
    <div>
      <p>{on ? "The lamp is on" : "The lamp is off"}</p>
      <button onClick={() => setOn(!on)}>Switch</button>
    </div>
  );
}`,
    tip: `Start from useState(0). Each button needs its own onClick with a small arrow function, like onClick={() => setCount(...)}. Without the () => it would run at once.`,
    quiz: [
      q('const [count, setCount] = useState(0);\nWhat is setCount?', ['The function that changes count', 'The current number', 'The starting value', 'A copy of count that never changes'], 'The first item is the value, the second is the function that updates it.'),
      q('Why does count = count + 1 not update the page?', ['React only reacts when you call setCount', 'Numbers cannot be added in React', 'count is always 0', 'The button is missing'], 'Calling the setter is what tells React to draw the component again.'),
      q('What is wrong with onClick={setCount(count + 1)}?', ['It runs immediately, not when clicked', 'onClick should be onclick', 'setCount may only be used outside of the return', 'Nothing is wrong'], 'You must pass a function: onClick={() => setCount(count + 1)}.'),
    ],
  },
  '2:5': {
    say: `React listens to events with props such as onClick, onChange and onSubmit. Each takes a function that receives an event object with details about what happened.

For a text box, keep its text in state: value shows the state, and onChange updates it on every key press. When a form is submitted, the browser reloads the page by default, so stop that with e.preventDefault().`,
    code: `import { useState } from "react";

export default function Search() {
  const [word, setWord] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    console.log("Searching for", word);
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={word} onChange={(e) => setWord(e.target.value)} />
      <button>Search</button>
    </form>
  );
}`,
    tip: `Use one state per input. e.target.value is the text that is in the box right now. Put onSubmit on the <form>, not on the button.`,
    quiz: [
      q('What does e.preventDefault() do in a submit handler?', ['Stops the page from reloading', 'Empties the form', 'Sends the form faster', 'Checks the form for mistakes'], 'Browsers reload the page on submit unless you stop them.'),
      q('What is e.target.value in an input\'s onChange?', ['The text now in the input', 'The name of the input', 'The old text before typing', 'The key that was pressed'], 'e.target is the input itself, and value is what it contains.'),
      q('Where does onSubmit go?', ['On the <form>', 'On the <input>', 'On the <h1>', 'In the CSS'], 'The form is submitted by the button or the Enter key, and onSubmit on the form catches both.'),
    ],
  },

  // ---------- Node.js & backend ----------
  '3:1': {
    say: `JavaScript started inside browsers. Node.js lets it run anywhere: on your laptop or on a server. That's how the same language can build the part of a website people see (the frontend) and the part that stores data and answers requests (the backend).

In Node there is no page, so there's no document or window. Instead you can read files, talk to databases and answer web requests.`,
    code: `// save as time.js
const now = new Date();
console.log("The time is", now.toLocaleTimeString());
console.log("This runs without any web page.");

// run it in the terminal:
// node time.js`,
    tip: `Install Node from nodejs.org (the LTS version). Save your code in a file ending in .js, open a terminal in that folder, and type node followed by the file name.`,
    quiz: [
      q('What does Node.js let you do?', ['Run JavaScript outside the browser', 'Draw web pages faster', 'Write CSS in JavaScript', 'Turn JavaScript into Python'], 'Node runs JavaScript directly on a computer or a server.'),
      q('How do you run a file called app.js?', ['node app.js', 'run app', 'open app.js', 'js app'], 'The command is node, then the file name.'),
      q('Why does document.querySelector fail in Node?', ['There is no web page in Node', 'Node needs a newer version', 'The file must end in .html', 'querySelector was removed'], 'document belongs to the browser. A server has no page to search in.'),
    ],
  },
  '3:2': {
    say: `npm is a huge library of code other people have shared, called packages. It comes with Node.

npm init -y starts a project and creates package.json, a list of what your project needs. npm install adds a package: its code goes in a folder called node_modules, and its name is added to the list. Then you import it in your code.`,
    code: `# in the terminal
npm init -y
npm pkg set type=module
npm install figlet

// banner.js
import figlet from "figlet";
console.log(figlet.textSync("CODE"));

# run it
node banner.js`,
    tip: `Chalk works the same way: install it, then import chalk from "chalk" and wrap text in a color, like chalk.green("..."). The "type": "module" line is what makes import work. Never upload node_modules to GitHub.`,
    quiz: [
      q('What is package.json for?', ['Listing what the project needs', 'Storing the website\'s pages', 'Keeping your passwords', 'Holding the code of every package'], 'With that list, npm install can download everything again on another computer.'),
      q('Where does npm put the packages it downloads?', ['In node_modules', 'In package.json', 'In the Downloads folder', 'On GitHub'], 'The folder can be deleted and recreated with npm install, so it is not shared.'),
      q('Which command adds a package called dayjs?', ['npm install dayjs', 'node dayjs', 'npm dayjs', 'import install dayjs'], 'npm install followed by the package name.'),
    ],
  },
  '3:3': {
    say: `A server waits for requests and sends answers. When you open a web address, your browser sends a request, and some server replies.

Express is a small package that makes this easy. You create an app, then add routes: "when someone asks for this address, do this". Each route gets req (what was asked) and res (your answer). listen starts the server on a port.`,
    code: `import express from "express";

const app = express();

app.get("/joke", (req, res) => {
  res.send("Why do programmers like dark mode? Light attracts bugs.");
});

app.listen(3000, () => {
  console.log("Open http://localhost:3000/joke");
});`,
    tip: `"/" is the home address. First run npm install express. After you change the code, stop the server with Ctrl + C and start it again.`,
    quiz: [
      q('In app.get("/hi", (req, res) => ...), what is res for?', ['Sending the answer', 'Reading what was asked', 'Restarting the server', 'Storing the results'], 'req is the request coming in, res is the response going out.'),
      q('What does localhost mean?', ['Your own computer', 'The nearest server', 'The Express website', 'A private network'], 'localhost:3000 means "port 3000 on this same computer".'),
      q('You changed the code but the page shows the old text. Why?', ['The server must be restarted', 'Express saves old pages forever', 'The port is wrong', 'The browser needs React'], 'The running server still uses the code it started with. Stop it and start it again.'),
    ],
  },
  '3:4': {
    say: `An API is a way for programs to talk to each other. A REST API uses web addresses for things, and HTTP methods for actions: GET reads, POST adds, PUT or PATCH changes, DELETE removes.

The data travels as JSON, which looks like JavaScript objects. app.use(express.json()) lets your server understand JSON that is sent to it; you then find it in req.body.`,
    code: `import express from "express";
const app = express();
app.use(express.json());

const books = [{ id: 1, title: "Dune" }];

app.get("/books", (req, res) => res.json(books));

app.post("/books", (req, res) => {
  const book = { id: books.length + 1, title: req.body.title };
  books.push(book);
  res.status(201).json(book);
});

app.listen(3000);`,
    tip: `The same address can have a GET and a POST route. Test the POST with a tool such as Postman, or with fetch. An array is fine for now: it is emptied when the server restarts.`,
    quiz: [
      q('Which method is used to read data?', ['GET', 'POST', 'DELETE', 'PATCH'], 'GET only reads. POST adds something new.'),
      q('req.body is undefined. What did you probably forget?', ['app.use(express.json())', 'app.listen(3000)', 'res.send()', 'npm init'], 'Express only reads JSON bodies when you switch that on.'),
      q('What does the status code 201 tell the client?', ['Something was created', 'The page was not found', 'The server crashed', 'Nothing changed'], '200 means OK, 201 means created, 404 means not found, 500 means the server failed.'),
    ],
  },
  '3:5': {
    say: `An array in memory disappears when the server stops. A database keeps data safely on disk and finds it quickly, even with millions of rows.

Many databases store data in tables, like spreadsheets, and you talk to them with SQL: INSERT adds rows, SELECT reads them. When a value comes from a user, never glue it into the SQL text. Use ? placeholders, so nobody can sneak in their own commands.`,
    code: `import Database from "better-sqlite3";
const db = new Database("shop.db");

db.exec("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, item TEXT)");

const add = db.prepare("INSERT INTO orders (item) VALUES (?)");
add.run("Coffee");

const all = db.prepare("SELECT * FROM orders").all();
console.log(all);   // [ { id: 1, item: 'Coffee' } ]`,
    tip: `SQLite keeps the whole database in one file, so there is nothing to set up: npm install better-sqlite3. Create the table when the server starts, INSERT in your POST route and SELECT in your GET route.`,
    quiz: [
      q('Why use a database instead of an array?', ['The data stays after a restart', 'Arrays cannot hold text', 'Databases need no code', 'Express does not allow arrays'], 'Memory is emptied when the program stops. A database writes to disk.'),
      q('Which SQL command reads rows?', ['SELECT', 'INSERT', 'CREATE', 'READ'], 'SELECT * FROM users reads every row of users.'),
      q('Why write VALUES (?) instead of adding the user\'s text to the SQL?', ['So nobody can inject their own SQL', 'So the query looks shorter', 'So numbers are rounded', 'So the table is created first'], 'The placeholder keeps the user\'s input as plain data. This prevents SQL injection.'),
    ],
  },

  // ---------- Deploy a project ----------
  '4:1': {
    say: `Git remembers every version of your project, like save points in a game. If you break something, you can go back.

Saving has two steps. git add chooses which changes go into the save. git commit makes the save, with a short message that says what you did. git push uploads your saves to GitHub.`,
    code: `git init                          # start tracking this folder
git add index.html                # choose what to save
git commit -m "Add home page"     # make the save point
git status                        # what has changed?
git log --oneline                 # list the save points

git remote add origin <address>   # connect to GitHub, once
git push -u origin main           # upload`,
    tip: `git add . adds everything in the folder. Write messages that finish the sentence "This change will...": "Add login form", not "stuff". Create an empty repository on GitHub first to get its address.`,
    quiz: [
      q('What does git commit do?', ['Makes a save point of the added changes', 'Uploads the project to GitHub', 'Deletes old versions', 'Downloads a project'], 'A commit is saved on your computer. git push is what uploads it.'),
      q('What is the right order?', ['add, commit, push', 'push, commit, add', 'commit, add, push', 'add, push, commit'], 'Choose the changes, save them, then upload the save.'),
      q('Which is the best commit message?', ['Fix price shown twice in cart', 'changes', 'asdf', 'Final version 2 really final'], 'In a month you want to know what changed without opening the code.'),
    ],
  },
  '4:2': {
    say: `GitHub stores your Git projects online, so you can share them, work with others and never lose them. A project there is called a repository, or repo.

To work together, you make a branch (your own copy to change safely), then open a pull request: "please look at my changes and add them". The README.md file is the first thing visitors see. It's written in Markdown, a simple way to format text.`,
    code: `# Recipe Finder

Find recipes by typing what is in your fridge.

## How to run it

1. npm install
2. npm run dev

## Built with

- React
- Express`,
    tip: `In Markdown, # makes a title, ## a smaller one, and - a bullet. A good README answers: what is it, how do I run it, and what does it look like (add a screenshot).`,
    quiz: [
      q('What is a pull request?', ['A request to add your changes to the project', 'A way to download the newest version of a project', 'A message to GitHub support', 'A copy of the README'], 'Others can read and discuss the changes before they are merged.'),
      q('Why work on a branch?', ['To change things without breaking the main version', 'To make the project smaller', 'To hide the project', 'Because main can only be changed by its first author'], 'If your idea does not work out, main is untouched.'),
      q('In a README, what does "## Setup" show?', ['A medium-size heading', 'A bullet point', 'A hidden comment', 'A link'], 'More # signs make a smaller heading.'),
    ],
  },
  '4:3': {
    say: `Deploying means putting your project on a server so anyone can open it. Vercel does that for free for small projects, and it's connected to GitHub: every time you push, it builds your site and publishes the new version.

Secrets such as API keys never go in the code, because anyone can read it on GitHub. You add them in Vercel's settings as environment variables.`,
    code: `# check that the real build works on your computer first
npm run build

# then publish by pushing
git add .
git commit -m "Ready for launch"
git push

# Vercel: Add New > Project > choose the repo > Deploy
# your site: https://your-project.vercel.app`,
    tip: `If the deployment fails, open its build log and read the first red error: it is usually the same one npm run build shows on your computer.`,
    quiz: [
      q('What does deploying a project mean?', ['Making it available online', 'Deleting its old versions', 'Checking it for spelling mistakes', 'Turning it into a phone app'], 'It runs on a server with an address anyone can open.'),
      q('Where does a secret API key belong?', ['In the host\'s environment variables', 'In the README', 'In a comment at the top of the main file', 'In the commit message'], 'Code on GitHub can be read by others, and bots search it for keys.'),
      q('After connecting GitHub to Vercel, how do you publish a change?', ['Push it to GitHub', 'Email it to Vercel', 'Delete and create the project again', 'Restart your computer'], 'Vercel sees the push, builds the project and publishes it.'),
    ],
  },
}

export default book
