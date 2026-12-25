NAME = "Unit 2: Variables and Data"
FIRST = 5  # number of the first topic in the course

T1 = {
"lesson": "2.1 Variables",
"objectives": ["Store a value in a variable and use it", "Change the value of a variable", "Follow the value of a variable line by line", "Choose names that Python allows and people understand"],
"notes": r'''
# Class notes

A game remembers your score. A shop remembers the price. Programs remember things with **variables**.

:::definition Variable
A **variable** is a name for a value that the program remembers.
:::

## 1. Make a variable

```
score = 10
print(score)
```

Output: `10`

Think of a label stuck on a box. The label is `score`, and `10` is inside.

:::key The = sign means "store"
`score = 10` means "store 10 under the name score". The **name goes on the left** and the **value goes on the right**. `10 = score` is an error.
:::

## 2. No quotes around a variable name

```
city = "Delhi"
print(city)
print("city")
```

Output:

```
Delhi
city
```

Without quotes you get the **value**. With quotes you get the **word itself**.

## 3. A variable can change

```
lives = 3
print(lives)
lives = 2
print(lives)
```

Output:

```
3
2
```

The new value replaces the old one. Python forgets the 3.

## 4. Update a variable using itself

```
score = 10
score = score + 5
print(score)
```

Output: `15`

Python works out the **right side first**: 10 + 5 is 15. Then it stores 15 in `score`.

:::warning This is not a maths equation
In maths, $x = x + 5$ is impossible. In Python, it means "take x, add 5, store the answer back in x".
:::

## 5. Naming rules

| Rule | Works | Error |
|---|---|---|
| Use only letters, digits and `_` | `total_marks` | `total marks` |
| Do not start with a digit | `team2` | `2team` |
| Do not use Python's own keywords | `my_class` | `class` |

Capital letters matter: `Age` and `age` are two different variables.

:::tip Good names explain themselves
`price` is better than `p`. For two words, join them with an underscore: `ticket_price`.
:::

## 6. Trace a program

To **trace** means to follow the values line by line.

```
a = 4
b = a
a = 9
print(a, b)
```

| After line | a | b |
|---|---|---|
| 1 | 4 | |
| 2 | 4 | 4 |
| 3 | 9 | 4 |

Output: `9 4`. Changing `a` later does not change `b`.

## Try it yourself

Make variables for a pen's price (12) and the number of pens (5). Print the total cost.

:::solution Show an answer
```
price = 12
pens = 5
print("Total:", price * pens)
```
It shows `Total: 60`.
:::

:::challenge For Grades 6 and up
`a` is 3 and `b` is 8. Swap their values using a third variable.

:::solution Show an answer
```
a = 3
b = 8
spare = a
a = b
b = spare
print(a, b)
```
It shows `8 3`. Python also has a shortcut: `a, b = b, a`
:::
:::

## Remember

- Name on the left, value on the right.
- The right side is worked out first.
- A new value replaces the old one.
''',
"quiz": [
("L","What is a variable?","","A name for a stored value",["A mistake in the code","A kind of printer","A note for people"],"A variable is a name that lets the program remember a value.",""),
("L","What does this show?","age = 11\nprint(age)","`11`",["`age`","`age = 11`","`\"age\"`"],"print shows the value stored in age.","out"),
("L","Which line stores 7 in a variable called `goals`?","","`goals = 7`",["`7 = goals`","`goals 7`","`print(goals, 7)`"],"The name goes on the left of = and the value on the right.",""),
("L","What does this show?",'pet = "cat"\nprint("pet")',"`pet`",["`cat`","`\"cat\"`","`pet = cat`"],"In quotes, pet is just a word, not the variable.","out"),
("L","What does this show?","lives = 3\nlives = 1\nprint(lives)","`1`",["`3`","`4`","`3 1`"],"The new value replaces the old one.","out"),
("M","What does this show?","score = 20\nscore = score + 5\nprint(score)","`25`",["`20`","`205`","`score + 5`"],"The right side is 20 + 5 = 25, and that is stored in score.","out"),
("M","Which name is allowed for a variable?","","`team_2`",["`2team`","`team 2`","`team-2`"],"Names use letters, digits and underscores, and cannot start with a digit.",""),
("M","Which error does this program give?","Price = 50\nprint(price)","`NameError`",["`SyntaxError`","`TypeError`","`ZeroDivisionError`"],"Price and price are different names, so Python does not know price.","err"),
("M","What does this show?","length = 6\nwidth = 3\nprint(length * width)","`18`",["`9`","`63`","`length * width`"],"Python uses the stored values: 6 × 3 = 18.","out"),
("M","Which is the best name for a variable that stores the number of students?","","`student_count`",["`s`","`thing1`","`number_that_i_need`"],"It says exactly what is stored and is easy to read.",""),
("H","What does this show?","a = 5\nb = a\na = 8\nprint(b)","`5`",["`8`","`13`","`a`"],"b was given the value 5. Changing a later does not change b.","out"),
("H","What does this show?","x = 2\nx = x * 3\nx = x + x\nprint(x)","`12`",["`6`","`9`","`8`"],"x goes 2, then 6, then 6 + 6 = 12.","out"),
("H","What does this show?","p = 3\nq = 7\np = q\nq = p\nprint(p, q)","`7 7`",["`7 3`","`3 7`","`3 3`"],"p becomes 7 and the 3 is lost. Then q gets p, which is already 7. A swap needs a third variable or p, q = q, p.","out"),
("H","Which line makes this program show 30?","n = 10\n# a line goes here\nprint(n)","`n = n * 3`",["`n * 3`","`n = n + 3`","`m = n * 3`"],"The new value must be stored back in n. n * 3 on its own works out 30 but does not store it.",""),
("H","Which error does this program give?","print(total)\ntotal = 100","`NameError`",["`SyntaxError`","`TypeError`","`IndentationError`"],"Lines run from top to bottom, so total does not exist yet when line 1 runs.","err"),
]}

T2 = {
"lesson": "2.2 Numbers and Strings",
"objectives": ["Name the types int, float and str", "Check a type with type()", "Predict what + and * do with numbers and with strings", "Put variables inside text with an f-string"],
"notes": r'''
# Class notes

Python treats `25` and `"25"` differently. One is a number and one is text. The kind of value is called its **type**.

## 1. Three types to know

| Type | What it is | Examples |
|---|---|---|
| **int** | A whole number | `7`, `0`, `-12` |
| **float** | A number with a decimal point | `3.5`, `0.25`, `4.0` |
| **str** | A string: text in quotes | `"hello"`, `"25"` |

:::key Quotes decide
`25` is a number. `"25"` is text that happens to look like a number.
:::

## 2. Ask Python for the type

```
print(type(25))
print(type(2.5))
print(type("25"))
```

Output:

```
<class 'int'>
<class 'float'>
<class 'str'>
```

## 3. + does two jobs

| Code | Output | What happened |
|---|---|---|
| `print(2 + 3)` | `5` | Numbers are **added** |
| `print("2" + "3")` | `23` | Strings are **joined** |
| `print("2" + 3)` | TypeError | You cannot join text and a number |

Joining adds no space, so put one in if you want it:

```
first = "Asha"
last = "Rao"
print(first + " " + last)
```

Output: `Asha Rao`

## 4. * can repeat a string

```
print("ha" * 3)
print("-" * 10)
```

Output:

```
hahaha
----------
```

## 5. How long is a string?

`len()` counts the characters. **Spaces count too.**

```
print(len("maths"))
print(len("I am 9"))
```

Output:

```
5
6
```

## 6. f-strings: variables inside text

Put an `f` before the first quote, and put each variable in curly brackets.

```
name = "Ravi"
marks = 92
print(f"{name} scored {marks} marks.")
print(f"Two more makes {marks + 2}.")
```

Output:

```
Ravi scored 92 marks.
Two more makes 94.
```

:::warning Do not forget the f
Without it, Python shows the brackets: `{name} scored {marks} marks.`
:::

## 7. Whole number or decimal? (Grades 6 and up)

- If a calculation with `+`, `-` or `*` has a float in it, the answer is a float: `2 + 1.0` gives `3.0`.
- Dividing with `/` always gives a float: `6 / 2` gives `3.0`.

:::note Why does 0.1 + 0.2 look odd?
`print(0.1 + 0.2)` shows `0.30000000000000004`. Computers store most decimals as very close approximations. This is normal, and you will learn to round in Unit 3.
:::

## Try it yourself

Make variables `item = "Pen"` and `price = 15`. Use an f-string to show: `Pen costs 15 rupees`

:::solution Show an answer
```
item = "Pen"
price = 15
print(f"{item} costs {price} rupees")
```
:::

:::challenge For Grades 6 and up
Without running them, say what each line shows: `print("4" * 3)` and `print(4 * 3)`.

:::solution Show the answer
`444`, because the string is repeated, and `12`, because the numbers are multiplied.
:::
:::

## Remember

- int is whole, float has a decimal point, str is text.
- `+` adds numbers but joins strings.
- An f-string puts values inside text.
''',
"quiz": [
("L","Which of these is a string?","",'`"42"`',["`42`","`4.2`","`-42`"],"Anything in quotes is a string, even if it looks like a number.",""),
("L","What type is `3.75`?","","float",["int","str","text"],"A number with a decimal point is a float.",""),
("L","What does this show?",'print("rain" + "bow")',"`rainbow`",["`rain bow`","`rain+bow`","`rain + bow`"],"+ joins strings without adding a space.","out"),
("L","What does this show?",'print("go" * 2)',"`gogo`",["`go2`","`go go`","`go * 2`"],"* repeats a string, with no spaces.","out"),
("L","Which value is an int?","","`-8`",["`8.0`",'`"8"`',"`0.8`"],"An int is a whole number and can be negative. 8.0 has a decimal point, so it is a float.",""),
("M","What does this show?",'print("5" + "5")',"`55`",["`10`","`5 5`","`25`"],"These are strings, so they are joined, not added.","out"),
("M","What does this show?",'print(len("Hi all"))',"`6`",["`5`","`2`","`8`"],"There are 5 letters and 1 space. The space counts.","out"),
("M","What does this show?",'n = 4\nprint(f"I have {n} pens")',"`I have 4 pens`",["`I have {n} pens`","`I have n pens`","`I have {4} pens`"],"In an f-string, {n} is replaced by the value of n.","out"),
("M","What does this show?",'n = 4\nprint("I have {n} pens")',"`I have {n} pens`",["`I have 4 pens`","`I have n pens`","`I have {4} pens`"],"There is no f before the quote, so the text is shown as it is.","out"),
("M","Which error does this program give?",'marks = 90\nprint("Marks: " + marks)',"`TypeError`",["`NameError`","`SyntaxError`","`IndentationError`"],"+ cannot join a string and an int. Use an f-string or a comma.","err"),
("H","What does this show?","print(8 / 2)","`4.0`",["`4`","`4.00`","`8 / 2`"],"Dividing with / always gives a float.","out"),
("H","What does this show?",'a = "3"\nb = 3\nprint(a * b)',"`333`",["`9`","`33`","`3 3 3`"],"a is a string and b is a number, so the string is repeated 3 times.","out"),
("H","What does this show?",'x = 7\ny = 2\nprint(f"{x} + {y} = {x + y}")',"`7 + 2 = 9`",["`7 + 2 = 7 + 2`","`9 = 9`","`x + y = 9`"],"Each pair of brackets is worked out. The + and = outside the brackets are plain text.","out"),
("H","What does this show?",'word = "ab" + "c" * 2\nprint(word, len(word))',"`abcc 4`",["`abcabc 6`","`abc2 4`","`abcc 3`"],"* is done before +, so \"c\" * 2 is \"cc\". Then \"ab\" + \"cc\" is \"abcc\", with 4 characters.","out"),
("H","Which line shows `20`?","",'`print(len("ab" * 10))`',['`print("20" * 1.0)`','`print("10" + "10")`','`print("10" * 2)`'],"\"ab\" repeated 10 times has 20 characters. \"10\" + \"10\" and \"10\" * 2 both give 1010, and a string cannot be multiplied by a float.",""),
]}

T3 = {
"lesson": "2.3 Getting Input with input()",
"objectives": ["Ask the user a question with input()", "Store the answer in a variable and use it", "Write a clear prompt", "Remember that input() always gives a string"],
"notes": r'''
# Class notes

So far your programs only talk. With `input()` they can **listen** too.

## 1. Ask and store

```
name = input("What is your name? ")
print("Hello,", name)
```

If you type **Meera**, you see:

```
What is your name? Meera
Hello, Meera
```

What happens:

1. Python shows the question, called the **prompt**.
2. The program **waits** until you type something and press **Enter**.
3. What you typed is stored in `name`.

:::warning The program is not stuck
If nothing seems to happen, it may be waiting for you. Click in the output window, type your answer and press Enter.
:::

## 2. Leave a space at the end of the prompt

| Code | What you see when you type Meera |
|---|---|
| `input("Name?")` | `Name?Meera` |
| `input("Name? ")` | `Name? Meera` |

## 3. Store the answer, or lose it

```
input("Favourite colour? ")
```

This asks, but the answer is not kept. Use a variable:

```
colour = input("Favourite colour? ")
print("I like", colour, "too!")
```

## 4. Ask more than one question

Questions are asked in order, from top to bottom.

```
animal = input("An animal: ")
place = input("A place: ")
print(f"The {animal} went to {place} for lunch.")
```

If you type **tiger** and then **school**, the last line is:

```
The tiger went to school for lunch.
```

## 5. input() always gives a string

```
number = input("Type a number: ")
print(number + number)
```

If you type **5**, you get `55`, not `10`.

:::key Even numbers arrive as text
Whatever the user types, `input()` gives you a **string**. In the next topic you will turn it into a number.
:::

:::tip Stay safe
Never ask people for passwords or private details in your practice programs.
:::

## Try it yourself

Write a program that asks for a name and a favourite food, then shows a sentence such as `Asha loves mango.`

:::solution Show an answer
```
name = input("Your name: ")
food = input("Favourite food: ")
print(f"{name} loves {food}.")
```
:::

:::challenge For Grades 6 and up
Ask for a word and show it 3 times with dashes between, such as `hop-hop-hop`.

:::solution Show an answer
```
word = input("A word: ")
print(word, word, word, sep="-")
```
:::
:::

## Remember

- `input()` shows a prompt, waits, and gives back what was typed.
- Store the answer in a variable.
- The answer is always a string.
''',
"quiz": [
("L","What does `input()` do?","","Lets the user type something",["Shows a picture on the screen","Saves the program in a file","Stops the program for ever"],"input() waits for the user to type and press Enter.",""),
("L","Which line asks for a name and stores the answer?","",'`name = input("Name? ")`',['`print("Name? ")`','`input = name("Name? ")`','`"Name? " = input(name)`'],"The variable goes on the left, and input() with the prompt goes on the right.",""),
("L","What is the text inside `input(\"Your age? \")` called?","","The prompt",["The output","The comment","The variable"],"The prompt is the question shown to the user.",""),
("L","Which key do you press after typing an answer to `input()`?","","Enter",["Space","Escape","Shift"],"The program carries on when you press Enter.",""),
("L","The user types `Sam`. What does this show?",'name = input()\nprint("Hi", name)',"`Hi Sam`",["`Hi name`","`HiSam`","`Sam Hi`"],"Sam is stored in name, and the comma adds a space.","out:Sam"),
("M","The user types `6`. What does this show?","n = input()\nprint(n + n)","`66`",["`12`","`6 6`","`36`"],"input() gives a string, so + joins the two sixes.","out:6"),
("M","What type does `input()` always give?","","str",["int","float","It depends on what is typed"],"Even if the user types digits, the result is a string.",""),
("M","The user types `red`, presses Enter, then types `blue`. What does this show?","a = input()\nb = input()\nprint(b, a)","`blue red`",["`red blue`","`bluered`","`b a`"],"a is red and b is blue. The print shows b first.","out:red|blue"),
("M","What is the problem with this program?",'input("Your name? ")\nprint("Hello")',"The answer is not stored",["The prompt needs no quotes","`input` needs a capital I","`print` must come first"],"The program asks, but the name is lost because it is not put in a variable.",""),
("M","Your program shows a question and then seems to stop. What is most likely happening?","","It is waiting for an answer",["It has found a syntax error","It has finished running","It has deleted your file"],"input() waits until the user types something and presses Enter.",""),
("H","The user types `4`. What does this show?","n = input()\nprint(n * 3)","`444`",["`12`","`4 4 4`","`43`"],"n is the string \"4\", so * repeats it 3 times.","out:4"),
("H","The user types `7`. Which error does this program give?","n = input()\nprint(n + 1)","`TypeError`",["`NameError`","`SyntaxError`","`ZeroDivisionError`"],"n is the string \"7\". A string and an int cannot be joined with +.","err:7"),
("H","The user types `kite`. What does this show?",'w = input()\nw = w + "s"\nprint(w, len(w))',"`kites 5`",["`kite 4`","`kites 4`","`kite s 6`"],"w becomes kites, which has 5 characters.","out:kite"),
("H","The user types `A`, then `B`, then `C`. What does this show?","x = input()\ny = input()\nx = input()\nprint(x + y)","`CB`",["`AB`","`AC`","`CA`"],"x is A, y is B, then x becomes C. So x + y is CB.","out:A|B|C"),
("H","The user types `Neha`. What appears on the screen?",'name = input("Name:")\nprint(f"Hi {name}")',"`Name:Neha` and then `Hi Neha`",["`Name: Neha` and then `Hi Neha`","`Name:` and then `Hi {name}`","`Hi Neha` and then `Name:Neha`"],"There is no space at the end of the prompt, so the typed name touches the colon.",""),
]}

T4 = {
"lesson": "2.4 Converting Between Types",
"objectives": ["Turn a string into a number with int() and float()", "Turn a number into a string with str()", "Do maths with numbers the user types", "Explain why some conversions give a ValueError"],
"notes": r'''
# Class notes

`input()` gives you text, but you often want to do maths. You need to **convert** the text into a number.

## 1. Three converters

| Function | What it makes | Example | Result |
|---|---|---|---|
| `int()` | A whole number | `int("12")` | `12` |
| `float()` | A decimal number | `float("2.5")` | `2.5` |
| `str()` | A string | `str(12)` | `"12"` |

## 2. Numbers from the user

```
age = int(input("Your age: "))
print("Next year you will be", age + 1)
```

If you type **11**:

```
Your age: 11
Next year you will be 12
```

:::key Read it from the inside out
1. `input("Your age: ")` gives the string `"11"`.
2. `int(...)` turns it into the number `11`.
3. `age =` stores the number.
:::

Count the brackets: `int(input("Your age: "))` ends with **two**.

## 3. int or float?

- Use `int` for things you count: people, pens, goals.
- Use `float` for things you measure: height, weight, some prices.

```
length = float(input("Length in cm: "))
width = float(input("Width in cm: "))
print("Area:", length * width)
```

If you type **2.5** and then **4**, the last line is `Area: 10.0`.

## 4. When it does not work

```
int("ten")
```

```
ValueError: invalid literal for int() with base 10: 'ten'
```

| Code | Result |
|---|---|
| `int("10")` | `10` |
| `int("ten")` | ValueError: it is not written in digits |
| `int("3.5")` | ValueError: `int` cannot read a decimal point in text |
| `float("3.5")` | `3.5` |
| `float("3")` | `3.0` |

:::definition ValueError
The type is right, but the **value** cannot be used. `int()` can read a string, but not the string `"ten"`.
:::

## 5. int() cuts, it does not round (Grades 6 and up)

`int(3.9)` gives `3`. It throws away everything after the decimal point.

To get from the text `"3.9"` to `3`, use two steps: `int(float("3.9"))`

## 6. Numbers into text

```
roll = 7
code = "SA-" + str(roll)
print(code)
```

Output: `SA-7`

:::warning Converting does not change the original
`int(x)` on its own changes nothing. Store the result: `x = int(x)`
:::

## Try it yourself

Ask for two whole numbers and show their sum.

:::solution Show an answer
```
a = int(input("First number: "))
b = int(input("Second number: "))
print("Sum:", a + b)
```
:::

:::challenge For Grades 6 and up
Ask for a temperature in Celsius and show it in Fahrenheit. Multiply by 9, divide by 5, then add 32.

:::solution Show an answer
```
c = float(input("Celsius: "))
f = c * 9 / 5 + 32
print(f"{c} C is {f} F")
```
For 25 it shows `25.0 C is 77.0 F`.
:::
:::

## Remember

- `int()` and `float()` turn text into numbers. `str()` turns numbers into text.
- For number input, write `int(input("..."))`.
- A ValueError means the text could not be read as that kind of number.
''',
"quiz": [
("L","Which function turns `\"15\"` into the whole number 15?","","`int()`",["`str()`","`print()`","`len()`"],"int() makes a whole number.",""),
("L","What does this show?",'print(int("4") + 3)',"`7`",["`43`","`4 + 3`","`34`"],"int(\"4\") is the number 4, and 4 + 3 = 7.","out"),
("L","Which function turns the number 9 into text?","","`str()`",["`int()`","`float()`","`input()`"],"str() makes a string.",""),
("L","Which line asks for a whole number and stores it as a number?","",'`n = int(input("Number: "))`',['`n = input("Number: ")`','`n = input(int("Number: "))`','`int = n("Number: ")`'],"input() goes inside int(), so the typed text is converted.",""),
("L","Which is the best choice for storing a height such as 1.52 metres?","","`float()`",["`int()`","`str()`","`len()`"],"A height can have a decimal part, so it needs a float.",""),
("M","The user types `8`. What does this show?","n = int(input())\nprint(n * 2)","`16`",["`88`","`8 8`","`8 * 2`"],"The text is converted to the number 8, and 8 × 2 = 16.","out:8"),
("M","Which error does this program give?",'print(int("five"))',"`ValueError`",["`NameError`","`SyntaxError`","`IndentationError`"],"int() reads digits, not number words.","err"),
("M","What does this show?",'print(float("6"))',"`6.0`",["`6`","`\"6\"`","`0.6`"],"float() always makes a decimal number.","out"),
("M","What does this show?",'n = 5\nprint("Room " + str(n))',"`Room 5`",["`Room n`","`Room5`","`Room str(5)`"],"str(n) is \"5\", so the two strings can be joined. The space comes from \"Room \".","out"),
("M","What does this show?",'print(str(2) + str(3))',"`23`",["`5`","`2 3`","`6`"],"Both are strings, so + joins them.","out"),
("H","What does this show?","print(int(7.9))","`7`",["`8`","`7.9`","`7.0`"],"int() cuts off the decimal part. It does not round.","out"),
("H","Which error does this program give?",'print(int("4.5"))',"`ValueError`",["`TypeError`","`SyntaxError`","`NameError`"],"int() cannot read text that has a decimal point. Use float(\"4.5\").","err"),
("H","The user types `3`. Which error does this program give?","n = input()\nint(n)\nprint(n + 1)","`TypeError`",["`ValueError`","`NameError`","`SyntaxError`"],"int(n) makes a number but does not store it, so n is still the string \"3\". It needs n = int(n).","err:3"),
("H","The user types `2`, then `5`. What does this show?","a = input()\nb = input()\nprint(int(a + b) + 1)","`26`",["`8`","`251`","`71`"],"a + b joins the strings to make \"25\". Then int makes 25, and 25 + 1 = 26.","out:2|5"),
("H","The user types `10`. Which line shows `10.0 is half of 20.0`, if `x = float(input())`?","",'`print(f"{x} is half of {x * 2}")`',['`print(f"{x} is half of {x} * 2")`','`print("{x} is half of {x * 2}")`','`print(x + " is half of " + x * 2)`'],"The f-string works out x * 2 inside the brackets. The others show * 2 as text, show the brackets, or give a TypeError.",""),
]}

TOPICS = [T1, T2, T3, T4]
