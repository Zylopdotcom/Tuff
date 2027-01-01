import { q, type LessonBook } from './types'

const book: LessonBook = {
  // ---------- Python basics ----------
  '0:1': {
    say: `A variable is a name for a value, so you can use it again later. In Python you just write the name, an equals sign and the value. There is no special keyword and no semicolon.

Text goes in quotes, numbers don't. print() shows values on the screen, and you can give it several, separated by commas.`,
    code: `team = "Al Ahly"
goals = 2
goals = goals + 1      # a variable can change

print(team)            # Al Ahly
print("Goals:", goals) # Goals: 3`,
    tip: `Names use small letters and underscores, like first_name. Your age is a number, so no quotes. Your name and city are text, so they need quotes.`,
    quiz: [
      q('What does this print?\n\nx = 4\nx = x + 3\nprint(x)', ['7', '4', 'x + 3', '43'], 'x starts as 4, then becomes 4 + 3.'),
      q('Which line stores text correctly?', ['city = "Giza"', 'city = Giza', 'text city = "Giza"', '"city" = Giza'], 'Text needs quotes, and Python needs no keyword before the name.'),
      q('Which is a good variable name in Python?', ['first_name', 'first name', '1st_name', 'first-name'], 'Names cannot have spaces or dashes, and cannot start with a number.'),
    ],
  },
  '0:2': {
    say: `A string is text. You can join strings, change their case, count their letters and cut pieces out of them.

The easiest way to put values into text is an f-string: an f before the quotes, and variable names inside curly brackets. Python fills them in for you.`,
    code: `food = "koshary"
price = 45

print(f"One {food} costs {price} EGP")  # One koshary costs 45 EGP
print(food.upper())     # KOSHARY
print(len(food))        # 7
print(food[0])          # k  (positions start at 0)`,
    tip: `Don't forget the f before the opening quote. Without it, Python prints the curly brackets exactly as you typed them.`,
    quiz: [
      q('name = "Mona"\nWhich one prints: Hi Mona!', ['print(f"Hi {name}!")', 'print("Hi {name}!")', 'print(f"Hi name!")', 'print("Hi" name "!")'], 'The f makes Python replace {name} with the value.'),
      q('What is len("code")?', ['4', '3', '5', '"code"'], 'len counts the letters: c, o, d, e.'),
      q('word = "python"\nWhat is word[1]?', ['"y"', '"p"', '"python1"', '"n"'], 'Positions start at 0: p is 0, y is 1.'),
    ],
  },
  '0:3': {
    say: `A list keeps many values in order, inside square brackets. You reach an item by its position, counting from 0. -1 means the last one.

Lists can change: append() adds to the end, remove() deletes the first item with that value, and len() tells you how many there are.`,
    code: `songs = ["Lemon", "Ocean", "Sunday"]

print(songs[0])       # Lemon
print(songs[-1])      # Sunday

songs.append("Night")
songs.remove("Ocean")

print(songs)          # ['Lemon', 'Sunday', 'Night']
print(len(songs))     # 3`,
    tip: `remove() needs the value, not the position. If that value isn't in the list, Python stops with a ValueError.`,
    quiz: [
      q('nums = [5, 8, 2]\nWhat is nums[1]?', ['8', '5', '2', '[5, 8]'], 'Positions start at 0: 5 is 0, 8 is 1, 2 is 2.'),
      q('How do you add "tea" to the end of drinks?', ['drinks.append("tea")', 'drinks + "tea"', 'append(drinks, "tea")', 'drinks["tea"]'], 'append is a method of the list, so it goes after a dot.'),
      q('What does nums[-1] give you?', ['The last item', 'The first item', 'An error, always', 'The list without its first item'], 'Negative positions count from the end.'),
    ],
  },
  '0:4': {
    say: `A list finds values by position. A dictionary finds them by name. Each entry is a key and its value, written inside curly brackets with a colon between them.

It's perfect for describing one thing, like a phone or a book. Reading a key that doesn't exist gives a KeyError; get() returns None (or a value you choose) instead.`,
    code: `phone = {
    "brand": "Nokia",
    "price": 1500,
    "has_camera": False,
}

print(phone["brand"])           # Nokia
phone["price"] = 1300           # change a value
phone["color"] = "blue"         # add a new key
print(phone.get("weight", 0))   # 0, because there is no weight`,
    tip: `Keys are text, so they need quotes: "name": "...". Put a comma after each entry, and print the whole dictionary to check it.`,
    quiz: [
      q('book = {"title": "Dune", "pages": 412}\nHow do you get 412?', ['book["pages"]', 'book[1]', 'book("pages")', 'pages[book]'], 'You look values up by their key, in square brackets.'),
      q('When is a dictionary better than a list?', ['When each value has a name', 'When the order is all that matters', 'When you have only numbers', 'When you want to save memory'], 'Use a list for "many of the same", a dictionary for "facts about one thing".'),
      q('What does user["age"] = 21 do when there is no "age" yet?', ['Adds it', 'Gives an error', 'Nothing', 'Replaces the whole dictionary'], 'Assigning to a new key adds it. Only reading a missing key is an error.'),
    ],
  },
  '0:5': {
    say: `A function is a set of steps with a name. You define it once with def, then call it whenever you need it.

The values it needs go in the round brackets. return sends the result back. The lines inside a function are pushed in by 4 spaces: in Python, that indentation is what shows which lines belong to it.`,
    code: `def add_tax(price):
    tax = price * 0.14
    return price + tax

print(add_tax(100))    # 114.0
print(add_tax(50))     # 57.0`,
    tip: `The area of a rectangle is width times height, so your function needs two inputs separated by a comma. Return the result, then print it when you call the function.`,
    quiz: [
      q('What is missing?\n\ndef hello(name)\n    return "Hi " + name', ['A colon after hello(name)', 'Quotes around name', 'A semicolon at the end', 'The word function'], 'Lines that open a block, such as def, if and for, end with a colon.'),
      q('What does this print?\n\ndef half(n):\n    return n / 2\nprint(half(10))', ['5.0', '10', 'n / 2', 'None'], 'In Python / always gives a decimal number, so the result is 5.0.'),
      q('How does Python know which lines are inside a function?', ['By their indentation', 'By curly brackets', 'By the word end', 'By blank lines'], 'The lines pushed in under def belong to the function.'),
    ],
  },
  '0:6': {
    say: `A for loop does something for each item in a list, or for each number in a range. range(1, 5) gives 1, 2, 3, 4: it stops before the last number.

A while loop repeats as long as its condition is true. Use for when you know what to go through, and while when you are waiting for something to change.`,
    code: `for day in ["Sat", "Sun", "Mon"]:
    print(day)

for n in range(1, 5):
    print(n, "x 3 =", n * 3)

coins = 3
while coins > 0:
    print("Coins left:", coins)
    coins = coins - 1`,
    tip: `The square of n is n * n, or n ** 2. To include 10, the range must end at 11.`,
    quiz: [
      q('Which numbers does range(1, 4) give?', ['1, 2, 3', '1, 2, 3, 4', '0, 1, 2, 3', '1, 4'], 'The first number is included, the last one is not.'),
      q('What does 3 ** 2 mean?', ['3 to the power of 2, which is 9', '3 times 2, which is 6', 'An error', '3 and 2 next to each other, so 32'], '** raises to a power. A single * multiplies.'),
      q('What happens here?\n\nn = 1\nwhile n < 3:\n    print(n)', ['It prints 1 forever', 'It prints 1 and 2', 'It prints nothing', 'It prints 3'], 'n never changes, so the condition stays true. Add n = n + 1 inside the loop.'),
    ],
  },

  // ---------- Data libraries ----------
  '1:1': {
    say: `NumPy is a library for doing math on many numbers at once. A library is code others wrote that you can import.

Its main tool is the array. With a list you need a loop to change every number. With an array you write the math once and it happens to all of them, much faster.`,
    code: `import numpy as np

temps = np.array([30, 35, 28, 41])

print(temps + 2)        # [32 37 30 43]
print(temps * 10)       # [300 350 280 410]
print(temps.mean())     # 33.5
print(temps.max())      # 41
print(temps[temps > 32])  # [35 41]`,
    tip: `"import numpy as np" gives it a short name everyone uses. Try adding, multiplying and .mean() on your own numbers. It runs right here; the first time takes a moment to load.`,
    quiz: [
      q('a = np.array([1, 2, 3])\nWhat is a * 2?', ['[2 4 6]', '[1 2 3 1 2 3]', '6', 'An error'], 'Math on an array applies to every item. (A normal list times 2 would repeat the list.)'),
      q('What does "as np" do in the import?', ['Gives the library a shorter name', 'Loads only part of it', 'Makes it faster', 'Saves it in a file called np'], 'After that you write np.array instead of numpy.array.'),
      q('Why use an array instead of a list for math?', ['Math works on all numbers at once, and fast', 'Lists cannot hold numbers', 'Arrays can mix text and numbers better', 'Arrays never need an import'], 'NumPy does the loop for you in very fast code.'),
    ],
  },
  '1:2': {
    say: `Pandas is the library for working with tables. A table is called a DataFrame: rows and named columns, like a spreadsheet.

Most data comes in CSV files, which are plain text with commas between the values. pd.read_csv() turns one into a DataFrame. Then head() shows the first rows, and shape tells you how many rows and columns there are.`,
    code: `import pandas as pd

shop = pd.DataFrame({
    "item": ["Pen", "Book", "Bag"],
    "price": [10, 80, 450],
})
shop.to_csv("shop.csv", index=False)   # save it as a CSV file

data = pd.read_csv("shop.csv")         # load a CSV file
print(data.head(2))                    # the first 2 rows
print(data.shape)                      # (3, 2)
print(data["price"].mean())            # 180.0`,
    tip: `In this editor there is no CSV file yet, so make a small one first with to_csv, like the example, using at least 6 rows. head() without a number shows 5.`,
    quiz: [
      q('What does df.head() show?', ['The first 5 rows', 'The column names only', 'The last row', 'The whole table'], 'head() shows 5 rows unless you give it another number.'),
      q('How do you get the "price" column of df?', ['df["price"]', 'df.column("price")', 'df(price)', 'price.df'], 'Column names go in square brackets, in quotes.'),
      q('df.shape is (200, 4). What does that mean?', ['200 rows and 4 columns', '200 columns and 4 rows', '804 values', '4 tables of 200 rows'], 'Rows always come first.'),
    ],
  },
  '1:3': {
    say: `Real data has holes: someone skipped a question, a sensor failed. Pandas shows a missing value as NaN ("not a number").

First find them: isna() marks the missing values and sum() counts them for each column. Then decide. You can drop those rows with dropna(), or fill the gaps with fillna(), often with the average of the column. Dropping loses data, and filling is a guess, so say what you did.`,
    code: `import pandas as pd

df = pd.DataFrame({
    "name": ["Ali", "Sara", "Omar"],
    "score": [80, None, 90],
})

print(df.isna().sum())       # name 0, score 1

average = df["score"].mean() # 85.0 (ignores the missing one)
df["score"] = df["score"].fillna(average)
print(df)`,
    tip: `Write None where a value is missing in your test data. Save the result back into the column, as in the last lines, or nothing changes. Print isna().sum() again at the end to check that it is 0.`,
    quiz: [
      q('What does df.isna().sum() tell you?', ['How many values are missing in each column', 'The total of all numbers', 'Which rows appear more than once in the table', 'The average of each column'], 'isna() marks missing values, and sum() counts the marks.'),
      q('When is filling with the average a bad idea?', ['When most of the column is missing', 'When there is one gap in 1000 rows', 'When the column has numbers', 'When you already counted the gaps'], 'Then most of the column would be your guess rather than real data.'),
      q('df["age"].fillna(0) ran, but df still has NaN. Why?', ['The result was not saved back', 'fillna only works on text', '0 is not allowed', 'NaN can never be removed'], 'Write df["age"] = df["age"].fillna(0), because fillna returns a new column.'),
    ],
  },
  '1:4': {
    say: `A chart shows in one second what a table hides. Matplotlib is the classic Python library for drawing them.

Use a line chart for something that changes over time: plot() takes the x values (the time), then the y values. Always add a title and axis labels, because a chart without them means nothing to someone else. Finish with show().`,
    code: `import matplotlib.pyplot as plt

days = ["Sat", "Sun", "Mon", "Tue", "Wed"]
steps = [4200, 6100, 5300, 8000, 7600]

plt.plot(days, steps, marker="o")
plt.title("My steps this week")
plt.xlabel("Day")
plt.ylabel("Steps")
plt.show()`,
    tip: `Both lists need the same number of items. Try months and a price, or days and the temperature. The chart appears under your code when you run it.`,
    quiz: [
      q('Which chart fits "temperature over 30 days"?', ['A line chart', 'A pie chart', 'A table of colors', 'A single number'], 'A line shows how one thing changes over time.'),
      q('In plt.plot(a, b), what is a?', ['The values along the bottom (x)', 'The title', 'The values up the side (y)', 'The color'], 'x comes first, y second.'),
      q('Why do axis labels matter?', ['Without them nobody knows what the numbers mean', 'The chart does not work without them', 'They make the lines straight', 'They are needed to save the file'], 'Is 40 degrees, kilos or customers? The label says so.'),
    ],
  },
  '1:5': {
    say: `Analysis means asking the data questions. Three tools answer most of them.

sort_values() orders the table by a column. Square brackets with a condition keep only some rows. groupby() splits the rows into groups, so you can compare them, for example the average price per city.`,
    code: `import pandas as pd

trips = pd.DataFrame({
    "city": ["Cairo", "Luxor", "Cairo", "Aswan"],
    "cost": [120, 300, 180, 260],
})

print(trips.sort_values("cost"))             # cheapest first
print(trips[trips["cost"] > 200])            # only the expensive ones
print(trips.groupby("city")["cost"].mean())  # average per city`,
    tip: `For the highest values first, sort with ascending=False, then take head(3). There is also a shortcut: df.nlargest(3, "column").`,
    quiz: [
      q('What does df[df["age"] >= 18] give you?', ['Only the rows where age is 18 or more', 'The number 18', 'The age column', 'All rows, with the ages under 18 set to 0'], 'The condition inside the brackets decides which rows stay.'),
      q('How do you sort from highest to lowest price?', ['df.sort_values("price", ascending=False)', 'df.sort_values("price")', 'df.max("price")', 'df.sort_values("price", descending=False)'], 'The default is smallest first. ascending=False turns it around.'),
      q('df.groupby("class")["grade"].mean() answers which question?', ['What is the average grade in each class?', 'Who has the best grade?', 'How many classes are there?', 'What is the average of all grades?'], 'One group per class, then the average of the grades in each.'),
    ],
  },

  // ---------- Machine learning intro ----------
  '2:1': {
    say: `In normal programming you write the rules. In machine learning you give the computer examples, and it finds the rules itself. The result is called a model.

In supervised learning every example comes with the right answer, called a label: photos marked "cat" or "dog", houses with their real price. The model learns the link, then predicts the label for something new. In unsupervised learning there are no labels, and the computer looks for groups by itself.`,
    code: `# Supervised learning: features (what we know) and labels (the answer)
examples = [
    # hours studied, hours slept -> passed?
    ([1, 4], "no"),
    ([2, 8], "no"),
    ([6, 7], "yes"),
    ([8, 6], "yes"),
]

# A model learns from these, then answers for new people:
# [7, 7] -> probably "yes"`,
    tip: `This one is answered in words. Say what goes in (examples with the right answers), what the model does with them, and give one example from real life.`,
    quiz: [
      q('What makes learning "supervised"?', ['Each example has the right answer', 'A teacher watches the computer', 'The code has no mistakes', 'The data has no numbers'], 'The labels act like an answer key to learn from.'),
      q('You predict the price of a flat from its size. What is the label?', ['The price', 'The size', 'The address', 'The model'], 'The label is what you want to predict. The size is a feature.'),
      q('Grouping customers by how they shop, with no labels, is...', ['Unsupervised learning', 'Supervised learning', 'Not machine learning', 'A database'], 'With no right answers given, the computer finds the groups itself.'),
    ],
  },
  '2:2': {
    say: `Linear regression predicts a number by drawing the best straight line through your examples. If a taxi costs more for every kilometer, the line finds how much more.

With the scikit-learn library, every model works the same way: create it, fit() it on your examples, then predict(). X (capital) holds the features and has two levels of brackets, because each example can have several features. y holds the answers.`,
    code: `from sklearn.linear_model import LinearRegression

X = [[2], [5], [8], [12]]      # distance in km
y = [25, 46, 67, 95]           # price of the trip

model = LinearRegression()
model.fit(X, y)                # learn from the examples

print(model.predict([[10]]))   # about 81
print(model.coef_[0])          # about 7 EGP for each extra km`,
    tip: `Keep the double brackets in X: one inner list for each example. Make up 5 or 6 examples, such as hours studied and exam grade, then predict a new one.`,
    quiz: [
      q('What does model.fit(X, y) do?', ['Learns from the examples', 'Predicts new values', 'Draws a chart', 'Saves the model'], 'fit is the learning step. predict is used after it.'),
      q('What kind of answer does linear regression give?', ['A number', 'Yes or no', 'A group name', 'A picture'], 'It predicts amounts, such as a price or a temperature.'),
      q('Why is X written as [[2], [5]] and not [2, 5]?', ['Each example is its own list of features', 'The numbers must be copied', 'Numbers need brackets before Python can use them', 'y also needs two brackets'], 'With two features per example it would be [[2, 30], [5, 45]].'),
    ],
  },
  '2:3': {
    say: `Classification predicts a category instead of a number: spam or not, cat or dog, sick or healthy.

A model only understands numbers, so text has to be turned into numbers first. CountVectorizer counts how often each word appears in a message. Naive Bayes is a simple model that works well on those counts: it learns which words appear more in each category.`,
    code: `from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB

reviews = ["great food", "loved it great", "awful service", "bad food awful"]
labels = ["good", "good", "bad", "bad"]

counter = CountVectorizer()
X = counter.fit_transform(reviews)     # words become numbers

model = MultinomialNB()
model.fit(X, labels)

new = counter.transform(["great service"])
print(model.predict(new))              # ['good']`,
    tip: `Use the same steps with messages labelled "spam" and "normal", four or more of each. For new messages use transform, not fit_transform, so the words keep the same numbers.`,
    quiz: [
      q('Which of these is a classification task?', ['Is this email spam?', 'How many degrees will it be tomorrow?', 'What will this house cost?', 'How long is the trip?'], 'The answer is a category. The others are numbers.'),
      q('Why turn the words into numbers?', ['Models can only calculate with numbers', 'Numbers look better', 'So nobody can read the messages afterwards', 'To fix the spelling'], 'CountVectorizer counts each word, and the model learns from the counts.'),
      q('Why use transform (not fit_transform) on new messages?', ['To keep the word list learned from the training data', 'Because it is shorter', 'Because transform also corrects the spelling of new words', 'To train the model again'], 'The model expects each column to mean the same word as in training.'),
    ],
  },
  '2:4': {
    say: `How good is a model? Never test it on the examples it learned from: that's like giving students the exact exam in advance. Split your data: most of it for training, the rest hidden for the test.

Accuracy is the share of right answers. It can mislead: if only 1% of emails are spam, a model that always says "not spam" is 99% accurate and useless. A confusion matrix shows which kinds of mistakes it makes.`,
    code: `from sklearn.metrics import accuracy_score, confusion_matrix

real      = ["sick", "ok", "ok", "sick", "ok"]
predicted = ["sick", "ok", "sick", "ok", "ok"]

print(accuracy_score(real, predicted))    # 0.6
print(confusion_matrix(real, predicted, labels=["sick", "ok"]))
# [[1 1]    real sick: 1 found, 1 missed
#  [1 2]]   real ok:   1 false alarm, 2 right

# splitting your own data:
# from sklearn.model_selection import train_test_split
# X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3)`,
    tip: `Train on X_train and y_train, predict X_test, then compare the predictions with y_test. In the matrix, rows are the real answers and columns are the predictions.`,
    quiz: [
      q('Why keep some data hidden from the model?', ['To test it on examples it has never seen', 'To make training faster', 'To save memory', 'Because models forget old data'], 'A model can memorize its training examples. New ones show if it really learned.'),
      q('A model is right 8 times out of 10. What is its accuracy?', ['0.8', '8', '0.2', '10'], 'Accuracy is the number right divided by the total.'),
      q('99% of transactions are normal. A model always says "normal". Is its 99% accuracy good?', ['No, it never catches a fraud', 'Yes, 99% is excellent', 'Yes, if it is fast', 'It cannot be measured'], 'When one category is rare, look at the confusion matrix, not only at accuracy.'),
    ],
  },
  '2:5': {
    say: `A real project repeats the same steps: prepare the data, train, test, predict. A pipeline chains them into one object, so you can't forget a step or do them in the wrong order.

make_pipeline() takes the steps in order. Calling fit() on it runs them all, and predict() sends new data through the same preparation. You can even save the whole thing and use it in an app.`,
    code: `from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X, y = load_iris(return_X_y=True)    # 150 flowers, 3 kinds
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=1)

pipe = make_pipeline(StandardScaler(), LogisticRegression())
pipe.fit(X_train, y_train)

print("Accuracy:", pipe.score(X_test, y_test))
print("New flower:", pipe.predict([[5.1, 3.5, 1.4, 0.2]]))`,
    tip: `Use another built-in dataset, such as load_wine, or your spam messages with make_pipeline(CountVectorizer(), MultinomialNB()). Show a score and one prediction.`,
    quiz: [
      q('What is the main benefit of a pipeline?', ['New data goes through exactly the same steps', 'It needs no data', 'It always gets 100% accuracy', 'It picks the best model and the best data by itself'], 'The preparation and the model stay together, so no step is forgotten.'),
      q('What does StandardScaler do?', ['Puts all features on a similar scale', 'Removes the rows that have missing values', 'Chooses the best model', 'Makes the dataset bigger'], 'Otherwise a feature with big numbers could drown out the others.'),
      q('What does random_state=1 do in train_test_split?', ['Gives the same split every time', 'Uses only 1 example', 'Turns off the test', 'Makes the model better'], 'The split is random. Fixing it lets you and others repeat the result.'),
    ],
  },

  // ---------- Your first data project ----------
  '3:1': {
    say: `A good project starts with a topic you care about, because you'll ask better questions. Kaggle has thousands of free datasets on football, music, movies, health, prices and more.

For a first project look for: a CSV file, between about 500 and 50,000 rows, columns you understand, and a high usability score. Read the description: where does the data come from, and are you allowed to use it?`,
    code: `# 1. Make a free account on kaggle.com and open Datasets
# 2. Search a topic, then filter by file type: CSV
# 3. Download it, unzip it, and put the file next to your code

import pandas as pd

df = pd.read_csv("your_file.csv")
print(df.head())

# An error about "utf-8"? Try:
# df = pd.read_csv("your_file.csv", encoding="latin-1")`,
    tip: `Write down your topic, the link, how many rows and columns it has, and two questions you want to answer with it. Then tick the level as done.`,
    quiz: [
      q('Which dataset is best for a first project?', ['A CSV with 3,000 rows on a topic you like', '40 GB of satellite images', 'A 200-page PDF report full of tables and charts', 'A file with 6 rows'], 'Big enough to find patterns, small enough to work with easily.'),
      q('Why read the description of a dataset first?', ['To know where it comes from and what the columns mean', 'To get more rows', 'Because you can only download it after reading the text', 'To download it faster'], 'You cannot draw honest conclusions from data you do not understand.'),
      q('What should you have before you start to analyze?', ['A question you want to answer', 'A finished chart', 'A machine learning model', 'A website'], 'Questions guide the analysis. Without them you get random charts.'),
    ],
  },
  '3:2': {
    say: `Before you look for answers, get to know the data. Ask the same questions every time. How big is it? What are the columns, and what type is each? What is missing? What is normal, and what looks strange?

info() lists the columns, their types and the missing values. describe() gives the count, average, smallest and largest value of each number column. An age of 250 in there is a mistake you'd want to find now, not later.`,
    code: `import pandas as pd

df = pd.DataFrame({
    "player": ["Salah", "Marmoush", "Trezeguet", "Hegazi"],
    "goals": [18, 11, 7, 1],
    "team": ["A", "B", "A", "B"],
})

df.info()                          # columns, types, missing values
print(df.describe())               # average, min, max...
print(df["team"].value_counts())   # how many of each`,
    tip: `You need df.shape, df.columns and df.describe(). Note that shape and columns have no brackets: they are facts about the table, while describe() is an action.`,
    quiz: [
      q('What does df.describe() show?', ['Statistics for each number column', 'A description written by the author', 'The first 5 rows', 'The name of the file'], 'Count, average, spread, smallest and largest value.'),
      q('describe() shows a maximum age of 250. What is most likely?', ['There is a mistake in the data', 'Someone is 250 years old', 'Pandas calculated it wrong', 'The column is text'], 'Strange values are usually typing mistakes or wrong units. Check them first.'),
      q('Which one counts how often each city appears?', ['df["city"].value_counts()', 'df["city"].describe("count")', 'df.shape["city"]', 'df.count(city)'], 'value_counts() lists each different value with its count.'),
    ],
  },
  '3:3': {
    say: `Charts help you find patterns, then prove them to others. Choose the chart by your question.

Comparing things: bars. Change over time: a line. How values are spread: a histogram. Whether two things are connected: a scatter plot, one dot per row. One chart should answer one question, and its title can say the answer.`,
    code: `import matplotlib.pyplot as plt

hours = [1, 2, 3, 4, 5, 6, 7]
grade = [48, 55, 61, 64, 72, 80, 83]

plt.scatter(hours, grade)          # are they connected?
plt.title("More study, better grades")
plt.xlabel("Hours per week")
plt.ylabel("Grade")
plt.show()

plt.hist(grade, bins=4)            # how are the grades spread?
plt.title("Most grades are between 55 and 80")
plt.show()`,
    tip: `plt.bar(names, values) makes the bar chart. Call plt.show() after each chart, or they are drawn on top of each other.`,
    quiz: [
      q('Which chart shows if height and weight are connected?', ['A scatter plot', 'A pie chart', 'A line over time', 'A histogram of height'], 'Each person is a dot. If the dots form a slope, the two are connected.'),
      q('Sales of 5 shops side by side. Which chart?', ['A bar chart', 'A scatter plot', 'A histogram', 'A line chart'], 'Bars make it easy to compare separate things.'),
      q('Ice cream sales and drownings rise together. What follows?', ['Something else, like hot weather, may cause both', 'Ice cream causes drowning', 'Selling less ice cream would prevent most drownings', 'The data is fake'], 'Two things moving together does not prove that one causes the other.'),
    ],
  },
  '3:4': {
    say: `Numbers don't speak for themselves. An insight is a finding someone can use, in plain words, with the number that proves it.

A good one has three parts: what you found, how much, and why it matters. Be honest about the limits too: how much data you have, and what it can't tell. "Sales were 5,420" is a fact. "Sales double every Ramadan, so stock up two weeks before" is an insight.`,
    code: `# Weak:   "The average was 61."
# Better: "Students who slept over 7 hours scored 12 points higher
#          on average (74 against 62), in our class of 40."

import pandas as pd
df = pd.DataFrame({"sleep": [5, 8, 6, 9], "score": [60, 75, 64, 73]})

rested = df[df["sleep"] > 7]["score"].mean()
tired = df[df["sleep"] <= 7]["score"].mean()
print(f"Rested: {rested:.0f}, tired: {tired:.0f}, difference: {rested - tired:.0f}")`,
    tip: `Write three sentences, each with a number from your own dataset and a reason someone should care. Add one sentence on what your data can't show.`,
    quiz: [
      q('Which one is an insight?', ['"Friday orders are 40% higher, so add a driver on Fridays"', '"There are 812 rows"', '"The chart is blue"', '"I cleaned the data with Pandas and then made five charts"'], 'It has a finding, a number, and something to do about it.'),
      q('You asked 10 friends about a new phone. What should you admit?', ['10 friends do not represent everyone', 'Nothing, the numbers are the numbers', 'That phones are popular', 'That the survey had questions'], 'A small, similar group cannot tell you about everybody.'),
      q('What does {rested:.0f} do in an f-string?', ['Shows the number with no decimals', 'Multiplies it by 0', 'Turns it into a percentage', 'Hides it if it is 0'], '.0f means zero digits after the point. .2f shows two.'),
    ],
  },
  '3:5': {
    say: `A Jupyter notebook mixes code, charts and explanations in one page, so others can follow your thinking step by step. It's the normal way to share a data analysis.

A notebook is made of cells. Code cells run Python and show the result right below. Markdown cells hold your text. Google Colab gives you free notebooks in the browser, with nothing to install.`,
    code: `# Good order for a notebook:

## 1. The question      (Markdown) What do I want to know, and why?
## 2. The data          (Markdown + code) Source, size, columns
## 3. Cleaning          (code) What I fixed, and how
## 4. What I found      (code + charts) One chart for each finding
## 5. Conclusion        (Markdown) 3 insights, and the limits

# Start at colab.research.google.com > New notebook
# Before sharing: Runtime > Restart session and run all`,
    tip: `"Restart and run all" catches the classic mistake: a notebook that only works because you ran the cells in a different order.`,
    quiz: [
      q('What goes in a Markdown cell?', ['Your explanations', 'Python code', 'The dataset', 'Passwords'], 'Markdown cells are for headings and text, code cells are for Python.'),
      q('Why restart and run everything before sharing?', ['To be sure it works from top to bottom', 'To make the file smaller', 'To delete the charts', 'To make it run faster for the next reader'], 'Cells run out of order can hide missing steps. A clean run shows them.'),
      q('What should a notebook start with?', ['The question you are answering', 'The most complicated code', 'A list of every error you had', 'The conclusion of someone else'], 'Readers need to know what you are looking for before they see the code.'),
    ],
  },

  // ---------- Share on GitHub ----------
  '4:1': {
    say: `Git remembers every version of your project, and GitHub keeps a copy online that others can see.

Not everything belongs there. A .gitignore file lists what Git should skip: files Python creates by itself, your virtual environment, huge datasets, and above all secrets like passwords. Create it before your first commit, because what's already been committed stays in the history.`,
    code: `# .gitignore
__pycache__/
.venv/
.ipynb_checkpoints/
.env
data/*.csv

# in the terminal
git init
git add .
git commit -m "Analyze football goals"
git remote add origin <your repo address>
git push -u origin main`,
    tip: `Create an empty repository on github.com first, and copy its address. Run git status before committing, and read the list: is there anything you don't want to show?`,
    quiz: [
      q('What does a .gitignore file do?', ['Tells Git which files to skip', 'Deletes files from your computer', 'Hides the repository', 'Lists the people who can edit'], 'Matching files stay on your computer but are not added to Git.'),
      q('You committed a password by mistake. What is the safest fix?', ['Change the password', 'Delete the line and commit again', 'Add it to .gitignore now', 'Rename the file'], 'The old version stays in the history, so treat the password as known.'),
      q('What does git commit -m "..." save?', ['A version of the files you added', 'Only the file you opened last', 'Your files on GitHub', 'A backup of the whole computer'], 'The commit is on your computer. git push sends it to GitHub.'),
    ],
  },
  '4:2': {
    say: `The README is the front page of your project. Visitors decide in seconds whether to keep reading, so start with what it is and the most interesting result, ideally with a chart.

Then explain how to run it. Python projects list the libraries they need in requirements.txt, so others can install them all with one command.`,
    code: `# Does sleep change exam grades?

Students who slept over 7 hours scored 12 points higher.

![Chart of sleep and grades](chart.png)

## Run it

    pip install -r requirements.txt
    jupyter notebook analysis.ipynb

## Data

Survey of 40 students, May 2026. Source: <link>

## What I learned

- Cleaning took longer than the analysis`,
    tip: `In Markdown, # is a title, ## a smaller heading, - a bullet, and ![text](file.png) shows an image. Write it for someone who has never heard of your project.`,
    quiz: [
      q('What is requirements.txt for?', ['Listing the libraries the project needs', 'Listing the tasks still to do', 'Describing the dataset', 'Setting the Python speed'], 'pip install -r requirements.txt then installs them all.'),
      q('What should come first in a README?', ['What the project is and its main result', 'The full code', 'Your life story', 'The commands needed to install every library'], 'Most visitors only read the top.'),
      q('What does ![Sales](sales.png) show in Markdown?', ['The image sales.png', 'A link called Sales', 'A heading', 'A table'], 'The ! in front makes it an image. Without it, it is a link.'),
    ],
  },
  '4:3': {
    say: `A project nobody sees can't help you. Recruiters look for proof, and a clear project beats a list of courses.

Put the link where people look: LinkedIn has a Featured section and a Projects section, and GitHub lets you pin your best repositories to your profile. Write a short post too: the question, one surprising result, one chart, the link.`,
    code: `LinkedIn post:

"Does sleep really change exam grades?

I asked 40 students and analyzed the answers with Python.
Those who slept over 7 hours scored 12 points higher.

Biggest lesson: cleaning the data took longer than the analysis.

Code and charts: github.com/your-name/sleep-and-grades"`,
    tip: `Before you share: open your repository in a private window, as a stranger would. Does the README explain it in 10 seconds? Do the charts load?`,
    quiz: [
      q('What convinces a recruiter most?', ['A clear project they can open', 'A long list of tools you have heard of', 'The number of hours you studied', 'A certificate photo only'], 'A project shows what you can actually do.'),
      q('What should a post about your project include?', ['The question, one result and the link', 'All the code', 'Every chart you made, in the right order', 'Only the link'], 'One interesting result makes people want to open the rest.'),
      q('Why open your repository in a private window first?', ['To see what a stranger sees', 'To make it load faster', 'To hide it from GitHub', 'To delete the history'], 'A private repository or a missing image looks fine to you, but not to visitors.'),
    ],
  },
}

export default book
