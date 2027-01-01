import { q, type LessonBook } from './types'

const book: LessonBook = {
  // ---------- Swift basics ----------
  '0:1': {
    say: `Swift has two ways to name a value. let makes a constant: once set, it never changes. var makes a variable, which can change.

Use let unless you know the value has to change. It protects you from changing something by accident, and Xcode will even suggest it. print() shows a value in the console.`,
    code: `let birthYear = 2007     // never changes
var lives = 3            // will change

lives = lives - 1
print(lives)             // 2

// birthYear = 2008      // error: 'birthYear' is a 'let' constant`,
    tip: `Your name stays the same, so it is a let. Your score goes up and down, so it is a var. Text goes in double quotes.`,
    quiz: [
      q('What is the difference between let and var?', ['let can\'t change, var can', 'var can\'t change, let can', 'let is for text, var is for numbers', 'There is no difference'], 'let is a constant. var is a variable.'),
      q('What happens here?\n\nlet age = 20\nage = 21', ['An error, because age is a constant', 'age becomes 21', 'Both values are kept, one after another', 'age becomes 41'], 'A value made with let cannot be changed afterwards.'),
      q('Which one should be a var?', ['The number of seconds left in a game', 'The number of days in a week', 'Your date of birth', 'The name of the app'], 'The time left changes every second. The others stay the same.'),
    ],
  },
  '0:2': {
    say: `Every value in Swift has a type. The four you'll use most: Int for whole numbers, Double for numbers with a decimal point, String for text, and Bool for true or false.

Swift usually works out the type by itself. You can also write it after a colon. Types never mix by accident: you can't add an Int to a Double until you convert one of them.`,
    code: `let pages: Int = 320
let weight: Double = 1.5
let title: String = "Dune"
let finished: Bool = false

print("\\(title) has \\(pages) pages")  // Dune has 320 pages

let total = Double(pages) * weight   // convert Int to Double first
print(total)                         // 480.0`,
    tip: `Put a value inside text with a backslash and round brackets: "\\(name)". Write true and false without quotes.`,
    quiz: [
      q('Which type fits the price 9.99?', ['Double', 'Int', 'Bool', 'String'], 'Int only holds whole numbers. Double keeps the decimals.'),
      q('let n = 5\nWhat does print("I have \\(n) cats") show?', ['I have 5 cats', 'I have n cats', 'I have \\(n) cats', 'An error'], 'Swift replaces \\(n) with the value of n.'),
      q('Why does this fail?\n\nlet a = 3\nlet b = 1.5\nprint(a + b)', ['a is an Int and b is a Double', 'b is smaller than a', 'print needs quotes', 'let cannot hold numbers'], 'Convert one of them first: Double(a) + b.'),
    ],
  },
  '0:3': {
    say: `Sometimes there is no value: a user without a phone number, a search that found nothing. Swift calls "nothing" nil, and a type that may be nil is an optional. You write it with a question mark: String?.

Before you use an optional, you must unwrap it, which means checking that something is inside. if let does it safely. ?? gives a value to use when it's empty. Avoid the ! sign: it crashes the app when the value is nil.`,
    code: `var nickname: String? = nil

if let name = nickname {
    print("Hi \\(name)")
} else {
    print("No nickname yet")       // this one runs
}

nickname = "Zizo"
print(nickname ?? "friend")        // Zizo`,
    tip: `Make your optional with String?, then unwrap it with if let and an else. Try it once with a value and once with nil.`,
    quiz: [
      q('What does Int? mean?', ['An Int, or nothing', 'A very small number', 'A number you should double-check', 'Any type of value'], 'The question mark makes it optional: it holds an Int or nil.'),
      q('let city: String? = nil\nWhat is city ?? "Cairo"?', ['"Cairo"', 'nil', '"nil"', 'The app crashes'], '?? gives the value on its right when the left side is nil.'),
      q('What is the risk of unwrapping with an exclamation mark, like name!', ['The app crashes if name is nil', 'The text is printed loudly', 'name is deleted', 'It makes name a constant'], 'The ! says "I am sure there is a value". If you are wrong, the app stops.'),
    ],
  },
  '0:4': {
    say: `A function is a named set of steps. In Swift you write func, the name, the inputs with their types, and after the arrow the type of the result.

When you call it, you write the name of each input too, so the code reads like a sentence. Put an underscore before an input's name if you don't want that.`,
    code: `func area(width: Double, height: Double) -> Double {
    return width * height
}

print(area(width: 4, height: 2.5))    // 10.0

func double(_ number: Int) -> Int {
    return number * 2
}

print(double(21))                     // 42`,
    tip: `Your function takes a String and returns a String, so it ends with -> String. Build the greeting with "\\(name)" and return it.`,
    quiz: [
      q('What does -> Int mean in a function?', ['It returns an Int', 'It takes an Int', 'It runs once', 'It adds to an Int'], 'The type after the arrow is the type of the result.'),
      q('func send(message: String) { ... }\nHow do you call it?', ['send(message: "Hi")', 'send("Hi")', 'send message "Hi"', 'send(String: "Hi")'], 'Swift expects the input\'s name when you call the function.'),
      q('What does the underscore do in func square(_ n: Int)?', ['You can call it without writing n:', 'You can call the function without a number', 'It hides the function', 'It makes n a constant'], 'Then square(5) works instead of square(n: 5).'),
    ],
  },
  '0:5': {
    say: `A closure is a function without a name that you can store in a variable or hand to another function. You'll meet them everywhere in SwiftUI: "when this button is tapped, run this".

It's written in curly brackets. The inputs and result type come first, then the word in, then the steps. Swift lets you shorten it a lot: $0 means "the first input".`,
    code: `let addTax = { (price: Double) -> Double in
    return price * 1.14
}
print(addTax(100))       // about 114

let names = ["Mona", "Ali", "Youssef"]
let short = names.filter { $0.count <= 4 }
print(short)             // ["Mona", "Ali"]`,
    tip: `Squaring is number * number. Store the closure in a let, then call it like a function: no input name is needed.`,
    quiz: [
      q('What is a closure?', ['A function without a name that you can pass around', 'The end of a program', 'The part of a program that runs when the app is closed', 'A variable that never changes'], 'You can store it in a variable or give it to another function.'),
      q('What does $0 mean inside a closure?', ['The first input', 'Zero', 'The price in dollars', 'The result'], '$0 is the first input, $1 the second.'),
      q('[1, 2, 3].map { $0 * 10 }\nWhat is the result?', ['[10, 20, 30]', '60', '[1, 2, 3, 10]', '[30, 20, 10]'], 'map runs the closure on every item and collects the results.'),
    ],
  },

  // ---------- SwiftUI fundamentals ----------
  '1:1': {
    say: `SwiftUI is how you build screens for iPhone apps. Every piece of the screen is a view: a text, a picture, a button. You make your own view with a struct that has a body, and the body says what to show.

You change how a view looks with modifiers, written after it with a dot. Each one returns a new version of the view, so the order matters: padding before background colors the padding too.`,
    code: `import SwiftUI

struct ContentView: View {
    var body: some View {
        Text("Welcome back!")
            .font(.title)
            .foregroundStyle(.blue)
            .padding()
            .background(.yellow)
    }
}

#Preview {
    ContentView()
}`,
    tip: `For large bold text use .font(.largeTitle) and .bold(). In Xcode, the preview on the right shows your view while you type.`,
    quiz: [
      q('What does the body of a view contain?', ['What the view shows', 'The name of the app', 'The app\'s settings', 'The saved data'], 'SwiftUI reads body to know what to draw.'),
      q('What is .padding() in Text("Hi").padding()?', ['A modifier', 'A new view file', 'A variable', 'A comment'], 'Modifiers change how a view looks or behaves. This one adds space around it.'),
      q('Why can the order of modifiers matter?', ['Each one changes the result of the one before', 'Xcode only accepts modifiers in alphabetical order', 'Only the last one is used', 'It never matters'], '.padding().background(.red) colors the padding. The other way round does not.'),
    ],
  },
  '1:2': {
    say: `A body usually needs more than one view, so you put them in a stack. VStack places them under each other, HStack next to each other, and ZStack on top of each other, like layers.

Stacks can go inside stacks, and that's how almost every screen is built. You can set the spacing between the items and how they line up.`,
    code: `struct SongRow: View {
    var body: some View {
        HStack(spacing: 12) {
            Text("🎵")
                .font(.largeTitle)
            VStack(alignment: .leading) {
                Text("Summer Nights").bold()
                Text("3:42").foregroundStyle(.secondary)
            }
        }
        .padding()
    }
}`,
    tip: `Think in boxes: is the emoji above the name or beside it? That decides whether the outer stack is a VStack or an HStack. Add .background and .clipShape(.rect(cornerRadius: 16)) to make it look like a card.`,
    quiz: [
      q('Which stack puts views side by side?', ['HStack', 'VStack', 'ZStack', 'SideStack'], 'H is for horizontal, V is for vertical.'),
      q('You want text on top of a photo. Which stack?', ['ZStack', 'HStack', 'VStack', 'Two VStacks'], 'ZStack puts views in layers. The last one is on top.'),
      q('What does spacing: 12 do in a VStack?', ['Leaves 12 points between the items', 'Shows 12 items', 'Makes the text size 12', 'Adds 12 points around the stack'], 'spacing is the gap between items. For space around the stack, use padding.'),
    ],
  },
  '1:3': {
    say: `An app reacts: you tap, and something changes. Mark a variable with @State and SwiftUI watches it. Whenever it changes, the view is drawn again with the new value.

So you never tell the screen "change this text now". You change the data, and the screen follows. A Button needs two things: what to do when it's tapped, and what it looks like.`,
    code: `struct LightSwitch: View {
    @State private var isOn = false

    var body: some View {
        VStack(spacing: 20) {
            Text(isOn ? "💡 On" : "🌑 Off")
                .font(.largeTitle)

            Button("Switch") {
                isOn.toggle()
            }
            .buttonStyle(.borderedProminent)
        }
    }
}`,
    tip: `You need one @State number that starts at 0, a Text that shows it, and two buttons. count += 1 means "add 1 to count".`,
    quiz: [
      q('What does @State do?', ['Redraws the view when the value changes', 'Saves the value forever', 'Makes the value a constant', 'Shares the value with every screen'], 'Change the data, and SwiftUI updates the screen.'),
      q('Why does a normal var not work for a counter in a view?', ['A view can\'t change its own normal variables', 'var can\'t hold numbers', 'Normal variables in a view can only hold text', 'It works just as well'], 'Views are structs, so their normal properties are fixed. @State gives you storage that may change.'),
      q('What goes inside the curly brackets of Button("Save") { ... }?', ['What happens when it is tapped', 'The color of the button', 'The name of the button', 'The next button'], 'That closure is the action.'),
    ],
  },
  '1:4': {
    say: `Most apps show lists: messages, songs, contacts. List builds a scrolling one for you, and it looks right on every iPhone.

SwiftUI needs to tell the rows apart, so each item needs an identity. The clean way is a struct that is Identifiable, which means it has an id. For simple text you can write id: \\.self, which means "the text itself is the id".`,
    code: `struct Contact: Identifiable {
    let id = UUID()
    let name: String
    let phone: String
}

struct ContactsView: View {
    let contacts = [
        Contact(name: "Mona", phone: "0100 111"),
        Contact(name: "Karim", phone: "0122 222"),
    ]

    var body: some View {
        List(contacts) { contact in
            VStack(alignment: .leading) {
                Text(contact.name).bold()
                Text(contact.phone).foregroundStyle(.secondary)
            }
        }
    }
}`,
    tip: `Movies could have a title and a year. Make the array first, then let List turn each item into a row.`,
    quiz: [
      q('Why does each row need an id?', ['So SwiftUI can tell the rows apart', 'So rows can be counted', 'So the list can scroll', 'So the rows are sorted from first to last'], 'When the data changes, the id shows which row is which.'),
      q('What does UUID() give you?', ['A new unique value every time', 'The number of rows', 'The user\'s name', 'The same value for every item'], 'It is a long random code, practically never the same twice.'),
      q('In List(movies) { movie in ... }, what is movie?', ['One item from the array', 'The whole array', 'The name of the list', 'The first item only'], 'The closure runs once for each item and returns its row.'),
    ],
  },
  '1:5': {
    say: `To move between screens, wrap your first screen in a NavigationStack. Inside it, a NavigationLink is a tappable row that opens another view, and the back button appears by itself.

The next screen gets what it needs as a property, just like a function input. In older tutorials you'll see NavigationView: it's the old name, replaced by NavigationStack.`,
    code: `struct CitiesView: View {
    let cities = ["Cairo", "Alexandria", "Aswan"]

    var body: some View {
        NavigationStack {
            List(cities, id: \\.self) { city in
                NavigationLink(city) {
                    CityView(name: city)
                }
            }
            .navigationTitle("Cities")
        }
    }
}

struct CityView: View {
    let name: String

    var body: some View {
        Text("Welcome to \\(name)")
            .navigationTitle(name)
    }
}`,
    tip: `Put .navigationTitle on the list inside the stack, not on the stack itself. The detail view needs a let property for the item it should show.`,
    quiz: [
      q('What does a NavigationLink do?', ['Opens another view when tapped', 'Opens a web page', 'Connects two apps', 'Goes back to the home screen'], 'Inside a NavigationStack it pushes the next screen, with a back button.'),
      q('How does the detail screen know which item was tapped?', ['It gets the item as a property', 'It reads the title of the first screen', 'It asks the user again', 'It loads all items and guesses'], 'CityView(name: city) hands the tapped city over.'),
      q('What replaced NavigationView in newer SwiftUI?', ['NavigationStack', 'NavigationPage', 'ScreenView', 'UINavigation'], 'Since iOS 16, NavigationStack is the one to use.'),
    ],
  },

  // ---------- App architecture ----------
  '2:1': {
    say: `When all the code sits in one view, it becomes hard to read and to change. MVVM splits it into three jobs.

The Model is your data, such as a task with a title. The View shows things and nothing more. The ViewModel sits between them: it holds the data the view shows and does the work, like adding a task. The view only says "the add button was tapped".`,
    code: `struct TodoItem: Identifiable {      // Model
    let id = UUID()
    var title: String
}

class TodoViewModel: ObservableObject {    // ViewModel
    @Published var items: [TodoItem] = []

    func add(_ title: String) {
        guard !title.isEmpty else { return }
        items.append(TodoItem(title: title))
    }
}

struct TodoView: View {              // View
    @StateObject private var viewModel = TodoViewModel()

    var body: some View {
        VStack {
            List(viewModel.items) { Text($0.title) }
            Button("Add") { viewModel.add("Buy milk") }
        }
    }
}`,
    tip: `Take your counter: move count and the + and - actions into a CounterViewModel class. The view should only show the number and call those functions.`,
    quiz: [
      q('In MVVM, where does the code that adds a new task belong?', ['In the ViewModel', 'In the View', 'In the Model', 'In the app icon'], 'The ViewModel does the work. The View only shows and passes on taps.'),
      q('What is the Model?', ['The data itself', 'The screen', 'The person using the app', 'The design file'], 'For example a struct with a title and a date.'),
      q('What is the main benefit of splitting code like this?', ['Each part is easier to read, change and test', 'The app gets smaller', 'The app runs on Android and iPhone without changes', 'Apple requires it'], 'You can change the look without touching the logic, and the other way round.'),
    ],
  },
  '2:2': {
    say: `@State belongs to one view. When several views need the same data, put it in a class that is an ObservableObject and mark the values with @Published. When one of them changes, every view that watches the object updates.

The view that creates the object holds it with @StateObject. Views that receive it from someone else use @ObservedObject. (In newer projects, from iOS 17, you'll also see @Observable, which does the same with less writing.)`,
    code: `class Cart: ObservableObject {
    @Published var items = 0
}

struct ShopView: View {
    @StateObject private var cart = Cart()      // creates it

    var body: some View {
        VStack {
            Button("Buy") { cart.items += 1 }
            CartBadge(cart: cart)               // passes it on
        }
    }
}

struct CartBadge: View {
    @ObservedObject var cart: Cart              // receives it

    var body: some View {
        Text("🛒 \\(cart.items)")
    }
}`,
    tip: `One object, two views: create it once with @StateObject in the parent, pass it to both, and change it in one of them. The other should update by itself.`,
    quiz: [
      q('What does @Published do?', ['Tells watching views when the value changes', 'Makes the value visible to every app on the phone', 'Makes the value a constant', 'Saves the value to a file'], 'Every view that observes the object is redrawn.'),
      q('Which one does the view that creates the object use?', ['@StateObject', '@ObservedObject', '@Published', '@Binding'], '@StateObject keeps the object alive while the view is redrawn.'),
      q('Two screens show the same cart. Why not give each its own @State number?', ['They would not stay the same', '@State can\'t hold numbers', 'It would be too fast', 'Each app can have only one @State'], 'Shared data needs one source that both of them watch.'),
    ],
  },
  '2:3': {
    say: `Some data is needed almost everywhere, like the logged-in user. Passing it through every view on the way is tiring. The environment solves that: put the object in once near the top, and any view below can take it out.

Add it with .environmentObject(...) on a parent view, and read it with @EnvironmentObject. If you forget to put it in, the app crashes when a view asks for it.`,
    code: `class Settings: ObservableObject {
    @Published var volume = 5
}

@main
struct MusicApp: App {
    @StateObject private var settings = Settings()

    var body: some Scene {
        WindowGroup {
            PlayerView()
                .environmentObject(settings)    // put it in once
        }
    }
}

struct PlayerView: View {
    @EnvironmentObject var settings: Settings   // take it out anywhere

    var body: some View {
        Text("Volume \\(settings.volume)")
    }
}`,
    tip: `Your user model could have a name and an isLoggedIn value. For a preview to work, it needs the object too: ContentView().environmentObject(User()).`,
    quiz: [
      q('When is the environment a good choice?', ['When many views need the same data', 'When only one view needs the data', 'When the data never changes', 'When you want to hide the data'], 'For one or two views, passing it as a property is clearer.'),
      q('The app crashes with "No ObservableObject of type User found". Why?', ['.environmentObject(user) is missing on a parent view', 'The user is not logged in', 'User has to be a struct, because classes can\'t be shared', 'The phone is offline'], 'A view asked for the object, but nobody above put it in.'),
      q('How does a view take the object out?', ['@EnvironmentObject var user: User', '@State var user = User()', 'let user = environment', 'import User'], 'SwiftUI finds the object by its type.'),
    ],
  },

  // ---------- Publish to TestFlight ----------
  '3:1': {
    say: `Apple wants to know who made each app, so every app is signed with your account. A normal Apple Account is free, and is enough to run your app on your own iPhone.

To give your app to others through TestFlight or the App Store, you need the Apple Developer Program. It costs 99 US dollars a year (schools and nonprofits can ask Apple to waive it). In Xcode you choose your team once, and Xcode handles the signing.`,
    code: `1. Join at developer.apple.com/programs
   (turn on two-factor authentication first)

2. Xcode > Settings > Accounts > + > Apple Account

3. Click your project > target > Signing & Capabilities
   [x] Automatically manage signing
   Team: your name
   Bundle Identifier: com.yourname.myapp   (must be unique)`,
    tip: `You can do steps 2 and 3 with a free account today, and join the paid program when your app is ready for testers.`,
    quiz: [
      q('What do you need to run your app on your own iPhone?', ['A free Apple Account in Xcode', 'A company', 'An app in the App Store', 'The paid program, always'], 'The paid program is for sharing your app with others.'),
      q('What is a bundle identifier?', ['A unique name for your app, such as com.mona.todo', 'The secret password that Xcode uses to sign your app', 'The app\'s price', 'The number of downloads'], 'No two apps can have the same one.'),
      q('Why must apps be signed?', ['So iPhones know who made the app and that it wasn\'t changed', 'So they run faster', 'So they use less battery', 'So users can see in the App Store how many people made the app'], 'The signature links the app to a known developer.'),
    ],
  },
  '3:2': {
    say: `The simulator is quick, but a real iPhone shows the truth: how big the buttons feel, how fast it really is, and things the simulator doesn't have, like the camera.

Connect the phone with a cable, allow it, pick it in Xcode's device menu and press Run. The first time, you have to switch on Developer Mode on the phone.`,
    code: `1. Connect the iPhone and tap "Trust This Computer"

2. On the iPhone: Settings > Privacy & Security
   > Developer Mode > On   (the phone restarts)

3. In Xcode, pick your iPhone at the top, then press Run

4. With a free account, once:
   Settings > General > VPN & Device Management
   > your account > Trust`,
    tip: `With a free account, the app stops opening after 7 days. Run it again from Xcode and it's back. Use the app for a few minutes and write down what feels wrong.`,
    quiz: [
      q('What can a real iPhone test that the simulator can\'t?', ['The camera and how touch really feels', 'Colors', 'Swift code', 'Whether your Swift code has spelling mistakes'], 'Hardware and real speed need a real device.'),
      q('Xcode says Developer Mode is disabled. What do you do?', ['Turn it on in the iPhone\'s settings', 'Join the paid Apple Developer Program first', 'Reinstall Xcode', 'Delete the app'], 'Settings > Privacy & Security > Developer Mode, then restart the phone.'),
      q('An app from a free account stopped opening after a week. Why?', ['The free signature lasts 7 days', 'The phone is broken', 'The app was deleted by Apple', 'The battery was low'], 'Run it again from Xcode to sign it for another 7 days.'),
    ],
  },
  '3:3': {
    say: `TestFlight is Apple's app for testing before you publish. You upload your app once, and testers install it from TestFlight and send you feedback.

Internal testers are people in your own team and can test right away. External testers can be anyone with a link, up to 10,000, but Apple checks the first build before they can start. Each upload needs a higher build number.`,
    code: `1. appstoreconnect.apple.com > Apps > + > New App
   (choose your bundle identifier)

2. Xcode: pick "Any iOS Device" at the top
   Product > Archive

3. In the window that opens:
   Distribute App > App Store Connect > Upload

4. Wait until the build is processed, then open
   TestFlight in App Store Connect and add testers`,
    tip: `Archive is greyed out? You probably have a simulator selected. Tell testers what to try: "Add three notes, then close the app" gives better feedback than "test it please".`,
    quiz: [
      q('What is TestFlight for?', ['Letting people try your app before it is published', 'Testing how fast your code is', 'Designing app icons', 'Checking your code for mistakes each time you press Run'], 'Testers install it, use it and send feedback.'),
      q('Why is Archive greyed out in the Product menu?', ['A simulator is selected instead of a device', 'The app has no icon', 'The app is too small', 'You need at least one tester before you can archive'], 'Archives are made for real devices, so pick "Any iOS Device".'),
      q('You fixed a bug and upload again. What must change?', ['The build number', 'The app\'s name', 'The bundle identifier', 'Your Apple Account'], 'Each upload needs a new, higher build number.'),
    ],
  },

  // ---------- App Store launch ----------
  '4:1': {
    say: `Your App Store page has seconds to convince someone. The name and subtitle do most of the work, up to 30 characters each. The description is next, but only its first lines are visible without tapping "more".

Keywords are hidden words that help people find you: 100 characters in total, separated by commas. Don't repeat words from your name, and never use the name of someone else's app.`,
    code: `Name      Habitly                          (max 30)
Subtitle  Build one habit at a time        (max 30)

Keywords  routine,daily,tracker,goals,streak,reminder
          (max 100, commas, no spaces needed)

Description
  Want to read more but always forget?
  Habitly reminds you once a day, and shows
  how far you've come.

  - One tap to check off a habit
  - No account needed`,
    tip: `Write for the person, not about the app: start with the problem they have. Then read it aloud: would a friend understand it?`,
    quiz: [
      q('Which part do people see without tapping "more"?', ['The first lines of the description', 'The whole description', 'The keywords you chose for the search', 'The version history'], 'So put the most important sentence first.'),
      q('Your app is called "Budget Buddy". Which keyword is wasted?', ['budget', 'money', 'savings', 'expenses'], 'Words in the name already count for search.'),
      q('Which description starts best?', ['"Lost track of your spending? See it in 10 seconds."', '"This app was made with SwiftUI and MVVM."', '"Version 1.0 of my first app."', '"Please download my app."'], 'It talks about the reader\'s problem and what they get.'),
    ],
  },
  '4:2': {
    say: `Most people look at the screenshots and nothing else. You can upload up to 10 for each size, and the first two or three matter most.

Apple asks for the largest iPhone size, and for the largest iPad size if your app runs on iPad. It scales them down for smaller devices. Show the app in use, with real-looking content: an empty list tells nobody anything.`,
    code: `1. Xcode: run on the largest iPhone simulator
   (the newest Pro Max)

2. Open your best screen and press Cmd + S
   The picture is saved on your Desktop

3. Do the same on the 13-inch iPad simulator

4. Good order:
   1  The main screen, full of content
   2  The one thing your app does best
   3  The result for the user`,
    tip: `To get a tidy status bar with a full battery, type this in the terminal: xcrun simctl status_bar booted override --time 9:41 --batteryLevel 100`,
    quiz: [
      q('Which screenshot should come first?', ['The main screen with real-looking content', 'The login screen', 'The settings', 'An empty list, so the design is easy to see'], 'The first one decides whether people look at the rest.'),
      q('How do you take a screenshot in the simulator?', ['Cmd + S', 'Cmd + Q', 'Cmd + B', 'Cmd + R'], 'Cmd + S saves it. Cmd + R runs the app.'),
      q('Your app runs only on iPhone. Do you need iPad screenshots?', ['No', 'Yes, always', 'Only in Europe', 'Only for free apps'], 'They are needed only when the app supports iPad.'),
    ],
  },
  '4:3': {
    say: `Before an app goes live, people at Apple try it. Most are checked within a day. If something is wrong, you get a message with the reason, you fix it and send it again. That happens to almost everyone.

Common reasons: the app crashes, something is unfinished ("coming soon"), a login without a test account for the reviewer, missing privacy details, or an app that is hardly more than a website.`,
    code: `Checklist before you press Submit:

[ ] The app doesn't crash, also without internet
[ ] No "coming soon" or "lorem ipsum" anywhere
[ ] App privacy questions answered honestly
[ ] Privacy policy link works
[ ] If there is a login: a test account in the review notes
[ ] If people can sign up: they can also delete their account
[ ] Your contact details are correct

App Store Connect > your app > Add for Review > Submit`,
    tip: `Choose "manually release this version" if you want to pick the launch day yourself. If you're rejected, read the message calmly, reply politely, and fix exactly what it says.`,
    quiz: [
      q('Your app needs a login. What must you give the reviewer?', ['A working test account', 'Your own password', 'The source code', 'A video of you coding'], 'If reviewers can\'t get in, they can\'t approve it.'),
      q('Your app was rejected. What now?', ['Fix what the message says and submit again', 'Make a new developer account', 'Wait a year', 'Change the app\'s name and submit the same build'], 'Rejections are common, and the message explains the reason.'),
      q('Which of these gets apps rejected?', ['A button that says "coming soon"', 'A dark color theme', 'Being free', 'Being made by one person'], 'Apple wants finished apps, not demos.'),
    ],
  },
}

export default book
