=== 1.1 Introduction to Microsoft Excel
minutes: 40
obj: Explain what Excel is and name four jobs it is used for
obj: Tell the difference between a workbook, a worksheet and a cell
obj: Open, change and save a workbook
obj: See how a total updates by itself when a number changes
## What Excel is for

Think of a shop owner with a notebook. Every evening she writes the day's sales and adds them with a calculator. If one number was wrong, she must add everything again.

Excel is that notebook with the calculator built in. You type the numbers once, tell Excel how they are connected, and it keeps every total correct when something changes.

**Before you start:** you need Excel 365 on a computer, or the free Excel for the web in a browser with a Microsoft account. No experience is needed.

People use Excel for four main jobs:

| Job | Example |
|---|---|
| **Record** | A list of students, orders or expenses |
| **Calculate** | Totals, GST, percentages, salaries |
| **Analyse** | Which product sells best? Which month was weak? |
| **Present** | Charts, reports and dashboards for a manager |

## Important words

| Word | Meaning |
|---|---|
| **Workbook** | The whole Excel file, such as `Sales.xlsx` |
| **Worksheet** (sheet) | One page inside the workbook, shown as a tab at the bottom |
| **Cell** | One box in the grid. It holds one piece of data |
| **Cell address** | The cell's name: column letter, then row number, such as `B3` |
| **Formula** | An instruction that starts with `=` and gives a result |

![A small shop sheet. Cell D7 is selected and the formula bar shows its formula](/course-img/excel/1-1-total.svg)

In the picture, cell `D7` shows 8,850, but what is stored there is the formula `=SUM(D2:D6)`. You see the **result** in the cell and the **formula** in the bar above the grid. This one idea is the heart of Excel.

:::note Which Excel do I have?
This course uses **Excel 365** (the subscription version), which gets new features regularly. Excel 2024, 2021 and 2019 are bought once and keep the features they came with. Everything in Unit 1 works in all of them. Later lessons tell you when a function needs a newer version.
:::

## Step by step: your first look at a live sheet

1. Download the [Unit 1 practice workbook](/course-files/excel/unit-1-practice.xlsx) and open it. If a yellow **Protected View** bar appears, choose **Enable Editing**.
2. Click the sheet tab **1.1 Explore** at the bottom.
3. Click cell `D7`. Look at the formula bar: `=SUM(D2:D6)`.
4. Click `B3`, the quantity of pens. Type `150` and press **Enter**.
5. Look at `D3` and `D7`. Both changed, and you did no arithmetic.
6. Press **Ctrl + Z** to undo. The quantity goes back to 120.
7. Choose **File → Save As**, pick a folder, name the file `Excel Unit 1 - your name` and save.

:::answer What should D3 and D7 show after step 4?
`D3` becomes 150 × 10 = 1,500 and `D7` becomes 9,150. The total rose by 300, because 30 more pens at ₹10 were sold.
:::

## Where this is used

A college fee office keeps one row for each student: name, course, fee, paid. A formula works out the balance. When a payment arrives, the clerk types one number. The balance, the class total and the pending amount all update. With paper, the same change means three corrections and three chances to make a mistake.

## Guided practice

Use the **1.1 Explore** sheet.

1. Change the price of a Calculator (`C5`) from 550 to 600.
2. Before you look, work out the new amount yourself: 6 × 600.
3. Check `D5` and `D7`.

:::answer Check your work
`D5` is 3,600 (it was 3,300), and `D7` is 9,150 (it was 8,850).
:::

## Independent practice

1. Undo your changes, so `D7` shows 8,850 again.
2. The shop returns 5 Geometry boxes, so the quantity is 10. What is the new total?
3. Click five different cells. For each one, say whether it holds text, a number or a formula.

:::answer Check your work
The Geometry box amount falls from 1,800 to 1,200, so the total is 8,250. Column A holds text, B and C hold numbers, and D holds formulas.
:::

## Common mistakes

- **Typing over a formula.** If you type 8850 into `D7`, the formula is gone and the total stops updating. Look at the formula bar before you type.
- **Using a calculator and typing the answer.** Let Excel do the arithmetic, so that the answer stays correct tomorrow.
- **Editing in Protected View.** Nothing will change until you choose Enable Editing.

## Key takeaways

- A workbook is the file, a worksheet is a page, and a cell is a box with an address.
- The cell shows the result; the formula bar shows what is really stored.
- Change an input and every formula that depends on it updates.

## Homework

Write down three jobs from your own life or work that Excel could help with. For one of them, make a new workbook with four column headings and five rows of data. Save it as `Lesson 1-1 Homework.xlsx`. You will add formulas to it in lesson 1.8.
--- quiz
Q easy: What is a workbook in Excel?
+ The whole Excel file, which can hold many worksheets
- One page of rows and columns
- One box in the grid
- A list of formulas
> The workbook is the file. Each page inside it is a worksheet, and each box is a cell.
Q easy: What does the cell address `C5` mean?
+ Column C, row 5
- Row C, column 5
- The fifth worksheet
- The 5th cell that was typed
> The letter is the column and the number is the row.
Q easy tf: A cell can show a number while the thing stored in it is a formula.
+ True
> The cell shows the result, and the formula bar shows the formula.
Q medium: Cell `D7` contains `=SUM(D2:D6)`. You change a number in `D4`. What happens to `D7`?
+ It updates by itself
- It stays the same until you save
- It shows an error
- You must type the total again
> Excel recalculates every formula that depends on a changed cell.
Q medium: A sheet shows 8,850 in `D7`. Which is the best way to find out whether it is a typed number or a formula?
+ Click the cell and look at the formula bar
- Make the column wider
- Check the colour of the number
- Save the file and open it again
> The formula bar shows what is stored in the selected cell.
Q medium tf: Excel 2019 receives every new function that is added to Excel 365.
+ False
> Excel 365 gets new features regularly. Versions that are bought once keep the features they came with.
Q easy: You download a workbook and typing does nothing. A yellow bar is shown at the top. What should you do?
+ Choose Enable Editing, if you trust the file
- Delete the file
- Type more slowly
- Make a new worksheet
> Downloaded files open in Protected View, which is read-only until you enable editing.
Q hard: A clerk adds a column of fees on a calculator and types the answer in the total cell. What is the main problem with this?
+ The total will be wrong as soon as any fee changes
- Excel cannot store typed numbers
- The number will turn into text
- The file cannot be saved
> A typed total is only a picture of one moment. A formula stays correct when the data changes.
=== 1.2 Excel Interface and Navigation
minutes: 45
obj: Name the main parts of the Excel window
obj: Find commands on the ribbon and with Search
obj: Move around a large sheet with the keyboard
obj: Use the Name Box, zoom and the status bar
## Why this lesson matters

A real sheet can have thousands of rows. If you scroll with the mouse, finding the last order may take a minute. With one shortcut it takes a second. People who look fast in Excel are mostly people who know how to move.

**Before you start:** finish lesson 1.1, and open the [Unit 1 practice workbook](/course-files/excel/unit-1-practice.xlsx).

## The parts of the window

![The Excel window with its parts numbered](/course-img/excel/1-2-window.svg)

| No. | Part | What it does |
|---|---|---|
| 1 | **Quick Access Toolbar** | Small buttons you use all the time, such as Save and Undo |
| 2 | **Ribbon tabs** | Home, Insert, Formulas, Data… Each tab shows its own commands |
| 3 | **Ribbon** | The commands of the open tab, in named groups such as Font and Number |
| 4 | **Name Box** | Shows the address of the selected cell. You can also type an address here |
| 5 | **Formula bar** | Shows, and lets you edit, what is stored in the cell |
| 6 | **Column letters and row numbers** | Together they give each cell its address |
| 7 | **Active cell** | The cell with the thick border. Your typing goes here |
| 8 | **Sheet tabs** | One tab for each worksheet |
| 9 | **Status bar** | Quick facts about the selected cells, and the zoom slider |

:::tip Can't find a command?
Press **Alt + Q** and type what you want, such as "freeze". Excel shows the command and runs it. To make more room, press **Ctrl + F1** to hide or show the ribbon.
:::

## How big is a sheet?

One worksheet has **1,048,576 rows** and **16,384 columns**. The last column is `XFD`. After `Z` the letters go on with `AA`, `AB`, `AC` and so on. Microsoft keeps the full list in [Excel specifications and limits](https://support.microsoft.com/en-us/excel/excel-specifications-and-limits).

## Shortcuts worth learning first

| Keys | What happens |
|---|---|
| **Arrow keys** | One cell in that direction |
| **Enter** / **Tab** | One cell down / one cell right |
| **Ctrl + Home** | Cell `A1` |
| **Ctrl + End** | The last used cell of the sheet |
| **Ctrl + arrow** | The edge of the data in that direction |
| **Ctrl + Shift + arrow** | Selects everything up to that edge |
| **Ctrl + Page Down / Page Up** | Next / previous worksheet |
| **Ctrl + F** | Find a word or number |

On a Mac, most of these use **Command** instead of Ctrl. On a small laptop you may need the **Fn** key for Home, End and Page Down.

## Step by step: travel through 250 orders

1. Open the sheet **1.2 Navigate**. It has a heading row and 250 orders.
2. Press **Ctrl + Home** to go to `A1`.
3. Press **Ctrl + ↓**. You land on `A251`, the last order.
4. Press **Ctrl + →**. You land on `F251`, the last column.
5. Click in the **Name Box**, type `D137` and press **Enter**.
6. Click the letter **F** above the Amount column to select the whole column.
7. Look at the **status bar**: Average, Count and Sum appear, with no formula at all.

:::note Why Count shows 251
There are 250 orders, but Count includes the heading "Amount" too, because it counts all cells that are not empty. Right-click the status bar and tick **Numerical Count** to count only numbers. It shows 250.
:::

## Where this is used

An accountant gets a file from the bank with 4,000 lines and is asked, "How much went out in total, and what was the last entry?" **Ctrl + ↓** shows the last entry. One click on the column letter shows the sum. The question is answered before anyone builds a report.

## Guided practice

On **1.2 Navigate**:

1. Go to `C80` with the Name Box. Which city is it?
2. Press **Ctrl + F** and find order `ORD-1200`. Which row is it in?
3. Select only the amounts, `F2:F251`, without scrolling.

:::hint Help with step 3
Click `F2`, then press **Ctrl + Shift + ↓**.
:::

:::answer Check your work
The answers to 1 and 2 are on the sheet **1.2 Navigate** of the [Unit 1 solutions workbook](/course-files/excel/unit-1-solutions.xlsx). In step 3 the status bar shows Count 250, because the heading is not selected.
:::

## Independent practice

1. Find the largest and smallest amount with the status bar only. (Right-click it and tick Minimum and Maximum.)
2. Go to the last column of the whole worksheet on an empty sheet. What is its letter?
3. Add **Freeze Panes** to the Quick Access Toolbar: right-click the command on the **View** tab and choose **Add to Quick Access Toolbar**.

## Common mistakes

- **Ctrl + ↓ stops too early.** It stops at the first empty cell. That usually means a value is missing there, which is useful to know.
- **Typing in the wrong place.** Check the Name Box before you type.
- **Thinking data is lost.** If rows seem to be missing, press **Ctrl + Home** first. You have often only scrolled away.

## Key takeaways

- The Name Box says where you are, and the formula bar says what is stored there.
- Ctrl with an arrow key jumps to the edge of the data. Add Shift to select on the way.
- The status bar gives Sum, Average and Count without a formula.

## Homework

Practise the eight shortcuts in the table on the **1.2 Navigate** sheet until you can do them without looking. Then time yourself: go from `A1` to the last order, back to `A1`, and to `D137`. Write down your time and try to beat it tomorrow.
--- quiz
Q easy: Which part of the window shows the address of the selected cell?
+ The Name Box
- The status bar
- The ribbon
- The sheet tab
> The Name Box is on the left of the formula bar.
Q easy: Which keys take you straight to cell `A1`?
+ Ctrl + Home
- Ctrl + End
- Ctrl + A
- Alt + Q
> Ctrl + Home goes to `A1`. Ctrl + End goes to the last used cell.
Q medium: Your data fills `A1:F251` with no gaps, and `A1` is selected. You press Ctrl + ↓. Where do you land?
+ `A251`
- `A2`
- `F251`
- `A1048576`
> Ctrl with an arrow jumps to the last filled cell in that direction.
Q medium: You press Ctrl + ↓ in a list of 500 names, but it stops at row 212. What does this most likely tell you?
+ Cell 213 in that column is empty
- The sheet is full
- The file is damaged
- Row 212 holds a formula
> The jump stops at the edge of the filled cells, so there is a gap below.
Q easy tf: You need to write a formula to see the sum of some selected numbers.
+ False
> The status bar shows the sum of the selected cells.
Q medium: What is the last column of an Excel worksheet?
+ `XFD`
- `ZZ`
- `IV`
- `ZZZ`
> A worksheet has 16,384 columns, and the last is `XFD`.
Q easy: Which part shows the formula stored in the active cell?
+ The formula bar
- The Name Box
- The zoom slider
- The Quick Access Toolbar
> The formula bar shows and edits the content of the active cell.
Q hard: You select a whole column with a heading and 250 numbers. The status bar shows Count: 251. Why?
+ Count includes the heading, because it counts every cell that is not empty
- One number is counted twice
- Excel adds one for the total
- An empty row is counted
> Count counts all filled cells. Numerical Count counts only the numbers.
Q medium tf: Ctrl + Page Down moves to the next worksheet.
+ True
> Ctrl + Page Down goes to the next sheet and Ctrl + Page Up to the previous one.
=== 1.3 Workbook and Worksheet Management
minutes: 40
obj: Create, save and reopen workbooks
obj: Choose the right file type for the job
obj: Add, rename, move, copy and delete worksheets
obj: Give files and sheets names that others understand
## Why organising comes first

Most trouble with Excel files at work is not about formulas. It is about files called `Final_new2.xlsx`, sheets called `Sheet7`, and work that was never saved. Ten minutes of good habits prevents most of it.

**Before you start:** finish lessons 1.1 and 1.2.

![One workbook file holds several worksheets](/course-img/excel/1-3-workbook.svg)

## Creating and saving

- **New workbook:** press **Ctrl + N**, or choose File → New.
- **Save:** press **Ctrl + S**. The first time, Excel asks for a name and a place.
- **Save As:** press **F12** (File → Save a Copy for cloud files) to keep a second version under a new name.
- **AutoSave:** the switch at the top left saves all the time, but only for files on **OneDrive or SharePoint**. A file on your own disk still needs **Ctrl + S**.

:::warning AutoSave works in both directions
With AutoSave on, your mistakes are saved too. If you want to try something risky in a cloud file, make a copy first. You can also go back with **File → Info → Version History**.
:::

## File types

| Type | Use it when | Be careful |
|---|---|---|
| **.xlsx** Excel Workbook | Almost always | Cannot store macros |
| **.xlsm** Macro-Enabled | The file has macros (Unit 6) | Open only from people you trust |
| **.csv** | Another program needs plain data | Keeps **one sheet, values only**: no formulas, colours or widths |
| **.pdf** | Others should read, not edit | Cannot be calculated any more |
| **.xls** | An old system asks for it | Only 65,536 rows |

## Working with sheets

| Task | How |
|---|---|
| Add a sheet | Click **+** beside the tabs, or **Shift + F11** |
| Rename | Double-click the tab, type, press **Enter** |
| Move | Drag the tab left or right |
| Copy | Hold **Ctrl** while you drag the tab |
| Colour the tab | Right-click → Tab Color |
| Delete | Right-click → Delete |

A sheet name can have up to 31 characters. It cannot contain `\ / ? * [ ] :`.

:::warning Deleting a sheet cannot be undone
**Ctrl + Z** does not bring a deleted sheet back. If you are not sure, hide the sheet instead (right-click → Hide), or save a copy first.
:::

## Step by step: build a family budget file

1. Press **Ctrl + N** for a new workbook.
2. Double-click `Sheet1` and rename it `April`.
3. In `A1:B1` type `Item` and `Amount`. In `A2:A5` type `Rent`, `Food`, `Travel`, `Phone`.
4. Hold **Ctrl** and drag the `April` tab to the right. A copy called `April (2)` appears. Rename it `May`.
5. Make `June` in the same way. The headings are already there, and that is why copying beats starting again.
6. Add a new sheet, name it `Notes`, and drag it to the first place.
7. Save the file as `Family-Budget-2026.xlsx`.

## Names that work

| Weak name | Better name | Why |
|---|---|---|
| `Book1.xlsx` | `Sales-Report-2026-04.xlsx` | Says what and when |
| `final final.xlsx` | `Sales-Report-2026-04-v2.xlsx` | Shows the version |
| `Sheet3` | `Vijayawada` | Says what is inside |

Writing the date as year-month (`2026-04`) keeps files in time order when a folder is sorted by name.

## Where this is used

A coaching centre keeps one workbook for each batch, with the sheets `Students`, `Attendance`, `Marks` and `Fees`. A new teacher can open any batch file and find everything in the same place. Same structure, same names, no training needed.

## Guided practice

In your budget file:

1. Colour the `Notes` tab grey and the three month tabs blue.
2. Copy `June` to make `July`, then move it after `June`.
3. Hide `Notes`, then bring it back (right-click any tab → Unhide).

## Independent practice

1. Save the workbook as **CSV** with the name `april-test.csv` while `April` is the open sheet. Read the message Excel shows.
2. Close the file and open `april-test.csv`. What is missing?
3. Which file would you send to a manager who must not change the numbers?

:::answer Check your work
Only the April sheet is in the CSV. The other sheets, the tab colours and all formatting are gone. For a manager who should only read, send a PDF (File → Export).
:::

## Common mistakes

- **Saving as CSV and losing the other sheets.** Always save the .xlsx first.
- **Closing and choosing "Don't Save".** If it happens, look in File → Info → Manage Workbook for a recovered version.
- **Making a new file for every month.** One workbook with twelve sheets, or later one long table, is easier to add up.

## Key takeaways

- Use .xlsx unless you have a reason not to. CSV keeps one sheet of plain values.
- AutoSave needs OneDrive or SharePoint. Everything else needs Ctrl + S.
- Copy a prepared sheet instead of building it again, and give every sheet a real name.

## Homework

Make a workbook called `My-Studies-2026.xlsx` with the sheets `Timetable`, `Subjects` and `Exam dates`. Fill in each one with your own information, colour the tabs, and put the sheet you use most in the first place.
--- quiz
Q easy: Which file type should you use for normal Excel work without macros?
+ .xlsx
- .csv
- .pdf
- .xls
> .xlsx keeps sheets, formulas and formatting. CSV keeps only the values of one sheet.
Q medium: A workbook has four sheets with formulas and colours. You save it as CSV and send only that file. What does the other person get?
+ The values of one sheet only
- All four sheets without colours
- All four sheets with formulas
- One sheet with formulas and colours
> CSV is plain text. It holds the values of the active sheet and nothing else.
Q easy: How do you rename a worksheet?
+ Double-click its tab and type the new name
- Type the name in cell `A1`
- Use Save As
- Type it in the Name Box
> You can also right-click the tab and choose Rename.
Q medium tf: You can bring back a deleted worksheet with Ctrl + Z.
+ False
> Deleting a sheet cannot be undone, so hide it or keep a copy if you are not sure.
Q medium: AutoSave is switched on. Where must the file be?
+ On OneDrive or SharePoint
- On the desktop
- On a USB stick
- Anywhere, if the file is .xlsx
> AutoSave works for cloud files. Files on your own disk need Ctrl + S.
Q medium: What is the fastest way to make a May sheet with the same headings as April?
+ Hold Ctrl and drag the April tab
- Type all the headings again
- Drag the April tab without any key
- Save the file as CSV
> Ctrl with dragging copies the sheet. Dragging without Ctrl only moves it.
Q hard: Which worksheet name will Excel refuse?
+ `Sales 2025/26`
- `Sales 2025-26`
- `Sales (April)`
- `Sales_April`
> A sheet name cannot contain `/`. It also cannot contain `\ ? * [ ] :`.
Q hard: Which set of file names sorts in the correct time order in a folder?
+ `Report-2026-02`, `Report-2026-11`, `Report-2027-01`
- `Report-Feb-2026`, `Report-Nov-2026`, `Report-Jan-2027`
- `Report-02-2026`, `Report-11-2026`, `Report-01-2027`
- `Feb Report`, `Nov Report`, `Jan Report`
> With the year first and the month as two digits, order by name is also order by time.
=== 1.4 Rows, Columns, Cells and Ranges
minutes: 45
obj: Write and read the address of a range
obj: Select cells, ranges, rows and columns quickly
obj: Insert, delete, resize and hide rows and columns
obj: Explain the difference between deleting and clearing
## From one cell to many

You rarely work with one cell. You format a heading row, add a column of numbers, or delete ten old orders. To do that, you must be able to tell Excel **which cells** you mean. A group of cells is called a **range**.

**Before you start:** finish lesson 1.2, and open the sheet **1.4 Ranges** in the [Unit 1 practice workbook](/course-files/excel/unit-1-practice.xlsx).

![The range B2:F7 is selected on an attendance sheet](/course-img/excel/1-4-range.svg)

## Reading a range address

`B2:F7` means "from `B2` to `F7`": the top-left cell, a colon, and the bottom-right cell. It covers 5 columns (B, C, D, E, F) and 6 rows (2 to 7), so it has 5 × 6 = **30 cells**.

| Address | Means |
|---|---|
| `B2` | One cell |
| `B2:B7` | Part of a column: 6 cells |
| `B2:F2` | Part of a row: 5 cells |
| `B2:F7` | A block: 30 cells |
| `B:B` | The whole column B |
| `2:2` | The whole row 2 |
| `B2:B7,D2:D7` | Two separate ranges |

:::tip Counting rows
Rows 2 to 7 are 6 rows, not 5. Subtract and **add 1**: 7 − 2 + 1 = 6.
:::

## Selecting

| To select | Do this |
|---|---|
| A block | Drag, or click the first cell and **Shift + click** the last |
| A whole column or row | Click its letter or number |
| Separate cells | Hold **Ctrl** and click each one |
| The whole block of data | Click inside it and press **Ctrl + A** |
| From here to the end | **Ctrl + Shift + arrow** |

## Changing rows and columns

- **Insert:** right-click a row number or column letter → Insert. The new **row** comes **above**, and the new **column** comes to the **left**. Keyboard: select the row, then **Ctrl + +**.
- **Delete:** right-click → Delete, or **Ctrl + -**.
- **Insert three rows:** select three row numbers first, then Insert.
- **Fit the width:** double-click the line between two column letters. The column becomes as wide as its longest entry.
- **Hide:** right-click → Hide. To show it again, select the columns on both sides, right-click → Unhide.

:::warning Delete is not the same as Clear
The **Delete key** empties the cells but leaves them where they are. The **Delete command** (Ctrl + -) removes the cells, and the cells around them move to fill the gap. Emptying with the Delete key also keeps the colours and number formats. To remove everything, use Home → Clear → Clear All.
:::

## What does ##### mean?

It is not an error in your data. The column is too narrow to show the number or date. Make the column wider and the value appears.

## Step by step: update an attendance sheet

The sheet **1.4 Ranges** has six students in rows 2 to 7 and the days Mon to Fri in columns B to F. `P` means present and `A` means absent.

1. Drag from `B2` to `F7`. While you hold the mouse button, the Name Box shows `6R x 5C`: 6 rows and 5 columns.
2. Right-click row number **4** → **Insert**. An empty row 4 appears, and the old row 4 moves to row 5.
3. Type `Farhan` in `A4`, then `P` for each day.
4. Double-click the line between the letters **A** and **B** to fit the names.
5. Right-click the letter **F** → **Hide**. Friday is hidden, not deleted: the letters now go from E to G.
6. Select columns E and G, right-click → **Unhide**.

## Where this is used

An HR assistant gets a staff list with 14 columns, but the manager needs only name, department and joining date. She hides the other 11 columns and prints. Nothing is lost, and next month she can use the same file again.

## Guided practice

1. How many cells are in `C3:E10`? Work it out first, then select it and check the Name Box.
2. Select `A1:A7` and `F1:F7` together.
3. Insert two empty columns to the left of column B in one step, then undo.

:::answer Check your work
`C3:E10` has 3 columns and 8 rows, so 24 cells. For step 2, drag over the first range, hold **Ctrl**, and drag over the second. For step 3, select the letters B and C together, then right-click → Insert.
:::

## Independent practice

1. Add a column for Saturday after Friday, with the heading `Sat`.
2. The student in the last row has left. Remove the row so that no gap stays.
3. Swap Tuesday and Wednesday: select the letter C, **Ctrl + X**, then right-click the letter E → **Insert Cut Cells**.

:::answer Check your work
The headings read Mon, Wed, Tue, Thu, Fri, Sat. Insert Cut Cells moves the column without writing over another one. A normal paste would replace what is there.
:::

## Common mistakes

- **Deleting a whole row to remove one value.** Everything else in that row goes too, including data far to the right that you cannot see.
- **Leaving empty rows inside data.** Sorting, filtering and Ctrl + arrow all stop at the gap.
- **Hiding instead of deleting private data.** Anyone can unhide it. Remove private data before you send a file.

## Key takeaways

- A range is written as top-left cell, colon, bottom-right cell.
- Shift extends a selection; Ctrl adds separate cells.
- The Delete key empties cells. The Delete command removes them and moves the rest.

## Homework

Make a timetable for your week: days across the top, time slots down the side. Fit all the column widths. Then insert a new time slot in the middle, hide the weekend, and write down the range address of the part that shows only Monday to Wednesday.
--- quiz
Q easy: How many cells are in the range `B2:F7`?
+ 30
- 25
- 20
- 12
> There are 5 columns and 6 rows: 5 × 6 = 30.
Q easy: You insert a new row at row 4. What happens to the old row 4?
+ It moves down to row 5
- It is deleted
- It moves up to row 3
- It is hidden
> New rows come above the selected row, so everything below moves down.
Q medium: A column shows `#####` instead of a date. What should you do?
+ Make the column wider
- Type the date again
- Delete the column
- Change the font colour
> `#####` means that the column is too narrow for the value.
Q medium: You select `C3:C5` and press the Delete key. What happens?
+ The cells become empty, and nothing moves
- The cells below move up
- Rows 3 to 5 are removed
- Column C is removed
> The Delete key clears the contents. The Delete command (Ctrl + -) removes cells and moves the others.
Q medium: Which address means two separate ranges?
+ `A1:A7,F1:F7`
- `A1:F7`
- `A1-F7`
- `A:F`
> A comma joins separate ranges. A colon means everything in between.
Q easy tf: Hidden columns are removed from the workbook.
+ False
> They are still there and anyone can unhide them.
Q medium: What happens when you double-click the line between two column letters?
+ The column on the left becomes as wide as its longest entry
- The column is deleted
- Both columns are hidden
- A new column appears
> This is called AutoFit.
Q hard: How many cells are in `C3:E10`?
+ 24
- 14
- 21
- 16
> Columns C to E are 3, and rows 3 to 10 are 10 − 3 + 1 = 8. So 3 × 8 = 24.
Q hard: You want three new empty rows above row 6 in one step. What do you select first?
+ Rows 6 to 8
- Row 6 only
- Rows 3 to 5
- Cell `A6`
> Excel inserts as many rows as you select, above the first one.
=== 1.5 Data Entry and Editing
minutes: 45
obj: Enter text, numbers, dates and percentages correctly
obj: Tell from its alignment how Excel has understood an entry
obj: Edit, copy, move and undo safely
obj: Fill series with AutoFill
## Good data starts at the keyboard

Excel looks at everything you type and decides what it is: text, a number, a date. If it decides wrongly, your formulas go wrong later, and the reason is hard to see. This lesson shows you how to type so that Excel understands you the first time.

**Before you start:** finish lesson 1.4, and open the sheet **1.5 Entry** in the [Unit 1 practice workbook](/course-files/excel/unit-1-practice.xlsx).

## What Excel does with your typing

| You type | Excel stores | Where it sits |
|---|---|---|
| `Notebook` | Text | Left |
| `450` | Number | Right |
| `15-Apr-2026` | A date (really a number) | Right |
| `18%` | The number 0.18, shown as 18% | Right |
| `450 rupees` | **Text**: it cannot be added up | Left |
| `=5*20` | A formula, showing 100 | Right |

:::tip Alignment is a clue
In a new cell, **numbers and dates sit on the right, text sits on the left**. If a number sits on the left, Excel probably thinks it is text. This stops being a clue once somebody has set the alignment by hand.
:::

## Dates are numbers

Excel counts days. Day 1 is 1 January 1900, and 15 April 2026 is day 46,127. That is why you can subtract two dates to get the days between them. Type dates with the month as a word, such as `15-Apr-2026`. Then nobody can mix up day and month: `04/05/2026` is 4 May in India but April 5 in the USA, depending on the computer's region setting.

## Numbers that are not really numbers

Phone numbers, PIN codes, roll numbers and account numbers are **labels**. You never add them up. Typed as numbers, `0085` becomes `85`, and a 16-digit number loses its last digit, because Excel keeps only 15 digits.

Select the cells first and set Home → Number → **Text**, or type an apostrophe in front: `'0085`. The apostrophe does not show in the cell.

## Editing without starting again

| Action | Keys |
|---|---|
| Edit inside the cell | **F2**, or double-click |
| Cancel what you are typing | **Esc** |
| New line inside a cell | **Alt + Enter** |
| Undo / Redo | **Ctrl + Z** / **Ctrl + Y** |
| Copy / Cut / Paste | **Ctrl + C** / **X** / **V** |
| Paste only the values | **Ctrl + Shift + V** (Excel 365) |
| Copy the cell above | **Ctrl + D** |
| Same entry in all selected cells | Type it, then **Ctrl + Enter** |
| Today's date | **Ctrl + ;** |

## AutoFill: let Excel continue the pattern

![Dragging the fill handle continues a series](/course-img/excel/1-5-autofill.svg)

The small square at the corner of the selected cell is the **fill handle**. Drag it, and Excel continues the pattern:

- `Mon` gives Tue, Wed, Thu…
- `Jan` gives Feb, Mar, Apr…
- `15-Apr-2026` gives the next days
- `Student 1` gives Student 2, Student 3…
- A **single number** such as `1` is only copied: 1, 1, 1. Select **two** cells, `1` and `2`, and drag: 3, 4, 5. With `5` and `10` you get 15, 20, 25.

**Double-click** the fill handle to fill down as far as the data beside it goes.

## Step by step: enter a class register

On the sheet **1.5 Entry** only the headings are ready: `Roll no`, `Name`, `Joined`, `Fee`, `Paid %`.

1. Select `A2:A6` and set the format to **Text** (Home → Number).
2. Type `001` in `A2`, then drag the fill handle to `A6`. You get 001 to 005.
3. Type five names in column B. Press **Enter** after each.
4. Type `1-Jun-2026` in `C2` and fill down to `C6`.
5. Select `D2:D6`, type `4500` and press **Ctrl + Enter**. All five cells are filled at once.
6. Type `50%` in `E2`.
7. Check the alignment: A and B sit left; C, D and E sit right.

:::note A small green triangle
Excel marks `001` with a green corner, because a number is stored as text. Here that is exactly what you want, so you can ignore it.
:::

## Where this is used

Think of an online shop that sends parcels to the USA, where many ZIP codes begin with 0, such as `02139` in Cambridge, Massachusetts. Typed as numbers, they all lose the first digit, and every address label is wrong. Setting one column to Text before typing prevents it.

## Guided practice

1. In an empty column, type `5` and `10` in two cells, select both and fill down to get 50.
2. Type `450 rupees` in one cell and `450` in the cell below. Select both. What Sum does the status bar show?
3. Correct one letter in a name without typing the whole name again.

:::answer Check your work
The series is 5, 10, 15 … 50 (10 cells). In step 2 no Sum is shown, because there is only one number; the status bar shows Count: 2. For step 3, use **F2**.
:::

## Independent practice

Type this list on a new sheet, with each value stored correctly: phone code `08816`, date of birth `4 May 2005`, height `162` cm, attendance `92%`. Give the units in the headings, not in the cells.

:::answer Check your work
Headings: `STD code`, `Date of birth`, `Height (cm)`, `Attendance`. The code is text (left) and keeps its 0. The other three sit on the right.
:::

## Common mistakes

- **Units inside the cell**, such as `50 kg`. Put `Weight (kg)` in the heading and only `50` in the cell.
- **Dates with dots**, such as `15.04.2026`. With most region settings Excel keeps this as text.
- **The same thing spelled in different ways**: `Hyd`, `Hyderabad`, `hyderabad `. A report will show them as different cities.
- **Pressing an arrow key while editing** in the middle of a formula. Press **Esc** and use **F2**.

## Key takeaways

- Numbers and dates go right, text goes left. Check the alignment after typing.
- Codes and phone numbers are labels: format the cells as Text first.
- Give AutoFill two numbers to show the step. One number is only copied.

## Homework

Record what you spend for seven days: date, item, category, amount. Fill the dates with AutoFill, use at most five category names, and spell each one the same way every time. Keep the file: you will use it in lessons 1.9 and 1.12.
--- quiz
Q easy: In a new cell, on which side does Excel place a number?
+ Right
- Left
- Centre
- It depends on the size of the number
> Numbers and dates sit on the right, and text sits on the left.
Q medium: You type `450 rupees` in a cell. What does Excel store?
+ Text that cannot be added up
- The number 450
- The number 450 with a currency format
- An error
> Letters turn the whole entry into text. Type 450 and use a currency format.
Q medium: You type `0085` in a normal cell and press Enter. What do you see?
+ `85`
- `0085`
- `#####`
- `8500`
> Excel reads a number and drops the zeros in front. Format the cell as Text first to keep them.
Q easy: Which key lets you edit a cell without typing everything again?
+ F2
- F4
- F12
- Esc
> F2 opens the cell for editing. Esc cancels.
Q medium: You type `1` in one cell and drag the fill handle down four cells. What do you get?
+ 1, 1, 1, 1
- 2, 3, 4, 5
- 1, 2, 4, 8
- Empty cells
> One number has no pattern, so it is copied. Select two numbers to show the step.
Q medium: Two cells hold `5` and `10`. You select both and fill down three more cells. What do you get?
+ 15, 20, 25
- 5, 10, 5
- 10, 10, 10
- 11, 12, 13
> The step between the two cells is 5, so the series goes on in steps of 5.
Q medium tf: Typing `18%` stores the number 0.18.
+ True
> A percentage is a number shown in another way: 18% = 18 ÷ 100 = 0.18.
Q hard: Why should a 16-digit card or account number be stored as text?
+ Excel keeps only 15 digits of a number, so the last digit would change
- Numbers can have only 10 digits
- Text takes less space
- Formulas work only with text
> After 15 digits Excel puts zeros. Such numbers are labels, so text is right.
Q easy tf: `15-Apr-2026` is safer to type than `04/05/2026`, because day and month cannot be mixed up.
+ True
> With the month as a word there is only one way to read the date.
=== 1.6 Formatting Worksheets
minutes: 45
obj: Use number, currency, percentage and date formats
obj: Format headings, borders, colours and alignment with a purpose
obj: Explain why a format changes the look but not the value
obj: Copy formats with Format Painter and clear them
## Formatting is for the reader

Formatting does not make numbers more correct. It makes them **easier to read**. A manager who opens your sheet should see in five seconds what it shows, where the totals are and what the units are.

**Before you start:** finish lesson 1.5, and open the sheet **1.6 Format** in the [Unit 1 practice workbook](/course-files/excel/unit-1-practice.xlsx).

![The same data before and after formatting](/course-img/excel/1-6-before-after.svg)

Both tables hold the same values. Only the second one can be read quickly.

## A format changes the look, not the value

Type `1234.567` in a cell and use different number formats:

| Format | You see | Stored value |
|---|---|---|
| General | 1234.567 | 1234.567 |
| Number, 2 decimals | 1234.57 | 1234.567 |
| Number, 0 decimals | 1235 | 1234.567 |
| Currency (₹) | ₹ 1,234.57 | 1234.567 |
| Percentage | 123456.70% | 1234.567 |

:::key The value underneath stays the same
Formulas always use the stored value. That is why 0.4 + 0.4 can look like "0 + 0 = 1" when all three cells show no decimals. To really change the number, use the `ROUND` function (lesson 1.9).
:::

:::warning Percent on a full number
If a cell already holds `18` and you press the **%** button, you get `1800%`, because 18 means 1800 per hundred. Type `18%` straight away, or type `0.18` and then press %.
:::

## The tools you will use most

| Goal | Where | Keys |
|---|---|---|
| Bold | Home → Font | **Ctrl + B** |
| All format settings | Home → Number, small arrow | **Ctrl + 1** |
| More or fewer decimals | Home → Number | |
| Thousands separator | Home → Number → **,** | |
| Long headings on two lines | Home → **Wrap Text** | |
| Copy a format | Home → **Format Painter** | Double-click it to use it many times |
| Remove all formatting | Home → Clear → **Clear Formats** | |

Commas follow your computer's region: with the English (India) setting you see `12,34,567`, and with English (US) `1,234,567`. The value is the same.

## Five rules for a clean table

1. **Headings stand out:** bold, a light fill, and a line below.
2. **Numbers right, text left**, and each heading sits on the same side as its data.
3. **The same number of decimals** in one column.
4. **Units in the heading:** `Sales (₹)`, not a ₹ in every cell.
5. **At most two colours.** Colour should mean something, for example "this is the total".

## Step by step: from raw to readable

The sheet **1.6 Format** has sales of four branches for two quarters, without any formatting.

1. Select `A1:D1`. Press **Ctrl + B**, choose a dark blue fill and white text.
2. Select `B1:D1` and align right, so that the headings sit above their numbers.
3. Select `B2:D6`. Click the **,** button, then click **Decrease Decimal** twice.
4. Select `A6:D6`, the Total row. Make it bold and add **Top Border** (Home → Borders).
5. Select columns A to D and double-click a line between two letters to fit all widths.
6. On the **View** tab, untick **Gridlines**. Your own lines now stand out.

## Merge & Center: use it carefully

A title above a table looks good when it is centred, but **merged cells** cause trouble: sorting stops working and selecting a column becomes difficult. Use this instead: type the title in the first cell, select across the table, press **Ctrl + 1** → Alignment → Horizontal → **Center Across Selection**. It looks the same, and no cells are merged.

## Where this is used

A finance team sends a weekly report to directors who read it on a phone. Amounts are shown in lakhs with one decimal, totals are bold, and only missed targets are red. The directors look for red and nothing else. That works only because colour is used for one purpose.

## Guided practice

1. Type `0.075` and show it as `7.5%`.
2. Copy the format of `A1` to another heading with Format Painter.
3. Show `15-Apr-2026` as `Wednesday, 15 April 2026`.

:::answer Check your work
1: press the % button, then Increase Decimal once. 3: press **Ctrl + 1** → Date → choose the long date. The stored value does not change.
:::

## Independent practice

Format the expense list from your lesson 1.5 homework with the five rules. Then ask somebody to look at it for five seconds and tell you what it shows.

## Common mistakes

- **Colouring everything.** If everything is highlighted, nothing is.
- **Hiding decimals and then "finding an error" in the total.** The total uses the full values.
- **Typing ₹ or commas by hand.** Type `1500` and let the format add the rest.
- **Centring numbers.** The digits no longer stand under each other, so big and small numbers are hard to compare.

## Key takeaways

- A format changes how a value looks. Formulas still use the stored value.
- Ctrl + 1 opens every format setting.
- Headings, alignment, decimals, units and little colour make a table readable.

## Homework

Find a table in a newspaper or on a website that is hard to read. Type it into Excel and format it with the five rules. Save both versions on two sheets named `Before` and `After`.
--- quiz
Q easy: A cell holds 1234.567 and is formatted to show no decimals. What value do formulas use?
+ 1234.567
- 1235
- 1234
- 1230
> Formatting changes only the look. The stored value stays 1234.567.
Q medium: A cell holds `18`. You click the % button. What do you see?
+ 1800%
- 18%
- 0.18%
- 1.8%
> 18 is the same as 1800 per hundred. Type `18%` or `0.18` instead.
Q easy: Which keys open the Format Cells window?
+ Ctrl + 1
- Ctrl + B
- Ctrl + F
- F2
> Ctrl + 1 opens all format settings: number, alignment, font, border and fill.
Q medium: Three cells show 0, 0 and 1, where the third adds the first two. The first two hold 0.4 each. Why does it look wrong?
+ The cells show rounded values, but the sum uses the stored ones
- The formula is wrong
- Excel cannot add decimals
- The cells hold text
> 0.4 + 0.4 = 0.8. Without decimals this shows as 1, and each 0.4 shows as 0.
Q easy: Which tool copies only the look of a cell to other cells?
+ Format Painter
- AutoFill
- Wrap Text
- Find & Select
> Double-click Format Painter to use it several times. Press Esc to stop.
Q medium: What is the main problem with merged cells inside a data table?
+ Sorting and selecting columns stop working properly
- The file cannot be saved
- Numbers turn into text
- The colours disappear
> Use Center Across Selection when you only want a centred title.
Q easy tf: You should type the ₹ sign and the commas by hand in every amount.
+ False
> Type the plain number and use a currency or comma format.
Q medium: Where is the best place for the unit ₹ in a long table of amounts?
+ In the column heading, such as `Sales (₹)`
- In a note below the table
- In every cell, typed by hand
- In the sheet name
> A unit in the heading keeps the numbers clean and easy to read.
Q hard tf: Setting 2 decimals on a price of 99.999 makes the stored value 100.00.
+ False
> The cell shows 100.00, but 99.999 is still stored. Use `ROUND` to change the value.
