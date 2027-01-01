import { q, type LessonBook } from './types'

const book: LessonBook = {
  // ---------- C++ basics ----------
  '0:1': {
    say: `A computer doesn't understand C++ directly. A compiler translates your text into a program the processor can run. That's why there are two steps: compile, then run.

Every program starts in main(). #include <iostream> brings in the tools for printing. std::cout << sends text to the screen, and "\\n" starts a new line. Each instruction ends with a semicolon.`,
    code: `#include <iostream>

int main() {
    std::cout << "Hello, world!\\n";
    std::cout << "2 + 3 = " << 2 + 3 << "\\n";   // 2 + 3 = 5
    return 0;      // 0 means: everything went fine
}

// in the terminal:
//   g++ hello.cpp -o hello     compile
//   ./hello                    run`,
    tip: `Text goes in double quotes. Nothing installed yet? Try it at godbolt.org or onlinegdb.com. On your computer, install g++ (Linux), Xcode's command line tools (Mac) or Visual Studio (Windows).`,
    quiz: [
      q('What does a compiler do?', ['Translates your code into a program', 'Runs your code line by line', 'Checks your spelling', 'Draws the window'], 'You compile once, and can then run the program as often as you like.'),
      q('Where does every C++ program start?', ['In main()', 'In the first line of the file', 'In #include', 'In std::cout'], 'main is the entry point, wherever it is in the file.'),
      q('What is missing?\n\nstd::cout << "Hi"', ['A semicolon at the end', 'A return', 'Single quotes', 'A second cout'], 'Forgetting the semicolon is the most common mistake at the start.'),
    ],
  },
  '0:2': {
    say: `Every variable has a type, and you write it in front of the name. int is a whole number, double a number with decimals, char one single character in 'single quotes', bool true or false, and std::string text in "double quotes".

The type decides how much memory is used and what you can do with it. Dividing two ints throws the decimals away: 7 / 2 is 3. Always give a variable a starting value, or it holds random garbage.`,
    code: `#include <iostream>
#include <string>

int main() {
    std::string item = "Laptop";
    int count = 3;
    double price = 15499.5;
    char grade = 'A';

    std::cout << count << " x " << item << " at " << price << "\\n";  // 3 x Laptop at 15499.5
    std::cout << "Grade " << grade << "\\n";
    std::cout << 7 / 2 << " and " << 7 / 2.0 << "\\n";                // 3 and 3.5
}`,
    tip: `Your age is an int. Your height, such as 1.75, needs a double. Chain text and variables with << to build the sentence, and mind the spaces inside the quotes.`,
    quiz: [
      q('What is 9 / 2 in C++?', ['4', '4.5', '5', 'An error'], 'Both are ints, so the decimals are cut off. 9 / 2.0 gives 4.5.'),
      q('Which line is correct?', ["char letter = 'x';", 'char letter = "x";', 'char letter = x;', "char letter = 'xyz';"], 'A char is one character in single quotes. Double quotes make a string.'),
      q('int lives;\nstd::cout << lives;\nWhat is the problem?', ['lives has no starting value', 'int can\'t be printed', 'cout needs quotes', 'Nothing, it prints 0'], 'It holds whatever was in that piece of memory. Write int lives = 3;'),
    ],
  },
  '0:3': {
    say: `if runs code only when a condition is true. else if checks another one, and else catches the rest.

Compare with ==, !=, <, >, <= and >=. Join conditions with && (and) and || (or). Careful: if (x = 5) is not a comparison. It stores 5 in x and always counts as true, a famous trap.`,
    code: `#include <iostream>

int main() {
    int temperature = 38;

    if (temperature >= 35) {
        std::cout << "Hot\\n";                // this one runs
    } else if (temperature >= 20) {
        std::cout << "Nice\\n";
    } else {
        std::cout << "Cold\\n";
    }

    bool sunny = true;
    if (sunny && temperature > 30) {
        std::cout << "Take some water\\n";    // and this one
    }
}`,
    tip: `There are three cases, and the order matters. Try your program with 5, -5 and 0.`,
    quiz: [
      q('What does && mean?', ['Both sides must be true', 'One side must be true', 'Neither may be true', 'Add the numbers'], '|| is "or": one true side is enough.'),
      q('What is the trap in if (x = 5)?', ['It stores 5 in x and is always true', 'It never runs', 'x must be a string', 'It compares x with 5, but only the first time'], 'You want if (x == 5).'),
      q('int n = 0;\nif (n > 0) A; else if (n < 0) B; else C;\nWhich one runs?', ['C', 'A', 'B', 'None'], '0 is neither above nor below 0, so else runs.'),
    ],
  },
  '0:4': {
    say: `A for loop is best when you know how many rounds you need. It has a start, a condition and a step, all on one line: for (int i = 1; i <= 5; i++).

A while loop runs as long as its condition is true, and may not run at all. Make sure something inside changes the condition, or press Ctrl + C to stop a program that never ends.`,
    code: `#include <iostream>

int main() {
    for (int i = 10; i >= 0; i -= 5) {
        std::cout << i << " ";        // 10 5 0
    }
    std::cout << "\\n";

    double money = 100;
    int years = 0;
    while (money < 200) {
        money *= 1.10;                // 10% more every year
        years++;
    }
    std::cout << "Doubled after " << years << " years\\n";   // 8
}`,
    tip: `Each line of the table looks like "7 x 3 = 21". The math can stand right inside the output: << 7 * i <<.`,
    quiz: [
      q('What does this print?\n\nfor (int i = 0; i < 3; i++) std::cout << i;', ['012', '123', '0123', '3'], 'It starts at 0 and stops before 3.'),
      q('What does money *= 2 mean?', ['money = money * 2', 'money is equal to 2', 'money has two values', 'Compare money with 2'], '+=, -= and /= work the same way.'),
      q('When do you use while instead of for?', ['When you don\'t know how many rounds you need', 'When you count from 1 to 10', 'When you want it to be faster', 'When you want to go through every item of a vector'], 'For example: repeat until the user types "quit".'),
    ],
  },
  '0:5': {
    say: `A function has a result type, a name and inputs with their types. return gives back the result. void means "no result".

The compiler reads from top to bottom, so a function must be known before you call it: write it above main. Good functions are short and do one thing. That makes them easy to test and use again.`,
    code: `#include <iostream>

double toFahrenheit(double celsius) {
    return celsius * 9 / 5 + 32;
}

bool isLeapYear(int year) {
    return (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
}

void line() {
    std::cout << "----------\\n";
}

int main() {
    std::cout << toFahrenheit(25) << "\\n";     // 77
    line();
    if (isLeapYear(2028)) std::cout << "2028 is a leap year\\n";
}`,
    tip: `Start with "the largest so far is a", then compare it with b, then with c. Test it with the largest number in each of the three places.`,
    quiz: [
      q('What does void mean?', ['The function gives back nothing', 'The function is empty', 'The function has no name', 'The function never runs'], 'It does something, like printing, but has no result.'),
      q('The compiler says "toEuro was not declared". Why?', ['The function is written below the place where it is used', 'The name is too long', 'It returns a double', 'The function has a result, but its type is not int or void'], 'Move it above main, or declare it there first.'),
      q('int twice(int n) { return n * 2; }\nWhat is twice(4) + 1?', ['9', '10', '8', '41'], 'twice(4) is 8, plus 1.'),
    ],
  },
  '0:6': {
    say: `An array holds a fixed number of values of one type. A vector does the same but can grow, so use it almost always. Positions start at 0, and push_back() adds to the end.

Reading past the end, like v[10] when there are 3 values, doesn't give a clear error in C++: you get garbage, or a crash. That's one of the main sources of security holes. v.at(10) checks for you.`,
    code: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> steps = {4200, 6100, 5300};
    steps.push_back(8000);

    std::cout << steps[0] << "\\n";          // 4200
    std::cout << steps.size() << "\\n";      // 4

    int best = steps[0];
    for (int s : steps) {                   // "for each s in steps"
        if (s > best) best = s;
    }
    std::cout << "Best day: " << best << "\\n";   // 8000
}`,
    tip: `Add all numbers to a sum that starts at 0, then divide by how many there are. Use double for the sum, or the decimals get lost.`,
    quiz: [
      q('std::vector<int> v = {5, 7, 9};\nWhat is v[2]?', ['9', '7', '5', 'An error'], 'Positions are 0, 1, 2.'),
      q('What is the advantage of a vector over an array?', ['It can grow', 'It can mix types', 'It starts at 1', 'It needs no include'], 'push_back adds another value at any time.'),
      q('What happens with v[100] when there are 3 values?', ['Anything: garbage or a crash', 'You always get 0', 'The vector grows to 101', 'The compiler stops you'], 'C++ trusts you. Use v.at(100) if you want it checked.'),
    ],
  },

  // ---------- Memory & pointers ----------
  '1:1': {
    say: `Memory is a very long row of small boxes, one byte each, and every box has a number: its address. When you make a variable, the computer reserves some boxes for it. An int usually takes 4 bytes, a double 8.

The & sign in front of a variable gives you its address, written in base 16, such as 0x7ffe3a1c. sizeof tells you how many bytes something takes.`,
    code: `#include <iostream>

int main() {
    double price = 9.99;
    char letter = 'A';

    std::cout << sizeof(price) << " bytes\\n";     // 8 bytes
    std::cout << sizeof(letter) << " byte\\n";     // 1 byte
    std::cout << "price lives at " << &price << "\\n";   // such as 0x7ffc2b9e1a58

    int row[3] = {1, 2, 3};
    std::cout << &row[0] << "\\n" << &row[1] << "\\n";   // 4 bytes apart
}`,
    tip: `Run your program a few times: the address is often different each time. That's on purpose, and makes life harder for attackers.`,
    quiz: [
      q('What does &x give you?', ['The address of x', 'The value of x', 'A copy of x', 'x plus 1'], 'It says where the variable lives in memory.'),
      q('How many bytes does an int usually take?', ['4', '1', '8', '32'], '4 bytes are 32 bits, enough for about minus to plus 2 billion.'),
      q('Values of an array are stored...', ['right next to each other', 'in random places', 'in different files', 'in alphabetical order'], 'That is why the computer finds item number i so fast.'),
    ],
  },
  '1:2': {
    say: `A pointer is a variable that holds an address instead of a normal value. int* p means "p points to an int".

To get at the value behind the address, put a * in front: *p. So p is the note with the address, and *p is the house. A pointer that points to nothing should be nullptr, and you must check for that before using it, because following nullptr crashes the program.`,
    code: `#include <iostream>

int main() {
    int a = 10;
    int b = 20;

    int* p = &a;                  // p holds the address of a
    std::cout << *p << "\\n";      // 10

    p = &b;                       // now it points to b
    std::cout << *p << "\\n";      // 20

    int* nothing = nullptr;
    if (nothing != nullptr) {
        std::cout << *nothing;    // skipped, so no crash
    }
}`,
    tip: `Put *p on the left side of an = sign to write to the variable it points to. Then print the variable itself: has it changed?`,
    quiz: [
      q('int x = 5;\nint* p = &x;\n*p = 9;\nWhat is x now?', ['9', '5', 'An address', '14'], '*p is x itself, so writing to *p changes x.'),
      q('What is the difference between p and *p?', ['p is the address, *p is the value there', 'p is the value, *p is the address', '*p is twice p', 'There is none'], 'The note and the house.'),
      q('What is nullptr for?', ['Saying that a pointer points to nothing', 'Setting a number to 0', 'Deleting a variable', 'Giving the memory of a pointer back to the system'], 'Check for it before you use the pointer.'),
    ],
  },
  '1:3': {
    say: `When you hand a variable to a function, the function gets a copy. Changing the copy does nothing to the original.

A reference, written with &, is a second name for the same variable. So with int& n as input, the function works on the original. It's also used to avoid copying big things: const std::string& text means "let me read it without copying, and I promise not to change it".`,
    code: `#include <iostream>
#include <string>

void addBonusCopy(int score) { score += 10; }      // changes only its copy
void addBonus(int& score)    { score += 10; }      // changes the original

int countA(const std::string& text) {              // reads without copying
    int n = 0;
    for (char c : text) if (c == 'a') n++;
    return n;
}

int main() {
    int points = 50;
    addBonusCopy(points);
    std::cout << points << "\\n";            // 50
    addBonus(points);
    std::cout << points << "\\n";            // 60
    std::cout << countA("banana") << "\\n";  // 3
}`,
    tip: `To swap, keep one value safe in a third variable first. Otherwise you overwrite it and it's gone. The function needs two references.`,
    quiz: [
      q('void reset(int n) { n = 0; }\nint x = 5; reset(x);\nWhat is x?', ['5', '0', 'nullptr', 'An error'], 'The function only changed its copy. With int& n, x would be 0.'),
      q('What is a reference?', ['Another name for the same variable', 'A copy of a variable', 'A comment', 'A number that never changes'], 'What you do to the reference happens to the original.'),
      q('Why use const std::string& for an input?', ['No copy is made, and the function can\'t change it', 'It makes the text shorter', 'It translates the text', 'Without it, a function can\'t read the text of a string'], 'Copying a long text again and again costs time.'),
    ],
  },
  '1:4': {
    say: `Normal variables live on the stack and disappear by themselves at the end of their block. Sometimes you need something that lives longer or is very big. That goes on the heap, where you ask for memory and someone has to give it back.

In old code that's new and delete. Forget delete, and the memory is lost until the program ends: a memory leak. Smart pointers do it for you: std::unique_ptr has one owner and frees the object when the owner goes away.`,
    code: `#include <iostream>
#include <memory>

struct File {
    File()  { std::cout << "opened\\n"; }
    ~File() { std::cout << "closed\\n"; }      // runs when it is freed
    void read() { std::cout << "reading\\n"; }
};

int main() {
    std::cout << "start\\n";
    {
        auto file = std::make_unique<File>();   // opened
        file->read();                           // reading
    }                                           // closed: the block ended
    std::cout << "end\\n";
}`,
    tip: `The arrow -> reaches what's inside an object behind a pointer. To show when it is freed, give your class a destructor (~Name) that prints something, like the example.`,
    quiz: [
      q('What is a memory leak?', ['Memory that is never given back', 'A hole in the computer', 'A variable without a value', 'A file that is too big'], 'The program slowly uses more and more memory.'),
      q('When does a unique_ptr free its object?', ['When the pointer goes out of scope', 'When you call delete on the pointer', 'Every second', 'Never'], 'At the end of its block, automatically.'),
      q('Where do normal variables inside a function live?', ['On the stack', 'On the heap', 'In a file', 'In the compiler'], 'They are removed by themselves when the function ends.'),
    ],
  },

  // ---------- Object-oriented C++ ----------
  '2:1': {
    say: `A class puts data and the functions that work on it into one thing. What's under private: can only be touched by the class itself. What's under public: is for everyone.

Why hide the data? So nobody can put it into an impossible state. If the balance were public, anyone could set it to -1000. With a withdraw() function, your rules are always checked. Don't forget the semicolon after the closing bracket.`,
    code: `#include <iostream>

class Door {
private:
    bool open = false;
    int timesUsed = 0;

public:
    void toggle() {
        open = !open;
        timesUsed++;
    }
    bool isOpen() const { return open; }        // const: changes nothing
    int uses() const { return timesUsed; }
};

int main() {
    Door front;
    front.toggle();
    std::cout << (front.isOpen() ? "open" : "closed") << "\\n";   // open
    std::cout << front.uses() << "\\n";                            // 1
}`,
    tip: `The balance belongs under private. deposit should refuse negative amounts. withdraw should refuse when there isn't enough money: return false then, and true when it worked.`,
    quiz: [
      q('Why make the balance private?', ['So it only changes through your own rules', 'So it takes less memory', 'So nobody can ever see it', 'Because numbers can\'t be public'], 'deposit() and withdraw() can check every change.'),
      q('What is missing at the end?\n\nclass Cat { public: int age = 1; }', ['A semicolon', 'A return', 'The word end', 'An include'], 'In C++ a class definition ends with };'),
      q('What does const after a function mean, as in int uses() const?', ['It doesn\'t change the object', 'It runs only once', 'It returns a constant', 'It can\'t be called'], 'The compiler checks that you keep the promise.'),
    ],
  },
  '2:2': {
    say: `A constructor runs when an object is made, and gives it a valid start. It has the same name as the class and no result type. The part after the colon, the initializer list, sets the values directly.

A destructor, ~Name(), runs when the object goes away, and cleans up: close the file, free the memory. Tying the cleanup to the life of an object is called RAII, and it's the most important idea in modern C++.`,
    code: `#include <iostream>
#include <string>

class Player {
    std::string name;
    int lives;

public:
    explicit Player(std::string n, int start = 3)
        : name(std::move(n)), lives(start > 0 ? start : 1) {
        std::cout << name << " joins with " << lives << " lives\\n";
    }
    ~Player() { std::cout << name << " leaves\\n"; }
};

int main() {
    Player a("Mona");          // Mona joins with 3 lives
    Player b("Omar", 5);       // Omar joins with 5 lives
}                              // Omar leaves, then Mona leaves`,
    tip: `What should happen with a negative starting balance? Decide it in the constructor. Then create two accounts with different balances to test it.`,
    quiz: [
      q('When does a constructor run?', ['When an object is created', 'When the program ends', 'When you call constructor()', 'Once for each function'], 'It makes sure every object starts with sensible values.'),
      q('What is ~Player()?', ['The destructor, it runs when the object goes away', 'A second constructor', 'A wrong name', 'A constructor that makes a copy of an existing player'], 'It is the place for cleaning up.'),
      q('What does : lives(start) do in a constructor?', ['Sets lives to start', 'Calls a function named lives', 'Compares the two', 'Creates a new class'], 'It is the initializer list.'),
    ],
  },
  '2:3': {
    say: `Inheritance says "is a": a Circle is a Shape. The base class holds what all shapes have in common, and each subclass adds its own part.

virtual lets subclasses replace a function. Writing = 0 after it means: I have no answer myself, every subclass must give one. Then one loop can ask every shape for its area, without knowing which kind it is. Give such a base class a virtual destructor.`,
    code: `#include <iostream>
#include <memory>
#include <vector>

class Animal {
public:
    virtual ~Animal() = default;
    virtual void speak() const = 0;       // every animal must have one
};
class Dog : public Animal {
public:
    void speak() const override { std::cout << "Woof\\n"; }
};
class Cat : public Animal {
public:
    void speak() const override { std::cout << "Meow\\n"; }
};

int main() {
    std::vector<std::unique_ptr<Animal>> pets;
    pets.push_back(std::make_unique<Dog>());
    pets.push_back(std::make_unique<Cat>());
    for (const auto& pet : pets) pet->speak();    // Woof, Meow
}`,
    tip: `Your Shape needs virtual double area() const = 0. A circle's area is 3.14159 * r * r, a square's is side * side. Each subclass gets a constructor for its size.`,
    quiz: [
      q('When does inheritance fit?', ['When you can say "A is a B"', 'When A contains a B', 'When both have the same name', 'Always'], 'A circle is a shape. A car is not an engine, it has one.'),
      q('What does = 0 after a virtual function mean?', ['Every subclass must write its own version', 'The function returns 0 until you change it', 'The function is deleted', 'It may run 0 times'], 'You can\'t create an object of such a base class.'),
      q('Why write override?', ['The compiler checks that you really replace a function', 'It makes the function faster', 'Without it, the function of the base class is never replaced', 'It is needed for every function'], 'A small typing mistake would otherwise create a new function without warning.'),
    ],
  },
  '2:4': {
    say: `The standard library gives you well-tested tools, so you don't have to build them yourself. vector is a list. map connects keys to values, and keeps the keys sorted. In <algorithm> you find sort, find, count and many more.

map has a handy habit: if you write m["apple"]++ and "apple" isn't there yet, it's added with 0 first. That makes counting very short.`,
    code: `#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::map<std::string, int> votes;
    for (std::string v : {"tea", "coffee", "tea", "juice", "tea"}) votes[v]++;

    for (const auto& [drink, count] : votes)
        std::cout << drink << ": " << count << "\\n";
    // coffee: 1, juice: 1, tea: 3

    std::vector<int> n = {5, 2, 8};
    std::sort(n.begin(), n.end());                        // 2 5 8
    std::cout << std::count(n.begin(), n.end(), 8) << "\\n";   // 1
}`,
    tip: `To cut a sentence into words: include <sstream>, then std::istringstream in(sentence); std::string word; while (in >> word) { ... }.`,
    quiz: [
      q('What does a std::map store?', ['Keys with their values', 'Only numbers', 'Places on earth', 'Values in the order you added them'], 'Like a dictionary: a word leads to its meaning.'),
      q('std::map<std::string, int> m;\nm["x"]++;\nWhat is m["x"]?', ['1', '0', 'An error', '"x"'], 'The missing key starts at 0, then it is raised by 1.'),
      q('Why use std::sort instead of writing your own?', ['It is fast and well tested', 'Your own would be forbidden', 'It needs no include', 'It only works on numbers'], 'Write your own to learn, use the library for real work.'),
    ],
  },

  // ---------- Problem solving & algorithms ----------
  '3:1': {
    say: `Linear search looks at every item until it finds the right one. It always works, but for a million items it may need a million steps.

If the items are sorted, you can do much better. Look at the middle one: is it too small, forget the left half, too big, forget the right half. Repeat. This is binary search. A million items need only about 20 steps, because every step halves what's left.`,
    code: `#include <iostream>
#include <vector>

// linear search: the position of the value, or -1
int find(const std::vector<int>& v, int value) {
    for (int i = 0; i < (int)v.size(); i++) {
        if (v[i] == value) return i;
    }
    return -1;
}

int main() {
    std::cout << find({4, 9, 1, 7}, 7) << "\\n";    // 3
    std::cout << find({4, 9, 1, 7}, 5) << "\\n";    // -1
}

// binary search for 7 in  1 3 5 7 9 11 13
//   middle is 7: found in 1 step
// for 11:  middle 7, go right, middle 11: found in 2 steps`,
    tip: `Keep two positions, low and high. While low <= high, look at middle = low + (high - low) / 2, and move low or high past it. Test with the first item, the last one, and one that isn't there.`,
    quiz: [
      q('What does binary search need?', ['Sorted data', 'Exactly two items', 'Only zeros and ones', 'An even number of items'], 'Otherwise you can\'t know which half to forget.'),
      q('How many steps does binary search need for 1,000 items, at most?', ['About 10', '1,000', '500', '2'], 'Halving 1,000 ten times leaves about 1.'),
      q('When is linear search the right choice?', ['When the items are not sorted and you search once', 'Always', 'Only for text', 'When there are a million sorted items'], 'Sorting first would take longer than one search.'),
    ],
  },
  '3:2': {
    say: `Sorting makes everything after it easier: searching, finding doubles, showing a ranking. A simple idea is selection sort: find the smallest, put it first, then do the same with the rest. It's easy to understand, but slow for long lists.

For real work use std::sort. By default it puts the smallest first. For anything else, you give it a small function, a lambda, that answers: should a come before b?`,
    code: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

struct City { std::string name; int people; };

int main() {
    std::vector<City> cities = {{"Luxor", 1300000}, {"Cairo", 10100000}, {"Aswan", 1600000}};

    std::sort(cities.begin(), cities.end(), [](const City& a, const City& b) {
        return a.name < b.name;          // alphabetical order
    });

    for (const City& c : cities) std::cout << c.name << " ";   // Aswan Cairo Luxor
}`,
    tip: `Make a struct Student with a name and a grade. For the best grade first, compare with > instead of <. Print the list afterwards to check it.`,
    quiz: [
      q('What does the lambda given to std::sort answer?', ['Should a come before b?', 'Are a and b equal?', 'How many items are there?', 'Which one is a number?'], 'return a.grade > b.grade puts high grades first.'),
      q('std::vector<int> v = {3, 1, 2};\nstd::sort(v.begin(), v.end());\nWhat is v now?', ['1 2 3', '3 2 1', '3 1 2', '2 1 3'], 'The default order is smallest first.'),
      q('How does selection sort work?', ['It finds the smallest again and again and puts it in front', 'It splits the list in half, sorts both parts and joins them', 'It picks items at random', 'It counts how often each item appears'], 'Simple, but for 10,000 items it needs about 50 million comparisons.'),
    ],
  },
  '3:3': {
    say: `How much slower does a program get when there's more data? Big-O answers that, without a stopwatch. It looks only at how the number of steps grows.

O(1): always the same, like reading v[5]. O(log n): halving, like binary search. O(n): one look at each item. O(n log n): good sorting. O(n²): a loop inside a loop, comparing everything with everything. For small data it doesn't matter. For a million items, it decides between a blink and hours.`,
    code: `// n = number of items         steps for 1,000,000 items

v[5];                                  // O(1)               1

// binary search                       // O(log n)          20

for (int x : v) sum += x;              // O(n)       1,000,000

std::sort(v.begin(), v.end());         // O(n log n)  about 20 million

for (int a : v)                        // O(n²)     1,000,000,000,000
    for (int b : v)
        if (a == b) pairs++;`,
    tip: `Explain it with numbers: how many items are left after each step of binary search, if you start with 1,000? And how many after looking at 10 items one by one?`,
    quiz: [
      q('What is the Big-O of one loop over n items?', ['O(n)', 'O(1)', 'O(n²)', 'O(log n)'], 'Twice as many items, twice as many steps.'),
      q('An O(n²) program takes 1 second for 1,000 items. And for 10,000?', ['About 100 seconds', 'About 10 seconds', '1 second', 'About 2 seconds'], '10 times more data, 10 x 10 = 100 times more steps.'),
      q('What does Big-O leave out?', ['The exact time in seconds', 'How the steps grow', 'Loops', 'Large inputs'], 'It describes growth, so it is true on every computer.'),
    ],
  },
  '3:4': {
    say: `A recursive function calls itself on a smaller version of the same problem. It always needs two parts: the base case, where the answer is known at once, and the step that gets closer to it.

Without a base case it calls itself forever, until the stack is full and the program crashes: a stack overflow. Recursion is at its best with things that contain smaller copies of themselves, such as folders in folders.`,
    code: `#include <iostream>

int countdown(int n) {
    if (n == 0) {                    // base case
        std::cout << "Go!\\n";
        return 0;
    }
    std::cout << n << "\\n";
    return countdown(n - 1);         // a smaller problem
}

int sumTo(int n) {                   // 1 + 2 + ... + n
    if (n <= 0) return 0;
    return n + sumTo(n - 1);
}

int main() {
    countdown(3);                    // 3 2 1 Go!
    std::cout << sumTo(4) << "\\n";   // 10, which is 4 + 3 + 2 + 1
}`,
    tip: `Say it in words first: the factorial of 5 is 5 times the factorial of 4. And which factorial do you know without thinking? Use long long, because the numbers get big fast.`,
    quiz: [
      q('What is the base case?', ['The case with a known answer that ends the recursion', 'The first call of the function, the one made from main', 'The biggest number', 'The main function'], 'For a factorial: 1! is 1, or 0! is 1.'),
      q('int f(int n) { return n + f(n - 1); }\nWhat is wrong?', ['There is no base case, so it never stops', 'A function is not allowed to call itself in C++', 'n is too small', 'Nothing'], 'It calls itself until the stack is full.'),
      q('int f(int n) { if (n == 0) return 1; return 2 * f(n - 1); }\nWhat is f(3)?', ['8', '6', '3', '2'], '2 * 2 * 2 * 1 = 8. It calculates powers of 2.'),
    ],
  },
  '3:5': {
    say: `Solving a new problem is a skill, and it has steps. Read the problem twice. Work through the example by hand. Then make up your own small examples, above all strange ones: 0, 1, the largest value.

Now describe the solution in words, before writing any code. Ask whether it's fast enough: about 100 million simple steps fit in one second. Only then write it, and test it with your examples before you send it in.`,
    code: `// Codeforces 4A, Watermelon: can w kilos be split into
// two even parts, each more than 0?
//
// By hand:  8 = 2 + 6 yes    5 no    2 = 1 + 1 no!
// In words: w must be even, and bigger than 2

#include <iostream>

int main() {
    int w;
    std::cin >> w;                       // read the input
    std::cout << (w % 2 == 0 && w > 2 ? "YES" : "NO") << "\\n";
}

// "Accepted"              well done
// "Wrong answer on test"  a case you didn't think of
// "Time limit exceeded"   think of a faster way (Big-O)`,
    tip: `On codeforces.com open Problemset and sort by difficulty: start with rating 800. Good first ones are 71A, 231A and 282A. Stuck for 30 minutes? Read the explanation, then write the solution yourself without looking.`,
    quiz: [
      q('What should you do before writing code?', ['Solve an example by hand', 'Copy a solution', 'Pick a color theme', 'Write the output'], 'If you can\'t do it by hand, you can\'t explain it to a computer.'),
      q('"Wrong answer on test 7". What does that usually mean?', ['There is a case you didn\'t think of', 'The website is broken', 'Your first 6 answers were wrong as well', 'You need another language'], 'Try 0, 1, negative numbers and very large values.'),
      q('"Time limit exceeded" means you need...', ['a faster algorithm', 'a faster internet connection', 'fewer comments', 'shorter variable names'], 'Look at your loops: is there an O(n²) where O(n log n) is possible?'),
    ],
  },

  // ---------- Build a hardware or systems project ----------
  '4:1': {
    say: `Your first own project should be something you can finish in two or three weeks. Choose what makes you curious, not what sounds impressive.

An Arduino gadget is fun to touch: a small board with lights, buttons and sensors, from about 20 dollars, and you can try it for free in the browser with the Tinkercad simulator. A terminal game needs only your computer. A command-line tool solves a small problem you really have.`,
    code: `Idea                         You need           Smallest version
---------------------------  -----------------  -------------------------
Arduino: plant monitor       board, sensor      LED on when soil is dry
Arduino: reaction game       board, 2 buttons   shows who pressed first
Terminal: snake              just a computer    a dot that moves
Terminal: number guessing    just a computer    one round, with hints
Tool: word counter           just a computer    counts words in a file
Tool: photo sorter           just a computer    makes a folder per month

My choice:       ______________________
It's done when:  ______________________
Not included:    ______________________`,
    tip: `Write down three things: what it does in one sentence, when it is finished, and what you leave out on purpose. That last list protects you from never finishing.`,
    quiz: [
      q('What makes a good first project?', ['You can finish it in a few weeks', 'It has never been done before', 'It uses everything you have learned', 'It is as big as possible'], 'A finished small project teaches you every step, including the end.'),
      q('You have no Arduino. What can you do?', ['Use a simulator in the browser', 'Give up the idea', 'Write it without testing', 'Buy ten boards'], 'Tinkercad Circuits is free and runs real Arduino code.'),
      q('Why write down what is not included?', ['So the project doesn\'t keep growing', 'To annoy the users', 'Because teachers ask for it', 'To make the plan longer'], 'New ideas go on the list for version 2.'),
    ],
  },
  '4:2': {
    say: `Begin with the smallest version that does something. For a plant monitor, that's not the app and the box: it's reading the sensor and printing a number. When that works, add one thing at a time and test after each step.

On an Arduino, setup() runs once and loop() runs forever. If something doesn't work, print values to see what's really happening: Serial.println on an Arduino, std::cout on a computer.`,
    code: `// Arduino: switch a light on when it gets dark
const int SENSOR = A0;
const int LED = 13;

void setup() {
    pinMode(LED, OUTPUT);
    Serial.begin(9600);                 // talk to the computer
}

void loop() {
    int light = analogRead(SENSOR);     // 0 (dark) to 1023 (bright)
    Serial.println(light);              // watch the real values
    digitalWrite(LED, light < 300 ? HIGH : LOW);
    delay(200);
}`,
    tip: `Write a list of tiny steps and tick them off. Save every version that works with git commit, so you can always go back to it.`,
    quiz: [
      q('What should you build first?', ['The smallest version that works', 'The part that looks best in a photo', 'All features at once', 'The website for it'], 'Then you always have something that runs.'),
      q('On an Arduino, how often does loop() run?', ['Again and again, forever', 'Once', 'Once per second', 'Only when you press a button'], 'setup() is the one that runs only once.'),
      q('The LED never switches on. What helps most?', ['Printing the sensor values to see what is happening', 'Buying a new LED right away', 'Deleting the program and writing everything again from zero', 'Waiting'], 'Maybe the values never go below 300 in your room.'),
    ],
  },
  '4:3': {
    say: `A file with 800 lines is hard to work with. C++ projects are split: a header file (.h) says what exists, the .cpp file says how it works, and others only need to include the header.

#pragma once at the top makes sure a header is read only once. Write #include "door.h" with quotes for your own files, and <vector> with angle brackets for the library. Then compile all .cpp files together, never the headers.`,
    code: `// ---- dice.h ----            what exists
#pragma once
int roll(int sides);

// ---- dice.cpp ----          how it works
#include "dice.h"
#include <random>

int roll(int sides) {
    static std::mt19937 random(std::random_device{}());
    return std::uniform_int_distribution<int>(1, sides)(random);
}

// ---- main.cpp ----          who uses it
#include "dice.h"
#include <iostream>

int main() { std::cout << "You rolled " << roll(6) << "\\n"; }

// g++ -std=c++20 -Wall main.cpp dice.cpp -o game`,
    tip: `Look for a group of functions that belong together, such as everything about drawing or scores, and move them out first. -Wall shows warnings: read them, they're often right.`,
    quiz: [
      q('What belongs in a header file?', ['What exists: declarations', 'The main function', 'The finished program', 'The README'], 'The .cpp file holds the code that does the work.'),
      q('What does #pragma once do?', ['Makes sure the header is read only once', 'Makes sure that the program can only be started once', 'Makes the code faster', 'Deletes the header after use'], 'Without it, including a header twice causes errors.'),
      q('"undefined reference to roll(int)" appears. What did you forget?', ['To compile dice.cpp too', 'To include <iostream>', 'To write a comment', 'To run the program'], 'The compiler knew it exists, but never found the code for it.'),
    ],
  },
  '4:4': {
    say: `Your project is much more useful when others can see it and build it. Put it on GitHub with a README that answers four questions: what does it do, what does it look like, how do I build it, and what did you learn?

For hardware, add a photo, a wiring plan and a parts list. Don't upload the compiled program: others build it from your code. Test your own instructions in a new folder, step by step, as if you'd never seen the project.`,
    code: `# Plant Buddy

Lights up when your plant needs water.

![The finished plant monitor](photo.jpg)

## Parts
Arduino Uno, soil sensor, LED, 220 ohm resistor

## Build
1. Connect everything like in wiring.png
2. Open plant_buddy.ino in the Arduino IDE
3. Tools > Board > Arduino Uno, then press Upload

## What I learned
Cheap sensors rust after two weeks. I now switch
the sensor on only while measuring.

# .gitignore:   *.o   a.out   game   game.exe   build/`,
    tip: `For a computer program, write the exact command, such as: g++ -std=c++20 main.cpp dice.cpp -o game. Which system did you test it on? Write that too.`,
    quiz: [
      q('How can you check your build instructions?', ['Follow them yourself in a new, empty folder', 'Read them twice', 'Make them longer', 'Check that every command is spelled the way you remember'], 'You quickly notice the steps you forgot to mention.'),
      q('Should the compiled program be in the repository?', ['No, others build it from the code', 'Yes, always', 'Only on Mondays', 'Yes, but without the code'], 'Put it in .gitignore. Finished programs belong under Releases.'),
      q('What helps most in the README of a hardware project?', ['A photo and a wiring plan', 'The price of each screw', 'A poem', 'Your phone number'], 'Others can see at once what it is and how to connect it.'),
    ],
  },
}

export default book
