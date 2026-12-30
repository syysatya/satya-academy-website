=== 6.1 Advanced Excel Techniques
minutes: 50
obj: Build a model with inputs, calculations and checks that others can trust
obj: Use names, custom number formats and the Watch Window
obj: Find a mistake with the formula auditing tools
## From a sheet that works to a sheet people trust

You know the functions. What separates an advanced user is something else: another person can open the file, change an input and believe the result. In this lesson you build a loan plan that checks itself.

**Before you start:** finish Units 1 to 3. Download the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx) and open the sheet **6.1 Loan**.

![Inputs, calculation and checks in one model](/course-img/excel/6-1-model.svg)

## Four rules for a good model

1. **Inputs in their own cells,** with a colour. No number that may change is hidden in a formula.
2. **One formula for each column.** The first row may be different, all others are the same.
3. **Checks that say OK or Check.** They find a mistake before your manager does.
4. **Names and notes** in place of memory.

## Step by step: a loan plan

The loan is 500,000 at 12% a year for 24 months.

1. **Payment** in `B5`: `=-PMT(B3/12,B4,B2)`. The rate is for one month, so it is divided by 12. The minus sign makes the result positive.
2. In `A8:A31` write the months 1 to 24.
3. `B8`: `=$B$5`
4. `C8`, interest of the first month: `=$B$2*$B$3/12`
5. `D8`, principal: `=B8-C8`
6. `E8`, balance: `=$B$2-D8`
7. In row 9 the interest starts from the last balance: `C9` is `=E8*$B$3/12` and `E9` is `=E8-D9`. Fill row 9 down to row 31.
8. **Checks** in `G3:H4`: `=IF(ABS(E31)<0.01,"OK","Check")` and `=IF(ABS(SUM(D8:D31)-B2)<0.01,"OK","Check")`.

:::answer Check your work
Monthly payment **{{u6.emi}}**. In the first month {{u6.i1}} is interest and {{u6.p1}} is principal, and the balance is {{u6.b1}}. The total interest is **{{u6.interest}}**. Both checks say OK.
:::

Why `<0.01` and not `=0`? Computers calculate with tiny rounding differences. The last balance may be 0.0000001.

## Names

Click `B3`, type `YearRate` in the **Name Box** and press Enter. Now you can write `=E8*YearRate/12`, and everybody understands it. Formulas → **Name Manager** shows, changes and deletes all names. A name with `#REF!` there is a leftover: delete it.

## Number formats of your own

Ctrl + 1 → Number → Custom. A format has up to four parts: positive; negative; zero; text.

| Format | 1234567 looks like | Use |
|---|---|---|
| `#,##0` | 1,234,567 | Normal |
| `#,##0,"K"` | 1,235K | Thousands |
| `0.0,,"M"` | 1.2M | Millions |
| `#,##0;[Red]-#,##0;"-"` | 1,234,567 | Negative in red, zero as a dash |
| `0" months"` | 1234567 months | A unit with the number |

The value in the cell stays the same. Only the look changes, so you can still calculate.

## Find the mistake

| Tool (Formulas tab) | What it does |
|---|---|
| **Trace Precedents** | Arrows from the cells that a formula uses |
| **Trace Dependents** | Arrows to the cells that use this one |
| **Show Formulas** | All formulas in place of results |
| **Evaluate Formula** | Works out a formula step by step |
| **Error Checking** | Goes from error to error |
| **Watch Window** | Shows important cells while you work somewhere else |

## Where this is used

A bank clerk plans a loan with a customer. The customer asks: "And with 36 months?" She changes one yellow cell. The payment falls to {{u6.emi36}}, but the total interest rises to {{u6.int36}}. Both see at once what the longer time costs.

## Guided practice

1. Add the cell with the total interest and both checks to the Watch Window. Go to another sheet and come back.
2. Click `E20` → Trace Precedents. Which cells do the arrows come from?

:::answer Check your work
2: From `E19` and `D20`. If an arrow comes from an unexpected cell, you have found a mistake.
:::

## Independent practice

Type a number over the formula in `D15`. What do the checks say? Then find the changed cell with Show Formulas, as if you did not know where it is.

:::answer Check your work
Both checks say Check. In the view with formulas, `D15` is the only number in the column. Undo it with Ctrl + Z. Home → Find & Select → Go To Special → **Constants** finds such cells even faster.
:::

## Common mistakes

- **The yearly rate in `PMT`** in place of the monthly rate.
- **Numbers inside formulas:** `=E8*0.12/12`.
- **No checks,** because "it is right anyway".
- **36 months in a table with 24 rows.** The payment changes, but the table is too short, and the check says so.

## Key takeaways

- Inputs, calculation, checks: three areas, clearly separated.
- Names and formats make a sheet readable without changing values.
- Trace, evaluate, watch: look for mistakes with tools and not with your eyes.

## Homework

Take an older workbook of yours. Give the inputs a colour, add at least two names and two checks, and write what the checks found.
--- quiz
Q easy: Where do numbers that may change belong in a model?
+ In input cells of their own
- Inside each formula
- In the sheet name
- In a comment
> You then change them in one place.
Q easy: What does Trace Precedents show?
+ The cells that a formula uses
- The history of the file
- The printed pages
- The cells with comments
> Blue arrows lead from these cells to the formula.
Q medium: The yearly rate is in `B3`. Which rate belongs in `PMT` for monthly payments?
+ `B3/12`
- `B3`
- `B3*12`
- `B3^12`
> Rate and number of payments must be for the same period.
Q medium: A cell with 2,400,000 has the format `0.0,,"M"`. What does it show?
+ 2.4M
- 2400M
- 2,400K
- 0.0M
> Each comma at the end divides the shown number by 1,000.
Q medium: Why does a check use `ABS(E31)<0.01` and not `E31=0`?
+ Because of tiny rounding differences
- Because `E31` is text
- Because 0 is not a number
- Because it is faster
> The balance can be 0.0000001, and that is good enough.
Q hard: You change the loan from 24 to 36 months, but the table has only 24 rows. How do you notice it?
+ The check for the last balance does not say OK
- Excel shows an error in every row
- The payment becomes negative
- The table grows by itself
> This is exactly what checks are for.
Q hard: One cell in a long column of formulas holds a typed number. What finds it fastest?
+ Go To Special → Constants
- Sorting the column
- Changing the font
- AutoSum
> It selects all cells with typed values.
Q medium tf: A custom number format changes the value in the cell.
+ False
> It changes only how the value looks.
=== 6.2 Advanced Formula Applications
minutes: 55
obj: Make long formulas readable with LET
obj: Write your own function with LAMBDA
obj: Summarise and scan whole columns with one formula
## Formulas that read like a plan

Long formulas are difficult because everything happens at once. Excel 365 has functions that let you name the steps, build functions of your own, and work on whole columns.

**Before you start:** repeat lessons 2.12 and 2.13. Use the table `Sales` on the sheet **6.2 Sales** of the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx).

![The three steps of a LET formula](/course-img/excel/6-2-let.svg)

:::note Which version do you need?
`LET` works in Excel 2021 and later. `LAMBDA` and its helpers work in Excel 2024 and Excel 365. `GROUPBY` needs Excel 365. If a function is missing, Excel shows `#NAME?`. The last section shows ways for older versions.
:::

## LET: name the steps

What is the average amount of the orders in the South?

```
=LET(
  amount, Sales[Units]*Sales[Price],
  south,  FILTER(amount, Sales[Region]="South"),
  AVERAGE(south)
)
```

It goes in pairs: a name, then its value. The last part is the result. The line breaks come from **Alt + Enter** and do not matter to Excel.

:::answer Check your work
**{{u6.southavg}}**. If you want to check a step, put its name at the end for a moment: `south` in place of `AVERAGE(south)`.
:::

## LAMBDA: your own function

`=LAMBDA(price,rate,ROUND(price*(1+rate),2))(550,18%)` gives 649. The first part says **what** to do, and the brackets at the end give the values for a test.

Now give it a name:

1. Copy the part without the test: `=LAMBDA(price,rate,ROUND(price*(1+rate),2))`
2. Formulas → **Name Manager** → New. Name: `WITHGST`. Paste it into "Refers to".
3. In any cell: `=WITHGST(550,18%)`

You now have a function that works in the whole workbook, without a macro. If the rule changes, you change it in one place.

## Whole columns

| Function | What it does |
|---|---|
| `SCAN` | Goes through a list and shows each intermediate result |
| `REDUCE` | The same, but only the last result |
| `MAP` | Changes each value |
| `BYROW`, `BYCOL` | One result for each row or column |
| `GROUPBY` | A summary like a pivot table |

**Running total:** `=SCAN(0,Sales[Units]*Sales[Price],LAMBDA(total,x,total+x))`. Read it like this: "Start with 0. For each value x, add it to the total."

**Summary:** `=GROUPBY(Sales[Region],Sales[Units]*Sales[Price],SUM)`

:::answer Check your work
The running total begins with {{u6.run3}} and ends with {{u6.salestotal}}. The summary:

| Region | Amount |
|---|---|
{{u6.groupby}}
| Total | {{u6.salestotal}} |
:::

Unlike a pivot table, `GROUPBY` is always current. But it has no slicers and no drill-down.

## Step by step: build a long formula

Question: with which order does the running total pass 10,000?

1. Start with the amounts: `=Sales[Units]*Sales[Price]`. Look at the result.
2. Put `SCAN` around it: the running total appears.
3. Compare: add `>=10000`. You see FALSE and TRUE.
4. Find the first TRUE with `XMATCH`:

```
=LET(
  amount, Sales[Units]*Sales[Price],
  run,    SCAN(0, amount, LAMBDA(t,x,t+x)),
  XMATCH(TRUE, run>=10000)
)
```

:::answer Check your work
Order number {{u6.first}}.
:::

**One step at a time, and look after each step.** This is how professionals write long formulas.

## And in older versions?

| Task | Without the new functions |
|---|---|
| Steps with names | Helper columns |
| Sum with conditions on calculated values | `=SUMPRODUCT((C2:C13="South")*D2:D13*E2:E13)` |
| Running total | `=SUM(F$2:F2)`, filled down |
| Summary | Pivot table or `SUMIFS` |
| Own function | A VBA function (lesson 6.5) |

Helper columns are not a sign of weakness. If three colleagues must understand the file, they are often the better choice.

## Where this is used

An insurance company calculates its fee with a rule of five conditions. It stood in 40 places, and in three of them it was wrong. Now there is one named function `FEE`. The auditors check one line.

## Guided practice

1. The largest order in the South, with `LET`.
2. A function `INLAKH` that divides a number by 100,000 and rounds it to two decimals.

:::answer Check your work
1: `=LET(a,Sales[Units]*Sales[Price],MAX(FILTER(a,Sales[Region]="South")))` = {{u6.southmax}}. 2: `=LAMBDA(x,ROUND(x/100000,2))`. For 1,250,000 it gives 12.5.
:::

## Independent practice

Write with `MAP` or a simple comparison: "large" for every order of 2,000 or more, otherwise "small". How many are large?

:::answer A possible solution
`=IF(Sales[Units]*Sales[Price]>=2000,"large","small")` is enough. Five are large: 3,300, 2,700, 2,000, 2,200 and 2,640. The order of exactly 2,000 counts too, because of "or more".
:::

## Common mistakes

- **Names that look like cells:** `a1` is not allowed as a name in `LET`, and neither are the single letters `r` and `c`.
- **`LAMBDA` without a test:** the cell shows `#CALC!`.
- **`#SPILL!`:** something is in the way of the result.
- **Clever and unreadable.** A formula nobody understands will be deleted one day.

## Key takeaways

- `LET` names steps, `LAMBDA` names a rule.
- `SCAN` for running values, `GROUPBY` for summaries.
- Build step by step, and choose helper columns when others must read it.

## Homework

Rewrite one of your longest formulas with `LET` or with helper columns. Then show the old and the new version to somebody and ask which one is easier to understand.
--- quiz
Q easy: What is the main purpose of `LET`?
+ To give names to the steps of a formula
- To allow other people to edit
- To lock a cell
- To import data
> Each name is worked out once and can be used many times.
Q easy: Which part of a `LET` formula is the result?
+ The last one
- The first one
- The longest one
- The part in quotes
> All parts before it are pairs of a name and a value.
Q medium: A cell with `=LAMBDA(x,x*2)` shows `#CALC!`. Why?
+ It has no value to work with
- x is not allowed
- The cell is too narrow
- `LAMBDA` needs a macro
> Add a test: `=LAMBDA(x,x*2)(5)` gives 10.
Q medium: Where do you store a `LAMBDA` so that you can use it by name?
+ In the Name Manager
- In a module
- In the page setup
- In a chart
> The name then works like a function in the whole workbook.
Q medium: What does `SCAN` give you for a list of sales?
+ Every intermediate result, such as a running total
- Only the last total
- The largest value
- A sorted list
> `REDUCE` gives only the last result.
Q hard: `=LET(a,B2*C2,b,a*10%,a-b)` with `B2` = 5 and `C2` = 200. What is the result?
+ 900
- 1,000
- 100
- 990
> a = 1,000, b = 100, and a − b = 900.
Q hard: What is an advantage of a pivot table over `GROUPBY`?
+ Slicers and drill-down with a double-click
- It is always current without a refresh
- It is a formula
- It works only with numbers
> `GROUPBY` updates by itself, but it has no such buttons.
Q medium tf: A named `LAMBDA` works without macros, in a normal .xlsx file.
+ True
> It is stored as a name in the workbook.
=== 6.3 Macros
minutes: 45
obj: Record, run and store a macro
obj: Choose between absolute and relative recording
obj: Open files with macros safely
## Let Excel repeat your clicks

A **macro** is a list of commands that Excel carries out for you. The easiest way to make one: press Record, do the work once, press Stop.

**Before you start:** open the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx), sheet **6.3 Raw**. Macros work in Excel for Windows and Mac. Excel for the web cannot run them.

![Record once, run as often as you like](/course-img/excel/6-3-record.svg)

## Preparation

1. File → Options → **Customize Ribbon** → tick **Developer**. A new tab appears.
2. File → **Save As** → type **Excel Macro-Enabled Workbook (.xlsm)**. In a normal .xlsx file, macros are lost when you save.

## Step by step: format a report

1. Click on the sheet `6.3 Raw`. **Think first:** what are the steps, and in which order? The recorder keeps every wrong click too.
2. Developer → **Record Macro**. Name: `FormatReport` (no spaces). Shortcut: hold Shift and press R, so it becomes Ctrl + Shift + R. Store it in: This Workbook.
3. Do the work: select `A1:D1` → bold → light grey fill. Click the heading of column D → format `#,##0`. Select the columns A to D → double-click a border between them. Click `A1`.
4. Developer → **Stop Recording**.
5. Test it: undo everything with Ctrl + Z, or copy the raw data to a new sheet. Then press Ctrl + Shift + R.

:::answer Check your work
The headings are bold with a grey fill, the amounts have commas, and the columns are wide enough. The work takes less than a second.
:::

## What was recorded?

Developer → **Macros** → FormatReport → **Edit**. You see a text like this:

{{code.v63_format}}

This is **VBA**, the language of the next lessons. Your version may have a few more lines, because the recorder writes down everything.

:::warning There is no Undo after a macro
What a macro does cannot be taken back with Ctrl + Z. **Save the file before you run a macro**, and test it on a copy.
:::

## Absolute or relative?

Normally the recorder writes down fixed addresses: `Range("A1:D1")`. The macro always works on the same cells.

If you switch on **Use Relative References** before recording, it writes down movements: "from here one down, two to the right". This is right for things such as "put my address here, where I have clicked".

## Start it with a button

Developer → **Insert** → Button (Form Control) → draw it → choose the macro. Or: right-click a shape → **Assign Macro**.

If you need the macro in **all** your workbooks, choose "Personal Macro Workbook" when you record it. It is a hidden file that opens with Excel.

## Safety first

A macro can do everything you can do: delete files, send emails, change data. That is why criminals like to use it.

- Open macros **only** from people you know, and only if you expect the file. If in doubt, call them.
- Excel shows a yellow bar: "Macros have been disabled". Click **Enable Content** only if you trust the file.
- In files from the internet or from an email, Microsoft [blocks macros by default](https://learn.microsoft.com/en-us/microsoft-365-apps/security/internet-macros-blocked). A red bar appears without a button to enable them. If you are sure the file is safe: close it → right-click the file → Properties → **Unblock**.
- **Never** choose "Enable all macros" in the Trust Center.

This is also why Satya Academy gives you macro code as text and accepts no .xlsm files. You always see what you are running.

## Where this is used

Each morning an assistant gets an export with 14 columns from the booking system. She deletes five columns, sets the widths, adds a filter and prints it. It took six minutes, 250 days a year: 25 hours. The macro was recorded in ten minutes.

## Guided practice

1. Record a macro `ClearFormats` that takes the formatting away again (Home → Clear → Clear Formats).
2. Make two buttons on the sheet, one for each macro.

## Independent practice

Record a macro with **relative** references that writes your name, and one cell below it today's date with Ctrl + ;. Run it in three different places. What do you notice about the date?

:::answer Check your work
The name appears where you clicked. But the date is always the day of the recording, because the recorder wrote down the result and not the key. With VBA you write `Date` instead (lesson 6.4).
:::

## Common mistakes

- **Saved as .xlsx:** the macro is gone.
- **A shortcut that Excel needs itself,** such as Ctrl + C. Use Ctrl + Shift and a letter.
- **More rows next month:** a fixed range ends too early. In lesson 6.4 you find the last row.
- **Recording without a plan.**

## Key takeaways

- Plan, record, stop, test on a copy.
- .xlsm keeps macros. There is no Undo.
- Enable macros only if you know the sender and expect the file.

## Homework

Record a macro for a task that you do often. Count the seconds with and without it, and work out how much time you save in a year. Hand in a PDF with the code and your calculation.
--- quiz
Q easy: In which file type must you save a workbook with macros?
+ .xlsm
- .xlsx
- .csv
- .pdf
> A normal .xlsx file cannot store macros.
Q easy: Which tab has Record Macro and Macros?
+ Developer
- Page Layout
- Data
- Review
> Switch it on in the options under Customize Ribbon.
Q medium: You ran a macro by mistake. How do you get your data back?
+ Close without saving, and open the saved file
- Ctrl + Z
- Run the macro again
- Stop Recording
> Macros cannot be undone, so save before you run them.
Q medium: When do you use relative references?
+ When the macro should work from the cell you have clicked
- When it should always use `A1`
- When the file is on the internet
- When there are formulas
> It records movements and not fixed addresses.
Q medium: An unknown sender emails you an invoice as .xlsm and asks you to enable the content. What do you do?
+ Do not enable it, and check with the sender in another way
- Enable it, because it is an invoice
- Send it to colleagues
- Switch on all macros
> Macros in emails are a common way to attack computers.
Q hard: Why does a recorded macro write the same date every day?
+ The recorder stored the date as a fixed value
- The computer clock is wrong
- Macros cannot use dates
- The cell is locked
> In VBA you can write `Date` to get the current day.
Q hard: A recorded macro formats `A1:D9`. Next month there are 40 rows. What happens?
+ The rows after row 9 are not formatted
- It adapts by itself
- It stops with an error
- It deletes the extra rows
> The recorder wrote a fixed address. With VBA you can look for the last row.
Q medium tf: Macros run in Excel for the web.
+ False
> There you can use Office Scripts (lesson 6.9).
=== 6.4 VBA Fundamentals
minutes: 60
obj: Find your way around the VBA editor
obj: Read and write cells with Range and Cells
obj: Use variables, With and messages
## Write what you cannot record

The recorder repeats. **VBA** (Visual Basic for Applications) can think: find the last row, decide, repeat, ask. You need surprisingly few words for it.

**Before you start:** finish lesson 6.3. Open your .xlsm copy of the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx) and press **Alt + F11**.

![The VBA editor with project, code window and Immediate window](/course-img/excel/6-4-editor.svg)

## The editor

| No. | Part | What it is for |
|---|---|---|
| 1 | **Project** window | All open workbooks with their sheets and modules |
| 2 | **Code** window | Here you write |
| 3 | **Immediate** window (Ctrl + G) | Try out one line |

Insert → **Module** gives you a new page for code. Tools → Options → tick **Require Variable Declaration**. Then every new module begins with `Option Explicit`, and Excel warns you about typing mistakes in names.

## The first macro

```
Sub Hello()
    Range("A1").Value = "Good morning"
    MsgBox "Done"
End Sub
```

Click inside it and press **F5** to run it. With **F8** you go through it line by line.

`Sub` begins a macro, and `End Sub` ends it. A line that begins with `'` is a comment.

## Objects, properties and methods

VBA talks to **objects**, from large to small: workbook → worksheet → range.

| | Example | Meaning |
|---|---|---|
| Object | `Worksheets("6.4 Shop").Range("A1")` | The thing |
| **Property** | `.Value`, `.Formula`, `.Font.Bold` | What it is like |
| **Method** | `.ClearContents`, `.AutoFit` | What it does |

`Cells(2, 3)` is row 2, column 3, which means `C2`. You need it in loops, because you can count with numbers.

:::tip Always name the sheet
`Range("A1")` means the sheet that is open at the moment. If the user has clicked another one, your macro writes in the wrong place. `Worksheets("6.4 Shop").Range("A1")` is always right.
:::

## Variables

A variable is a box with a name:

```
Dim total As Double
total = 12.5
```

| Type | For |
|---|---|
| `Long` | Whole numbers, such as row numbers |
| `Double` | Numbers with decimals |
| `String` | Text |
| `Boolean` | True or False |
| `Date` | Dates |
| `Worksheet`, `Range` | Objects. Here you write `Set`: `Set ws = Worksheets("6.4 Shop")` |

## Step by step: the shop total

On the sheet **6.4 Shop** there are items with quantity and price. The number of rows changes every day.

1. In the editor: Insert → Module.
2. Type this macro. Do not copy it: you learn more by typing.

{{code.v64_shop}}

3. Save. Press F8 again and again, and watch the sheet beside the editor. Point at a variable to see its value.

:::answer Check your work
Column D holds the amounts, `F1` shows **{{u6.shop}}**, and a message shows the same total.
:::

4. Add two more rows with items and run it again. It still works. The recorder could not have done this.

## The four lines to remember

**Last row:** `lastRow = ws.Cells(ws.Rows.Count, 1).End(xlUp).Row`. It goes to the very bottom of column A and jumps up to the last filled cell, like Ctrl + ↑.

**Join text and number:** `"D2:D" & lastRow` becomes `D2:D7`.

**Use a worksheet function:** `Application.WorksheetFunction.Sum(…)`

**With:** `With ws.Range("F1") … End With`. All lines that begin with a dot belong to this cell.

## Ask the user

`rate = InputBox("GST rate in percent?")` shows a small window. The answer is text and may be empty. In the next lesson you learn how to check it.

## Where this is used

A shop owner has a daily list with a different number of rows each day. Before, somebody forgot to extend the total formula about once a month. The macro always finds the last row itself.

## Guided practice

1. Write a macro that writes the names of the days Monday to Friday in `H1:H5` on the sheet 6.4 Shop. Use `Cells`.
2. Try it in the Immediate window: `? Worksheets("6.4 Shop").Range("A2").Value`. What appears?

:::answer Check your work
1: Five lines such as `Worksheets("6.4 Shop").Cells(1, 8).Value = "Monday"`. In the next lesson a loop does it. 2: Notebook. The question mark means "show me".
:::

## Independent practice

Change `ShopTotal` so that `F2` also shows the number of items and `F3` the average amount.

:::answer A possible solution
`ws.Range("F2").Value = lastRow - 1` and `ws.Range("F3").Value = total / (lastRow - 1)`. There are 6 items, and the average is 2,141.
:::

## Common mistakes

- **`Set` forgotten** with an object: "Object variable not set".
- **A sheet name with a typing mistake:** "Subscript out of range".
- **Selecting everything first.** `Select` is not needed: write directly to the cell.
- **No `Option Explicit`:** `totl` and `total` are two variables, and the result is 0.

## Key takeaways

- Object, dot, property or method.
- Variables with `Dim`, objects with `Set`.
- Name the sheet, find the last row, test with F8.

## Homework

Write a macro for a list of your own: find the last row, add a total and format it. Add a comment to each line. Hand in the code as a PDF.
--- quiz
Q easy: Which keys open the VBA editor?
+ Alt + F11
- Ctrl + F
- F2
- Alt + Tab
> On a Mac, use Developer → Visual Basic, or Option + F11.
Q easy: Which cell is `Cells(3, 2)`?
+ `B3`
- `C2`
- `A5`
- `B2`
> First the row, then the column.
Q medium: What does F8 do in the editor?
+ It runs the macro line by line
- It deletes the macro
- It saves the file
- It opens a new module
> This is the best way to find a mistake.
Q medium: Why do you write `Worksheets("Data").Range("A1")` and not only `Range("A1")`?
+ So that the macro always uses the right sheet
- It is shorter
- `Range` does not work without it
- To protect the sheet
> Without the sheet, the one that is open at the moment is used.
Q medium: Which line is correct for an object variable?
+ `Set ws = Worksheets("Data")`
- `ws = Worksheets("Data")`
- `Dim ws = "Data"`
- `Let ws Worksheets("Data")`
> Objects always need `Set`.
Q hard: `lastRow` is 7. What does `"D2:D" & lastRow` give?
+ `D2:D7`
- `D2:DlastRow`
- 9
- `D27`
> `&` joins the text and the number.
Q hard: What does `Option Explicit` do?
+ It forces you to declare variables, so typing mistakes are found
- It makes the macro faster
- It hides the code
- It allows macros from the internet
> Without it, a misspelt name is simply a new, empty variable.
Q medium tf: `Range("A1").Font.Bold = True` sets a property.
+ True
> Bold is a property of the font.
=== 6.5 VBA Programming
minutes: 65
obj: Let a macro decide with If and Select Case
obj: Repeat work with For, For Each and Do
obj: Write a function of your own and find mistakes in code
## Decide and repeat

Almost every program consists of three things: steps one after the other, **decisions** and **loops**. You know the first. With the other two, a macro can work through 10,000 rows.

**Before you start:** finish lesson 6.4. Use the sheet **6.5 Marks** in the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx).

![A loop goes through the rows, and a decision is made for each one](/course-img/excel/6-5-loop.svg)

## Decisions

```
If marks >= 35 Then
    result = "Pass"
Else
    result = "Fail"
End If
```

With many cases, **Select Case** is easier to read. The first line that fits wins, so begin with the highest limit.

## Loops

| Loop | Use it when | Example |
|---|---|---|
| `For r = 2 To lastRow … Next r` | You know how many times | Rows |
| `For Each ws In Worksheets … Next ws` | You want all of something | Sheets, cells, files |
| `Do While … Loop` | You do not know how many times | Until a cell is empty |

`Exit For` leaves a loop early. If a macro never stops, press **Esc** or Ctrl + Break.

## Step by step: grades for a class

1. Look at the sheet: ten names with marks, and one of them is `AB` for absent.
2. Insert → Module, and type:

{{code.v65_grades}}

3. Go through the first three rows with F8. Then press F5.

:::answer Check your work
| Name | Marks | Result |
|---|---|---|
{{u6.grades}}

The message says: {{u6.fails}} students failed.
:::

**Why the test with `IsNumeric`?** Without it, the macro would stop at `AB` with the error "Type mismatch". Real data always has surprises. `IsEmpty` is needed too, because VBA treats an empty cell as the number 0.

## Your own function

A `Function` gives back a value. You can use it in the sheet like `SUM`:

{{code.v65_gst}}

In a cell: `=WithGST(550)` gives 649, and `=WithGST(100,0.05)` gives 105. `Optional` means: if nothing is given, 0.18 is used.

A function in a cell may only **calculate**. It cannot format cells or write in other cells.

:::note LAMBDA or VBA?
A named `LAMBDA` does the same without a macro and works in a normal .xlsx file. Use VBA functions for older versions and for things that need loops and decisions.
:::

## When something goes wrong

| Message | Usual reason |
|---|---|
| Compile error: Variable not defined | A typing mistake, or `Dim` is missing |
| Error 9: Subscript out of range | There is no sheet with this name |
| Error 13: Type mismatch | Text where a number is needed |
| Error 91: Object variable not set | `Set` is missing |
| Error 1004 | An impossible cell address, or a protected sheet |

Press **Debug**: the yellow line is the problem. Point at the variables. With **F9** you set a red point where the macro stops, so you can look around.

**Handle expected errors:**

```
On Error GoTo Problem
Workbooks.Open "C:\Excel\Data.xlsx"
Exit Sub
Problem:
MsgBox "The file could not be opened: " & Err.Description
```

:::warning Do not hide errors
`On Error Resume Next` at the beginning of a macro makes all errors silent. The macro "works" and gives wrong results. Use it only around a single line, and switch it off afterwards with `On Error GoTo 0`.
:::

## Where this is used

A coaching centre has 40 classes on 40 sheets. `For Each ws In Worksheets` with the macro for grades does the whole centre in two seconds. Before the results are published, somebody checks three students from each class by hand. The macro is fast, but the responsibility stays with people.

## Guided practice

This macro should add up all marks, but it has two problems. Which ones?

{{code.v65_debug}}

:::answer Check your work
1: The loop ends at row 10, but the last student is in row 11. Use `lastRow`. 2: In row 6 there is `AB`, so it stops with a type mismatch. Add `If IsNumeric(…) Then`. There is a third weakness: `Cells` without a sheet.
:::

## Independent practice

1. Write the numbers 1 to 10 and their squares in columns H and I.
2. Colour all failed students red in the grade macro.

:::answer A possible solution
1: `For i = 1 To 10`, then `Cells(i, 8).Value = i` and `Cells(i, 9).Value = i * i`, then `Next i`. 2: In the line for "Fail": `ws.Cells(r, 3).Interior.Color = vbRed`. Conditional formatting would also do it, and it reacts to later changes.
:::

## Common mistakes

- **The order in `Select Case`:** with `>= 35` first, everybody gets a C.
- **`End If` or `Next` forgotten.** Indent your lines, then you see it.
- **Deleting rows from top to bottom.** Rows move up and one is skipped. Go backwards: `For r = lastRow To 2 Step -1`.
- **Code without a test on strange data.**

## Key takeaways

- If and Select Case decide, For and Do repeat.
- A Function gives back a value and can be used in cells.
- Check the data before you calculate, and never hide errors.

## Homework

Write a macro for a list of your own that puts each row into one of three groups. It must survive empty cells and text. Hand in the code, and a screenshot of the result with one strange row in it.
--- quiz
Q easy: Which loop goes through all worksheets?
+ `For Each ws In Worksheets`
- `If ws = Worksheets`
- `Sub Worksheets`
- `Select Case Worksheets`
> For Each takes one after the other from a group.
Q easy: How do you stop a macro that never ends?
+ Press Esc or Ctrl + Break
- Press F5
- Scroll down
- Ctrl + S
> Then look at the condition of the loop.
Q medium: In a grade macro, the first case is `Is >= 35: "C"`, followed by `Is >= 60: "B"`. What does a student with 90 get?
+ C
- B
- A
- An error
> The first case that fits wins, and 90 is also at least 35.
Q medium: A macro stops with "Type mismatch". What is likely?
+ A text stands where a number is expected
- The sheet does not exist
- The file is read-only
- The loop has no end
> Check with `IsNumeric` first.
Q medium: What is the difference between a Sub and a Function?
+ A Function gives back a value
- A Sub is always shorter
- A Function can only be run with F5
- There is no difference
> That is why you can use a Function in a cell.
Q hard: You delete empty rows in a loop from row 2 to the end. Some empty rows remain. Why?
+ After deleting, the next row moves up and is skipped
- Empty rows cannot be deleted
- The loop is too fast
- `Next` is missing
> Go from the last row to the first with `Step -1`.
Q hard: Why is `On Error Resume Next` at the top of a macro dangerous?
+ Errors are skipped silently, and the result can be wrong
- It deletes the code
- It makes the macro slow
- It stops at every line
> You no longer notice that something has failed.
Q medium tf: A Function used in a cell can change the colour of other cells.
+ False
> It may only return a value.
=== 6.6 Automating Excel Tasks
minutes: 60
obj: Split a list into sheets and save a sheet as a PDF
obj: Let a macro react to a change in the sheet
obj: Make macros fast, safe and easy to hand over
## Whole tasks, not single steps

Now you put the pieces together: a macro that takes over a complete task from beginning to end.

**Before you start:** finish lesson 6.5. Use the sheet **6.6 Orders** in your .xlsm copy of the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx).

![One list becomes one sheet for each branch, and then PDFs](/course-img/excel/6-6-split.svg)

## Plan first

Before you write code, write down in plain words:

1. What do I have? *A list with 24 orders of four branches.*
2. What do I want? *One sheet for each branch, with a total.*
3. What are the steps? *For each branch: make the sheet if it is missing, clear it, copy the headings, copy the matching rows, add the total.*
4. What can go wrong? *The macro is run twice. The sheet exists already.*

Each step becomes a few lines of code.

## Step by step: one sheet for each branch

{{code.v66_split}}

1. Read the code, and find the steps of the plan in it.
2. Type or copy it into a module and run it.
3. Run it a **second** time. Nothing may be doubled.

:::answer Check your work
| Branch | Orders | Total |
|---|---|---|
{{u6.branch}}

Together 24 orders and **{{u6.orders}}**, the same as in the list. Always compare this.
:::

:::key A good macro can be run twice
It gives the same result the second time. That is why this one clears each sheet before it writes.
:::

`ScreenUpdating = False` stops Excel from drawing every step. With long lists this is many times faster. Switch it on again at the end.

## Save as a PDF

{{code.v66_pdf}}

The date in the form year-month-day sorts the files correctly in the folder. With `For Each ws In Worksheets` around it, you get one PDF for each sheet.

## React to a change

VBA can start by itself when something happens. Such an **event** belongs in the code window of the **sheet** (double-click the sheet in the project window) and not in a module:

{{code.v66_event}}

If somebody changes an amount in column D, the time appears beside it. `EnableEvents = False` is important: otherwise the macro would start itself again, because it changes a cell too.

| Event | Starts when |
|---|---|
| `Worksheet_Change` | A cell is changed |
| `Workbook_Open` | The file is opened (code in ThisWorkbook) |
| `Workbook_BeforeSave` | Before saving |

## Do you need VBA at all?

| Task | Better tool |
|---|---|
| Read and clean files again and again | Power Query (Unit 5) |
| Summaries | Pivot table |
| Colours that depend on values | Conditional formatting |
| Something at a certain time, also at night | Power Automate (lesson 6.9) |
| Sheets, PDFs, buttons, special steps in Excel | **VBA** |

The best code is the code you do not have to write and maintain.

## Hand it over

- A sheet **Read me**: what does it do, which button, who built it?
- Ask before you delete something: `If MsgBox("Delete the old sheets?", vbYesNo) = vbNo Then Exit Sub`
- Names for macros that say what they do: `SplitByBranch`, not `Macro7`.
- Keep an old version of the file before each change.

## Where this is used

A distributor sends a price list to 60 dealers each month, each with its own discount. One macro takes the list, puts in the discount, and saves 60 PDFs with the dealers' names. This took a day and a half before. Now it takes four minutes, plus 20 minutes for checking.

## Guided practice

1. Where in the code do you find "if the sheet is missing"?
2. What happens if a fifth branch, Salem, appears in the list?

:::answer Check your work
1: `If Not SheetExists(CStr(branch)) Then`. 2: It is ignored, because the names stand in the `Array`. The total of all sheets is then smaller than the total of the list. This is why you compare both.
:::

## Independent practice

Write a macro `MonthEnd` that runs `SplitByBranch`, and then saves each of the four sheets as a PDF.

:::answer A possible solution
Call the first macro with its name: `SplitByBranch`. Then a loop: `For Each branch In Array("Chennai", "Guntur", "Pune", "Vizag")`, in it `Worksheets(branch).Activate` and `SaveAsPdf`, then `Next branch`. Take the message out of `SaveAsPdf`, otherwise you must click four times.
:::

## Common mistakes

- **An event in a module:** it never starts.
- **Events switched off and never on again** after an error. In the Immediate window: `Application.EnableEvents = True`.
- **Fixed names and paths** in the middle of the code. Put them at the top.
- **No comparison** of the result with the source.

## Key takeaways

- Plan in words, then code step by step.
- It must be possible to run a macro twice.
- Use VBA where Excel has nothing simpler.

## Homework

Choose a real task with at least four steps. Hand in the plan in plain words, the code, and one sentence on how you checked the result.
--- quiz
Q easy: What should you do before writing the code for a bigger task?
+ Write the steps in plain words
- Choose a colour for the button
- Switch off the screen
- Delete old sheets
> Each step then becomes a few lines of code.
Q easy: What does `Application.ScreenUpdating = False` do?
+ It stops drawing every step, so the macro is faster
- It switches off the monitor
- It hides the workbook for ever
- It stops the macro
> Set it to True again at the end.
Q medium: A macro makes new sheets. The second run stops, because a sheet with this name exists. What was forgotten?
+ To check whether the sheet is there already
- To save the file
- To sort the list
- To protect the sheet
> A good macro can be run twice.
Q medium: Where does `Worksheet_Change` belong?
+ In the code window of the sheet
- In a normal module
- In a cell
- In the Name Manager
> Only there does Excel find it.
Q medium: Which task is better done with Power Query than with VBA?
+ Cleaning a new export every month
- Saving four sheets as PDFs
- Showing a message
- Adding a button
> Its steps are easier to see and to maintain.
Q hard: Why is `EnableEvents` set to False inside `Worksheet_Change`?
+ Otherwise writing a cell would start the event again
- To make the file smaller
- Because events are not allowed
- To hide the change from the user
> The macro would call itself again and again.
Q hard: After splitting, the branch sheets add up to 118,000, but the list has 126,000. What do you do?
+ Look for rows with a branch that the macro does not know
- Change the total by hand
- Run the macro faster
- Ignore the difference
> A new or misspelt branch name is the most likely reason.
Q medium tf: The file name `Report-2026-06-30.pdf` sorts correctly by date in a folder.
+ True
> Year, month and day stand in the right order.
