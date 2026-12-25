NAME = "Unit 1: Getting Started"
FIRST = 1  # number of the first topic in the course

T1 = {
"lesson": "1.1 What a Program Is",
"objectives": ["Explain what a program is in your own words", "Say why the order of instructions matters", "Pick out the input, process and output of a program", "Explain what a bug is"],
"notes": r'''
# Class notes

A computer is very fast, but it cannot guess what you want. It only follows instructions. Writing those instructions is called **programming** or **coding**.

:::definition Program
A **program** is a list of instructions that a computer follows, one step at a time.
:::

## 1. Programs are like recipes

To make lemonade you might write:

1. Pour water into a glass.
2. Add lemon juice and sugar.
3. Stir.
4. Drink.

Swap steps 3 and 4 and you drink it before it is stirred! In a program, too, **the order matters**.

:::key An algorithm comes first
An **algorithm** is a clear set of steps for solving a problem. You can write it in plain English. A program is an algorithm written in a language that a computer can run.
:::

## 2. Input, process, output

Many programs do three jobs:

| Part | Meaning | A calculator adding 2 and 3 |
|---|---|---|
| **Input** | What goes in | You type 2 and 3 |
| **Process** | The work done | It adds them |
| **Output** | What comes out | It shows 5 |

:::example A cash machine
- **Input:** your PIN and the amount you want
- **Process:** it checks the PIN and your balance
- **Output:** the money and a receipt
:::

## 3. What is Python?

**Python** is a programming language. Its instructions look a little like English, so it is a friendly first language. Professionals also use it for websites, science, data and artificial intelligence.

Here is a complete Python program:

```
print("Hello!")
```

It shows `Hello!` on the screen. Another program, the **Python interpreter**, reads your code and carries it out.

## 4. Computers do exactly what you say

:::warning Exactly means exactly
The computer does what you **wrote**, not what you **meant**. A mistake in a program is called a **bug**. Finding and fixing bugs is called **debugging**. Every programmer does it, every day.
:::

## Try it yourself

Write the steps for brushing your teeth. Ask someone to follow them **exactly**. Did they pick up the brush? Did they open the toothpaste?

:::solution One possible answer
1. Pick up the toothbrush.
2. Open the toothpaste.
3. Put a little toothpaste on the brush.
4. Brush all your teeth for two minutes.
5. Rinse your mouth and the brush.
6. Close the toothpaste.
:::

:::challenge For Grades 6 and up
Write an algorithm that finds the largest of three numbers. Test it with 4, 9, 2 and then with 5, 5, 1.

:::solution Show an answer
1. Call the first number the "largest so far".
2. If the second number is bigger than the largest so far, make it the largest so far.
3. If the third number is bigger than the largest so far, make it the largest so far.
4. The answer is the largest so far. It gives 9, then 5.
:::
:::

## Remember

- A program is a list of instructions, followed in order.
- Input goes in, a process happens, output comes out.
- A bug is a mistake in a program.
''',
"quiz": [
("L","What is a computer program?","","A list of instructions for a computer",["A part inside the computer","A kind of computer screen","A person who writes code"],"A program is a list of instructions that the computer follows step by step.",""),
("L","What is Python in this course?","","A programming language",["A computer game","A web browser","A type of keyboard"],"Python is a language for writing instructions that a computer can carry out.",""),
("L","What do we call a mistake in a program?","","A bug",["A byte","An input","A recipe"],"A mistake in a program is called a bug. Fixing it is called debugging.",""),
("L","You type 6 and 7 into a calculator and it shows 42. What is the output?","","42",["6 and 7","Multiplying","The keyboard"],"Output is what comes out. The 6 and 7 are the input, and multiplying is the process.",""),
("L","A recipe and a program are alike because both have","","steps in an order",["a list of prices","pictures of food","a computer inside"],"Both are instructions to be followed in order.",""),
("M","What is an algorithm?","","A clear set of steps for solving a problem",["A mistake that stops a program from running","A machine that runs programs very quickly","A language that only computers can read"],"An algorithm is the plan. It can be in plain English, before any code is written.",""),
("M","A weather app asks for your city, looks up the forecast and shows \"Rain\". Which part is the input?","","Your city",["The forecast lookup","The word \"Rain\"","The phone screen"],"Input is what you give the program: here, the city.",""),
("M","Put these steps for posting a letter in order: (1) post it, (2) write it, (3) seal the envelope, (4) put it in the envelope.","","2, 4, 3, 1",["2, 3, 4, 1","4, 2, 3, 1","1, 2, 4, 3"],"Write the letter, put it in the envelope, seal the envelope, then post it.",""),
("M","What does the Python interpreter do?","","Reads your Python code and carries it out",["Changes your code into better English","Writes the program for you from an idea","Checks your spelling in a letter"],"The interpreter reads the code and runs its instructions.",""),
("M","Mia's program adds two numbers when she wanted to subtract them. Why did the computer add?","","It did what the code said",["It guessed what Mia wanted","It was running too slowly","It prefers adding numbers"],"A computer follows the code as written. The bug is in the instructions, so Mia must fix the code.",""),
("H","A robot starts facing north. It follows: turn right, turn right, turn left. Which way does it face now?","","East",["North","South","West"],"North, right to east, right to south, left back to east.",""),
("H","Follow this algorithm. What is the result?\n\n1. Start with 5.\n2. Double it.\n3. Subtract 3.\n4. Double it.","","14",["17","7","11"],"5 doubled is 10, minus 3 is 7, and 7 doubled is 14.",""),
("H","Start with 4. Step A is \"add 2\" and step B is \"multiply by 3\". How much bigger is the result of A then B than the result of B then A?","","4",["0","2","6"],"A then B gives (4 + 2) × 3 = 18. B then A gives 4 × 3 + 2 = 14. The difference is 4, so order matters.",""),
("H","An algorithm says: \"Think of a number. Add 1. Go back to the step 'Add 1'.\" What is wrong with it?","","It never stops",["It has no starting number","It does the steps too slowly","It can only use even numbers"],"Nothing tells it to stop, so it keeps adding 1 for ever.",""),
("H","This algorithm should find the largest of three numbers:\n\n1. Remember the first number.\n2. If the second number is larger than the remembered one, remember the second instead.\n3. If the third number is larger than **the second**, remember the third instead.\n\nWhich numbers show the bug?","","9, 2, 5",["1, 2, 3","4, 8, 6","7, 3, 1"],"With 9, 2, 5 it remembers 9, keeps 9, then swaps to 5 because 5 > 2. The answer should be 9. Step 3 must compare with the remembered number.",""),
]}

T2 = {
"lesson": "1.2 Running Your First Program",
"objectives": ["Open a place to write and run Python", "Write, save and run a program", "Tell the difference between the shell and a program file", "Predict the order in which lines run"],
"notes": r'''
# Class notes

Today you will write a real program and run it.

## 1. A place to write Python

You need Python itself and somewhere to type code. Two easy ways:

- **On a computer:** install Python free from python.org. It normally comes with **IDLE**, a simple window for writing and running Python.
- **In a web browser:** use the online Python editor your teacher shares with you. There is nothing to install.

:::tip Young learners
Ask a parent or teacher before you install anything.
:::

## 2. Write, save, run

These steps are for IDLE:

1. Choose **File**, then **New File**.
2. Type the code below exactly.
3. Save it as `hello.py`. Python files end in **.py**.
4. Press **F5**, or choose **Run**, then **Run Module**.

```
print("Hello, world!")
```

The output is:

```
Hello, world!
```

You are now a programmer!

:::warning Save, then run
After changing your code, save it and run it again. The old output does not change by itself.
:::

## 3. Lines run from top to bottom

```
print("Ready")
print("Steady")
print("Go!")
```

Output:

```
Ready
Steady
Go!
```

Python runs line 1, then line 2, then line 3. Each `print` starts on a new line.

## 4. The shell and the program file

| | Shell | Program file |
|---|---|---|
| What you see | A prompt, `>>>` | An empty page |
| How it runs | One instruction at a time, when you press Enter | The whole program, when you choose Run |
| Good for | Trying a quick idea | Programs you want to keep |

:::example A difference to notice
Type `2 + 3` in the **shell** and it shows `5`. Put only `2 + 3` in a **file** and run it, and you see nothing. In a file you must ask for output:

```
print(2 + 3)
```
:::

:::tip Do not type the prompt
`>>>` is Python saying "I am ready". It is not part of your code.
:::

## Try it yourself

Write a program that shows your name, your town and your favourite food on three lines.

:::solution One possible answer
```
print("Asha")
print("Bhimavaram")
print("Mango")
```
:::

:::challenge For Grades 6 and up
Without running it, write down what this file shows. Then check.

```
print("A")
4 + 4
print("B")
```

:::solution Show the answer
It shows `A`, then `B`. Python works out `4 + 4`, but a file shows only what you print.
:::
:::

## Remember

- Write, save, run. Then change, save, run again.
- Python files end in `.py`.
- Lines run from top to bottom.
''',
"quiz": [
("L","What do Python file names end with?","",".py",[".txt",".jpg",".mp3"],"Python program files end in .py, such as hello.py.",""),
("L","What does this program show?",'print("Good morning")',"`Good morning`",["`print`","`\"Good morning\"`","`print Good morning`"],"print shows the text inside the quotes, without the quotes.","out"),
("L","In which order does Python run the lines of a simple program?","","Top to bottom",["Bottom to top","Shortest line first","In any order"],"Python starts at the first line and works down.",""),
("L","What does \"run a program\" mean?","","Make the computer follow it",["Delete it from the computer","Print it on paper","Send it to a friend"],"Running a program makes the computer carry out its instructions.",""),
("L","You changed your code. What should you do to see the new result?","","Save it and run it again",["Wait for the output to change","Turn the computer off","Give the file a new name"],"Old output stays as it was. Save and run again to see the change.",""),
("M","Which word is shown second?",'print("Red")\nprint("Blue")\nprint("Green")',"Blue",["Red","Green","Nothing"],"Lines run from top to bottom, so Blue is shown second.",""),
("M","What does `>>>` mean in the Python shell?","","Python is ready for you to type",["Your program has a mistake","The program has finished saving","You must type three arrows"],"`>>>` is the prompt. You do not type it yourself.",""),
("M","You want to keep a program and use it again next week. Where should you write it?","","In a file that you save",["In the shell, one line at a time","In the output window","In the computer's calculator"],"A saved .py file can be opened and run again. The shell is for quick tries.",""),
("M","How many lines of output does this program make?",'print("One")\nprint("Two")\nprint("Three")\nprint("Four")',"4",["1","2","3"],"There are four print instructions, and each makes one line.",""),
("M","Which file name is the best choice for a Python program that greets people?","","greeting.py",["greeting.docx","greeting.png","py.greeting"],"It ends in .py, and its name says what it does.",""),
("H","This is saved in a file and run. What is shown?",'10 + 5\nprint("Done")',"`Done`",["`15` and then `Done`","`10 + 5` and then `Done`","`15`"],"In a file, Python works out 10 + 5 but shows only what is printed.","out"),
("H","You type `7 + 1` in the shell and press Enter. Then you run a file that has only the line `7 + 1`. What do you see?","","8 in the shell, nothing from the file",["8 in the shell, 8 from the file","Nothing in the shell, 8 from the file","Nothing in the shell or from the file"],"The shell shows the value of what you type. A file shows only what it prints.",""),
("H","The output should be Start, Middle, End. Which change fixes this program?",'print("Middle")\nprint("Start")\nprint("End")',"Swap lines 1 and 2",["Swap lines 2 and 3","Swap lines 1 and 3","Delete line 2"],"Swapping lines 1 and 2 puts Start first and Middle second.",""),
("H","Ravi changes \"Hello\" to \"Welcome\" in his file and runs it, but he still sees Hello. What is the most likely reason?","","He ran an older saved copy",["Python remembers the first word","print works only once a day","Welcome is too long to show"],"Python ran the saved version that still said Hello. Saving the right file and running it again fixes this.",""),
("H","A program has 5 lines, and every line is a `print` that shows one word. You move line 5 to the very top. Which word is now shown third?","","The word that was on line 2",["The word that was on line 3","The word that was on line 4","The word that was on line 5"],"The new order is 5, 1, 2, 3, 4. The third is the old line 2.",""),
]}

T3 = {
"lesson": "1.3 The print() Function",
"objectives": ["Print text and numbers", "Tell the difference between text in quotes and a calculation", "Print several items on one line", "Control output with sep, end and new lines"],
"notes": r'''
# Class notes

`print()` shows things on the screen. You will use it in almost every program.

## 1. Text goes in quotes

```
print("I love maths")
print('I love maths')
```

Both lines show `I love maths`. You may use double or single quotes, but **start and end with the same kind**.

:::definition String
Text inside quotes is called a **string**.
:::

## 2. Numbers and calculations need no quotes

| Code | Output | Why |
|---|---|---|
| `print(7)` | `7` | A number |
| `print(3 + 4)` | `7` | Python works it out |
| `print("3 + 4")` | `3 + 4` | In quotes, so it is shown as it is |

:::key Quotes mean "show exactly this"
Without quotes, Python works it out. With quotes, Python shows the text as it is.
:::

## 3. Several items at once

Put commas between the items. Python adds **one space** between them.

```
print("I am", 12, "years old")
print("5 + 6 =", 5 + 6)
```

Output:

```
I am 12 years old
5 + 6 = 11
```

## 4. Blank lines

An empty `print()` shows a blank line.

```
print("Top")
print()
print("Bottom")
```

## 5. Quotes inside text

Use the other kind of quotes on the outside.

```
print("It's raining")
print('She said "Hi"')
```

:::warning Three common mistakes
- `Print("Hi")` fails. Python cares about capital letters, so write `print`.
- `print("Hi)` fails, because the closing quote is missing.
- `print(Hi)` fails, because Python thinks `Hi` is a name it should know.
:::

## 6. More control (Grades 6 and up)

| Code | Output | What it does |
|---|---|---|
| `print(1, 2, 3, sep="-")` | `1-2-3` | `sep` goes **between** items |
| `print("Hi", end="!")` | `Hi!` | `end` goes **after** the last item, instead of a new line |
| `print("A\nB")` | A, then B on the next line | `\n` starts a new line |

```
print("Loading", end="...")
print("done")
```

Output:

```
Loading...done
```

## Try it yourself

Use one `print` and let Python do the multiplying to show: `12 x 5 = 60`

:::solution Show an answer
```
print("12 x 5 =", 12 * 5)
```
In Python, `*` means multiply.
:::

:::challenge For Grades 6 and up
Use one `print` with `sep` to show today's date like this: `25/12/2026`

:::solution Show an answer
```
print(25, 12, 2026, sep="/")
```
:::
:::

## Remember

- Quotes for text, no quotes for calculations.
- Commas add a space between items.
- `print` starts with a small p.
''',
"quiz": [
("L","Which line shows the word Hello?","",'`print("Hello")`',['`Print("Hello")`','`print(Hello)`','`show("Hello")`'],"print has a small p, and text needs quotes.",""),
("L","What does this show?","print(8 + 2)","`10`",["`8 + 2`","`82`","`8 2`"],"There are no quotes, so Python works out 8 + 2.","out"),
("L","What does this show?",'print("8 + 2")',"`8 + 2`",["`10`","`82`","`\"8 + 2\"`"],"In quotes it is text, so it is shown as it is.","out"),
("L","What is text inside quotes called?","","A string",["A number","A comment","A bug"],"In Python, text inside quotes is a string.",""),
("L","What does an empty `print()` show?","","A blank line",["The word print","The number 0","An error message"],"print with nothing inside just moves to a new line, leaving a blank one.",""),
("M","What does this show?",'print("Total:", 4 * 5)',"`Total: 20`",["`Total: 4 * 5`","`Total:20`","`Total:, 20`"],"The comma adds one space, and Python works out 4 * 5.","out"),
("M","Which line shows this exactly? It's fun","",'`print("It\'s fun")`',["`print('It's fun')`","`print(It's fun)`",'`print("It\'s fun)`'],"The text has a single quote in it, so use double quotes outside, at both ends.",""),
("M","What does this show?",'print("7", 7, "7 + 7", 7 + 7)',"`7 7 7 + 7 14`",["`7 7 14 14`","`7, 7, 7 + 7, 14`","`7 7 7 + 7 7 + 7`"],"Items in quotes are shown as they are. Only the last item, without quotes, is worked out.","out"),
("M","How many lines of output are there, counting blank ones?",'print("Name")\nprint()\nprint()\nprint("Age")',"4",["2","3","1"],"Name, two blank lines, then Age: 4 lines.",""),
("M","What does this show?",'print("sun" + "flower")',"`sunflower`",["`sun flower`","`sun + flower`","`sun+flower`"],"The + sign joins two strings with no space added. A comma would add a space.","out"),
("H","What does this show?",'print(9, 30, sep=":")',"`9:30`",["`9 30:`","`9 : 30`","`930:`"],"sep goes between the items, in place of the usual space.","out"),
("H","What does this show?",'print("A", end="-")\nprint("B", end="-")\nprint("C")',"`A-B-C`",["`A-B-C-`","`A B C`","`-A-B-C`"],"The first two prints end with a dash instead of a new line. The last one ends normally.","out"),
("H","How many lines of output does this make?",'print("one\\ntwo")\nprint("three", end=" ")\nprint("four")',"3",["2","4","5"],"\"one\" and \"two\" are on separate lines because of \\n. \"three four\" share a line because of end.",""),
("H","What does this show?",'print("2" + "3", 2 + 3, sep="=")',"`23=5`",["`5=5`","`2+3=5`","`23 = 5`"],"\"2\" + \"3\" joins text to make 23. 2 + 3 adds numbers to make 5. sep puts = between them with no spaces.","out"),
("H","Which line shows `3 x 4 = 12`, with Python working out the 12?","",'`print("3 x 4 =", 3 * 4)`',['`print("3 x 4 = 3 * 4")`','`print("3 x 4 =" 3 * 4)`','`print(3 x 4 =, 3 * 4)`'],"The text is in quotes, a comma follows it, and the calculation has no quotes. The others either show 3 * 4 as text or have a syntax error.",""),
]}

T4 = {
"lesson": "1.4 Comments and Reading Error Messages",
"objectives": ["Write useful comments with #", "Find the line and the type of an error in an error message", "Fix common beginner errors", "Tell the difference between an error message and a wrong answer"],
"notes": r'''
# Class notes

Every programmer sees error messages. They are not telling you off. They are **clues**.

## 1. Comments are notes for people

Python ignores everything after a `#` on that line.

```
# This program shows the area of a rectangle
print(6 * 4)  # length times width
```

Output: `24`

:::tip Good comments say why
`# 20% off for the sale` is useful. `# prints a number` is not, because the code already says that.
:::

You can also put `#` in front of a line to switch it off for a while. This is called **commenting out** the line.

:::warning A # inside quotes is just text
`print("We are #1")` shows `We are #1`.
:::

## 2. How to read an error message

This program has a mistake on line 2:

```
print("Start")
prnt("Hello")
```

Python shows something like this:

```
Start
Traceback (most recent call last):
  File "hello.py", line 2, in <module>
    prnt("Hello")
NameError: name 'prnt' is not defined
```

:::key Read it in this order
1. **The last line** says what kind of error it is.
2. **The line number** says where to look.
3. **Look at that line**, and at the line just above it.
:::

Here Python does not know the name `prnt`. It should be `print`. Your version of Python may word its messages a little differently.

## 3. Errors you will meet first

| Error | What it usually means | Example |
|---|---|---|
| **SyntaxError** | The code breaks Python's writing rules: a missing quote or bracket | `print("Hi)` |
| **NameError** | Python does not know that name: a spelling mistake, a wrong capital or missing quotes | `Print("Hi")` |
| **IndentationError** | There are spaces at the start of a line where they do not belong | a line starting with extra spaces |
| **TypeError** | You mixed things that do not go together | `print("Age: " + 12)` |
| **ZeroDivisionError** | You divided by zero | `print(5 / 0)` |

## 4. When does the program stop?

- With a **SyntaxError** or **IndentationError**, nothing runs at all. Python checks the writing of the whole file first.
- With the other errors in the table, the lines **before** the mistake run, and then the program stops.

## 5. The sneaky kind: no message, wrong answer

```
# Area of a rectangle, 6 by 4
print(6 + 4)
```

This runs and shows `10`, but the area is 24. This is a **logic error**. Python cannot see it, so **check your answers yourself**.

## Try it yourself

Find and fix the two mistakes:

```
Print("My sums")
print("5 + 5 =", 5 + 5
```

:::solution Show the answer
```
print("My sums")
print("5 + 5 =", 5 + 5)
```
`Print` needs a small p, and line 2 needs a closing bracket.
:::

:::challenge For Grades 6 and up
How many lines does this show before it stops, and which error does it give?

```
print("A")
print("B")
print(10 / 0)
print("C")
```

:::solution Show the answer
Two lines, `A` and `B`. Then it stops with a ZeroDivisionError, so `C` is never shown.
:::
:::

## Remember

- `#` starts a comment, and Python ignores it.
- Read the last line of the error first, then find the line number.
- No error message does not mean the answer is right.
''',
"quiz": [
("L","Which symbol starts a comment in Python?","","`#`",["`!`","`?`","`@`"],"Python ignores everything after # on that line, unless the # is inside quotes.",""),
("L","What does this show?",'# print("Cat")\nprint("Dog")',"`Dog`",["`Cat`","`Cat` and then `Dog`","`# Dog`"],"Line 1 is a comment, so only Dog is printed.","out"),
("L","Who are comments written for?","","People reading the code",["The Python interpreter","The computer screen","The keyboard"],"Python ignores comments. They help you and other people understand the code.",""),
("L","An error message ends with `NameError`. Which part of the message tells you where to look?","","The line number",["The word Traceback","The colour of the text","The length of the message"],"The line number takes you to the place where Python had the problem.",""),
("L","What should you do first when you see an error message?","","Read its last line",["Delete the program","Restart the computer","Type the code faster"],"The last line names the type of error and gives a clue.",""),
("M","Which error does this program give?",'Print("Hi")',"`NameError`",["`SyntaxError`","`TypeError`","`IndentationError`"],"Python knows print, but not Print with a capital P, so it is an unknown name.","err"),
("M","Which error does this program give?",'print("Hello)',"`SyntaxError`",["`NameError`","`TypeError`","`ZeroDivisionError`"],"The closing quote is missing, which breaks Python's writing rules.","err"),
("M","Which error does this program give?","print(Hello)","`NameError`",["`SyntaxError`","`IndentationError`","`TypeError`"],"Without quotes, Python looks for something named Hello and does not find it.","err"),
("M","What does this show?",'print("Room #5")  # my room',"`Room #5`",["`Room`","`Room #5 # my room`","`Room #5 my room`"],"The first # is inside quotes, so it is text. The second # starts a comment.","out"),
("M","A program should show the total of 5 and 3. It runs without any error message and shows 2. What kind of mistake is this?","","A logic error",["A syntax error","A name error","An indentation error"],"The code is valid, but it does the wrong thing: it subtracts instead of adding.",""),
("H","What is shown before this program stops with an error?",'print("One")\nprint("Two")\nprnt("Three")\nprint("Four")',"One and Two",["Nothing at all","One, Two and Four","One, Two and Three"],"prnt is a NameError, found only when line 3 runs. Lines 1 and 2 have already run, and line 4 never does.",""),
("H","What does this program show, apart from the error message?",'print("One")\nprint("Two")\nprint("Three"',"Nothing at all",["One","One and Two","One, Two and Three"],"The missing bracket is a SyntaxError. Python checks the whole file first, so nothing runs.",""),
("H","Which error does this program give?",'print("Score: " + 10)',"`TypeError`",["`NameError`","`SyntaxError`","`ZeroDivisionError`"],"+ cannot join text and a number. Use a comma instead: print(\"Score:\", 10).","err"),
("H","Which comment is the most useful for this line?","print(250 * 12)","`# yearly fee: 250 a month for 12 months`",["`# prints 250 times 12 on the screen`","`# this is a line of Python code here`","`# the star means multiply in Python`"],"It says what the numbers mean, which the code cannot tell you.",""),
("H","How many mistakes stop this program from running correctly?",'# My shop\nprint("Apples:" 5)\nPrint("Pears:", 3)\nprint("Total:", 5 + 3)',"2",["1","3","4"],"Line 2 needs a comma after the text, and line 3 needs a small p. Lines 1 and 4 are fine.",""),
]}

TOPICS = [T1, T2, T3, T4]
