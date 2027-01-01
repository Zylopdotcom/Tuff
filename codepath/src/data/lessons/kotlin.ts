import { q, type LessonBook } from './types'

const book: LessonBook = {
  // ---------- Kotlin basics ----------
  '0:1': {
    say: `Kotlin is the language Google recommends for Android apps. A program starts in fun main().

val names a value that never changes. var names one that can. Use val whenever you can. Kotlin works out the type by itself: text in quotes is a String, 5 is an Int, 1.5 is a Double, and true or false is a Boolean.`,
    code: `fun main() {
    val brand = "Samsung"      // never changes
    var battery = 80           // will change
    val isCharging = false

    battery = battery - 15

    println(brand)                          // Samsung
    println("Battery: $battery%")           // Battery: 65%
    println("Charging: $isCharging")        // Charging: false
}`,
    tip: `A $ inside quotes puts a variable into the text. "Are you a student?" is a yes or no question, so it's a Boolean: true or false, without quotes. You can try Kotlin in the browser at play.kotlinlang.org.`,
    quiz: [
      q('What is the difference between val and var?', ['val can\'t change, var can', 'val is for numbers, var is for text', 'var can\'t change, val can', 'val is only for apps'], 'Think: val for value, var for variable.'),
      q('val city = "Giza"\nWhat does println("I live in $city") print?', ['I live in Giza', 'I live in $city', 'I live in city', 'An error'], 'The $ tells Kotlin to put in the value.'),
      q('Which value is a Boolean?', ['true', '"true"', '1', 'yes'], 'Booleans are true or false, without quotes.'),
    ],
  },
  '0:2': {
    say: `A function is a set of steps with a name. You write fun, the name, and the inputs with their types. After the brackets comes a colon and the type of the result.

Short functions fit on one line with an equals sign. You can also give an input a default value, which is used when the caller leaves it out.`,
    code: `fun discount(price: Double, percent: Int): Double {
    return price - price * percent / 100
}

fun shout(text: String) = text.uppercase() + "!"

fun greet(name: String = "friend") = "Hi $name"

fun main() {
    println(discount(200.0, 25))   // 150.0
    println(shout("goal"))         // GOAL!
    println(greet())               // Hi friend
}`,
    tip: `Each input needs its own type: (a: Int, b: Int). Call your function inside main and print the result to check it.`,
    quiz: [
      q('fun half(n: Int): Int { return n / 2 }\nWhat does the last Int mean?', ['The function returns an Int', 'The function takes two Ints', 'n is always 2', 'The function runs twice'], 'The type after the brackets is the type of the result.'),
      q('What does this function do?\n\nfun triple(n: Int) = n * 3', ['Returns three times n', 'Prints n three times', 'Changes n', 'Runs three times'], 'The short form with = returns the value of the expression.'),
      q('fun hi(name: String = "you") = "Hi $name"\nWhat is hi()?', ['"Hi you"', '"Hi "', '"Hi name"', 'An error'], 'With no input given, the default value is used.'),
    ],
  },
  '0:3': {
    say: `if chooses between two ways. In Kotlin it can also give back a value, so you can write val text = if (...) "yes" else "no".

when is a tidy way to choose between many cases. And a for loop goes through a range: 1..5 includes both ends, and "until" stops before the last number.`,
    code: `fun main() {
    val hour = 14
    val greeting = if (hour < 12) "Good morning" else "Good afternoon"
    println(greeting)                  // Good afternoon

    for (floor in 1..4) {
        val label = when (floor) {
            1 -> "shop"
            2, 3 -> "office"
            else -> "roof"
        }
        println("Floor $floor: $label")
    }
}`,
    tip: `A number is even when number % 2 == 0. The % gives what is left after dividing.`,
    quiz: [
      q('How many times does for (i in 1..3) run?', ['3', '2', '4', 'Once'], '1..3 includes 1, 2 and 3.'),
      q('What does else do in a when?', ['Handles everything not listed above', 'Ends the program', 'Runs after each of the other cases, every time', 'Starts the when again'], 'It is the "anything else" case.'),
      q('What is 9 % 2?', ['1', '4', '0', '4.5'], '2 fits four times into 9, and 1 is left, so 9 is odd.'),
    ],
  },
  '0:4': {
    say: `In many languages, using a value that isn't there crashes the program. Kotlin protects you: a normal String can never be null. If a value may be missing, you say so with a question mark: String?.

Then Kotlin makes you handle it. ?. does something only if there is a value. ?: (people call it Elvis, turn your head) gives a replacement when there isn't. Avoid !!: it crashes if the value is null.`,
    code: `fun welcome(name: String?): String {
    val shown = name ?: "guest"
    return "Welcome, $shown"
}

fun main() {
    println(welcome("Hana"))    // Welcome, Hana
    println(welcome(null))      // Welcome, guest

    val middle: String? = null
    println(middle?.uppercase())   // null, and no crash
}`,
    tip: `The length of a text is .length. Your function gets a String?, so combine ?. and ?: to return the length, or 0 when there is no text.`,
    quiz: [
      q('What does String? mean?', ['Text, or nothing', 'A question', 'Very short text', 'Text that can\'t change'], 'The question mark says the value may be null.'),
      q('val name: String? = null\nWhat is name?.length ?: 0?', ['0', 'null', '4', 'The program crashes'], 'name?.length is null, so ?: gives the 0.'),
      q('What happens with name!! when name is null?', ['The program crashes', 'You get an empty text', 'You get 0', 'Nothing'], '!! means "trust me, there is a value". If that\'s wrong, it stops with an error.'),
    ],
  },
  '0:5': {
    say: `A class describes a kind of thing: what it has and what it can do. In Kotlin you write its properties right in the brackets after the name.

When a class mainly holds data, put data in front. Then println shows it nicely, == compares the contents, and copy() makes a changed copy. Apps are full of data classes: messages, users, products.`,
    code: `data class Movie(val title: String, val year: Int, var watched: Boolean = false)

class Counter {
    var value = 0
    fun up() { value++ }
}

fun main() {
    val a = Movie("Inception", 2010)
    val b = a.copy(title = "Tenet", year = 2020)
    a.watched = true
    println(a)        // Movie(title=Inception, year=2010, watched=true)
    println(b.title)  // Tenet

    val c = Counter()
    c.up()
    println(c.value)  // 1
}`,
    tip: `A phone number is better as a String than as a number: it can start with 0 or +, and you never do math with it.`,
    quiz: [
      q('What does data add to a class?', ['Useful extras, like a nice println and copy()', 'An automatic copy of each object in a database', 'More memory', 'It makes the class private'], 'It writes toString, equals and copy for you.'),
      q('Why store a phone number as text?', ['A number would lose the 0 at the start', 'Numbers can\'t be that long', 'Android can only show text, and never numbers', 'Android requires it'], '01001234567 as a number becomes 1001234567.'),
      q('val user = User("Ali", 20)\nHow do you read the name?', ['user.name', 'User.name', 'name.user', 'user[name]'], 'Object, dot, property.'),
    ],
  },
  '0:6': {
    say: `listOf() makes a list that never changes, mutableListOf() one you can add to. A map connects keys to values, like a name to a phone number.

You rarely need loops to work with them. filter keeps the items that pass a test, and map changes every item. The test goes in curly brackets, where it stands for the current item. Such a small nameless function is called a lambda.`,
    code: `fun main() {
    val prices = listOf(40, 120, 15, 300)

    println(prices.filter { it < 100 })     // [40, 15]
    println(prices.map { it + 5 })          // [45, 125, 20, 305]
    println(prices.sum())                   // 475

    val cart = mutableListOf("Bread")
    cart.add("Milk")
    println(cart)                           // [Bread, Milk]

    val stock = mapOf("Bread" to 12, "Milk" to 0)
    println(stock["Milk"])                  // 0
}`,
    tip: `"Above 10" means greater than, so 10 itself doesn't count. filter doesn't change the list: it gives you a new one, so store or print the result.`,
    quiz: [
      q('What does listOf(3, 8, 5).filter { it > 4 } give?', ['[8, 5]', '[3]', '[true, false]', '8'], 'it is each number in turn. Only 8 and 5 are greater than 4.'),
      q('What does listOf(1, 2, 3).map { it * it } give?', ['[1, 4, 9]', '[2, 4, 6]', '14', '[1, 2, 3, 1, 2, 3]'], 'map changes every item. Here each is multiplied by itself.'),
      q('You want to add items to a list later. What do you use?', ['mutableListOf()', 'listOf()', 'mapOf()', 'filter()'], 'A list from listOf() can\'t be changed.'),
    ],
  },

  // ---------- Android Studio & your first screen ----------
  '1:1': {
    say: `Android Studio is the free program for building Android apps. It contains the editor, the tools that turn your code into an app, and an emulator: an Android phone that runs in a window.

Choose the "Empty Activity" template: it uses Jetpack Compose, the modern way to build screens. The first time, Gradle (the tool that builds your app) downloads a lot, so give it some minutes.`,
    code: `1. Install from developer.android.com/studio

2. New Project > Empty Activity
     Name:      My First App
     Package:   com.yourname.myfirstapp
     Language:  Kotlin is already chosen

3. Wait until Gradle has finished (bar at the bottom)

4. Device Manager > + > a Pixel phone > Finish

5. Press the green Run button

Your code:  app > kotlin+java > ... > MainActivity.kt`,
    tip: `Is the emulator slow? Use your own phone, which is often faster: switch on USB debugging in its developer options and connect it. Android Studio needs about 8 GB of memory, and 16 GB feels much better.`,
    quiz: [
      q('What is the emulator?', ['An Android phone running in a window', 'The code editor', 'A website where you can rent an Android phone', 'The Google Play Store'], 'It lets you test without a real phone.'),
      q('Which template uses the modern way to build screens?', ['Empty Activity', 'No Activity', 'Empty Views Activity', 'C++ Activity'], 'It starts you with Jetpack Compose.'),
      q('What does Gradle do?', ['Turns your code and libraries into an app', 'Draws the screens you designed with composables', 'Checks your spelling', 'Publishes the app'], 'It also downloads the libraries your app uses.'),
    ],
  },
  '1:2': {
    say: `In Jetpack Compose, a screen is made of functions. Put @Composable above a function and it can show things on the screen. You call other composables inside it, and that's how big screens grow from small pieces.

Their names start with a capital letter. With @Preview, Android Studio shows your composable next to the code, without running the app.`,
    code: `@Composable
fun Price(amount: Int) {
    Text(
        text = "$amount EGP",
        fontSize = 28.sp,
        color = Color(0xFF00796B),
        modifier = Modifier.padding(16.dp),
    )
}

@Preview(showBackground = true)
@Composable
fun PricePreview() {
    Price(amount = 250)
}

// in MainActivity, inside setContent { ... }:
// Price(amount = 250)`,
    tip: `A red name usually needs an import: click it and press Alt + Enter. Sizes of text use .sp, all other sizes use .dp, so they look right on every phone.`,
    quiz: [
      q('What does @Composable mean?', ['The function can show things on the screen', 'The function runs only once', 'The function was written by Google, not by you', 'The function returns a number'], 'Composables are the building blocks of a Compose screen.'),
      q('What is @Preview for?', ['Seeing your composable without running the app', 'Publishing the app', 'Showing an ad', 'Letting other people test your app before it is published'], 'The preview appears next to your code.'),
      q('A name is red in the editor. What should you try first?', ['Alt + Enter, to add the import', 'Restarting the computer', 'Deleting the function', 'Buying a license'], 'The code for it usually exists, but must be imported.'),
    ],
  },
  '1:3': {
    say: `Three composables arrange the others. Column puts them under each other, Row next to each other, and Box on top of each other. Real screens are these three inside each other.

A Modifier changes one composable: its size, padding, background or shape. Modifiers work from left to right, so padding before background gives a different result than after.`,
    code: `@Composable
fun SongRow(title: String, artist: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(Color(0xFFEDE7F6), RoundedCornerShape(12.dp))
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text("🎵", fontSize = 32.sp)
        Spacer(Modifier.width(12.dp))
        Column {
            Text(title, fontWeight = FontWeight.Bold)
            Text(artist, color = Color.Gray)
        }
    }
}`,
    tip: `For a picture, put a file in app/res/drawable and use Image(painterResource(R.drawable.me), contentDescription = "My photo"). Modifier.clip(CircleShape) makes it round.`,
    quiz: [
      q('Which one places items side by side?', ['Row', 'Column', 'Box', 'Spacer'], 'Row goes across, Column goes down.'),
      q('What is Spacer(Modifier.width(12.dp)) for?', ['An empty gap between two items', 'A thin line between the two items', 'A 12-letter text', 'A button'], 'It is an invisible composable that takes up space.'),
      q('You want a "New" label in the corner of a photo. What do you use?', ['Box', 'Row', 'Column', 'Two screens'], 'Box puts its children on top of each other.'),
    ],
  },
  '1:4': {
    say: `In Compose you don't change the screen, you change the data. When a value it uses changes, Compose runs the function again and draws the new screen.

For that, the value must be state: mutableStateOf(...). remember keeps it between redraws; without it, the value would start again each time. rememberSaveable keeps it even when the phone is turned sideways.`,
    code: `@Composable
fun Lamp() {
    var isOn by remember { mutableStateOf(false) }

    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(if (isOn) "💡 On" else "🌑 Off", fontSize = 40.sp)

        Button(onClick = { isOn = !isOn }) {
            Text("Switch")
        }
    }
}`,
    tip: `Your state is a number that starts at 0, and a tap does count++. Is "by" red? Import androidx.compose.runtime.getValue and setValue.`,
    quiz: [
      q('What happens when a state value changes?', ['Compose redraws what uses it', 'The app restarts', 'Nothing, until you call refresh()', 'The value is saved to a file'], 'You change the data, and the screen follows.'),
      q('What goes wrong with var count by mutableStateOf(0), without remember?', ['It starts at 0 again on every redraw', 'It goes up by two every time you tap the button', 'The button disappears', 'Nothing'], 'remember keeps the value between redraws.'),
      q('What goes inside onClick = { ... }?', ['What should happen on a tap', 'The text of the button', 'The size of the button', 'The next screen\'s design'], 'The text goes in the second pair of curly brackets.'),
    ],
  },
  '1:5': {
    say: `A Column draws all of its items at once. With 1000 messages, that makes the phone slow. LazyColumn only draws the rows you can see, and makes the others while you scroll.

Inside it, items(list) { ... } says how one row looks. Give each row a key, something unique like an id, so Compose knows which row is which when the list changes.`,
    code: `data class Contact(val id: Int, val name: String)

@Composable
fun ContactList(contacts: List<Contact>) {
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        items(contacts, key = { it.id }) { contact ->
            Card(Modifier.fillMaxWidth()) {
                Text(contact.name, Modifier.padding(16.dp))
            }
        }
    }
}`,
    tip: `For 20 items you can use items(20) { index -> ... }, or make a list with List(20) { "Item \${it + 1}" }. Make sure to import items from androidx.compose.foundation.lazy.`,
    quiz: [
      q('Why LazyColumn for a long list?', ['It only draws the rows you can see', 'It loads from the internet', 'It sorts the rows', 'It needs no data'], 'That keeps scrolling smooth, even with thousands of rows.'),
      q('What is the key in items(list, key = { it.id })?', ['Something unique for each row', 'A password', 'The first row', 'The number of rows that are visible'], 'Compose uses it to follow rows that move or change.'),
      q('What does List(3) { "Row $it" } make?', ['[Row 0, Row 1, Row 2]', '[Row 3]', '[Row 1, Row 2, Row 3]', '3 screens'], 'It counts from 0 and builds each item with the lambda.'),
    ],
  },

  // ---------- App architecture ----------
  '2:1': {
    say: `Most apps have several screens. With Navigation for Compose, each screen gets a name called a route, a bit like a web address. A NavHost shows the screen for the current route, and the NavController moves you to another.

To tell the next screen which item was tapped, put its id in the route: "book/7". The back button works by itself.`,
    code: `// build.gradle.kts: implementation("androidx.navigation:navigation-compose:2.9.0")

@Composable
fun BookApp() {
    val nav = rememberNavController()

    NavHost(nav, startDestination = "books") {
        composable("books") {
            BooksScreen(onOpen = { id -> nav.navigate("book/$id") })
        }
        composable("book/{id}") { entry ->
            val id = entry.arguments?.getString("id")
            BookScreen(id, onBack = { nav.popBackStack() })
        }
    }
}`,
    tip: `Give your screens functions like onOpen instead of the NavController itself: they stay simple and easy to preview. Make rows tappable with Modifier.clickable { onOpen(book.id) }.`,
    quiz: [
      q('What does a NavHost do?', ['Shows the screen for the current route', 'Stores the app\'s data', 'Connects to the internet', 'Draws the top bar with the name of the app'], 'It is the frame in which the screens are swapped.'),
      q('How does the detail screen know which book to show?', ['The id is part of the route', 'It asks the user', 'It shows the last book in the list', 'It reads the first screen\'s text'], 'navigate("book/7") carries the 7 along.'),
      q('What does popBackStack() do?', ['Goes back to the previous screen', 'Closes the app', 'Deletes the screen\'s data', 'Opens the first screen twice'], 'Screens are stacked. This takes the top one off.'),
    ],
  },
  '2:2': {
    say: `When you turn the phone sideways, Android destroys the screen and builds it again. Anything kept with remember is lost. A ViewModel survives that, so it's the right home for a screen's data and logic.

The composable then only does two things: show what the ViewModel holds, and tell it what the user tapped. That also makes your logic easy to test.`,
    code: `class TimerViewModel : ViewModel() {
    var minutes by mutableIntStateOf(25)
        private set                         // only the ViewModel can change it

    fun more() { minutes += 5 }
    fun less() { if (minutes > 5) minutes -= 5 }
}

@Composable
fun TimerScreen(vm: TimerViewModel = viewModel()) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Button(onClick = vm::less) { Text("-") }
        Text("\${vm.minutes} min", Modifier.padding(16.dp))
        Button(onClick = vm::more) { Text("+") }
    }
}`,
    tip: `viewModel() needs the library androidx.lifecycle:lifecycle-viewmodel-compose. To test: count to 5, turn the phone, and check that it still says 5.`,
    quiz: [
      q('What happens to remember { ... } values when the phone is turned?', ['They are lost', 'They are saved to a file', 'They double', 'They move to the ViewModel'], 'The screen is built again. A ViewModel survives this.'),
      q('What does private set do?', ['Only the ViewModel can change the value', 'Only the composable can read and change the value', 'The value is encrypted', 'The value never changes'], 'The screen can show it, but must call a function to change it.'),
      q('Where does the rule "never below 5 minutes" belong?', ['In the ViewModel', 'In the Text', 'In the button\'s color', 'In the app icon'], 'Rules are logic. The screen only shows things.'),
    ],
  },
  '2:3': {
    say: `Everything in memory is gone when the app closes. Room keeps data in a small database on the phone.

It has three parts. An @Entity is a data class that becomes a table. A @Dao lists what you can do with it, with a bit of SQL. The @Database ties them together. Saving takes time, so those functions are marked suspend and run in a coroutine, which keeps the screen from freezing.`,
    code: `@Entity
data class Habit(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val name: String,
)

@Dao
interface HabitDao {
    @Query("SELECT * FROM Habit ORDER BY id DESC")
    fun all(): Flow<List<Habit>>          // updates by itself

    @Insert
    suspend fun add(habit: Habit)

    @Delete
    suspend fun remove(habit: Habit)
}

@Database(entities = [Habit::class], version = 1)
abstract class AppDatabase : RoomDatabase() {
    abstract fun habits(): HabitDao
}

// in the ViewModel: viewModelScope.launch { dao.add(Habit(name = "Read")) }`,
    tip: `Create the database once: Room.databaseBuilder(context, AppDatabase::class.java, "app.db").build(). In the screen, read the list with dao.all().collectAsState(initial = emptyList()). Room also needs the KSP plugin: follow the setup steps on developer.android.com.`,
    quiz: [
      q('What does an @Entity become?', ['A table in the database', 'A screen that shows the data', 'A button', 'A web page'], 'Each object is a row, and each property a column.'),
      q('Why are database functions marked suspend?', ['They take time and must not freeze the screen', 'They run only once', 'They are secret', 'They stop the app until all the data has been saved'], 'They run in a coroutine while the screen keeps working.'),
      q('What is the @PrimaryKey for?', ['Telling the rows apart', 'Locking the database', 'Sorting by name', 'Counting the tables'], 'Every row has its own unique id.'),
    ],
  },
  '2:4': {
    say: `Many apps show data from the internet: weather, news, prices. They ask an API, a web address that answers with data as JSON.

Retrofit is the most used library for this. You describe the address in an interface, and it turns the JSON into your data classes. Two things beginners forget: the app needs the INTERNET permission, and there may be no connection, so always handle the error.`,
    code: `// AndroidManifest.xml: <uses-permission android:name="android.permission.INTERNET" />

data class Post(val id: Int, val title: String)

interface PostApi {
    @GET("posts")
    suspend fun posts(): List<Post>
}

val api: PostApi = Retrofit.Builder()
    .baseUrl("https://jsonplaceholder.typicode.com/")
    .addConverterFactory(GsonConverterFactory.create())
    .build()
    .create(PostApi::class.java)

class PostsViewModel : ViewModel() {
    var posts by mutableStateOf<List<Post>>(emptyList()); private set
    var error by mutableStateOf<String?>(null); private set

    init {
        viewModelScope.launch {
            try { posts = api.posts() }
            catch (e: IOException) { error = "No connection" }
        }
    }
}`,
    tip: `jsonplaceholder.typicode.com is free for practice and also has /users and /photos. The names in your data class must match the names in the JSON. Show three states: loading, error and the list.`,
    quiz: [
      q('The app crashes with "Permission denied (missing INTERNET permission?)". What is missing?', ['A line in AndroidManifest.xml', 'A faster phone', 'An account for the website you call', 'A new data class'], 'Apps must declare that they use the internet.'),
      q('What does Retrofit do with the JSON?', ['Turns it into your Kotlin objects', 'Shows it on the screen', 'Saves it in a file', 'Translates it into the user\'s language'], 'You get a List<Post> instead of raw text.'),
      q('Why use try and catch around a request?', ['The connection can fail', 'It makes the request faster', 'The API asks for it', 'It hides the data'], 'Without it, one lost connection closes the app.'),
    ],
  },

  // ---------- Build a real app ----------
  '3:1': {
    say: `An hour of planning saves days of building. Start with one sentence: who is it for, and what problem does it solve? Then list everything it could do, and cross out most of it. What's left is version 1.

Now draw the screens on paper, one box for each, with arrows between them. Use your app in your head: open it, do the main thing, close it. Was that quick?`,
    code: `One sentence:
  "For students who forget homework:
   a list that shows what is due tomorrow."

Version 1:                     Later:
  add homework                   reminders
  see the list, by date          photos
  mark as done                   share with the class

Screens:
  [ List ]  -- tap + -->  [ Add homework ]
     |                          |
     <-------- save ------------+

Data:
  Homework(id, subject, text, due, done)`,
    tip: `Three features are plenty for version 1. Write the data class already in your plan: it shows you quickly if something is missing.`,
    quiz: [
      q('What belongs in version 1?', ['Only what the app is useless without', 'Every idea you have', 'The features of your biggest competitor', 'The settings screen first'], 'A small finished app beats a big unfinished one.'),
      q('Why sketch on paper before coding?', ['Changing a drawing takes seconds', 'Android Studio needs it', 'Paper looks better', 'To show Google'], 'You find the problems while they are still cheap to fix.'),
      q('Which sentence describes an app best?', ['"Shows students which homework is due tomorrow."', '"An app with Compose and Room."', '"The best app ever."', '"An app with five screens, a database and dark mode."'], 'It says who it is for and what problem it solves.'),
    ],
  },
  '3:2': {
    say: `Build the heart of the app first, even if it's ugly. For a notes app that is adding, seeing, changing and deleting notes, often called CRUD: create, read, update, delete.

Work in slices that each do something you can try: first show a fixed list, then add items to it, then delete, then edit, and then save with Room. Run the app after every slice, and commit it with Git.`,
    code: `class NotesViewModel : ViewModel() {
    var notes by mutableStateOf(listOf<Note>())
        private set

    fun add(text: String) {
        if (text.isBlank()) return
        notes = notes + Note(id = System.nanoTime(), text = text.trim())
    }

    fun delete(note: Note) {
        notes = notes - note
    }

    fun edit(id: Long, text: String) {
        notes = notes.map { if (it.id == id) it.copy(text = text) else it }
    }
}`,
    tip: `Think of the edges: empty text, very long text, deleting by accident. A Snackbar with "Undo" is friendlier than asking "Are you sure?" every time.`,
    quiz: [
      q('What do the letters in CRUD stand for?', ['Create, read, update, delete', 'Copy, run, undo, debug', 'Code, review, upload, deploy', 'Create, remove, upload, download'], 'Most apps are built around these four.'),
      q('Why build in small slices?', ['You always have an app that works', 'The code gets longer', 'Google checks each slice', 'You need fewer screens'], 'When something breaks, you know it was the last small change.'),
      q('What does notes.map { if (it.id == id) it.copy(text = text) else it } do?', ['Changes one note and keeps the others', 'Deletes one note', 'Copies all the notes', 'Adds a new note at the end of the list'], 'Every note goes through. Only the one with the right id is replaced.'),
    ],
  },
  '3:3': {
    say: `Material Design is Google's set of rules and ready-made parts for good-looking apps. Your app already has a MaterialTheme with colors, text styles and shapes. Use those everywhere instead of fixed colors, and dark mode comes almost for free.

Three things make an app look professional: the same spacing everywhere (multiples of 8.dp), one main color, and big enough touch areas (48.dp).`,
    code: `private val Light = lightColorScheme(primary = Color(0xFF00695C))
private val Dark = darkColorScheme(primary = Color(0xFF80CBC4))

@Composable
fun NotesTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = if (isSystemInDarkTheme()) Dark else Light,
        content = content,
    )
}

// use the theme, not fixed colors:
Text("Notes", style = MaterialTheme.typography.headlineMedium,
     color = MaterialTheme.colorScheme.primary)

IconButton(onClick = onDelete) {
    Icon(Icons.Default.Delete, contentDescription = "Delete note")
}`,
    tip: `The Material Theme Builder website makes matching light and dark colors from one color. Test dark mode with the quick settings of the emulator, and look for text you can't read.`,
    quiz: [
      q('Why use MaterialTheme.colorScheme.primary instead of a fixed color?', ['It changes by itself in dark mode', 'It is shorter', 'Fixed colors are not allowed on Google Play', 'It makes the app faster'], 'Change the theme in one place, and the whole app follows.'),
      q('What is contentDescription for?', ['People who use a screen reader', 'The title of the app', 'Google, to find your app in the store', 'The size of the icon'], 'It is read aloud, so "Delete note" is much better than "icon".'),
      q('How big should something you tap be, at least?', ['48.dp', '8.dp', '200.dp', 'It doesn\'t matter'], 'Smaller targets are hard to hit with a finger.'),
    ],
  },
  '3:4': {
    say: `On the emulator you use a mouse and a fast computer. On a real phone you have one thumb, sunlight and a bad connection. That's where you find the real problems.

Turn on the developer options by tapping the build number seven times, switch on USB debugging, connect the phone and press Run. Then use your app for a whole day like a normal user, and write down everything that annoys you.`,
    code: `On the phone:
  Settings > About phone > tap "Build number" 7 times
  Settings > System > Developer options > USB debugging: on
  Connect the cable > Allow

Try this:
  [ ] Use it with one hand
  [ ] Turn the phone sideways
  [ ] Make the font bigger in the phone's settings
  [ ] Switch on airplane mode
  [ ] Open another app and come back
  [ ] Give it to a friend and say nothing`,
    tip: `The app crashed? Open Logcat in Android Studio and look for "FATAL EXCEPTION". The first line that names one of your own files shows you where.`,
    quiz: [
      q('How do you unlock the developer options?', ['Tap the build number 7 times', 'Install an app', 'Call Google', 'Turn the phone off and on'], 'Then you can switch on USB debugging.'),
      q('A friend can\'t find the delete button. What should you do?', ['Make it easier to find', 'Explain where it is', 'Pick another friend', 'Remove the button'], 'You won\'t be there to explain it to your users.'),
      q('Where do you look after a crash?', ['In Logcat', 'In the Play Store', 'In the app\'s icon', 'In the settings'], 'It shows the error and the line of code.'),
    ],
  },

  // ---------- Publish on Google Play ----------
  '4:1': {
    say: `While building, you run a debug version. For the public you make a release build, and you sign it with your own key. The signature proves that updates really come from you.

The key lives in a keystore file with a password. Google Play wants an App Bundle (.aab) instead of an APK: from it, Google makes a smaller download for each type of phone.`,
    code: `1. In build.gradle.kts (app), for every upload:
     versionCode = 2          must go up each time
     versionName = "1.1"      what users see

2. Build > Generate Signed App Bundle or APK
   > Android App Bundle > Next

3. Create new... (only the first time)
     Path:      somewhere safe, outside the project
     Password:  a strong one, in a password manager
     Alias:     upload

4. Choose "release" > Create

Result: app/release/app-release.aab`,
    tip: `Never put the keystore or its password on GitHub. Back it up in a second place. To try the release version on your own phone, make a signed APK the same way.`,
    quiz: [
      q('Why is an app signed?', ['To prove that updates come from the same developer', 'To make it smaller', 'To add your name to the icon', 'To let Google change the code when it finds a mistake'], 'Phones refuse an update with another signature.'),
      q('Where should the keystore file be?', ['Somewhere safe with a backup, not on GitHub', 'In the public repository', 'In the app\'s images folder', 'You can delete it after the first build'], 'Whoever has it and the password could publish as you.'),
      q('Google Play refuses your update: "version code already used". What do you do?', ['Raise versionCode and build again', 'Change the app\'s name', 'Make a new keystore', 'Delete the app from Google Play and start again'], 'Every upload needs a higher number.'),
    ],
  },
  '4:2': {
    say: `To publish you need a Google Play developer account, which costs 25 US dollars, once. New personal accounts must also run a closed test first: at least 12 people have to use the app for 14 days. So ask your friends early.

The store page sells your app. People see the icon, the name and the screenshots, and maybe the short description. Write about what they get, not about how you built it.`,
    code: `App name            max 30 characters
Short description   max 80 characters
Full description    max 4000 characters
Icon                512 x 512 px
Feature graphic     1024 x 500 px
Screenshots         2 to 8 for phones

Short description, weak:   "A homework app made with Kotlin"
Short description, better: "See what's due tomorrow, in one look."

Also needed: privacy policy link, content rating,
and the data safety form (what does your app collect?)`,
    tip: `Take screenshots with realistic content and the app in use. The camera button next to the emulator saves them for you.`,
    quiz: [
      q('What does a Google Play developer account cost?', ['25 dollars, once', '99 dollars a year', 'Nothing', '25 dollars a month'], 'Apple charges 99 dollars a year, Google 25 dollars once.'),
      q('What must a new personal account do before publishing?', ['Test with at least 12 people for 14 days', 'Publish three apps', 'Show Google the source code and explain each file', 'Pay a yearly fee'], 'Google added this rule to raise the quality of new apps.'),
      q('Which short description is best?', ['"Never forget homework again."', '"Version 1.0, built with Compose."', '"App for homework app homework."', '"Please install."'], 'It tells the reader what they get.'),
    ],
  },
  '4:3': {
    say: `Your code on GitHub shows employers how you think, which a store page can't. So make it easy to look at.

The README comes first: what the app does, a screenshot or a short GIF, which technologies you used, and how to run it. Before you push, check that nothing secret goes along. Android Studio's .gitignore leaves out build files, but it doesn't know about your keystore or your API keys.`,
    code: `# Homework Tomorrow

See what's due tomorrow, in one look.

<img src="screenshots/list.png" width="250">

## Built with
Kotlin, Jetpack Compose, Room, ViewModel

## Run it
Open the folder in Android Studio and press Run.

## What I learned
Turning the phone deleted my data, until I moved it
into a ViewModel.

# add to .gitignore:
*.jks
*.keystore
local.properties`,
    tip: `Ask a friend to open the page for 30 seconds and tell you what the app does. Pin the repository on your GitHub profile, and add the Play Store link when it's live.`,
    quiz: [
      q('What should a visitor see first in the README?', ['What the app does, with a screenshot', 'The full code', 'The list of bugs', 'The commands to install Android Studio'], 'Pictures explain an app faster than text.'),
      q('Which file must never be on GitHub?', ['The keystore', 'MainActivity.kt', 'README.md', 'The screenshots'], 'With the keystore and password someone could sign apps as you.'),
      q('Why write "What I learned"?', ['It shows how you solve problems', 'GitHub requires it', 'It makes the app faster', 'It hides the mistakes'], 'Employers look for exactly that.'),
    ],
  },
}

export default book
