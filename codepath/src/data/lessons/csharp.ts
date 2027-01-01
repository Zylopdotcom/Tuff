import { q, type LessonBook } from './types'

const book: LessonBook = {
  // ---------- C# basics ----------
  '0:1': {
    say: `C# (say "see sharp") is the language Unity games are written in. Every value has a type, and you write the type before the name.

int holds whole numbers, float numbers with a decimal point, string text, and bool true or false. A float needs an f at the end: 1.5f. Every instruction ends with a semicolon.`,
    code: `int coins = 12;
float speed = 4.5f;
string weapon = "Bow";
bool isAlive = true;

coins = coins + 3;

Console.WriteLine(coins);                  // 15
Console.WriteLine($"{weapon}, speed {speed}");  // Bow, speed 4.5`,
    tip: `Put a $ before the quotes to place variables inside text with curly brackets. To run C# on your computer, install the .NET SDK, then type: dotnet new console, and dotnet run.`,
    quiz: [
      q('Which line is correct?', ['float height = 1.8f;', 'float height = 1.8', 'height float = 1.8f;', 'string height = 1.8f;'], 'Type, name, value, and a semicolon. A float value ends with f.'),
      q('Which type fits "has the player found the key"?', ['bool', 'int', 'string', 'float'], 'It is either true or false.'),
      q('int lives = 3;\nlives = lives - 1;\nWhat is lives now?', ['2', '3', '-1', 'An error'], 'The type is only written the first time. After that you can change the value.'),
    ],
  },
  '0:2': {
    say: `Games make decisions all the time: if the health is 0, the game is over. In C# the condition goes in round brackets, and what should happen goes in curly brackets.

Use == to compare, because a single = stores a value. The % sign gives what is left after dividing: 7 % 2 is 1, because 2 fits three times and 1 is left.`,
    code: `int health = 35;

if (health <= 0)
{
    Console.WriteLine("Game over");
}
else if (health < 50)
{
    Console.WriteLine("Careful!");    // this one runs
}
else
{
    Console.WriteLine("Healthy");
}

Console.WriteLine(17 % 5);            // 2`,
    tip: `Even numbers can be divided by 2 with nothing left. So look at number % 2 and compare it with 0.`,
    quiz: [
      q('What is 10 % 3?', ['1', '3', '0', '3.33'], '3 fits three times in 10, which makes 9. 1 is left.'),
      q('What is wrong with if (score = 100)?', ['= stores a value, == compares', 'The brackets are wrong', 'score must be text', 'It needs a semicolon'], 'Write if (score == 100).'),
      q('int x = 20;\nif (x > 50) { ... } else if (x > 10) { ... } else { ... }\nWhich part runs?', ['The second', 'The first', 'The third', 'The first and the second'], '20 is not above 50, but it is above 10. Only one part runs.'),
    ],
  },
  '0:3': {
    say: `A loop repeats code. for is the one to use when you know how many times: it has a start, a condition and a step. while repeats as long as something is true.

foreach goes through a collection, such as all enemies in a list, and gives you one at a time.`,
    code: `for (int i = 3; i > 0; i--)
{
    Console.WriteLine(i);          // 3, 2, 1
}
Console.WriteLine("Go!");

string[] items = { "Sword", "Shield", "Potion" };
foreach (string item in items)
{
    Console.WriteLine($"You found: {item}");
}`,
    tip: `For a table of 5 you need i from 1 to 10 and a line such as "5 x 1 = 5". The math can go right inside the text: {5 * i}.`,
    quiz: [
      q('How many lines does this print?\n\nfor (int i = 0; i < 5; i++)\n{\n    Console.WriteLine(i);\n}', ['5', '4', '6', 'It never stops'], 'i is 0, 1, 2, 3 and 4.'),
      q('Which loop is best to visit every enemy in a list?', ['foreach', 'if', 'switch', 'return'], 'foreach hands you one item at a time, without counting.'),
      q('What does i-- do?', ['Takes 1 away from i', 'Makes i negative', 'Ends the loop', 'Skips one round'], 'It is short for i = i - 1.'),
    ],
  },
  '0:4': {
    say: `A method is a named set of steps, what other languages call a function. You write the type of its result, its name, and its inputs with their types.

return hands back the result. If a method gives nothing back, its type is void. Good methods do one thing and have a name that says what.`,
    code: `int Damage(int attack, int armor)
{
    int result = attack - armor;
    if (result < 0)
    {
        return 0;
    }
    return result;
}

Console.WriteLine(Damage(30, 12));    // 18
Console.WriteLine(Damage(5, 12));     // 0`,
    tip: `The factorial of 4 is 1 * 2 * 3 * 4 = 24. Start with a result of 1 (not 0), and multiply it inside a loop.`,
    quiz: [
      q('What does void mean before a method\'s name?', ['It gives nothing back', 'It has no inputs', 'It is empty', 'It can only run once'], 'The word before the name is the type of the result. void means there is none.'),
      q('Why must a factorial start with result = 1 and not 0?', ['Anything times 0 stays 0', 'C# starts counting at 1', '0 is not an int', 'The loop would not run'], '0 * 1 * 2 * 3 is 0, whatever comes after.'),
      q('int Twice(int n) { return n * 2; }\nWhat is Twice(Twice(3))?', ['12', '6', '9', '33'], 'The inner call gives 6, and twice 6 is 12.'),
    ],
  },
  '0:5': {
    say: `A class is a blueprint. It says what something has (its properties) and what it can do (its methods). From one blueprint you can make many objects with new.

Every enemy on the screen can come from one Enemy class, each with its own health. The constructor, a method with the same name as the class, runs when the object is made and sets the starting values.`,
    code: `Chest wooden = new Chest("Wooden chest", 20);
Chest golden = new Chest("Golden chest", 500);

golden.Open();     // Golden chest: you got 500 coins!

class Chest
{
    public string Name;
    public int Coins;

    public Chest(string name, int coins)
    {
        Name = name;
        Coins = coins;
    }

    public void Open()
    {
        Console.WriteLine($"{Name}: you got {Coins} coins!");
    }
}`,
    tip: `public lets other code use a property. In a small program like this one, the class goes below the code that uses it. Create a player with new and print one of its properties.`,
    quiz: [
      q('What is the difference between a class and an object?', ['A class is the blueprint, an object is made from it', 'An object is the blueprint, a class is made from it', 'They are two words for the same thing', 'A class is faster than an object'], 'One Enemy class, many enemy objects.'),
      q('What does new Chest("Box", 5) do?', ['Creates an object and runs the constructor', 'Creates a new class', 'Opens the chest', 'Changes the name and coins of all existing chests'], 'new makes the object, and the constructor sets its starting values.'),
      q('You have two Player objects and change the health of one. What about the other?', ['It stays the same', 'It changes too', 'It is deleted', 'You get an error'], 'Each object has its own values.'),
    ],
  },
  '0:6': {
    say: `Many things in a game are alike: a player, a zombie and a boss all have health and can be hurt. Inheritance lets you write that once in a base class and build the others on top of it.

class Dog : Animal means "a Dog is an Animal, plus more". It gets everything public from Animal. virtual marks a method that subclasses may replace, and override replaces it.`,
    code: `Animal a = new Dog();
a.Speak();                     // Woof!
Console.WriteLine(a.Legs);     // 4

class Animal
{
    public int Legs = 4;

    public virtual void Speak()
    {
        Console.WriteLine("...");
    }
}

class Dog : Animal
{
    public override void Speak()
    {
        Console.WriteLine("Woof!");
    }
}`,
    tip: `Put what every character has (name, health, a TakeDamage method) in Character. In Enemy, add only what is special about enemies.`,
    quiz: [
      q('What does class Boss : Enemy mean?', ['Boss is an Enemy and gets what Enemy has', 'Enemy is a kind of Boss', 'Boss and Enemy are in one file', 'Boss contains a list of enemies'], 'The class after the colon is the base class.'),
      q('Why use inheritance?', ['To write shared code once', 'To make the game run faster', 'To hide the code', 'Because every class needs it'], 'Fix a bug in Character, and it is fixed for every character.'),
      q('What does override do?', ['Replaces a method of the base class', 'Deletes the base class', 'Calls the method of the base class twice', 'Makes a method private'], 'The base method must be marked virtual to allow it.'),
    ],
  },

  // ---------- Unity editor basics ----------
  '1:1': {
    say: `Unity is the program you build your game in. Get it through Unity Hub, which installs the editor and keeps your projects together. The Personal license is free for beginners.

The window is made of panels. Hierarchy: everything in the scene, as a list. Scene: where you build and move things. Game: what the player sees. Inspector: the details of whatever you clicked. Project: all your files.`,
    code: `Scene      build here: move and arrange things
Game       what the camera shows the player
Hierarchy  list of every object in the scene
Inspector  settings of the selected object
Project    your files: scripts, images, sounds
Console    messages and errors

Moving around the Scene view:
  right mouse + W A S D   fly around
  mouse wheel             zoom
  F                       focus on the selected object`,
    tip: `In Unity Hub: Installs > add the recommended LTS version, then Projects > New project > a 3D template. The first start takes a few minutes. Changes you make while Play is pressed are lost when you stop.`,
    quiz: [
      q('Where do you change the settings of the selected object?', ['Inspector', 'Hierarchy', 'Game', 'Console'], 'Click an object, and the Inspector shows everything about it.'),
      q('What is the difference between Scene and Game?', ['Scene is where you build, Game is what the player sees', 'Scene is 2D, Game is 3D', 'Game is where you write code', 'Scene shows the finished game, Game shows your script files'], 'The Game view looks through the camera.'),
      q('You moved a wall while the game was playing. What happens when you stop?', ['It goes back to where it was', 'It stays there', 'It is deleted', 'Unity asks you to save'], 'Changes made in Play mode are not kept.'),
    ],
  },
  '1:2': {
    say: `Everything in a Unity scene is a GameObject: the player, a light, the camera, an invisible trigger. By itself it's just an empty container with a place in the world.

Every GameObject has a Transform with three parts: position, rotation and scale. Position uses three axes: x is left and right, y is up and down, z is forward and back.`,
    code: `Create one:  GameObject menu > 3D Object > Cube

Tools (keyboard):
  W  move
  E  rotate
  R  scale

Example positions:
  Plane   (0, 0, 0)
  Cube    (0, 0.5, 0)    stands on the plane
  Sphere  (2, 0.5, 0)    2 units to the right

Ctrl + D  copies the selected object`,
    tip: `A cube is 1 unit high and its position is its center. So with y = 0.5 it stands exactly on a plane at y = 0. Give your objects clear names with F2.`,
    quiz: [
      q('Which axis is up and down in Unity?', ['y', 'x', 'z', 'w'], 'x is left and right, z is forward and back.'),
      q('What does every GameObject have?', ['A Transform', 'A Rigidbody', 'A script', 'A color'], 'Everything in a scene has a position, a rotation and a scale.'),
      q('A cube at y = 0 is half inside the floor. Why?', ['Its position is its center', 'The floor is broken', 'Cubes are always too big', 'Gravity pulled it in'], 'Half of it is below its center. Move it up by half its height.'),
    ],
  },
  '1:3': {
    say: `What makes one GameObject a lamp and another one a car? Its components. Each component adds one ability: a Mesh Renderer makes it visible, a Collider makes it solid, a Rigidbody makes physics act on it, an Audio Source lets it play sound.

You add them in the Inspector with the Add Component button, and you can change their settings there. Combining small parts like this is the main idea of Unity.`,
    code: `Cube
 ├─ Transform       where it is
 ├─ Mesh Filter     its shape
 ├─ Mesh Renderer   makes it visible
 ├─ Box Collider    makes it solid
 └─ Rigidbody       makes it fall, roll and bounce

Useful Rigidbody settings:
  Mass          how heavy it is
  Use Gravity   does it fall?
  Is Kinematic  moved by your code, not by physics`,
    tip: `Lift the cube to y = 5 first, so it has somewhere to fall. Then Add Component > Rigidbody, and press Play. What happens if you turn it a little before it falls?`,
    quiz: [
      q('Your cube floats in the air and doesn\'t fall. What is missing?', ['A Rigidbody', 'A Mesh Renderer', 'A Transform', 'A bigger size'], 'Without a Rigidbody, physics ignores the object.'),
      q('What does a collider do?', ['Makes the object solid for other objects', 'Makes the object visible', 'Makes the object fall when the game starts', 'Plays a sound when it is hit'], 'It is the invisible shape that physics uses.'),
      q('A ball falls straight through the floor. What is the likely reason?', ['The floor has no collider', 'The ball is too light', 'The floor is not green', 'The camera is too far away'], 'Two objects only touch if both have a collider.'),
    ],
  },
  '1:4': {
    say: `Your own C# scripts are components too. A script for Unity is a class based on MonoBehaviour, and Unity calls some of its methods for you: Start() once at the beginning, Update() on every frame.

Computers draw a different number of frames per second. Multiply movement by Time.deltaTime, the time since the last frame, and the object moves equally fast everywhere. Public variables show up in the Inspector, so you can tune them while you play.`,
    code: `using UnityEngine;
using UnityEngine.InputSystem;

public class Spinner : MonoBehaviour
{
    public float speed = 90f;      // degrees per second

    void Update()
    {
        if (Keyboard.current.spaceKey.isPressed)
        {
            transform.Rotate(0, speed * Time.deltaTime, 0);
        }
    }
}`,
    tip: `To move forward use transform.Translate(Vector3.forward * speed * Time.deltaTime), and for the key upArrowKey. The file name must match the class name. Older tutorials write Input.GetKey(KeyCode.UpArrow) for the same thing.`,
    quiz: [
      q('When does Unity call Update()?', ['On every frame', 'Once at the start', 'Once per second', 'Only when a key is pressed'], 'That is often 60 or more times per second. Start() runs once.'),
      q('Why multiply by Time.deltaTime?', ['So the speed is the same on slow and fast computers', 'So the object turns', 'So the game saves battery', 'So the object only moves when a key is pressed on time'], 'It turns "per frame" into "per second".'),
      q('What is special about a public variable in a script?', ['You can change it in the Inspector', 'It is saved on the internet', 'It can\'t change', 'It runs before Start()'], 'Great for trying out speeds without touching the code.'),
    ],
  },
  '1:5': {
    say: `Unity's physics engine moves every object that has a Rigidbody: it adds gravity, bounces and friction. You build the scene, press Play, and it does the math.

Your code can react too. OnCollisionEnter runs when two solid objects hit each other. If you tick Is Trigger on a collider, things pass through it and OnTriggerEnter runs instead: perfect for a finish line.`,
    code: `using UnityEngine;

// put this on the ball
public class Ball : MonoBehaviour
{
    void OnCollisionEnter(Collision collision)
    {
        Debug.Log("Hit: " + collision.gameObject.name);

        if (collision.gameObject.CompareTag("Wall"))
        {
            GetComponent<Renderer>().material.color = Color.red;
        }
    }
}`,
    tip: `The ramp is a stretched cube turned about 20 degrees around z. The ball needs a Rigidbody; the ramp and the wall only need their colliders. Create the tag "Wall" at the top of the Inspector.`,
    quiz: [
      q('Which object needs the Rigidbody?', ['The ball that rolls', 'The ramp', 'The wall', 'All of them'], 'Only things that physics should move. The ramp and the wall stand still.'),
      q('You want to know when the player crosses a finish line, without blocking them. What do you use?', ['A collider with Is Trigger', 'A Rigidbody on the line', 'A wall without a renderer', 'A second camera'], 'Triggers notice objects but let them through.'),
      q('Where does Debug.Log("Hit") write?', ['In the Console panel', 'On the player\'s screen', 'In the Inspector', 'In a file on the desktop'], 'It is for you, while you are building. Players do not see it.'),
    ],
  },

  // ---------- Your first 2D game ----------
  '2:1': {
    say: `In a 2D game you see flat images, called sprites, from the side or from above. Unity has a 2D template that sets up the camera and the editor for it.

Pick something very small for your first game: one screen, one thing to do. A square that jumps over other squares is a real game. Drawings can come later, and simple shapes are perfect for now.`,
    code: `Unity Hub > New project > 2D template

Hierarchy > right-click > 2D Object > Sprites > Square

Ground   position (0, -4, 0)   scale (18, 1, 1)
         + Box Collider 2D

Player   position (-6, 0, 0)   scale (1, 1, 1)
         + Box Collider 2D
         + Rigidbody 2D
           Constraints > Freeze Rotation Z  (so it doesn't tip over)`,
    tip: `2D has its own components: Rigidbody 2D and Box Collider 2D. The 3D versions don't work with them. Give the player another color in the Sprite Renderer. Free art: kenney.nl.`,
    quiz: [
      q('What is a sprite?', ['A flat image used in the game', 'A sound effect', 'A script that moves the player', 'A 3D model'], 'The Sprite Renderer component shows it.'),
      q('Your 2D player falls through the ground. Both have colliders. What could be wrong?', ['One has a 3D collider', 'The ground is too wide', 'The player is too slow', 'The camera is 2D'], '2D and 3D physics don\'t see each other. Use the "2D" components on both.'),
      q('What is the best plan for a first game?', ['One screen with one simple goal', 'An online world with 100 players', 'A copy of a famous big game', 'Draw all the art first'], 'Finishing something tiny teaches more than starting something huge.'),
    ],
  },
  '2:2': {
    say: `You could move the player by changing its position, but then it would slip through walls. With a Rigidbody 2D, set its velocity instead: the speed in x and y. Physics then takes care of the walls.

Read the keys in Update(), which runs every frame, and move the body in FixedUpdate(), which runs at the steady rhythm of the physics.`,
    code: `using UnityEngine;
using UnityEngine.InputSystem;

public class UpDownMover : MonoBehaviour
{
    public float speed = 5f;
    Rigidbody2D body;
    float direction;

    void Start() { body = GetComponent<Rigidbody2D>(); }

    void Update()
    {
        direction = 0;
        if (Keyboard.current.upArrowKey.isPressed) direction = 1;
        if (Keyboard.current.downArrowKey.isPressed) direction = -1;
    }

    void FixedUpdate()
    {
        body.linearVelocity = new Vector2(body.linearVelocity.x, direction * speed);
    }
}`,
    tip: `For left and right, direction belongs in x, and y keeps the value it had, so gravity still works. Before Unity 6, linearVelocity was called velocity.`,
    quiz: [
      q('Why keep body.linearVelocity.y when you move left and right?', ['So falling and jumping still work', 'So the player moves faster', 'Because y must never be 0', 'To save the position'], 'Setting y to 0 would cancel gravity on every step.'),
      q('What does GetComponent<Rigidbody2D>() do?', ['Finds that component on the same object', 'Adds a new component', 'Deletes the component', 'Finds every Rigidbody in the scene'], 'Get it once in Start() and keep it in a variable.'),
      q('Where does code that moves a Rigidbody belong?', ['In FixedUpdate()', 'In Start()', 'In the constructor', 'In OnDestroy()'], 'It runs in step with the physics, so the movement is smooth.'),
    ],
  },
  '2:3': {
    say: `A jump is one quick push upwards. AddForce with ForceMode2D.Impulse gives exactly that, and gravity brings the player back down.

But if you allow it at any time, the player can jump in the air forever and fly. So check first whether they're on the ground: draw a small invisible circle at the feet and ask if it touches anything on the Ground layer.`,
    code: `public float jumpForce = 7f;
public Transform feet;          // an empty object at the feet
public LayerMask groundLayer;   // choose "Ground" in the Inspector
Rigidbody2D body;

bool IsGrounded()
{
    return Physics2D.OverlapCircle(feet.position, 0.1f, groundLayer);
}

void Update()
{
    if (Keyboard.current.spaceKey.wasPressedThisFrame && IsGrounded())
    {
        body.AddForce(Vector2.up * jumpForce, ForceMode2D.Impulse);
    }
}`,
    tip: `Create a layer called Ground and put your platform on it. Then drag the feet object into the script's field. Does the jump feel floaty? Raise Gravity Scale on the Rigidbody and the jump force together.`,
    quiz: [
      q('What goes wrong without a ground check?', ['The player can jump again in the air, forever', 'The player can\'t jump at all', 'The player falls through the floor', 'The game runs slower'], 'Each press gives another push, wherever the player is.'),
      q('What is the difference between wasPressedThisFrame and isPressed?', ['The first is true only at the moment of pressing', 'The first is for the mouse', 'The first works on Windows, the second only on a Mac', 'There is no difference'], 'For a jump you want one push per press, not one per frame.'),
      q('Nothing happens when you press space. What should you check first?', ['That the platform is on the Ground layer', 'That the player is red', 'That the music is on', 'That the player has the same color as the ground'], 'If the circle finds no ground, IsGrounded() is always false.'),
    ],
  },
  '2:4': {
    say: `A simple enemy doesn't need intelligence. Walking back and forth already gives the player something to avoid.

Choose two points. Move towards one, and when you get there, turn around and go to the other. Vector2.MoveTowards moves a little each frame without going too far. To hurt the player, check in OnCollisionEnter2D who was touched.`,
    code: `using UnityEngine;

public class Platform : MonoBehaviour   // a lift that moves up and down
{
    public float speed = 2f;
    public float height = 3f;
    Vector2 bottom, top, target;

    void Start()
    {
        bottom = transform.position;
        top = bottom + Vector2.up * height;
        target = top;
    }

    void Update()
    {
        transform.position = Vector2.MoveTowards(transform.position, target, speed * Time.deltaTime);
        if (Vector2.Distance(transform.position, target) < 0.01f)
            target = target == top ? bottom : top;
    }
}`,
    tip: `Your enemy does the same with Vector2.right instead of up. To make it face the other way, flip it: GetComponent<SpriteRenderer>().flipX = true.`,
    quiz: [
      q('What does Vector2.MoveTowards(a, b, step) return?', ['A point a little closer to b', 'The distance from a to b', 'Always b', 'The direction as text'], 'It moves at most "step", and never past b.'),
      q('Why check Distance < 0.01f instead of position == target?', ['Decimal positions are rarely exactly equal', '== only works when both objects have the same size', 'Positions are text', 'Vector2 has no =='], 'Small rounding differences are normal with decimals, so check for "very close".'),
      q('How can the enemy tell it touched the player?', ['Check the tag in OnCollisionEnter2D', 'Check the time', 'Look at the player\'s color', 'Ask in Start()'], 'collision.gameObject.CompareTag("Player") tells you who it was.'),
    ],
  },
  '2:5': {
    say: `Points, lives and buttons sit on a Canvas, which is drawn over the game. Text uses TextMeshPro: UI > Text - TextMeshPro. The first time, Unity offers to import its essentials: say yes.

Coins are triggers: the player walks through them. When that happens, add a point, update the text and destroy the coin.`,
    code: `using UnityEngine;
using TMPro;

// put this on the player
public class Lives : MonoBehaviour
{
    public TMP_Text livesText;     // drag your text here
    int lives = 3;

    void OnTriggerEnter2D(Collider2D other)
    {
        if (other.CompareTag("Spike"))
        {
            lives--;
            livesText.text = "Lives: " + lives;
        }
    }
}`,
    tip: `The coin needs a Circle Collider 2D with Is Trigger ticked, and the tag "Coin". Destroy(other.gameObject) removes it. Make one coin, drag it into the Project panel to make a prefab, then place as many as you like.`,
    quiz: [
      q('What is a Canvas for?', ['Showing text and buttons over the game', 'Drawing the background', 'Saving the score', 'Drawing the sprites of the player and enemies'], 'All UI elements live inside a Canvas.'),
      q('What does Destroy(other.gameObject) do here?', ['Removes the object that was touched', 'Removes the player', 'Ends the game', 'Removes the player and starts the level again'], 'other is the collider that was touched, and gameObject is the object it belongs to.'),
      q('What is a prefab?', ['A saved object you can place many times', 'A finished game', 'A type of script', 'A finished level that can\'t be changed anymore'], 'Change the prefab, and every copy changes with it.'),
    ],
  },

  // ---------- Level design & polish ----------
  '3:1': {
    say: `A good level teaches without words. Show a new idea where it's safe, let the player try it, then make it harder, and finally combine it with something they already know. Mario's first level does exactly this.

Guide the eye: coins, light and empty space show where to go. Give a short rest after every hard part. And test with someone who has never seen it: if they get stuck, the level is unclear, not the player.`,
    code: `Plan it on paper first:

START  safe flat area, learn to walk
  |
  a small gap, falling costs nothing     (teach)
  |
  a wider gap, now with spikes below     (test)
  |
  quiet area with coins                  (rest)
  |
  gap + moving enemy                     (combine)
  |
GOAL   flag you can see from far away

For building: 2D Object > Tilemap > Rectangular`,
    tip: `The end point is a trigger: when the player enters it, show "You win". Build it with plain squares first. Make it pretty only when it's fun.`,
    quiz: [
      q('Where should a player meet a new danger first?', ['Somewhere safe, where failing costs little', 'At the very end', 'Together with three others', 'Right at the start, with no lives'], 'First teach, then test, then combine.'),
      q('Three friends get stuck at the same spot. What does that tell you?', ['The level is unclear there', 'They are bad players', 'The game needs music', 'The level is finished'], 'Watch them without helping, then change the level.'),
      q('Why build a level with plain squares first?', ['It is quick to change while you look for the fun', 'Players prefer squares', 'Unity needs it', 'Unity can only calculate collisions between squares'], 'This is called greyboxing. Art comes after the layout works.'),
    ],
  },
  '3:2': {
    say: `Turn off the sound of any game and you'll notice how much is missing. Sound tells the player "that worked".

An Audio Source component plays sounds, and an Audio Clip is the sound file. For music, tick Loop and Play On Awake. For short effects, use PlayOneShot, which can overlap with other sounds. Use sounds you're allowed to use: freesound.org and kenney.nl have many free ones. Check the license.`,
    code: `using UnityEngine;

public class Door : MonoBehaviour
{
    public AudioClip openSound;      // drag the file here
    AudioSource source;

    void Start() { source = GetComponent<AudioSource>(); }

    public void Open()
    {
        source.pitch = Random.Range(0.9f, 1.1f);   // less boring
        source.PlayOneShot(openSound);
    }
}

// Music: empty object > Audio Source > your music
//   [x] Play On Awake   [x] Loop   Volume 0.3`,
    tip: `Play the jump sound in the same if where you add the jump force. Keep the music quieter than the effects, or players won't hear them.`,
    quiz: [
      q('Which setting makes background music repeat?', ['Loop', 'Mute', 'Pitch', 'Play On Awake'], 'Play On Awake starts it, Loop keeps it going.'),
      q('Why PlayOneShot for a jump sound?', ['Sounds can overlap instead of cutting each other off', 'It plays the sound only once and then deletes the file', 'It is louder', 'It works without a sound file'], 'Play() would restart the sound each time.'),
      q('You found a song on YouTube. Can you use it in your game?', ['Only if the license allows it', 'Yes, if the game is free', 'Yes, everything online is free', 'Yes, if it is shorter than a minute'], 'Look for music with a license for games, and credit the author if it asks for that.'),
    ],
  },
  '3:3': {
    say: `Particles are many tiny images moving at once: smoke, sparks, dust, rain. Unity makes them with the Particle System component. You don't move each one. You set how many there are, how long they live, how fast they go and what color they have.

For an explosion, all of them should come at the same moment, which is called a burst, and the system should run once instead of looping. Save it as a prefab and create it when you need it.`,
    code: `// Settings for a small puff of dust:
//   Duration 0.5, Looping off
//   Start Lifetime 0.4, Start Speed 2, Start Size 0.2
//   Emission: Rate 0, Bursts > + > Count 12
//   Stop Action: Destroy      (cleans up after itself)

using UnityEngine;

public class Landing : MonoBehaviour
{
    public GameObject dustPrefab;

    void OnCollisionEnter2D(Collision2D collision)
    {
        Instantiate(dustPrefab, transform.position, Quaternion.identity);
    }
}`,
    tip: `For an explosion use more particles, a higher speed, and a color that fades out (Color over Lifetime). Create the effect right before Destroy(gameObject) on the enemy.`,
    quiz: [
      q('What does Instantiate do?', ['Creates a copy of a prefab in the scene', 'Deletes an object', 'Starts the game', 'Saves an object from the scene as a prefab'], 'You give it the prefab, a position and a rotation.'),
      q('An explosion should appear all at once. Which setting?', ['A burst', 'A longer lifetime', 'Looping', 'More gravity'], 'A burst sends out all particles at one moment.'),
      q('Why set Stop Action to Destroy?', ['Old effects don\'t pile up in the scene', 'The enemy is destroyed', 'The particles disappear before anyone sees them', 'The game stops'], 'After 100 explosions you would otherwise have 100 finished effects in memory.'),
    ],
  },
  '3:4': {
    say: `"Juice" is all the small reactions that make a game feel alive: a little shake, a flash, a squash when landing. The rules of the game don't change, but it feels much better.

Screen shake moves the camera a few pixels at random for a very short time. That takes several frames, so you use a coroutine: a method that can pause and continue on the next frame with yield return null.`,
    code: `using System.Collections;
using UnityEngine;

public class Flash : MonoBehaviour   // flashes white when hit
{
    public IEnumerator Play(float seconds)
    {
        SpriteRenderer picture = GetComponent<SpriteRenderer>();
        Color normal = picture.color;
        float time = 0;
        while (time < seconds)
        {
            picture.color = Color.Lerp(Color.white, normal, time / seconds);
            time += Time.deltaTime;
            yield return null;            // wait for the next frame
        }
        picture.color = normal;
    }
}

// start it:  StartCoroutine(flash.Play(0.2f));`,
    tip: `For the shake, remember the camera's position, add Random.insideUnitCircle * strength to it on each frame, and put it back at the end. Small and short works best: 0.15 seconds, strength 0.1.`,
    quiz: [
      q('What can a coroutine do that a normal method can\'t?', ['Pause and go on in a later frame', 'Run on the graphics card', 'Return a number', 'Be called twice'], 'yield return null means "continue here on the next frame".'),
      q('What is "juice" in a game?', ['Small effects that make actions feel good', 'The energy of the player', 'The story', 'Extra levels that are added after the release'], 'Shake, sound, particles and little animations.'),
      q('What should happen at the end of a screen shake?', ['The camera goes back to its exact place', 'The camera stays where it is', 'The camera moves a little closer to the player', 'The camera is destroyed'], 'Otherwise the view moves a little with every shake.'),
    ],
  },

  // ---------- Publish on itch.io ----------
  '4:1': {
    say: `Until now your game only runs inside Unity. A build turns it into something anyone can play. A web build (called WebGL in Unity's menus) runs in the browser, so people can play with one click.

You need the Web Build Support module. Add it in Unity Hub if it's missing. The first build can take a long time, and the result is a folder with an index.html inside.`,
    code: `1. Unity Hub > Installs > your version > Add modules
   > Web Build Support

2. File > Build Profiles   (older versions: Build Settings)
   > Web > Switch Platform

3. Add your scene to the Scene List

4. Player Settings
   > Publishing Settings > Decompression Fallback  [x]
   > Resolution: 960 x 600

5. Build > choose a new, empty folder`,
    tip: `Opening index.html with a double click doesn't work, because browsers block it. Use Build And Run instead: Unity starts a small local server for you.`,
    quiz: [
      q('Why choose a web build for a first game?', ['People can play it in the browser, with no download', 'It has better graphics', 'It is the only free option', 'It always looks better than a build for Windows or Mac'], 'The easier it is to try, the more people will.'),
      q('The build shows a wrong, empty scene. What did you forget?', ['To add your scene to the scene list', 'To save the sounds', 'To give the player and the enemies a name', 'To buy Unity'], 'Only the scenes in the list are included. The first one opens first.'),
      q('You double-click index.html and it doesn\'t load. What should you do?', ['Use Build And Run, or upload it', 'Build it ten more times', 'Rename the file', 'Delete the folder'], 'Web builds have to be opened through a web server.'),
    ],
  },
  '4:2': {
    say: `itch.io is a website where anyone can publish games, for free. Your page is your shop window: people decide in seconds whether to press Run.

The cover image matters most, since it's all people see in the lists. Then comes one clear sentence about what you do in the game, three screenshots full of action, and the controls.`,
    code: `Title:        Square Escape
Short text:   Jump, dodge and grab every coin before the lava does.
Cover image:  630 x 500 pixels
Kind:         HTML  (played in the browser)

Description:
  The lava is rising and you're a square. Good luck.

  Arrow keys  move
  Space       jump

  Made in 3 weeks as my first Unity game.
  Music by <name> (CC-BY)

Tags: platformer, 2d, short, unity`,
    tip: `Take screenshots at the most exciting moments, not of the menu. Credit everyone whose art or sound you used.`,
    quiz: [
      q('What do people see first in the itch.io lists?', ['The cover image', 'The full description', 'The source code', 'The comments'], 'Make it clear and readable, even when it is small.'),
      q('Which short text is best?', ['"Jump, dodge and grab every coin before the lava does."', '"My game."', '"My first game, made with Unity 6, C# and the URP template."', '"Please rate 5 stars."'], 'It says what you do and why it is exciting.'),
      q('Why put the controls on the page?', ['Players leave when they don\'t know what to press', 'itch.io requires it', 'It makes the page longer', 'itch.io hides every game that doesn\'t list its controls'], 'Most people will not search for them.'),
    ],
  },
  '4:3': {
    say: `Zip what is inside your build folder, so that index.html sits at the top of the zip, and upload it. Tick "This file will be played in the browser". Save the page as a draft, play it there yourself, and only then make it public.

Then tell people. Ask a question when you share it: "Is the second level too hard?" gets more answers than "check out my game". Read the comments, fix the biggest problem and upload again: that's how games get good.`,
    code: `Upload checklist:

[ ] index.html is at the top of the zip, not inside a folder
[ ] "This file will be played in the browser" is ticked
[ ] The size fits (for example 960 x 600)
[ ] Fullscreen button is on
[ ] You played the draft from start to finish
[ ] Visibility: Public

Where to share:
  friends and classmates, r/IndieDev, r/Unity2D,
  a game jam on itch.io/jams`,
    tip: `The page stays black or shows an error about compression? Turn on Decompression Fallback in Unity's Player Settings, then build and upload again.`,
    quiz: [
      q('itch.io says it can\'t find index.html. Why?', ['It is inside a folder in the zip', 'The game is too short', 'The title is missing', 'The game was built for the wrong screen size'], 'Zip the contents of the folder, not the folder itself.'),
      q('What should you do before making the page public?', ['Play the draft there yourself', 'Delete the Unity project', 'Wait for a review by itch.io', 'Buy a domain'], 'Problems often show up only on the real page.'),
      q('A player writes "I got lost in level 2". What is the best reaction?', ['Look at level 2 and make the way clearer', 'Explain that the level is easy', 'Delete the comment', 'Stop making games'], 'That is exactly the feedback that improves a game.'),
    ],
  },
}

export default book
