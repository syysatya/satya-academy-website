=== 5.8 Power Query M Language
minutes: 50
obj: Read a query in the Advanced Editor
obj: Write simple formulas with if, text and date functions
obj: Change a step by hand without breaking the query
## The language behind the clicks

Every click writes a line of code. The language is called **M**. You do not have to learn it by heart. But if you can **read** it, you can repair queries, copy steps and do things for which there is no button.

**Before you start:** finish lessons 5.3 and 5.5. Open any query → Home → **Advanced Editor**.

![A query in M with its parts](/course-img/excel/5-8-m.svg)

## let … in

```
let
    Source = Excel.CurrentWorkbook(){[Name = "Products"]}[Content],
    Cheap = Table.SelectRows(Source, each [Price] < 100),
    Sorted = Table.Sort(Cheap, {{"Price", Order.Ascending}})
in
    Sorted
```

- `let` begins the list of steps, and `in` says which step is the **result**.
- Each line has a **name**, `=`, and an expression. The name appears in Applied Steps.
- Each step uses the name of the step **before**. This makes a chain.
- A comma stands after every step, but **not** after the last one.

:::warning Capital letters count
`Table.SelectRows` works, and `table.selectrows` does not. This is the most frequent mistake.
:::

## each and [ ]

`each [Price] < 100` means: "for every row, is its Price below 100?" The square brackets take a column of the row. You write such expressions in **Custom Column** too, without `each`, because Power Query adds it.

## Formulas you will need

| Task | M | In a worksheet |
|---|---|---|
| Decision | `if [Units] >= 20 then "large" else "small"` | `=IF(…)` |
| Both conditions | `[Units] >= 20 and [Code] = "P101"` | `=AND(…)` |
| Join text | `[City] & ", " & [Type]` | `&` |
| Clean a name | `Text.Proper(Text.Trim([Name]))` | `=PROPER(TRIM(…))` |
| First three signs | `Text.Start([Code], 3)` | `=LEFT(…,3)` |
| Month | `Date.Month([Date])` | `=MONTH(…)` |
| Month as a word | `Date.ToText([Date], "MMMM")` | `=TEXT(…,"mmmm")` |
| End of the month | `Date.EndOfMonth([Date])` | `=EOMONTH(…,0)` |
| Text to number | `Number.From([Amount])` | `=VALUE(…)` |

`if`, `then`, `else`, `and`, `or` and `not` are written in small letters, and `else` is never left out.

**Types do not mix by themselves:** `"Order " & [Units]` gives an error. Write `"Order " & Text.From([Units])`.

## Step by step: write a query by hand

1. Data → Get Data → From Other Sources → **Blank Query**.
2. Home → **Advanced Editor**. Replace everything by:

```
let
    Names = {"  ravi kumar", "PRIYA NAIR ", "arjun das"},
    AsTable = Table.FromList(Names, Splitter.SplitByNothing(), {"Name"}),
    Cleaned = Table.TransformColumns(AsTable, {{"Name", each Text.Proper(Text.Trim(_)), type text}}),
    AddedLength = Table.AddColumn(Cleaned, "Length", each Text.Length([Name]), Int64.Type),
    AddedSize = Table.AddColumn(AddedLength, "Size", each if [Length] >= 10 then "long" else "short", type text)
in
    AddedSize
```

3. Press **Done**, and click through the steps.

:::answer Check your work
| Name | Length | Size |
|---|---|---|
| Ravi Kumar | 10 | long |
| Priya Nair | 10 | long |
| Arjun Das | 9 | short |
:::

The curly brackets `{ }` make a **list**, and the square brackets `[ ]` a **record** or a column. The sign `_` means "the value itself".

## Good names and comments

Power Query calls its steps `Filtered Rows1` or `Removed Other Columns2`. Rename them: right-click → **Rename**, for example `OnlySchools`. With `//` you write a comment that is not executed. In half a year you will be grateful for both.

If a name contains spaces, M writes `#"Filtered Rows"`.

## Where to find the code of this course

The [Unit 5 solutions workbook](/course-files/excel/unit-5-solutions.xlsx) has a sheet with the M code for each exercise, for example **M 5.3 report**. Copy the column into the Advanced Editor and correct the path to your file.

## Where this is used

An analyst finds a solution on the internet as 15 lines of M. Because she can read it, she changes three names and has solved her problem in two minutes. Her colleague copies it without understanding it, and wonders about the message "The name 'Source1' wasn't recognized".

## Guided practice

1. Write a Custom Column for the orders: "Bulk" for 50 units or more, "Normal" otherwise.
2. What is wrong here? `If [Units] > 5 Then "yes"`

:::answer Check your work
1: `if [Units] >= 50 then "Bulk" else "Normal"`. 2: Capital letters in `If` and `Then`, and `else` is missing: `if [Units] > 5 then "yes" else "no"`.
:::

## Independent practice

Add a column `Quarter` to the orders that shows Q1, Q2 and so on. Use `Date.QuarterOfYear`.

:::answer Check your work
`"Q" & Text.From(Date.QuarterOfYear([Date]))`. All orders of the file are in Q1.
:::

## Common mistakes

- **A comma after the last step,** or a missing one in between.
- **A renamed step** whose name is still the old one in the next line.
- **Text and number joined** without `Text.From`.
- **Changing too much at once.** Copy the code to a text editor first.

## Key takeaways

- `let` steps `in` result, and each step builds on the one before.
- Small and capital letters count, also in `if … then … else`.
- Read the code, rename the steps and write comments.

## Homework

Open the code of your longest query. Write a comment above each step that says what it does, in plain words. Rename at least three steps. The query must still work.
--- quiz
Q easy: What does `in` at the end of a query say?
+ Which step is the result
- Where the file is
- Which rows are deleted
- When the query runs
> Usually it is the name of the last step.
Q easy: Which line is written correctly in M?
+ `if [Units] >= 20 then "large" else "small"`
- `IF([Units]>=20,"large","small")`
- `If [Units] >= 20 Then "large"`
- `if [Units] >= 20 "large" "small"`
> Small letters, and always with `then` and `else`.
Q medium: What does `each [Price] < 100` do in `Table.SelectRows`?
+ It checks every row and keeps those with a price below 100
- It deletes the column Price
- It counts the prices
- It sorts by price
> `each` means "for every row".
Q medium: Why does `"Order " & [Units]` give an error?
+ Text and a number cannot be joined directly
- `&` does not exist in M
- The brackets are wrong
- Units must be a list
> Use `Text.From([Units])`.
Q medium: You rename a step in the Advanced Editor. What else must you change?
+ The line that uses its old name
- The file name
- The type of all columns
- Nothing
> Each step refers to another step by its name.
Q hard: Where must there be **no** comma?
+ After the last step before `in`
- After the first step
- Between two steps
- After `Source`
> The comma separates steps, and nothing follows the last one.
Q hard: What does `Text.Start([Code], 1)` give for `P107`?
+ `P`
- `1`
- `P107`
- `7`
> It takes the first sign, like `LEFT` in a worksheet.
Q medium tf: `Text.proper` and `Text.Proper` are the same in M.
+ False
> M distinguishes small and capital letters.
=== 5.9 Refreshing Data
minutes: 35
obj: Refresh one query, all queries and connected pivot tables
obj: Set queries to refresh by themselves
obj: Find and repair the reasons for a failed refresh
## The moment it pays off

You have built the query once. Now a new month arrives. This lesson is short, because the work is short, if you know what can go wrong.

**Before you start:** you need the query `All orders` from lesson 5.7. Download the [file for April](/course-files/excel/sales-2026-04.csv).

![The fourth file is added and Refresh updates everything](/course-img/excel/5-9-refresh.svg)

## Step by step: April arrives

1. Note the numbers before: {{u5.n}} rows, {{u5.units}} units.
2. Put `sales-2026-04.csv` into the folder `Monthly`.
3. Data → **Refresh All** (**Ctrl + Alt + F5**).
4. Compare.

:::answer Check your work
| | Before | After |
|---|---|---|
| Orders | {{u5.n}} | {{u5.allorders}} |
| Units | {{u5.units}} | {{u5.allunits}} |
| Sales (with prices) | {{u5.sales}} | {{u5.allsales}} |

April brought {{u5.apr}} orders and {{u5.aprsales}} in sales.
:::

## Which refresh does what?

| Command | Updates |
|---|---|
| Right-click the result → Refresh | This query |
| Data → Refresh All | All queries, connections and pivot tables |
| Right-click a pivot table → Refresh | This pivot table and those that share its data |

:::warning Pivot table one step behind
A pivot table that is made from the **result table** of a query may be refreshed before the query has finished. Then it shows old numbers after the first click. Three solutions: press Refresh All twice, load the query **directly** as a PivotTable Report, or switch off background refresh.
:::

## Refresh without a click

Data → **Queries & Connections** → right-click the query → **Properties**:

| Setting | Meaning |
|---|---|
| Refresh data when opening the file | Always current when you open it |
| Refresh every … minutes | While the file is open |
| Enable background refresh | You can go on working. Switch it off if pivot tables build on it |

A closed file does not refresh itself. For that you need Power Automate (lesson 6.9) or Power BI.

## When the refresh fails

| Message | Reason | Solution |
|---|---|---|
| Could not find a part of the path | The folder was moved | Data → Get Data → **Data Source Settings** → Change Source |
| The column … wasn't found | A heading has changed | Correct the source, or the step |
| We couldn't convert to Number | Wrong value in a new file | Lesson 5.4 |
| The file is being used by another process | Somebody has it open | Close it |
| Questions about **privacy levels** | Data from two sources is joined | Choose the level honestly: Organizational for your own files |

Always find the first step with an error.

## Three checks after each refresh

1. **Rows:** are there more than before, by about the number you expect?
2. **Sum for each file:** is one of them 0 or null?
3. **Dates:** is the latest date the one you expect? `=MAX(Table[Date])`

Write these three as formulas on a sheet `Check`. Then you see at one glance whether you can send the report.

## Where this is used

A finance team sends its report on the second working day. In the past it came on the tenth. The numbers have not become better, but the managers now decide eight days earlier. This is often worth more than another chart.

## Guided practice

1. Set your query so that it is refreshed when the file is opened. Save, close and open it again.
2. Rename the folder `Monthly` to `Months` and refresh. Repair the query.

:::answer Check your work
2: Data Source Settings → select the path → Change Source → choose the new folder. Afterwards rename it back in the same way.
:::

## Independent practice

Build the sheet `Check` with the three checks and a cell that shows "OK" or "Look at the data". Test it by removing the April file from the folder and refreshing.

:::answer A possible solution
Type the number of rows from last month in a cell, `B2`. Then `=IF(AND(ROWS(All_orders[Date])>B2,MAX(All_orders[Date])>=B3),"OK","Look at the data")`. `B3` holds the first day of the month you expect. Without April it says "Look at the data". (Excel replaces the space in the query name by `_` in the table name.)
:::

## Common mistakes

- **Sending the report without looking.** A refresh can work and still bring wrong data.
- **A path that only you have,** such as `C:\Users\Asha\…`.
- **Moving columns in the result by hand.** Do it in the query.
- **Deleting old files** from the folder. Then the old months disappear from the report too.

## Key takeaways

- New file into the folder, Refresh All, check.
- Refresh pivot tables after the query, not before.
- Rows, sum for each file, latest date: three checks before sending.

## Homework

Write a short instruction for a colleague who will refresh your report while you are on holiday: where the file goes, what to click, what to check, and what to do if there is an error. At most one page.
--- quiz
Q easy: Which command updates all queries and pivot tables of a workbook?
+ Data → Refresh All
- File → Save
- Home → Clear
- Formulas → Calculate Now
> The keys are Ctrl + Alt + F5.
Q medium: The folder was moved to another place. Where do you correct the path?
+ Data Source Settings → Change Source
- In the result table
- In the pivot table
- In the print settings
> All queries that use this source are then corrected.
Q medium: After Refresh All, the pivot table still shows old numbers, although the query result is new. Why?
+ It was refreshed before the query had finished
- The pivot table is damaged
- Pivot tables cannot use query results
- The numbers are text
> Refresh again, or load the query directly as a pivot table.
Q medium: What do you check after a refresh?
+ Rows, sum for each file and the latest date
- Only that there was no error message
- The colours of the table
- The size of the file
> A refresh can succeed and still bring wrong or missing data.
Q medium: Does a closed workbook refresh itself every hour?
+ No, it must be open
- Yes, always
- Yes, if it is saved as .xlsx
- Yes, on every computer
> For closed files you need another tool, such as Power Automate or Power BI.
Q hard: You delete the January file from the folder to save space, and refresh. What happens?
+ January disappears from the result
- January stays, because it was loaded before
- An error stops the query
- Only the file name disappears
> The query reads what is in the folder now.
Q hard: Which path is best for a report the whole team refreshes?
+ A shared folder that everybody can reach
- `C:\Users\Asha\Desktop`
- A USB stick
- The Downloads folder
> The path is stored in the query and must be valid for everybody.
Q easy tf: A query can be set to refresh when the file is opened.
+ True
> It is in the properties of the query.
=== 5.10 Query Automation
minutes: 45
obj: Control a query with values from a sheet
obj: Reuse work with references and functions
obj: Organise queries so that others can maintain them
## One query, many questions

The report shows all orders. The manager asks: "Can I have it only from February? And only orders of 10 units or more?" You could change the filter in the editor each time. Better: he types the date into a cell and presses Refresh.

**Before you start:** open the sheets **5.10 Settings** and **Orders** in the [Unit 5 practice workbook](/course-files/excel/unit-5-practice.xlsx).

![Values from a sheet control the filter of a query](/course-img/excel/5-10-settings.svg)

## Step by step: settings from a sheet

The table `Settings` has two rows: StartDate, 1 February 2026, and MinimumUnits, 10.

1. Click in `Settings` → From Table/Range. Do **not** set a type for the column Value: it holds a date and a number.
2. In the preview, right-click the cell with the **date** → **Drill Down**. The query is now a single value. Name it `StartDate`.
3. The value has a time as well. In the formula bar write `Date.From( … )` around the expression.
4. In the same way make `MinimumUnits` from a second query. (Home → Duplicate, delete the last steps, drill down on the 10.)
5. In a query with the orders, filter Date with any date and Units with any number. Then change the step in the formula bar:

`= Table.SelectRows(ChangedType, each [Date] >= StartDate and [Units] >= MinimumUnits)`

6. Close & Load. Change a value in `Settings` and press Refresh All.

:::answer Check your work
From 1 February 2026 and with at least 10 units there are **{{u5.feb10}}** orders. With 1 January 2026 and 1, you get all {{u5.n}}.
:::

:::note A message about privacy or the Formula Firewall
If one query joins data from two sources, Power Query asks for privacy levels. Set both to the same level (Organizational for your own files). Then the message disappears.
:::

## Duplicate or Reference?

| | Duplicate | Reference |
|---|---|---|
| What happens | Copies all steps | Starts with the **result** of the other query |
| If you change the first query | The copy stays the same | The change arrives here too |
| Use it for | A test | Several reports from one clean base |

Good workbooks look like a tree: one query `Orders clean`, loaded only as a connection, and from it `By city`, `By month` and `Error list` as references. A correction in the trunk reaches all branches. View → **Query Dependencies** shows the picture.

## Your own function

A function is a query with an open place. The code of lesson 5.7 contains one:

```
(file as binary) as table =>
    Table.PromoteHeaders(Csv.Document(file, [Delimiter = ",", Encoding = 65001]), [PromoteAllScalars = true])
```

Read it like this: "Give me a file, and I give you a table with headings." You can also right-click a query with a parameter → **Create Function**, and Excel writes it for you. When you do the same steps for the third time, think of a function.

## Order for others

- **Groups:** right-click in the list of queries → New Group: `1 Sources`, `2 Cleaning`, `3 Results`.
- **Names** with a meaning, and a description in the properties of the query.
- **Load only results.** Everything else as a connection.
- **A sheet "Read me":** where does the data come from, what is to be typed where, who built it?

## Where this is used

A tuition centre has one workbook for all teachers. In `Settings` there is a cell with the name of the teacher. Each one types his or her name, presses Refresh, and sees only his or her own students. There are 14 teachers and one file to maintain.

## Guided practice

1. Set the start date to 1 March 2026 and the minimum to 1. How many orders?
2. Make a reference to `Orders` and count the orders for each customer with Group By. What happens to it if you filter `Orders`?

:::answer Check your work
1: 32 orders, all of March. 2: It counts only the filtered orders, because it builds on the result.
:::

## Independent practice

Add a third setting, `ProductCode`, that may be empty. If it is empty, all products are shown.

:::answer A possible solution
A value `ProductCode` as above, and the condition `(ProductCode = null or [Code] = ProductCode)` in the filter, joined with `and`.
:::

## Common mistakes

- **Text in place of a date** in the settings cell. Protect it with data validation (lesson 3.7).
- **Ten copies** of the same query with small differences. Use references or a setting.
- **All queries loaded to sheets.** The file becomes large and slow.
- **No description.** After a holiday even you will have questions.

## Key takeaways

- A cell can control a query: read the table, drill down, use the name in the filter.
- Reference in place of copy, so that a correction is made once.
- Groups, names, connections: others will thank you.

## Homework

Add a settings table to one of your reports with at least two values. Draw the tree of your queries on paper, and compare it with Query Dependencies.
--- quiz
Q easy: What is the advantage of a settings table for a query?
+ The user changes a cell and presses Refresh
- The query runs without a refresh
- The source is changed
- The result is protected
> Nobody has to open the editor.
Q medium: What does Drill Down do with a cell in the preview?
+ It turns the query into this single value
- It deletes the row
- It opens the source
- It sorts the column
> You can then use the name of the query as a value.
Q medium: You need three reports from the same clean orders. What do you use?
+ Three references to one cleaned query
- Three duplicates
- Three separate workbooks
- Copy and paste
> A correction in the base reaches all three.
Q medium: You change query A. Query B was made from A as a **duplicate**. What happens to B?
+ Nothing
- It changes too
- It is deleted
- It shows an error
> A duplicate is an independent copy.
Q medium: Which queries should be loaded to a sheet?
+ Only the results somebody needs to see
- All queries
- Only the sources
- None at all
> Load the others as connections.
Q hard: What does this mean in M: `(x as number) => x * 1.18`?
+ A function that returns a number times 1.18
- A table with a column x
- A filter for x
- A comment
> The arrow separates the input from the result.
Q hard: The filter is `each [Date] >= StartDate`, and you get an error about types. What is likely?
+ StartDate is a date with a time, or a text, and not a date
- There are no orders
- The column is called Date
- `each` is missing
> Turn the value into a date with `Date.From`.
Q easy tf: Query Dependencies shows how your queries build on each other.
+ True
> It is on the View tab of the editor.
=== 5.11 Data Model Fundamentals
minutes: 45
obj: Explain fact tables, lookup tables and relationships
obj: Connect tables and build a pivot table from several of them
obj: Recognise the signs of a wrong relationship
## Several tables, one pivot table

With Merge you made one wide table. With 90 orders this is fine. With a million orders and ten extra columns the file becomes huge, and every name is stored a million times. The **data model** keeps the tables apart and connects them.

**Before you start:** you need Excel for Windows. Use the tables `Orders`, `Products`, `Customers` and `Calendar` in the [Unit 5 practice workbook](/course-files/excel/unit-5-practice.xlsx).

![Orders in the middle, connected to three lookup tables](/course-img/excel/5-11-star.svg)

## Two kinds of tables

| | Fact table | Lookup table (dimension) |
|---|---|---|
| Example | `Orders` | `Products`, `Customers`, `Calendar` |
| Contains | What **happened**: when, who, what, how many | What something **is**: name, city, price |
| Rows | Many, and more every day | Few |
| The key | May be there many times | Must be there **once** |

With the fact table in the middle and the lookup tables around it, the picture looks like a star. It is called a **star schema**.

## Relationships

A relationship says: "`Orders[Code]` belongs to `Products[Code]`." It goes from **one** (one product) to **many** (many orders).

:::key How a filter travels
A filter goes from the "one" side to the "many" side. If you choose the city Chennai, it goes from `Customers` to `Orders`, and only orders of customers in Chennai are counted. It does **not** go back by itself.
:::

## Step by step

1. Data → **Relationships** → New:
   - Table `Orders`, column `Code` → related table `Products`, column `Code`
   - `Orders`, `CustomerID` → `Customers`, `CustomerID`
   - `Orders`, `Date` → `Calendar`, `Date`
2. Click in `Orders` → Insert → PivotTable → tick **Add this data to the Data Model** → OK.
3. In the field list click **All**. You see all four tables.
4. Drag `Customers` → City to Rows, and `Orders` → Units to Values.

:::answer Check your work
| City | Units |
|---|---|
{{u5.cityunits}}
| **Grand Total** | **{{u5.units}}** |
:::

5. Put `Products` → Category in the place of City:

:::answer Check your work
| Category | Units |
|---|---|
{{u5.catunits}}

The line **(blank)** with {{u5.badunits}} units is the order {{u5.bad}} with the unknown code P110. The model shows you the problem without being asked.
:::

## Signs that something is wrong

- **Every row shows the same total,** and Excel says that relationships may be needed. The relationship is missing, or it connects the wrong columns.
- **"Both selected columns contain duplicate values":** the key is there twice in the lookup table. Clean it first.
- **Types differ:** a text and a number cannot be connected.

## Why a calendar table?

`Calendar` has **every** day of the year, also days without orders, with year, month and quarter. The advantages:

- Months without orders can be shown.
- Months are sorted correctly, with the help of `MonthNo` (lesson 5.12).
- Calculations such as "since the beginning of the year" need it (lesson 5.13).

A calendar needs one row for each day, without gaps, and it must cover the whole years of your data.

## Something normal pivot tables cannot do

With the data model there is one more choice under Summarize Values By: **Distinct Count**. Drag `Orders` → CustomerID to Values and choose it. You get {{u5.cust}}: this many **different** customers have ordered. A normal count gives {{u5.n}}.

## Where this is used

A hospital has tables for visits, patients, doctors and departments. Before, everything was joined into one list with 60 columns, and it took a minute to open. With the model it opens at once, and a new name for a department is changed in **one** row.

## Guided practice

1. Units by quarter and category: which tables do you use?
2. How many different customers ordered in each city?

:::answer Check your work
1: `Calendar` → Quarter, `Products` → Category, `Orders` → Units. All orders are in Q1. 2: One in Kolkata, and two in each of the other cities. Together {{u5.cust}}. {{u5.never}} in Kolkata has not ordered anything.
:::

## Independent practice

Draw the star for a school: marks, students, subjects, teachers, dates. Which table is the fact table? What are the keys?

:::answer A possible solution
`Marks` is the fact table with StudentID, SubjectID, TeacherID, Date and Points. The other four are lookup tables with one row for each ID or each day.
:::

## Common mistakes

- **Fields from the wrong table.** Take city and category from the lookup tables, and not codes from the fact table.
- **Two fact tables connected directly.** Connect both to the same lookup tables.
- **A calendar with gaps.**
- **Forgetting the checkbox** for the data model when you insert the pivot table.

## Key takeaways

- Facts in the middle, lookup tables around them, one to many.
- Filters travel from the lookup table to the facts.
- The same number in every row means: check the relationship.

## Homework

Take one of your wide lists, and split it on paper into a fact table and lookup tables. Mark the keys. How many times is the same information stored now, and how many times would it be afterwards?
--- quiz
Q easy: Which table is a fact table?
+ Orders
- Products
- Customers
- Calendar
> It holds what happened, and it grows every day.
Q easy: What must be true for the key in a lookup table?
+ Each value is there only once
- It is a number
- It is sorted
- It has five digits
> Otherwise Excel cannot make the relationship.
Q medium: Every city shows the same number of units, 1,465. What is the most likely reason?
+ The relationship between the tables is missing or wrong
- All cities ordered the same
- The units are text
- The pivot table is filtered
> The filter for the city does not reach the orders.
Q medium: What does the line (blank) in a pivot table with the data model often mean?
+ Some facts have a key that is not in the lookup table
- The pivot table is empty
- The file is damaged
- The lookup table has too many rows
> For example an order with an unknown product code.
Q medium: In which direction does a filter normally travel?
+ From the lookup table to the fact table
- From the fact table to the lookup table
- Always in both directions
- Not at all
> From the "one" side to the "many" side.
Q hard: Why does a model need a calendar table with every day?
+ For sorting months and for calculations over time
- Because orders have no date
- To make the file larger
- Because Excel cannot store dates
> Days without orders belong in it as well.
Q hard: Which count tells you how many **different** customers have ordered?
+ Distinct Count of CustomerID
- Count of CustomerID
- Sum of Units
- Count of OrderNo
> It is available only with the data model.
Q medium tf: In a star schema, the city of a customer is stored in every order.
+ False
> It is stored once, in the lookup table for customers.
=== 5.12 Introduction to Power Pivot
minutes: 45
obj: Open the Power Pivot window and find its views
obj: Sort months correctly, hide columns and mark a date table
obj: Tell a calculated column from a measure
## The workshop of the data model

In the last lesson you connected tables. **Power Pivot** is the window in which you see and shape this model: relationships as a picture, tables with millions of rows, and your own calculations.

**Before you start:** finish lesson 5.11.

:::note Only in Excel for Windows
Power Pivot is not available in Excel for Mac. Switch it on once: File → Options → Add-ins → Manage: **COM Add-ins** → Go → tick **Microsoft Power Pivot for Excel**. A new tab appears.
:::

![The diagram view and the data view of Power Pivot](/course-img/excel/5-12-views.svg)

## Two views

Power Pivot → **Manage** opens the window.

| View | Good for |
|---|---|
| **Data View** | Looking at the tables and adding columns. The area below holds measures |
| **Diagram View** | Seeing relationships and making them by dragging from key to key |

You cannot change a single value here. The data comes from the source, just as in Power Query.

## Loading from Power Query

The best way into the model: Close & Load To → **Only Create Connection** and tick **Add this data to the Data Model**. The rows then need no worksheet at all. The limit of 1,048,576 rows no longer matters, and the data is stored in a compressed form.

## Step by step: tidy up the model

1. Open the **Diagram View**. Put `Orders` in the middle. Check the three relationships: a 1 at the lookup table, a star at `Orders`.
2. **Sort the months:** Data View → `Calendar` → click the column Month → **Sort by Column** → By: `MonthNo`. Without this step, Apr comes before Jan.
3. **Mark the calendar:** Design → **Mark as Date Table** → Date.
4. **Hide what nobody needs:** right-click `Orders[Code]`, `Orders[CustomerID]` and `Calendar[MonthNo]` → **Hide from Client Tools**. They still work, but they do not appear in the field list.
5. **A hierarchy:** in the Diagram View, right-click Quarter in `Calendar` → Create Hierarchy. Name it `Time`, and drag Month under it. In a pivot table you can now open a quarter with the plus sign.

:::answer Check your work
In a new pivot table with `Calendar` → Month in Rows, the months appear as Jan, Feb, Mar. The field list no longer shows the codes.
:::

## Calculated column or measure?

This is the most important question in Power Pivot.

| | Calculated column | Measure |
|---|---|---|
| Calculated | For **each row**, when the data is refreshed | For **each cell of the pivot table**, when you look at it |
| Stored | Yes, it needs memory | No |
| Place in the pivot table | Rows, columns, filters | Values |
| Example | Size: "large" or "small" | Total sales, average, share |

A rule of thumb: do you want to **group** by it? Then it is a column. Do you want to **calculate** it? Then it is a measure.

**A calculated column:** in the Data View, click the empty column of `Orders` and type:

`=IF(Orders[Units]>=20,"large","small")`

Rename the column to `Size`.

**A simple measure:** Power Pivot → Measures → **New Measure**. Table: `Orders`, name: `Total Units`, formula: `=SUM(Orders[Units])`. In the pivot table it shows {{u5.units}} in the grand total, and the right part in every row.

:::tip Always write your own measures
If you drag Units to Values, Excel makes a hidden measure "Sum of Units". Your own `Total Units` has a clear name, a number format, and you can use it in other measures.
:::

## Power Pivot and Power BI

Power BI Desktop uses the same technique: Power Query for loading, the same data model and the same language, DAX. Whatever you learn here, you can use there at once.

## Where this is used

A retail chain has 12 million receipts. A worksheet cannot hold them. In the data model the file has 90 MB, and a pivot table answers in one second. The analyst has not written a single line of program code for it.

## Guided practice

Column or measure?

1. The age group of a customer: "under 18", "18 to 30"…
2. The share of a product in all sales
3. The average number of units for each order
4. The weekday of an order

:::answer Check your work
1 and 4 are columns, because you want to group by them. (The weekday belongs in the calendar table.) 2 and 3 are measures.
:::

## Independent practice

Make a pivot table with `Size` in Rows and `Total Units` and the number of orders in Values. How many orders are "small"? Check it with a filter on the sheet `Orders`.

:::answer Check your work
{{u5.small}} orders are small and {{u5.large}} are large. Together {{u5.n}}.
:::

## Common mistakes

- **A calculated column for everything.** The file becomes large, and shares are wrong when they are added up.
- **Months in the order of the alphabet.** Sort by Column.
- **Changing the model without a plan.** Write down which tables and keys you need.
- **Sending the file to somebody with a Mac** and expecting everything to work.

## Key takeaways

- Data View for tables, Diagram View for relationships.
- Sort by Column, Mark as Date Table, Hide: three small steps, a much better model.
- Group: column. Calculate: measure.

## Homework

Tidy up your model from lesson 5.11 with the five steps. Make a screenshot of the Diagram View and explain each line in one sentence.
--- quiz
Q easy: What do you see in the Diagram View?
+ The tables and their relationships
- A chart of the sales
- The steps of a query
- The print preview
> You can also make relationships by dragging.
Q easy: On which system does Power Pivot work?
+ Excel for Windows
- Excel for Mac
- Excel on a phone
- Every version of Excel
> The add-in must be switched on once.
Q medium: The months appear as Apr, Feb, Jan, Mar. What do you do?
+ Sort the column Month by MonthNo
- Rename the months
- Sort the pivot table by hand each time
- Delete the calendar
> Use Sort by Column in Power Pivot.
Q medium: You want to group customers by age group. What do you make?
+ A calculated column
- A measure
- A pivot chart
- A relationship
> Only columns can stand in Rows, Columns or Filters.
Q medium: You want the share of each product in all sales. What do you make?
+ A measure
- A calculated column
- A new table
- A hierarchy
> A share depends on what the pivot table shows at the moment.
Q hard: Why does a calculated column make the file larger, and a measure does not?
+ The column stores a value for each row
- Measures are text
- Columns are not compressed
- Measures are saved in another file
> A measure is worked out only when it is shown.
Q hard: You hide `Orders[Code]` from client tools. What happens to the relationship with `Products`?
+ It still works
- It is deleted
- It is reversed
- It works only for new data
> Hidden columns only disappear from the field list.
Q medium tf: With the data model you can analyse more rows than fit on a worksheet.
+ True
> The rows are stored in the model and not on a sheet.
=== 5.13 Introduction to DAX
minutes: 60
obj: Write measures with SUM, SUMX, COUNTROWS, DISTINCTCOUNT and DIVIDE
obj: Explain filter context, and change it with CALCULATE
obj: Calculate a share and a running total for the year
## Formulas for a whole model

**DAX** is the language for calculations in the data model. Many functions look familiar: `SUM`, `IF`, `ROUND`. The big difference: in Excel you calculate with **cells**, and in DAX with **tables and columns**.

**Before you start:** finish lesson 5.12. You need the model with `Orders`, `Products`, `Customers` and `Calendar`. All numbers below are for the {{u5.n}} orders of the practice workbook.

![The same measure gives another number in each row](/course-img/excel/5-13-context.svg)

## How to write it

- A column: `Orders[Units]`. Always with the name of the table.
- A measure: `[Total Units]`. Always without it.
- A measure is made with Power Pivot → Measures → New Measure. Choose the number format there as well.

## Six measures

| Measure | Formula | Grand total |
|---|---|---|
| Total Units | `=SUM(Orders[Units])` | {{u5.units}} |
| Total Sales | `=SUMX(Orders,Orders[Units]*RELATED(Products[Price]))` | {{u5.sales}} |
| Order Count | `=COUNTROWS(Orders)` | {{u5.n}} |
| Customer Count | `=DISTINCTCOUNT(Orders[CustomerID])` | {{u5.cust}} |
| Average Order | `=DIVIDE([Total Sales],[Order Count])` | {{u5.avg}} |
| School Sales | `=CALCULATE([Total Sales],Customers[Type]="School")` | {{u5.school}} |

**SUMX** goes through the table row by row, calculates units × price, and then adds up. This is the solution to the problem with the calculated field in lesson 4.4.

**RELATED** fetches the price from the connected table, like a lookup.

**DIVIDE** gives an empty result when the divisor is 0, and no error.

## Filter context: the heart of DAX

Put `Total Sales` in a pivot table with the city in Rows. The formula is the same in every row, and still each row shows another number. Why? Before calculating, each cell filters the model: "only Chennai". This filter is called the **filter context**. It comes from rows, columns, slicers and filters.

:::answer Check your work
| City | Orders | Customers | Sales | Share |
|---|---|---|---|---|
{{u5.city}}
:::

## CALCULATE changes the filter

`CALCULATE(what, filter)` calculates with an additional or a **different** filter.

`School Sales` shows only orders of schools. Now put `Customers[Type]` in Rows:

| Type | Total Sales | School Sales |
|---|---|---|
{{u5.type}}

School Sales is the same in every row! The filter in `CALCULATE` **replaces** the filter for the same column. In the row "Office", the context says Office, and CALCULATE says: no, School. This looks strange, but it is the rule that makes shares possible.

## A share of everything

`Share of All`: `=DIVIDE([Total Sales],CALCULATE([Total Sales],ALL(Customers)))`

`ALL(Customers)` removes every filter on customers. So the divisor is always {{u5.sales}}, and the share of Chennai is right. In lesson 4.4 you got this with "% of Grand Total". As a measure you can use it in cards and in other formulas.

## From the beginning of the year

`Sales YTD`: `=TOTALYTD([Total Sales],'Calendar'[Date])`

:::answer Check your work
| Month | Total Sales | Sales YTD |
|---|---|---|
{{u5.ytd}}

In later months, YTD goes on showing the last value, because the calendar goes on until December.
:::

This works only with a full calendar table that is marked as a date table. Put single quotes around `'Calendar'`, because `CALENDAR` is also a DAX function.

## Step by step

1. Make the six measures and give each a number format.
2. Pivot table 1: City in Rows, with Order Count, Customer Count and Total Sales.
3. Add `Share of All`, formatted as a percentage.
4. Pivot table 2: `Calendar[Month]` in Rows, with Total Sales and Sales YTD.
5. Add a slicer for Category. Watch how all measures follow.

:::tip Test with a filter
Choose one city in the pivot table and one month. Filter the sheet `Orders` in the same way, and calculate by hand. If the two agree, you can trust the measure.
:::

## Where this is used

A chain of gyms needs "active members", "new members this month" and "share of members who stay". With three measures in the model, these numbers are the same in every report, on every page, for every city. Before, each manager had his own formula, and every meeting began with a discussion about whose number was right.

## Guided practice

1. Write a measure for the sales of Electronics.
2. Why is the sum of Customer Count over all months larger than {{u5.cust}}?

:::answer Check your work
1: `=CALCULATE([Total Sales],Products[Category]="Electronics")` = 145,900. 2: A customer who orders in January and in March is counted in both months, but only once in the grand total. That is why you must not add up distinct counts.
:::

## Independent practice

1. The average price for each unit sold.
2. The share of schools in all sales.

:::answer Check your work
1: `=DIVIDE([Total Sales],[Total Units])` = {{u5.perunit}}. 2: `=DIVIDE([School Sales],[Total Sales])` = {{u5.schoolp}}% in the grand total.
:::

## Common mistakes

- **`SUM(Orders[Units])*SUM(Products[Price])`** in place of `SUMX`.
- **`/` in place of `DIVIDE`:** errors with empty groups.
- **Adding up distinct counts or averages.**
- **Time functions without a calendar table.**

## Key takeaways

- A measure is calculated anew for each cell, within its filter context.
- `SUMX` calculates row by row; `CALCULATE` changes the filter; `ALL` removes it.
- Give measures clear names, and build new ones from existing ones.

## Homework

Think of five measures for a topic of your own. Write for each: name, question, formula in words, and which filter it should ignore. Build at least three of them.
--- quiz
Q easy: Which measure adds up all units?
+ `=SUM(Orders[Units])`
- `=SUM(Units)`
- `=Orders[Units]`
- `=SUM([Orders]Units)`
> Table name, then the column in square brackets.
Q easy: What does `DISTINCTCOUNT(Orders[CustomerID])` count?
+ How many different customers there are
- How many orders there are
- How many cities there are
- The highest customer number
> A customer with ten orders is counted once.
Q medium: Why do you use `SUMX` for units × price?
+ It multiplies in each row and then adds up
- It is faster than `SUM`
- It rounds the result
- `SUM` works only with whole numbers
> Multiplying two sums would give a wrong result.
Q medium: The same measure shows another number for each city. What is this called?
+ Filter context
- Conditional formatting
- Data validation
- Query folding
> Each cell of the pivot table filters the model before calculating.
Q medium: What does `CALCULATE([Total Sales],Customers[Type]="School")` do?
+ It calculates the sales only for schools
- It adds up the schools
- It deletes all other customers
- It sorts by type
> The second argument sets the filter.
Q hard: `School Sales` stands in the row "Office". What does it show?
+ The sales of schools
- The sales of offices
- 0
- The sales of offices and schools
> The filter in CALCULATE replaces the filter on the same column.
Q hard: What is the job of `ALL(Customers)` in a share?
+ It removes the filters on customers, so that the divisor is the total
- It selects all orders of one customer
- It counts the customers
- It adds up the shares
> Otherwise every share would be 100%.
Q medium tf: You can add up the distinct customers of all months to get the distinct customers of the year.
+ False
> A customer who ordered in several months would be counted several times.
=== 5.14 Unit 5 Exam and Practical Assignment
minutes: 150
obj: Show what you have learned in lessons 5.1 to 5.13
obj: Build a report that needs only one click next month
## How this works

1. **Practical assignment** (about 120 minutes): you build a report that updates itself. Your teacher marks it with the points below.
2. **Unit exam** (about 30 minutes): 24 questions with automatic marking, at the end of this page. You need **80%** to finish the unit, and you can try again.

**Before you start:** finish lessons 5.1 to 5.13. For the tasks 6 to 8 you need Excel for Windows.

## Practical assignment: the monthly sales report

:::note The situation
A stationery wholesaler gets one CSV file each month. Up to now, a report was built by hand each time, and it took a day. You build it so that next month it needs one click and ten minutes of checking.
:::

**Files:** the [three monthly files](/course-files/excel/unit-5-monthly-files.zip), the [file for April](/course-files/excel/sales-2026-04.csv), and the tables `Products` and `Customers` in the [practice workbook](/course-files/excel/unit-5-practice.xlsx).

**Tasks**

1. Read the folder with the three files, with correct types and a filter for the file names.
2. Merge the product data, and work out the amount.
3. Merge the customer data (city and type).
4. Make a query `Error list` with all orders whose product is unknown.
5. Give all queries and steps clear names, and load only results.
6. Build a data model with a calendar table, and at least four measures.
7. Build one page with KPI cards, a chart by month and a chart by city, with a slicer for the category.
8. Now add the file for April, refresh, and check.
9. Write instructions for a colleague on a sheet `Read me`: at most ten lines.

**Check your numbers**

| | January to March | With April |
|---|---|---|
| Orders | {{u5.n}} | {{u5.allorders}} |
| Units | {{u5.units}} | {{u5.allunits}} |
| Sales | {{u5.sales}} | {{u5.allsales}} |
| Rows in the error list | 1 | 1 |

:::tip No Power Pivot on your computer?
Do the tasks 6 and 7 with normal pivot tables from the merged table. Your teacher then gives points for the pivot tables in place of the measures.
:::

## How it is marked (60 points)

| What | Points |
|---|---|
| Folder query with right types and filters | 12 |
| Both merges and the amount are right | 10 |
| Error list works | 6 |
| Names, order and loading of the queries | 6 |
| Data model, calendar and measures (or pivot tables) | 12 |
| Page is clear, and the slicer works | 6 |
| April is included after one refresh, without other changes | 5 |
| Instructions that a stranger can follow | 3 |

The [Unit 5 solutions workbook](/course-files/excel/unit-5-solutions.xlsx) holds the expected results, the M code and the measures. Try it on your own first.

## A quick check before the exam

Can you do these without looking them up?

- Explain the difference between Merge and Append.
- Say why you delete the automatic step Changed Type.
- Name the three checks after a refresh.
- Tell a calculated column from a measure.

If one of them is difficult, go back to lessons 5.6, 5.2, 5.9 or 5.12 first.
--- quiz
Q easy: What is the main advantage of Power Query over cleaning by hand?
+ The steps are recorded and can be repeated with one click
- It changes the source file
- It needs no data
- It works only once
> Next month you only refresh.
Q easy: Where do you delete a wrong step?
+ In Applied Steps
- In the source
- With Ctrl + Z
- In the Name Box
> Click the cross beside the step.
Q medium: An account number `00458` appears as 458 after the import. What do you do?
+ Delete the automatic Changed Type, and set the column to text
- Format the result with five digits
- Add the zeros by hand
- Import the file again in the same way
> The zeros were lost when the column became a number.
Q medium: How do you read a file with dates in US order on an Indian computer?
+ Change the type Using Locale, English (United States)
- Change the settings of the computer
- Sort by date
- Replace the slashes
> The locale describes how the file was written.
Q medium: A table has one column for each year from 2015 to 2025. What makes a list of it?
+ Unpivot Other Columns
- Pivot Column
- Merge
- Fill Down
> New years are then included by themselves.
Q medium: A report shows the region only in the first row of each block. Which command helps?
+ Fill Down
- Append
- Keep Errors
- Group By
> It repeats the value from the row above.
Q medium: What is the difference between null and 0?
+ null means that there is no value
- There is no difference
- null is an error
- 0 means that the value is missing
> A sum skips null, but `null + 5` is null.
Q easy: You want to add the city to each order. What do you use?
+ Merge
- Append
- Unpivot
- Keep Errors
> The customer number is the key.
Q hard: You have a list of members and a list of payments. Which join gives the members who have not paid?
+ Left Anti, with the members first
- Inner
- Left Outer, with the payments first
- Full Outer
> Rows of the first table without a partner in the second.
Q hard: After a Left Outer merge, 200 orders have become 212 rows. What was wrong?
+ Some keys were in the second table more than once
- Twelve orders were missing
- The types were different
- The join should be Append
> Each repeat of a key gives an extra row.
Q medium: Two tables have the headings `City` and `Town`. What happens when you append them?
+ There are two columns with gaps
- They are joined into one column
- An error stops the query
- The second table is ignored
> Rename one of them first.
Q medium: What do you get when you read a folder?
+ All its files in one table, also new ones after a refresh
- Only the newest file
- A list of the folders on the computer
- One sheet for each file
> The files must have the same structure.
Q hard: Every file has a title row above the headings. In which query do you remove it?
+ Transform Sample File
- The last query, with all rows
- The calendar
- The error list
> It must be done for each file before joining.
Q medium: Which line is correct M?
+ `if [Units] > 10 then "A" else "B"`
- `IF [Units] > 10 THEN "A" ELSE "B"`
- `if([Units]>10,"A","B")`
- `if [Units] > 10 then "A"`
> Small letters, and `else` is always needed.
Q medium: What does `Text.Proper(Text.Trim([Name]))` do?
+ It removes spaces at the ends and sets capitals
- It deletes the name
- It counts the letters
- It turns the name into a number
> It works like `PROPER(TRIM(…))` in a worksheet, except that Text.Trim leaves extra spaces **inside** the text.
Q medium: The path to the source has changed. Where do you correct it?
+ Data Source Settings
- Page Layout
- Name Manager
- Report Connections
> Change Source corrects all queries that use it.
Q easy: A refresh ran without an error message. What do you still check?
+ Rows, sums for each file and the latest date
- Only the colours
- Nothing, it worked
- The size of the window
> Wrong data does not always give an error.
Q medium: You want to use a cleaned query for three reports. Which command?
+ Reference
- Duplicate
- Delete
- Unpivot
> All three then follow changes in the cleaned query.
Q easy: Which table belongs in the middle of a star schema?
+ The fact table with the orders
- The list of products
- The calendar
- The list of cities
> The lookup tables stand around it.
Q hard: In a pivot table from the data model, every product shows the same sales. What do you check?
+ The relationship between products and orders
- The number format
- The names of the products
- The size of the file
> Without a relationship, the filter does not reach the orders.
Q medium: What do you make if you want to **group** by a new property?
+ A calculated column
- A measure
- A slicer
- A new workbook
> Measures can stand only in Values.
Q hard: What does `SUMX(Orders,Orders[Units]*RELATED(Products[Price]))` do?
+ It multiplies units by price in each order, and adds up the results
- It multiplies all units by all prices
- It counts the orders with a price
- It adds the prices to the units
> `RELATED` fetches the price from the connected table.
Q medium tf: The filter in `CALCULATE` can replace a filter that comes from the pivot table.
+ True
> This happens when both are on the same column.
Q medium tf: Power Pivot is available in Excel for Mac.
+ False
> You need Excel for Windows.
