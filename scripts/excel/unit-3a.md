=== 3.1 Data Types and Data Quality
minutes: 45
obj: Recognise text, numbers, dates, TRUE/FALSE and errors in a list
obj: Check a list for the six usual quality problems
obj: Write a short quality report before you analyse
## Wrong data, wrong decision

A perfect formula on bad data gives a precise and wrong answer. In real jobs, a large part of the work happens **before** the first chart: looking at the data, finding what is wrong, and deciding what to do.

**Before you start:** finish Unit 2. Download the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx) and open the sheet **3.1 Quality**.

![Six quality problems marked in an order list](/course-img/excel/3-1-quality.svg)

## What kind of data is it?

| Type | Side of the cell | Test |
|---|---|---|
| Number | Right | `=ISNUMBER(E2)` |
| Date | Right (it is a number) | `=ISNUMBER(B2)` |
| Text | Left | `=ISTEXT(C2)` |
| TRUE or FALSE | Centre | `=ISLOGICAL(F2)` |
| Error | Centre | `=ISERROR(F2)` |

One column should hold **one** type. A column of amounts with one text in it is the most common reason for a wrong total, because `SUM` skips the text and says nothing.

## Six questions for every list

1. **Complete?** Are values missing?
2. **Valid?** Is the type right, and is the value possible? A quantity of −2 is not.
3. **Consistent?** Is the same thing always written in the same way: `Hyderabad`, `hyderabad`?
4. **Unique?** Is each order in the list only once?
5. **Plausible?** 40 pieces, when all others are 1 to 6?
6. **Current?** From when is the data, and who made it?

## Checks that take one minute

| Check | Formula | Result |
|---|---|---|
| Filled cells | `=COUNTA(E2:E11)` | 10 |
| Numbers | `=COUNT(E2:E11)` | 9, so one amount is text |
| Real dates | `=COUNT(B2:B11)` | 9, so one date is text |
| Empty cells | `=COUNTBLANK(C2:C11)` | 1 |
| Impossible values | `=COUNTIF(D2:D11,"<=0")` | 1 |
| Latest date | `=MAX(B2:B11)` | 8 April **2062** |
| Numbers used twice | `=SUMPRODUCT(--(COUNTIF(A2:A11,A2:A11)>1))` | 2 rows |

`MIN` and `MAX` are the quickest test of all. A typing mistake is very often the smallest or largest value.

## Step by step: a quality report

1. Look at the list for 30 seconds **without** touching it. Write down what you notice.
2. Type a formula for each question into `I2:I10`.
3. Turn on the filter (**Ctrl + Shift + L**) and open the arrow at City. The list shows every spelling once.
4. Write down each problem with its row and what you will do.

:::answer The problems in this list
| Row | Problem | What to do |
|---|---|---|
| 4 | Date `03.04.2026` is text | Turn it into a date |
| 5 | `hyderabad` in small letters; amount is text | Correct both |
| 6 | City missing | Ask, or write Unknown |
| 7 | Quantity −2 | Ask: a return, or a typing mistake? |
| 9 | Q07 is used twice, for different orders | Probably Q08: ask |
| 10 | Year 2062 | Probably 2026: ask |
| 11 | 40 pieces for 2,000 | All others cost 450 to 500 each: ask |
:::

Notice how often the answer is **ask**. You are allowed to repair a spelling. You are not allowed to invent a value.

## Where this is used

An analyst reports that sales in one region fell by half. The manager is alarmed. Then it turns out that half of the amounts had been imported as text. Two minutes with `COUNT` and `COUNTA` would have shown it.

## Guided practice

1. What does `=SUM(E2:E11)` give, and what is the right total?
2. Work out the price of one piece for each row. Which row is different?

:::answer Check your work
1: 12,350. The text `2,500 ` is missing, so the right total is 14,850. 2: `=E2/D2`. Row 11 gives 50, and the others give 450 or 500. Row 5 works, because Excel turns the text into a number when you divide. Row 7 is −500.
:::

## Independent practice

Open the [customer database](/course-files/excel/customer-database.xlsx). Do not change anything. Write a quality report with at least five problems and the number of rows for each. You will clean this list in lesson 3.14.

## Common mistakes

- **Starting to repair at once**, before you know all the problems.
- **Working in the original.** Save a copy first.
- **Looking only at the first rows.** Problems are often in row 3,000. Use checks for the whole column.
- **Guessing.** Mark what you do not know, and ask.

## Key takeaways

- One column, one type. Compare `COUNT` with `COUNTA`.
- `MIN`, `MAX` and the filter list find most mistakes in a minute.
- Write down problems and decisions. Others must be able to follow them.

## Homework

Take a list from your own life with at least 30 rows, such as contacts, expenses or marks. Answer the six questions for it, with a formula where possible, and write a report of five lines.
--- quiz
Q easy: `COUNTA` gives 200 for a column of amounts and `COUNT` gives 197. What does this mean?
+ Three filled cells are not numbers
- Three cells are empty
- Three amounts are zero
- Three amounts are repeated
> `COUNTA` counts all filled cells, and `COUNT` only numbers.
Q easy: Which test tells you quickly whether a date has a wrong year?
+ `MIN` and `MAX` of the column
- `SUM` of the column
- `COUNTBLANK`
- The column width
> A wrong year is usually the earliest or the latest date.
Q medium: An amount is stored as text. What does `SUM` do?
+ It skips the amount without a warning
- It shows an error
- It adds the amount as usual
- It counts it as 1
> That is why the total can be wrong although nothing looks wrong.
Q medium: A quantity is missing in one order. What should you do first?
+ Ask, or mark it as missing
- Type 0
- Type the average
- Delete the order
> You may repair spelling, but you must not invent facts.
Q medium: The city column holds `Hyderabad`, `hyderabad ` and `Hyd`. Which quality question does this fail?
+ Consistent
- Unique
- Current
- Complete
> The same thing is written in different ways.
Q easy tf: A date that Excel understands is stored as a number.
+ True
> That is why `ISNUMBER` gives TRUE for a real date.
Q hard: Order Q07 is in the list twice, with different dates, cities and amounts. What is the most likely reason?
+ A wrong number was typed for another order
- The order was saved twice by accident
- The customer paid twice
- The list is sorted wrongly
> A real double entry would be the same in all columns.
Q hard: What does `=SUMPRODUCT(--(COUNTIF(A2:A11,A2:A11)>1))` count?
+ Rows whose value in A appears more than once
- Different values in A
- Empty cells in A
- Rows with an even number
> `COUNTIF` counts each value, and the rest counts how many of these results are above 1.
=== 3.2 Sorting and Filtering
minutes: 45
obj: Sort by one or more columns without mixing up rows
obj: Filter by text, numbers and dates
obj: Calculate only the visible rows with SUBTOTAL
## Put it in order, then ask

Sorting answers "Who is first?". Filtering answers "Which ones?". Both are done in seconds and need no formula. They are also the easiest way to ruin a list, if you do them wrongly.

**Before you start:** open the sheet **3.2 Sort Filter** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx). It has 12 employees.

![Sorting by department, then by salary](/course-img/excel/3-2-sort.svg)

## Sorting

- **One column:** click **one cell** in the column and choose Data → **A→Z** or **Z→A**. Excel finds the whole list and moves complete rows.
- **Several columns:** Data → **Sort**. Add levels: first Department A to Z, then Salary, largest to smallest.
- **Your own order:** months or sizes (S, M, L) are not alphabetical. In the Sort window choose Order → **Custom List**.

:::warning Do not select only one column
If you select only the salaries and sort, Excel asks "Expand the selection?". If you say no, only the salaries move, and every person gets the salary of somebody else. Undo at once.
:::

## Filtering

**Ctrl + Shift + L** switches the filter arrows on and off.

| Type of column | Useful filters |
|---|---|
| Text | Contains, begins with, tick boxes |
| Numbers | Greater than, between, Top 10, above average |
| Dates | This month, last quarter, before, after, by year |

Filters in two columns work **together**: IT in Department **and** more than 50,000 in Salary. A blue row number and a funnel in the heading tell you that a filter is on.

## Adding only what you see

`SUM` adds hidden rows too. `SUBTOTAL` does not add rows hidden by a filter:

| Formula | No filter | Filter: IT |
|---|---|---|
| `=SUM(E2:E13)` | 529,000 | 529,000 |
| `=SUBTOTAL(109,E2:E13)` | 529,000 | 218,000 |

The first number chooses the function: `109` sum, `101` average, `102` count of numbers, `104` largest, `105` smallest. The short numbers 9, 1, 2, 4 and 5 do the same, but they still include rows you have hidden **by hand**.

Put the formula **above** the list. Below it, a filter may hide it.

## Step by step: questions about the team

1. Sort by Salary, largest first. Who earns most?
2. Sort by Department, then by Salary, largest first.
3. Insert two empty rows above the list. The headings are now in row 3. In `E1` type `=SUBTOTAL(109,E4:E15)`.
4. Filter Department for IT and look at `E1`.
5. Add a second filter: Salary greater than 50,000. How many people are left?
6. Clear with Data → **Clear**. Everybody is back.

:::answer Check your work
1: Jyothi, 64,000. 2: Finance: Jyothi, Kiran. HR: Divya, Ganesh. IT: Harika, Bhavesh, Eswar, Lavanya. Sales: Fathima, Imran, Anitha, Charan. 4: 218,000. 5: three people, with 171,000 together.
:::

## Copy only the filtered rows

Select the filtered list, **Ctrl + C**, go to a new sheet, **Ctrl + V**. Excel copies only the visible rows. For rows hidden by hand, press **Alt + ;** first to select visible cells only.

:::note Results that stay up to date
A filter shows the result once. If the list changes often, use `=SORT(FILTER(…))` from lesson 2.12, or a pivot table (Unit 4).
:::

## Where this is used

A shop manager looks at 3,000 invoices every Monday. She filters "due before today" and "not paid", and sorts by amount. The five largest open invoices are on top, and she calls these customers first.

## Guided practice

1. How many people work in Hyderabad, and what do they earn together?
2. Who has been with the company longest?
3. Show everybody who joined in 2022 or later.

:::answer Check your work
1: Five people, 198,000. 2: Jyothi, since 15 May 2017. 3: Date filter → After → 31-Dec-2021. Six people: Charan, Eswar, Ganesh, Imran, Kiran and Lavanya.
:::

## Independent practice

1. Show the three highest salaries with a number filter.
2. Sort the cities in the order Pune, Hyderabad, Chennai with a custom list.

:::answer Check your work
1: Number Filters → Top 10 → change 10 to 3: Jyothi, Harika and Bhavesh. 2: Sort by City → Order → Custom List → type the three names → Add → OK.
:::

## Common mistakes

- **An empty row in the list.** Excel sorts only the part above it.
- **Sorting numbers stored as text:** 1, 10, 2, 20. Turn them into numbers first.
- **Forgetting a filter that is still on.** Data seems to be missing. Look for blue row numbers.
- **No way back.** Before sorting, add a column with 1, 2, 3… so that you can restore the old order.

## Key takeaways

- Click one cell and sort; never sort a single selected column.
- Several filters work together, and clearing them brings every row back.
- `SUBTOTAL(109,…)` follows the filter; `SUM` does not.

## Homework

Make a list of 20 films, books or cricket players with four columns. Write five questions about it, two of which need two filters at once. Answer them and note the clicks you used.
--- quiz
Q easy: What do you select before you sort a list by salary?
+ One cell in the salary column
- The whole salary column only
- The heading row
- The first row of data
> Excel finds the list and moves whole rows together.
Q easy: Which keys switch the filter arrows on?
+ Ctrl + Shift + L
- Ctrl + F
- Alt + ;
- Ctrl + T
> Ctrl + T would make an Excel Table, which also has filter arrows.
Q medium: A filter shows only IT. Which formula adds only the visible salaries?
+ `=SUBTOTAL(109,E2:E13)`
- `=SUM(E2:E13)`
- `=COUNT(E2:E13)`
- `=SUMIF(E2:E13,"visible")`
> `SUBTOTAL` leaves out rows hidden by a filter.
Q medium: You filter Department for Sales and City for Pune. Which rows are shown?
+ Only Sales in Pune
- All of Sales and all of Pune
- Only the first match
- All rows except Sales in Pune
> Filters in different columns must all be true.
Q medium: A list sorts as 1, 10, 2, 20, 3. What is the reason?
+ The numbers are stored as text
- The list has a filter
- The sort order is Z to A
- The column is too narrow
> Text is sorted letter by letter.
Q medium tf: Clearing a filter brings back all rows.
+ True
> Filtered rows are only hidden.
Q hard: You want months in the order Jan, Feb, Mar. A to Z gives Apr, Aug, Dec. What do you use?
+ A custom list in the Sort window
- Z to A
- A number filter
- `SUBTOTAL`
> Custom lists store orders that are not alphabetical. Months are already there.
Q hard: Why should a total with `SUBTOTAL` be above the list?
+ A filter could hide a row below the list
- `SUBTOTAL` works only in row 1
- It is calculated faster
- Sorting deletes rows below the list
> At the top, the result is always visible.
=== 3.3 Remove Duplicates
minutes: 40
obj: Tell true duplicates from repeated values
obj: Find duplicates with COUNTIF before you delete anything
obj: Use Remove Duplicates and check the result
## The same customer, three times

If a customer is in the list twice, she gets two letters, and your report says you have more customers than you do. But not everything that repeats is a mistake: one customer may have two orders. So first decide **what makes a row unique**.

**Before you start:** finish lesson 2.6 (`TRIM`, `LOWER`), and open the sheet **3.3 Duplicates** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx).

![Three kinds of repeated rows](/course-img/excel/3-3-duplicates.svg)

## Three kinds of repeats

| Kind | Example in the sheet | Keep both? |
|---|---|---|
| **Exact copy** | `ravi@example.com` in rows 2 and 4, everything the same | No |
| **Same key, other details** | `priya@example.com`, orders in January and February | It depends on the question |
| **Different people, same name** | Two Ravi Kumars with different emails | Yes |

A name is a bad key. Use an email, a customer number or a phone number.

## Look before you delete

1. **Clean the key** in `E2`: `=LOWER(TRIM(A2))`, filled down.
2. **Count** in `F2`: `=COUNTIF($E$2:E2,E2)`, filled down.

The growing range from lesson 2.2 counts "the first time, the second time". Every row with 2 or more is a repeat. Filter for them and look at each one.

To see them in colour: Home → Conditional Formatting → Highlight Cells Rules → **Duplicate Values**.

## Remove Duplicates

Data → **Remove Duplicates** opens a list of the columns. The ticked columns **together** decide what counts as the same.

| Ticked | Removed | Left | Why |
|---|---|---|---|
| All columns | 2 | 8 | Only complete copies |
| Email only | 3 | 7 | One row for each email |
| Email only, after cleaning | 4 | 6 | `arjun@example.com ` had a space at the end |

Excel does not look at capitals here: `MEERA@EXAMPLE.COM` and `meera@example.com` are the same. A space at the end **is** a difference.

:::warning Excel keeps the first row
The first row stays, and all later ones are deleted, without showing you which. If you want to keep the **latest** order, sort by date first, newest on top.
:::

## Step by step: one row for each customer

1. Copy the sheet. Never work on the only version.
2. Fill `E` and `F` with the two formulas from above.
3. In `B13` type `=COUNTIF(F2:F11,1)`. You get **6**: this is how many customers must be left.
4. Copy `E2:E11` and paste it over `A2:A11` as values.
5. Sort by Last order, newest first.
6. Data → Remove Duplicates → tick **Email** only → OK.
7. Compare: 4 removed, 6 left, and Priya's row shows 22 February.

## Without deleting anything

`=UNIQUE(LOWER(TRIM(A2:A11)))` gives a list of the six emails and leaves the data alone (Excel 365 or 2021). For a count: `=ROWS(UNIQUE(LOWER(TRIM(A2:A11))))`.

## Where this is used

A college merges the registration lists of three events. 900 rows become 640 people. The office finds the repeats with the phone number, not with the name, because there are eleven students called Sai Kumar.

## Guided practice

1. Mark all repeated **names** in colour. Which mark is misleading?
2. Which rows have `F` greater than 1?

:::answer Check your work
1: Ravi Kumar in row 11 is another person, with another email. 2: Rows 4, 6, 8 and 9: Ravi, Priya, Arjun and Meera.
:::

## Independent practice

A list has the columns Student, Subject and Marks. A student may be in it once **for each subject**. Which columns do you tick? Write a `COUNTIFS` formula that finds the repeats.

:::answer Check your work
Tick Student **and** Subject. If both are the same but the marks differ, look at the rows before you delete one. Formula: `=COUNTIFS($A$2:A2,A2,$B$2:B2,B2)`.
:::

## Common mistakes

- **Ticking all columns** when one detail differs, so that repeats stay.
- **Ticking too few**, so that real data is deleted.
- **Not cleaning first.** Spaces hide repeats.
- **No check.** Count before and after, and compare with your formula.

## Key takeaways

- Decide on the key first. A name is not a key.
- Clean, count, look, then delete.
- Excel keeps the first row, so sort before you remove.

## Homework

Join two contact lists of your own, or write one with 25 entries and six hidden repeats of different kinds. Give it to a friend and see whether he finds all of them. Write down which key works best.
--- quiz
Q easy: Which column is the best key for customers?
+ Customer number
- First name
- City
- Date of the last order
> A key must be different for every customer.
Q medium: What does Excel keep when it removes duplicates?
+ The first row of each group
- The last row of each group
- The row with the most data
- It asks for each group
> Sort first if you want to keep a certain row, such as the newest.
Q medium: What does `=COUNTIF($E$2:E5,E5)` show in row 5?
+ How often the value in E5 has appeared up to this row
- How often it appears in the whole column
- The number of different values
- The row of the first match
> The range grows, so the first appearance gives 1 and the second gives 2.
Q medium: `arjun@example.com` and `arjun@example.com ` (with a space) are in a list. What does Remove Duplicates do?
+ It keeps both, because they are different
- It removes one of them
- It removes both
- It deletes the space
> Clean with `TRIM` first.
Q easy tf: Two rows with the same name are always a duplicate.
+ False
> Two different people can have the same name. Compare a better key.
Q hard: A student may appear once for each subject. Which columns decide whether a row is a repeat?
+ Student and Subject together
- Student only
- Subject only
- Student, Subject and Marks
> With Marks included, two entries with different marks for the same subject would both stay.
Q medium: You want to know how many customers there are, without changing the list. What do you use?
+ `=ROWS(UNIQUE(A2:A11))`
- Remove Duplicates
- `=COUNTA(A2:A11)`
- Sort A to Z
> `UNIQUE` makes a separate list and leaves the data as it is.
Q hard: Before removing, your formula counted 6 different customers. After it, 7 rows are left. What is most likely?
+ One key still has a different spelling or a hidden space
- Excel made a mistake
- One customer has no order
- The heading was counted as a customer
> Compare the result with your own count every time.
=== 3.4 Text to Columns
minutes: 40
obj: Split one column into several with a separator or a fixed width
obj: Choose the right type for each new column
obj: Repair dates that were read in the wrong order
## Everything in one column

You open a file from another program and see `0045,Ravi Kumar,Hyderabad,03/04/2026,1200` in **one** cell. You cannot sort by city or add up amounts. Text to Columns cuts the line into parts.

**Before you start:** open the sheet **3.4 Columns** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx).

![One line is split into five columns](/course-img/excel/3-4-columns.svg)

## Two ways to cut

- **Delimited:** a sign stands between the parts, such as a comma, semicolon, tab, space or `|`.
- **Fixed width:** every part has the same length, as in old bank files. You draw the lines with the mouse.

## The third step is the important one

In step 3 you choose a type for each column. Many people press Finish too early:

| Column | Choose | Otherwise |
|---|---|---|
| Code `0045` | **Text** | It becomes 45 |
| Date `03/04/2026` | **Date: DMY** | With US settings it becomes 4 March |
| Amount | General | |
| A column you do not need | **Do not import (skip)** | |

DMY tells Excel how the date is written **now**: day, month, year.

:::warning Text to Columns overwrites
The new columns are written to the right, over whatever is there. Insert empty columns first, or choose another cell in **Destination**.
:::

## Step by step

1. Select `A2:A6`.
2. Data → **Text to Columns** → **Delimited** → Next.
3. Tick **Comma**, and untick everything else. The preview shows five columns. → Next.
4. Click the first column in the preview → **Text**.
5. Click the fourth column → **Date** → **DMY**.
6. In Destination, type `$C$2` → **Finish**.
7. Type the headings Code, Name, City, Date and Amount in row 1.

:::answer Check your work
`C2` shows 0045 with its zeros. `F2` is a real date: 3 April 2026. `=SUM(G2:G6)` gives 5,050.
:::

## A useful trick: repair text dates

A column with text dates such as `15-03-2026` can be repaired without a formula. Select it → Text to Columns → Delimited → Next → remove all ticks → Next → **Date: DMY** → Finish. The same steps with **General** turn numbers stored as text into numbers.

## With a formula

Text to Columns works once. If new lines arrive every week, use a formula that updates (Excel 365 or 2024): `=TEXTSPLIT(A2,",")`. All parts are then text, so use `VALUE` for the amount. For whole files, Power Query (Unit 5) is best, because it remembers all steps.

## Where this is used

A teacher downloads the results of an online test. Name, class and points are in one column, separated by semicolons. After Text to Columns she can sort by class and work out the average, one minute after the download.

## Guided practice

1. Split only the names in `D2:D6` into first name and last name.
2. Which separator would you choose for `Rao;Kavya;Hyderabad`?

:::answer Check your work
1: Insert an empty column to the right of D first. Then use Delimited with **Space**. 2: Semicolon.
:::

## Independent practice

Type these three lines into cells and split them:

```
A101  Hyderabad 0450
A102  Chennai   1200
A103  Pune      0075
```

The code has 4 characters, the city begins at character 7, and the amount at character 17.

:::answer Check your work
Choose **Fixed width** and set lines at 6 and 16. The amounts may be General: 450, 1200 and 75. If the 0 in front is needed, choose Text.
:::

## Common mistakes

- **Pressing Finish in step 1.** Codes lose zeros, and dates may be swapped.
- **A space as separator for names** with three parts: `Sri Lakshmi Rao` needs an extra column.
- **A comma inside the data:** `"Kumar, Ravi",Pune`. Keep the text qualifier `"` switched on.
- **Overwriting the next column.**

## Key takeaways

- Delimited for a separator, fixed width for equal lengths.
- Set Text for codes and DMY for dates in step 3.
- It works once. For data that comes again, use a formula or Power Query.

## Homework

Export something as CSV, such as your bank entries, contacts or a school list. Open it in a text editor and copy ten lines into Excel. Split them with the right types and write down which columns needed Text or Date.
--- quiz
Q easy: The line is `0045,Ravi,Pune`. Which option do you choose?
+ Delimited, with a comma
- Fixed width
- Delimited, with a space
- Date: DMY
> A comma stands between the parts.
Q medium: How do you keep the zeros of the code `0045`?
+ Choose Text for this column in step 3
- Choose General in step 3
- Make the column wider
- Add the zeros afterwards by hand
> As General it becomes the number 45.
Q medium: `03/04/2026` means 3 April. What do you choose in step 3?
+ Date: DMY
- Date: MDY
- Date: YMD
- General
> You tell Excel how the date is written in the file: day, month, year.
Q medium: What happens to data in the columns to the right?
+ It is overwritten
- It moves to the right
- It moves to a new sheet
- It is protected
> Insert empty columns first, or set another destination.
Q easy tf: Text to Columns updates by itself when the original text changes.
+ False
> It works once. Use a formula or Power Query for data that changes.
Q hard: A column holds `15-03-2026` as text. How can you turn it into real dates without a formula?
+ Text to Columns, no separator, Date: DMY
- Format Cells → Date
- Remove Duplicates
- Sort by date
> A format changes only the look. The text must be read again as a date.
Q hard: The line is `"Kumar, Ravi",Pune`. Which setting keeps the name together?
+ The text qualifier `"`
- A space as separator
- Fixed width
- Skip column
> A separator inside the quotes is then ignored.
Q medium: When do you use Fixed width?
+ When each part always starts at the same place
- When the parts are separated by tabs
- When the lines have different lengths
- When the file has headings
> Old systems often write files with fixed positions.
=== 3.5 Flash Fill
minutes: 35
obj: Split, join and reshape text by giving one example
obj: Check the result and give a second example when needed
obj: Choose between Flash Fill and a formula
## Show it once

You need the first names from 500 full names. You could write a formula with `LEFT` and `FIND`. Or you type **one** example, press **Ctrl + E**, and Excel does the rest. Flash Fill recognises patterns.

**Before you start:** open the sheet **3.5 Flash Fill** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx).

![One example, and Flash Fill completes the column](/course-img/excel/3-5-flash.svg)

## How it works

1. Type the result you want in the first row, in a column **directly beside** the data.
2. Press **Enter**.
3. Press **Ctrl + E**, or choose Data → **Flash Fill**.

Often Excel offers a grey preview while you type the second example. Press **Enter** to accept it.

| From | Your example | You get |
|---|---|---|
| `Kumar, Ravi` | `Ravi Kumar` | Priya Nair, Arjun Das… |
| `Kumar, Ravi` | `R.K.` | P.N., A.D… |
| `0000012345` | `00000-12345` | 00000-23456… |
| `Kumar, Ravi` | `ravi.kumar@example.com` | priya.nair@example.com… |

It can take parts out, join columns, add signs, and change capitals, all at the same time.

## Step by step

1. In `C2` type `Ravi Kumar` and press **Enter**. Then press **Ctrl + E**.
2. In `D2` type `R.K.`, **Enter**, **Ctrl + E**.
3. In `E2` type `00000-12345`, **Enter**, **Ctrl + E**.
4. In `F2` type `ravi.kumar@example.com`, **Enter**, **Ctrl + E**.
5. **Check** every column: the first row, the last row, and any row that looks unusual.

:::answer Check your work
Row 6 must show Kavya Rao, K.R., 00000-56789 and kavya.rao@example.com. If a column is wrong, correct **one** cell and press Ctrl + E again: Excel learns from the second example.
:::

## When the pattern is not clear

Suppose the list has `Ravi Kumar` and `Sri Lakshmi Rao`, and your example is `Kumar`. Should Excel take the **second** word or the **last** one? It has to guess. Give a second example in the row with three words. Two examples from different kinds of rows are better than five from the same kind.

:::warning Flash Fill does not update
The results are typed values and not formulas. If a name changes, the result stays the old one. It also gives no error if it guesses wrongly.
:::

## Flash Fill or a formula?

| Situation | Better |
|---|---|
| Once, a few hundred rows, you can check them | Flash Fill |
| New rows arrive every week | Formula |
| The rule must be visible to others | Formula |
| The pattern is hard to describe in a formula | Flash Fill, with a check |

## Where this is used

An event team has 300 names as `RAO, KAVYA` and needs name badges as `Kavya Rao`. With Flash Fill this takes ten seconds, and five minutes for looking through the list.

## Guided practice

1. Make a greeting in a new column: `Dear Ravi,`.
2. Make a code from the initials and the last three digits of the phone: `RK345`.

:::answer Check your work
1: Type `Dear Ravi,` and press Ctrl + E. Row 6: `Dear Kavya,`. 2: Type `RK345`. Row 6: `KR789`.
:::

## Independent practice

Type eight dates as text, such as `2026-04-15`, and use Flash Fill to get the month as `04`. (Format the new column as Text first.) Then do the same with a formula, change one date, and compare.

:::answer Check your work
The formula `=MID(A2,6,2)` changes with the date. The Flash Fill result stays as it was.
:::

## Common mistakes

- **An empty column between** the data and the result. Flash Fill finds nothing.
- **No check.** Look at the rows with longer or shorter names.
- **Using it for calculations.** It recognises text patterns and does not calculate.
- **Expecting an update** when the data changes.

## Key takeaways

- One example, Enter, Ctrl + E, then check.
- Correct one wrong cell or give a second example to teach it.
- The results are fixed values. Use a formula for data that changes.

## Homework

Take ten addresses in one column, as people would write them. Use Flash Fill for the city, the PIN code and a label. Note where one example was enough, and where you needed two.
--- quiz
Q easy: Which keys start Flash Fill?
+ Ctrl + E
- Ctrl + F
- Ctrl + D
- F4
> Type an example, press Enter, then Ctrl + E.
Q easy tf: The results of Flash Fill change when the original data changes.
+ False
> They are fixed values, not formulas.
Q medium: Flash Fill gets one row wrong. What do you do first?
+ Correct this cell and run it again
- Delete the whole column
- Close the workbook
- Sort the list
> A second example teaches Excel the right pattern.
Q medium: Why does Flash Fill find nothing in column F, when the data is in A and B and C to E are empty?
+ The result must be in a column next to the data
- There are too few rows
- The names are too long
- Column F is formatted as text
> Empty columns separate your example from the data.
Q medium: New orders arrive every day, and you need the city code from each. What is better?
+ A formula
- Flash Fill
- Typing by hand
- Format Painter
> A formula works for new rows as soon as it is filled down, or by itself in a table.
Q hard: The list has names with two and three words. How do you make sure that the last name is taken?
+ Give an example for a two-word and for a three-word name
- Give five examples with two words
- Sort by length
- Use capital letters
> Different kinds of examples make the pattern clear.
Q medium: Which task is Flash Fill **not** made for?
+ Adding 18% tax to a price
- Joining first and last name
- Putting a dash in a phone number
- Taking the domain from an email
> It recognises text patterns. Calculations need a formula.
Q hard: What should you always do after Flash Fill?
+ Look at the last row and at unusual rows
- Convert the column to dates
- Save as CSV
- Delete the original column at once
> It gives no error if it has guessed wrongly.
=== 3.6 Find and Replace
minutes: 40
obj: Replace values safely with the right options
obj: Search with the wildcards * ? and ~
obj: Find and change formats, and search a whole workbook
## One command, a thousand changes

`Bombay` should be `Mumbai` in 800 cells. **Ctrl + H** does it in one second. The same command can also damage 800 cells in one second. This lesson is about the difference.

**Before you start:** open the sheet **3.6 Replace** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx). It has 12 entries: three cities in nine spellings.

![Replacing Hyd with and without the option for the whole cell](/course-img/excel/3-6-replace.svg)

## The trap

Replace `Hyd` by `Hyderabad` without any option, and `Hyderabad` turns into **`Hyderabaderabad`**. Excel finds the three letters inside the longer word too.

Click **Options** and tick **Match entire cell contents**. Now only cells that hold exactly `Hyd` are changed.

| Option | Use it for |
|---|---|
| Match entire cell contents | Whole values, such as cities or codes |
| Match case | `IT` but not `it` |
| Within: Workbook | All sheets at once |
| Look in: Formulas or Values | Whether to search the formula or the result shown |

:::tip Safe in four steps
Select only the cells you mean. Press **Find All** first and read the list. Then Replace All. Compare the number Excel reports with what you expected. If it is wrong: **Ctrl + Z**.
:::

## Wildcards

| Sign | Stands for | Example | Finds |
|---|---|---|---|
| `*` | Any number of characters | `Hyd*` | Hyd, Hyd., Hyderabad |
| `?` | Exactly one character | `Hyd?` | Hyd. |
| `~` | The next sign is meant literally | `~*` | A real star |

:::warning Never replace a single star
`*` alone means "everything". To remove real stars from a list, search for `~*`. To remove question marks, search for `~?`.
:::

## Step by step: three clean cities

1. Select `A2:A13` and press **Ctrl + H**. Click **Options** and tick **Match entire cell contents**.
2. Find `Hyd`, replace with `Hyderabad` → Replace All. Excel reports 2 changes: `Hyd` and `HYD`.
3. Find `Hyd.`, replace with `Hyderabad` → 1 change.
4. Find `hyderabad`, replace with `Hyderabad`. This corrects the small letters. Excel also counts the cells that were right already.
5. Find `Bombay`, replace with `Mumbai`; find `Madras`, replace with `Chennai`.
6. In `E2:E4`, count with `=COUNTIF($A$2:$A$13,D2)`.

:::answer Check your work
Hyderabad 6, Mumbai 3, Chennai 3. Together 12, so no city has been forgotten.
:::

## More than text

- **Remove something:** leave "Replace with" empty. This is how you delete all spaces from phone numbers.
- **Formats:** with the **Format** button you can find all yellow cells and make them white.
- **Inside formulas:** replace `2025` by `2026` in all formulas that point to the sheet `Sales 2025`. Check one formula afterwards.
- **Line breaks:** in the Find box, press **Ctrl + J**. You see nothing, but Excel searches for the break.

## Where this is used

A company changes the name of a product. The name is in 14 sheets, in texts and in formulas. With Within: **Workbook** and **Find All**, the assistant sees all 73 places in a list, clicks through them, and then replaces them in one step.

## Guided practice

1. Undo everything. Search with `H*` and the option for the whole cell. How many cells does Find All list?
2. Type `5*3` in three cells and replace the star by `x`.

:::answer Check your work
1: Six cells: every spelling of Hyderabad. 2: Search for `~*`, without the option for the whole cell. Without `~`, each cell would become just `x`.
:::

## Independent practice

Type five phone numbers with spaces and brackets, such as `(0000) 012 345`. Clean them with three replacements, so that only digits are left and the zeros stay.

:::answer Check your work
Format the cells as **Text** first. Then replace `(`, `)` and the space, each by nothing. Without the text format Excel would turn the last result into a number and drop the zeros in front.
:::

## Common mistakes

- **Nothing selected:** Excel changes the whole sheet, including headings and formulas.
- **Short search words** without the option for the whole cell.
- **Forgotten options.** Excel remembers the last settings, so a search may find nothing. Look at Options.
- **Replacing in place of a rule.** If the same mistakes come every week, use a correction table (lesson 3.10).

## Key takeaways

- Select, Find All, Replace All, compare the number.
- Match entire cell contents protects longer words.
- `*` and `?` are wildcards; `~` in front of them means the sign itself.

## Homework

Copy a text of about 20 sentences into cells, one sentence for each cell. Replace a word that is also part of other words, once without and once with careful options. Write down what went wrong, and how you prevented it.
--- quiz
Q easy: Which keys open Replace?
+ Ctrl + H
- Ctrl + F
- Ctrl + R
- Ctrl + E
> Ctrl + F opens Find in the same window.
Q medium: You replace `Hyd` by `Hyderabad` without options. What happens to the cell `Hyderabad`?
+ It becomes `Hyderabaderabad`
- It stays as it is
- It is deleted
- It becomes `Hyd`
> Excel finds Hyd inside the longer word.
Q medium: Which option prevents this?
+ Match entire cell contents
- Match case
- Within: Workbook
- Look in: Values
> Only cells that hold exactly the search word are changed.
Q medium: How do you search for a real star?
+ `~*`
- `*`
- `"*"`
- `**`
> `~` tells Excel to take the next sign literally.
Q medium: What does `B?g` find, with the option for the whole cell?
+ Bag and Big
- Bag and Being
- Only B?g
- Everything that begins with B
> A question mark stands for exactly one character.
Q easy tf: If you leave "Replace with" empty, the found text is deleted.
+ True
> This is a quick way to remove spaces or signs.
Q hard: Excel reports 850 replacements, but you expected about 40. What do you do?
+ Undo, and look at the options and the selection
- Save quickly
- Replace the other way round
- Accept it, because Excel counts formulas too
> A number that surprises you is a warning. Undo first, then find the reason.
Q hard: A search finds nothing, although you can see the word. What do you check first?
+ The options left from the last search
- The column width
- The file name
- The print area
> Match case, whole cell and Look in keep their settings.
=== 3.7 Data Validation
minutes: 50
obj: Allow only sensible entries with rules for numbers, dates and lists
obj: Write helpful messages for the person who types
obj: Build a list that depends on another list
## Prevent instead of repair

Lessons 3.3 to 3.6 repaired mistakes. Data validation stops them **while somebody types**. A drop-down list with six cities means that nobody can write `Hyd.` ever again.

**Before you start:** open the sheet **3.7 Validation** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx). It has an empty order form in columns A to F, and two product lists in H and I.

![A drop-down list and an error message](/course-img/excel/3-7-validation.svg)

## Where to find it

Select the cells → Data → **Data Validation**. The window has three pages:

| Page | What it does |
|---|---|
| **Settings** | The rule |
| **Input Message** | A yellow note when the cell is selected |
| **Error Alert** | What happens when the entry breaks the rule |

There are three kinds of alert: **Stop** refuses the entry. **Warning** and **Information** only advise. Use Stop when a wrong value would do damage.

## The rules

| Allow | Example |
|---|---|
| Whole number | 1 to 100 |
| Decimal | 0 to 0.2, for a discount of 0% to 20% |
| Date | From 1-Jan-2026 to 31-Dec-2026 |
| List | `=$H$1:$I$1`, or typed: `Yes,No` |
| Text length | Exactly 6 |
| Custom | Any formula that gives TRUE |

:::tip Good error messages
Not "Invalid entry", but: "Type a whole number from 1 to 100." Tell the person what **is** right.
:::

## Lists that depend on each other

The product list should change with the category.

1. Select `H1:I4` → Formulas → **Create from Selection** → tick only **Top row**. Now there are two names: `Stationery` and `Electronics`.
2. In `B2:B21` allow a **List** with the source `=$H$1:$I$1`.
3. In `C2:C21` allow a **List** with the source `=INDIRECT($B2)`.

`INDIRECT` turns the text in `B2` into the name of a range. If `B2` says Electronics, the list shows Calculator, Headset and Desk lamp. If `B2` is still empty, Excel says that the source has an error: press Yes.

## A rule of your own

The code must have 6 characters and may be used only once. Select `F2:F21` → **Custom**:

`=AND(LEN($F2)=6,COUNTIF($F$2:$F$21,$F2)=1)`

Write the formula for the **first** cell of the selection. Excel adapts it for the others, just as when you copy a formula.

## Step by step: the order form

1. `A2:A21`: Date, between 1-Jan-2026 and 31-Dec-2026.
2. `B2:B21` and `C2:C21`: the two lists from above.
3. `D2:D21`: Whole number, 1 to 100.
4. `E2:E21`: Decimal, 0 to 0.2. Format the cells as a percentage.
5. `F2:F21`: the custom rule.
6. Write an error message for each column.
7. **Test it**: 15-Apr-2025, Toys, 0, 25%, `AB1`, and the same code twice. Every one must be refused.

:::answer Check your work
Compare with the sheet **3.7 Validation** in the [Unit 3 solutions workbook](/course-files/excel/unit-3-solutions.xlsx). Click a cell and open Data Validation to see the rule.
:::

## What validation cannot do

- It does **not** check values that were there before. Use Data Validation → **Circle Invalid Data** to find them.
- It does **not** check values that are **pasted**. Pasting even deletes the rule.
- An empty cell is allowed as long as "Ignore blank" is ticked.

## Where this is used

Twelve branches send their stock counts every month. Since the form has lists and limits, the head office no longer needs two days for corrections. The messages do the explaining, and nobody has to phone.

## Guided practice

1. Change something in column B from Stationery to Electronics after a product was chosen. What is wrong now?
2. Make a list with Yes and No, without using any cells.

:::answer Check your work
1: The old product stays, for example Pen in Electronics. Validation checks only new entries. Circle Invalid Data shows it. 2: Allow List, and type `Yes,No` as the source.
:::

## Independent practice

Write custom rules for: (1) no weekends in a date column, (2) an amount only if the cell to its left is filled.

:::answer Check your work
1: `=WEEKDAY(A2,2)<6`. 2: `=$A2<>""`, for a selection that starts in `B2`. Untick "Ignore blank".
:::

## Common mistakes

- **No `$` in the list source.** The list moves down with every row and loses its first items.
- **A list that does not grow.** Make the source a table, so that new items appear.
- **Too strict.** If a real case is refused, people type something false just to go on.
- **No test.** Always try wrong entries, not only right ones.

## Key takeaways

- Preventing costs minutes, and repairing costs hours.
- Lists for words, limits for numbers and dates, formulas for everything else.
- Say in the message what is allowed. Pasted data is not checked.

## Homework

Build an entry form for something real: a club's member list, a class register or a repair log. Use at least five rules, one of them a custom formula, and one list that depends on another. Ask somebody to try to enter nonsense.
--- quiz
Q easy: What does data validation do?
+ It limits what can be typed in a cell
- It corrects wrong entries
- It sorts the entries
- It protects the file with a password
> It checks new entries while they are typed.
Q easy: Which type of rule gives a drop-down?
+ List
- Text length
- Custom
- Whole number
> The source is a range or words separated by commas.
Q medium: Which alert really refuses a wrong entry?
+ Stop
- Warning
- Information
- Input message
> Warning and Information let the person go on.
Q medium: Somebody pastes 500 into a cell that allows 1 to 100. What happens?
+ It is accepted, because pasted data is not checked
- Excel refuses it
- Excel changes it to 100
- The cell becomes empty
> Pasting also replaces the rule. Look for bad values with Circle Invalid Data.
Q medium: The list source is `H1:H5` without `$`. What happens in the lower cells?
+ The list moves down and loses items
- The list becomes longer
- Nothing changes
- Excel shows `#REF!`
> The reference is relative, so lock it with `$`.
Q hard: Which custom rule allows each code in `F2:F21` only once?
+ `=COUNTIF($F$2:$F$21,$F2)=1`
- `=COUNTIF($F$2:$F$21,$F2)>1`
- `=UNIQUE($F$2:$F$21)`
- `=SUM($F$2:$F$21)=1`
> The formula must be TRUE for an entry that is allowed.
Q hard: What does `INDIRECT` do in a list that depends on another list?
+ It turns the chosen word into the name of a range
- It sorts the second list
- It copies the first list
- It hides wrong products
> The names of the ranges must be the same as the words in the first list.
Q medium tf: Validation automatically marks wrong values that were already in the cells.
+ False
> Use Data Validation → Circle Invalid Data for old values.
