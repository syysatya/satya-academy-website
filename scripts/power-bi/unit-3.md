=== 3.1 M Values, Records, Lists and Tables
## The language behind the buttons

Each click in Power Query writes a line of code. The language is called **M**. You can work for years without reading it, until the day when no button does what you need. Then four kinds of values are enough to understand almost every query.

**Before you start:** finish Unit 2. You need [godavari-retail.xlsx](/course-files/power-bi/godavari-retail.xlsx).

@pic cards | The four building blocks of M | Value: one number, text, date or null | List: values in a row, with positions | Record: fields with names | *Table: a list of records with the same fields

## Four kinds of values

| Kind | How you write it | How you pick a part |
|---|---|---|
| Single value | `12`, `"Pune"`, `#date(2025, 4, 1)`, `null`, `true` | not needed |
| **List** | `{10, 20, 30}` | by position: `MyList{0}` gives 10 |
| **Record** | `[City = "Pune", Sales = 500]` | by name: `MyRecord[City]` |
| **Table** | `#table({"City", "Sales"}, …)` | row, column or both |

**Remember:** curly brackets mean *position*, square brackets mean *name*. Positions start at **0**.

## How a query is built

```
let
    Source = Excel.Workbook(File.Contents("C:\Data\godavari-retail.xlsx"), null, true),
    Stores = Source{[Item = "Stores", Kind = "Table"]}[Data],
    FirstRow = Stores{0},
    FirstCity = FirstRow[City]
in
    FirstCity
```

- `let` begins the list of steps. Each step has a name and ends with a comma, except the last one.
- `in` says which value the query returns. It is normally the last step, but it does not have to be.
- `Stores{0}` is a row, so it is a record. `Stores[City]` is a column, so it is a list.
- `Source{[Item = "Stores", Kind = "Table"]}` finds the row in which these fields have these values.

M is **case-sensitive**: `Table.Selectrows` is an error, `Table.SelectRows` is right.

## Step by step: try it out

1. **Transform data** → **New Source** → **Blank Query**.
2. Type in the formula bar: `= {1..10}`. You get a list of ten numbers.
3. Change it to `= List.Sum({1..10})`. You get 55.
4. New blank query: `= [Name = "Meera", Marks = {72, 85, 91}]`. Click on the word **List** to look inside.
5. Change it to `= [Name = "Meera", Marks = {72, 85, 91}][Marks]{1}`. You get 85: field `Marks`, second position.
6. Load `Stores` and add a custom column with the formula `= _`. Every cell contains a **Record**. The underscore is the current row.

## What does "each" mean?

`each [Quantity] > 5` is a short form of a small function: *for every row, look at the field Quantity*. These two lines do the same:

```
Large = Table.SelectRows(Sales, each [Quantity] > 5)
Large = Table.SelectRows(Sales, (row) => row[Quantity] > 5)
```

## Where this is used

You need these values when you read JSON, when a cell shows the word Table, Record or List, and when you use one single value in another query, for example the date of the last import.

## Guided practice

The table `Marks` has the columns `Student` and `Points`. What do these three expressions return: `Marks[Points]`, `Marks{2}`, `Marks{2}[Student]`?

:::solution
- `Marks[Points]` is a **list** with all points.
- `Marks{2}` is a **record**: the third row, because counting starts at 0.
- `Marks{2}[Student]` is a single value: the name in the third row.
:::

## Independent practice

Write a query that returns the largest `ListPrice` of the table `Products`. Then return the name of this product. Tip: `List.Max`, and find the row with `Products{[ListPrice = …]}`.

## Common mistakes

- **Counting from 1.** `{1}` is the second position.
- **A comma after the last step** before `in`, or no comma between two steps.
- **Picking a position that does not exist.** `MyList{10}?` with a question mark returns null instead of an error.

## Key takeaways

- List: position. Record: name. Table: both.
- `let` names the steps, `in` returns one value.
- `each` and `_` stand for the current row or item.

## Homework

Open the Advanced Editor of one of your queries from **Assignment 2**. Write behind each step whether it returns a table, a list, a record or a single value.
--- quiz
Q easy: What does `{10, 20, 30}{0}` return in M?
+ 10
- 20
- 30
- An error
> Positions start at 0, so the first item is 10.
Q easy: Which brackets pick a field by its name?
+ Square brackets
- Curly brackets
- Round brackets
- Angle brackets
> `MyRecord[City]` picks the field City. Curly brackets pick a position.
Q medium: What kind of value is `Sales[Quantity]` if `Sales` is a table?
+ A list
- A record
- A table with one row
- A single number
> One column of a table is a list with all values of this column.
Q medium: What kind of value is `Sales{0}` if `Sales` is a table?
+ A record
- A list
- A function
- A text
> One row has fields with names, so it is a record.
Q medium: What does the word `in` at the end of a query do?
+ It names the value that is returned
- It filters the last step of the query
- It loads the table into the data model
- It joins the query with another query
> Everything between `let` and `in` is preparation. The name after `in` is the result.
Q medium tf: In M, `Table.selectrows` and `Table.SelectRows` are the same function.
+ False
> M is case-sensitive. Only `Table.SelectRows` exists.
Q hard: What does `[A = 1, B = {4, 5, 6}][B]{2}` return?
+ 6
- 5
- 4
- An error, because a record cannot contain a list
> First take the field B, a list. Position 2 is the third item.
Q hard: Which expression does the same as `each [Points] * 2`?
+ `(row) => row[Points] * 2`
- `row[Points] => 2 * each`
- `{Points} * 2 for each row`
- `let Points = 2 in each`
> `each` is a short form of a function with one parameter.
=== 3.2 Transforming Columns with M
## 05/03/2025: is it March or May?

In India it is 5 March. A computer with US settings reads 3 May, without any error. The totals still fit, only the months are wrong. Good M code does not leave this to chance.

**Before you start:** finish lesson 3.1. Load [orders-messy.csv](/course-files/power-bi/orders-messy.csv) and look at it in a text editor first.

@pic steps | A safe order for cleaning a column | Trim: remove spaces at both ends | Unify: one way of writing | *Type with culture: say which country the format comes from | Check: look for errors and empty cells

## One function for many columns

`Table.TransformColumns` changes values **in place**. You give it a list of small lists: column, function, type.

```
Clean = Table.TransformColumns(Source, {
    {"Customer", each Text.Proper(Text.Trim(_)), type text},
    {"Email", each Text.Lower(Text.Trim(_)), type text}
})
```

Here `_` is the value of the cell, not the row. If you need several columns for one result, use `Table.AddColumn`:

```
WithNet = Table.AddColumn(Sales, "Net", each
    [Quantity] * [UnitPrice] * (1 - [Discount]), type number)
```

| Task | Function | Example and result |
|---|---|---|
| Spaces at the ends | `Text.Trim` | `"  Pune "` becomes `"Pune"` |
| Invisible signs | `Text.Clean` | removes line breaks |
| Part of a text | `Text.Start`, `Text.End`, `Text.Middle` | `Text.Start("P07-A", 3)` gives `"P07"` |
| Text before a sign | `Text.BeforeDelimiter` | `Text.BeforeDelimiter("Rao, Meera", ",")` gives `"Rao"` |
| Only digits | `Text.Select` | `Text.Select("Rs 4,200", {"0".."9"})` gives `"4200"` |
| Start of the month | `Date.StartOfMonth` | 17 April becomes 1 April |
| Round | `Number.Round` | `Number.Round(4.567, 2)` gives 4.57 |

## Types with a fixed culture

The **culture** says how a country writes dates and numbers. `en-IN` and `en-GB` put the day first, `en-US` puts the month first, `de-DE` uses a comma as the decimal sign.

```
Typed = Table.TransformColumnTypes(
    Clean,
    { {"Joined", type date}, {"Fee", type number} },
    "en-IN")
```

Without the third argument Power Query uses the setting of the file, and another file may have another setting.

## Step by step: set a type with the mouse

1. Delete the automatic step **Changed Type** if it is there.
2. Right-click on the header of the date column → **Change Type** → **Using Locale**.
3. Choose **Date** and **English (India)**.
4. Look at the formula bar: the culture `"en-IN"` is at the end.
5. Compare two dates with the text editor: one with a day above 12 and one below. With a wrong culture the first gives an error, and the second quietly swaps day and month.
6. On the tab **View** switch on **Column quality**. Set the profile from 1,000 rows to the **entire data set** in the status bar.

:::warning Whole number is not always a number
A phone number, a PIN code or a roll number is **text**. As a number, `0866` becomes 866 and the zero is lost for ever.
:::

## Where this is used

Exports from billing software, survey answers, bank statements: whenever people have typed something, or a file crosses a border.

## Guided practice

A column holds amounts such as `"₹ 1,25,000"`, `"₹ 900"` and `"-"`. Write one step that returns numbers and gives null for the dash.

:::solution
```
Amounts = Table.TransformColumns(Source, {
    {"Amount", each
        let digits = Text.Select(_, {"0".."9", "."})
        in if digits = "" then null else Number.FromText(digits, "en-IN"),
     type nullable number}
})
```
`Text.Select` keeps only digits and the point. Careful: a minus sign would be lost as well. If negative amounts exist, add `"-"` to the list and treat the single dash first.
:::

## Independent practice

Add a column `Initials` to the table `Customers` that shows the first letters of first name and last name. Tip: `Text.Split` returns a list. Then add a column with the length of the name.

## Common mistakes

- **Setting the type before cleaning.** `" 12 kg"` as a number gives an error.
- **`Text.Proper` for everything.** `"ABC Ltd"` becomes `"Abc Ltd"`.
- **Forgetting the type in `Table.AddColumn`.** The column then has the type *Any* and arrives in the model as text.

## Key takeaways

- Clean first, then set the type, then check.
- Write the culture into the step. Do not trust the computer.
- Numbers that you never add up are text.

## Homework

Solve the labs **Skip the report header** and **Dates in the right order** in the Power Query lab.
--- quiz
Q easy: What does `Text.Trim("  Delhi ")` return?
+ `"Delhi"`
- `"DELHI"`
- `"  Delhi"`
- `"D"`
> Trim removes the spaces at the beginning and at the end.
Q easy tf: A PIN code should have the data type text.
+ True
> You never add up PIN codes, and leading zeros must stay.
Q medium: The text 07/04/2025 is changed to a date with the culture `en-US`. Which date do you get?
+ 4 July 2025
- 7 April 2025
- 4 April 2025
- An error for every row
> US dates have the month first. That is why the culture must fit the source of the file.
Q medium: What does `_` stand for inside `Table.TransformColumns`?
+ The value of the current cell
- The whole table before the step
- The name of the previous step
- The number of the current row
> Each function receives only the value of its column. For several columns use `Table.AddColumn`.
Q medium: What happens to `0866` when you change the column to whole number?
+ It becomes 866
- It stays 0866
- It becomes null
- It becomes 8660
> A number has no leading zeros. Keep such codes as text.
Q medium: You need a new column from Quantity and UnitPrice. Which function do you use?
+ Table.AddColumn
- Table.TransformColumns
- Table.RenameColumns
- Table.TransformColumnTypes
> `Table.AddColumn` gives you the whole row, so you can use several fields.
Q hard: A file from Germany contains the text `1.250` for one thousand two hundred and fifty. You read it with `en-IN`. What is the result?
+ 1.25, without any warning
- 1250, because the culture is ignored
- An error, because the point is not allowed
- 0, because the text is not a number
> In Germany the point separates thousands. In India it is the decimal sign. Use `de-DE` for this file.
Q hard: Column quality shows 100% valid, but the refresh finds errors in row 40,000. What is the most likely reason?
+ The profile looked only at the first 1,000 rows
- The errors were created by a slicer in the report
- Column quality ignores columns with the type date
- The table in the source has too many columns
> Change the profile to the entire data set before you trust it.
=== 3.3 Custom Functions
## Write it once, use it everywhere

You have cleaned a column with five steps. Tomorrow the same work is needed in three other tables. Copying works, until a rule changes and you forget one copy. A **function** keeps the rule in one place.

**Before you start:** finish lessons 3.1 and 3.2.

@pic flow | What a function does | Input: for example a date | *Rule: written in one place | Output: for example 2025-26

## How a function looks

```
(d as nullable date) as nullable text =>
    if d = null then null
    else
        let
            StartYear = if Date.Month(d) >= 4 then Date.Year(d) else Date.Year(d) - 1,
            NextYear = Text.End(Text.From(StartYear + 1), 2)
        in
            Text.From(StartYear) & "-" & NextYear
```

This function returns the Indian financial year, which starts on 1 April.

| Part | Meaning |
|---|---|
| `(d as nullable date)` | The parameter, its type, and that it may be empty |
| `as nullable text` | The type of the result |
| `=>` | "becomes": the rule follows |
| `let … in` | Steps in between, as in every query |

## Step by step: create and test it

1. **New Source** → **Blank Query** → **Advanced Editor**. Replace everything by the code above. Click **Done**.
2. Name the query `fnFinYear`. The sign beside it is now **fx**.
3. Test it by hand: enter 31 March 2025 and click **Invoke**. You must get `2024-25`.
4. Test 1 April 2025. You must get `2025-26`. The border is where most errors live.
5. Delete the test queries that Power Query has made.
6. Open the query `Date` → **Add Column** → **Invoke Custom Function** → choose `fnFinYear` and the column `Date`.

The step in M:

```
WithFinYear = Table.AddColumn(Source, "FinYear", each fnFinYear([Date]), type text)
```

## Optional parameters

A parameter with the word `optional` may be left out. Then it is null, and you set a standard value.

```
(txt as nullable text, optional missing as nullable text) as nullable text =>
    let
        Standard = if missing = null then "Unknown" else missing,
        Clean = if txt = null then "" else Text.Proper(Text.Trim(txt))
    in
        if Clean = "" then Standard else Clean
```

## One function for each file

A function can also receive a file and return a table. This is what **Combine Files** builds for you. Written by hand it is short:

```
let
    ReadFile = (content as binary) as table =>
        Table.PromoteHeaders(Csv.Document(content, [Delimiter = ",", Encoding = 65001])),
    Source = Folder.Files("C:\Data\Branch"),
    Wanted = Table.SelectRows(Source, each [Extension] = ".csv"),
    WithData = Table.AddColumn(Wanted, "Data", each ReadFile([Content])),
    Result = Table.Combine(WithData[Data])
in
    Result
```

:::tip The easiest way to a function
Build a normal query for one example first. When it works, put `(content as binary) as table =>` in front of it and replace the fixed value by the parameter.
:::

## Where this is used

Tax rules, clean names, financial years, codes of a company, reading one page of an API: every rule that has a name in the office deserves a function.

## Guided practice

A bus company gives a discount: 10% from 5 tickets, 20% from 20 tickets. Write `fnDiscount` with the number of tickets as the parameter. Which four values do you test?

:::solution
```
(tickets as number) as number =>
    if tickets >= 20 then 0.20
    else if tickets >= 5 then 0.10
    else 0
```
Test the borders: 4 gives 0, 5 gives 0.10, 19 gives 0.10 and 20 gives 0.20. The largest limit must come first, otherwise 20 tickets would already stop at 10%.
:::

## Independent practice

Write `fnAgeGroup`. It receives an age and returns "Child" (under 18), "Adult" or "Senior" (from 60). Null must return "Unknown". Test five values and note the results.

## Common mistakes

- **Not thinking of null.** One empty cell, and the column shows an error.
- **A function for one single use.** A normal step is easier to read.
- **Fixed column names inside.** A function that receives a value works in every table.
- **Heavy work for each row.** A function that reads a file or web page for 100,000 rows makes 100,000 requests.

## Key takeaways

- A function is a rule with a name: input, rule, output.
- Give types to the parameters and to the result.
- Always test the borders and null.

## Homework

Solve the lab **Your own GST function**. Then write one sentence for each parameter that explains it to a colleague.
--- quiz
Q easy: Which sign separates the parameters of a function from its rule?
+ `=>`
- `<>`
- `:=`
- `&`
> `(x) => x * 2` reads: x becomes x times 2.
Q easy: What is the main advantage of a function?
+ A rule stands in one place and can be used often
- A table needs less memory in the data model
- The database no longer has to be connected
- The report gets a new page for each parameter
> When the rule changes, you change one query, and all uses follow.
Q medium: What does `((x) => x * x)(4)` return?
+ 16
- 8
- 4
- 44
> The function multiplies its input by itself: 4 times 4.
Q medium: A parameter is written as `optional rate as nullable number`. You call the function without it. Which value does it have?
+ null
- 0
- 1
- An empty text
> An optional parameter that is left out is null. The function should set a standard value.
Q medium: The financial year starts on 1 April. Which two dates test the border best?
+ 31 March and 1 April
- 1 January and 31 December
- 15 April and 15 May
- 1 April and 30 April
> Errors appear at the border, so test the last day before it and the first day after it.
Q medium tf: A function in M can receive a file and return a table.
+ True
> The Combine Files command builds exactly such a function.
Q hard: The rule is: `if n >= 5 then 0.1 else if n >= 20 then 0.2 else 0`. What does it return for 25?
+ 0.1, because the first condition is already true
- 0.2, because the largest limit always wins
- 0.3, because both discounts are added together
- 0, because the conditions contradict each other
> Conditions are checked from left to right. Put the largest limit first.
Q hard: A function calls a web service for each of 80,000 rows. There are only 200 different cities. What is the best change?
+ Call it for a list of the 200 different cities, then merge the result
- Call it twice for each row and then compare the two answers
- Change the type of the city column to whole number first
- Copy the function into 200 queries, one query for each city
> The number of requests falls from 80,000 to 200. The merge brings the result to all rows.
=== 3.4 Merge, Append and Pivot Patterns
## Side by side or one below the other?

Two tables can be put together in two ways. **Append** puts rows below each other. **Merge** adds columns from a partner table. Choosing the wrong kind of merge is the most frequent reason for lost or doubled sales.

**Before you start:** finish lesson 3.1. You need the course file and [budget-wide.csv](/course-files/power-bi/budget-wide.csv).

@pic cards | Three ways to change the shape of data | Append: more rows, same columns | *Merge: more columns, found by a key | Unpivot: columns become rows

## Six kinds of merge

Left table: orders. Right table: customers.

| Join kind | What stays | Typical question |
|---|---|---|
| **Left Outer** | All orders, customer if found | Add the segment to each order |
| **Inner** | Only orders with a customer | Only complete rows |
| **Left Anti** | Only orders **without** a customer | Which orders have a wrong number? |
| **Right Anti** | Only customers **without** an order | Who has not bought? |
| **Right Outer** | All customers, orders if found | Rare; swap the tables instead |
| **Full Outer** | Everything | Compare two lists |

**Rule:** Left Outer to enrich, Left Anti to check.

## Step by step: enrich and check

1. Open the query `Sales` → **Merge Queries as New**.
2. Choose `Stores` as the second table and click on `StoreID` in both. Join kind: **Left Outer**.
3. Read the line at the bottom. It says how many rows have found a partner.
4. Expand only `Region`. Switch off **Use original column name as prefix**.
5. Compare the number of rows before and after. It must be the same.
6. Repeat the merge with **Left Anti**. The result must be empty. This is your check query.

```
Joined = Table.NestedJoin(Sales, {"StoreID"}, Stores, {"StoreID"}, "Store", JoinKind.LeftOuter),
WithRegion = Table.ExpandTableColumn(Joined, "Store", {"Region"})
```

:::warning More rows than before?
Then the key appears twice in the right table. Each order finds two partners and is counted twice. Remove the duplicates in the right table first, or ask why they exist.
:::

:::note In a star schema you merge less
For a report you do not have to bring `Region` into `Sales`. A relationship does this in the model (Unit 4). Merge when you build a dimension or check data.
:::

## Append

**Append Queries** puts tables together by **column name**. `City` and `Town` become two columns, both half empty. Rename first, then append. Add a column with the origin, for example `Source = "Online"`, before you append.

## From wide to long

People like one column for each month. Models do not: twelve columns need twelve measures.

| Region | Jan | Feb |
|---|---|---|
| East | 100 | 120 |

becomes

| Region | Month | Amount |
|---|---|---|
| East | Jan | 100 |
| East | Feb | 120 |

Select the column that must **stay** → right-click → **Unpivot Other Columns**. A new column `Mar` is then included automatically. The opposite is **Pivot Column**: use it when one column holds names of attributes, such as "Height" and "Weight".

## Where this is used

Budgets from Excel, mark lists with one column for each subject, lists of two companies after a merger, checking bank payments against bills.

## Guided practice

Table A has 5 orders with the customer numbers 1, 1, 2, 3, 9. Table B has the customers 1, 2, 3, 3 (number 3 appears twice). How many rows do Left Outer, Inner and Left Anti return?

:::solution
- **Left Outer:** 1, 1 and 2 find one partner each: 3 rows. 3 finds two partners: 2 rows. 9 finds none but stays: 1 row. Together **6** rows.
- **Inner:** the same without 9: **5** rows.
- **Left Anti:** only 9: **1** row.
:::

## Independent practice

Load the table `Targets` of the course file and pivot `Region`, so that each region has its own column. Then unpivot it again and compare with the original. Which column names must you restore?

## Common mistakes

- **Text and number as keys.** `"12"` and `12` do not match. Give both columns the same type.
- **Different spelling.** Merge compares upper and lower case. Clean both keys first.
- **Unpivoting the chosen columns by name.** Next month's column is then forgotten.

## Key takeaways

- Append adds rows, merge adds columns.
- Count the rows before and after each merge.
- Models want long tables, people like wide ones.

## Homework

Solve the labs **From wide to long** and **Find orders with an unknown product**.
--- quiz
Q easy: Which command puts the rows of two tables below each other?
+ Append Queries
- Merge Queries
- Pivot Column
- Group By
> Append adds rows. Merge adds columns from a partner table.
Q easy: Which join kind keeps all rows of the left table?
+ Left Outer
- Inner
- Left Anti
- Right Anti
> Left Outer keeps every left row, with or without a partner.
Q medium: You want to see only the payments that have no matching bill. Which join kind do you use, with payments on the left?
+ Left Anti
- Left Outer
- Inner
- Full Outer
> Left Anti returns exactly the left rows without a partner.
Q medium: After a Left Outer merge and expanding, the table has more rows than before. What is the reason?
+ The key appears more than once in the right table
- The key column of the left table is empty in some rows
- The left table was sorted before the merge
- The right table has more columns than the left one
> Each left row is repeated for each partner that it finds.
Q medium: A file gets a new month column every month. Which command keeps working without changes?
+ Unpivot Other Columns with the region selected
- Unpivot Only Selected Columns with all the months selected
- Pivot Column with the region selected as values
- Remove Other Columns with the first month selected
> Everything except the selected column is unpivoted, so new months are included.
Q medium tf: Append matches the columns of two tables by their position.
+ False
> Append uses the column names. Different names lead to separate, half empty columns.
Q hard: Left keys: A, A, B, C. Right keys: A, B, B. How many rows does an Inner merge return after expanding?
+ 4
- 3
- 5
- 6
> A finds one partner twice (2 rows), B finds two partners (2 rows), C finds none.
Q hard: A merge on the customer number finds no partner at all, although the numbers look the same. What do you check first?
+ Whether one key is text and the other one is a number
- Whether both of the tables have the same number of rows
- Whether the two tables were loaded from the same folder
- Whether the key is the first column in both of the tables
> Values of different types never match. Extra spaces are the second candidate.
=== 3.5 Error Handling and Data Quality Checks
## The row that nobody missed

A refresh without an error message is not proof of good data. An amount that could not be read may disappear quietly, and the report shows a total that is too small. A good pipeline does two things: it does not stop because of one bad cell, and it **tells** you about it.

**Before you start:** finish lesson 3.2. You need [orders-messy.csv](/course-files/power-bi/orders-messy.csv).

@pic flow | Good rows go to the report, bad rows go to a list | Raw data | *Check: one rule for each problem | Clean table: goes to the model | Problem list: goes to a person

## Two kinds of errors

| Kind | Example | What happens |
|---|---|---|
| **Step error** | A column has a new name | The whole query stops |
| **Cell error** | "N/A" as a number | Only this cell shows *Error* |

When you load a table with cell errors, these cells arrive in the model empty. Power BI shows a short message with the number of errors, and in the Service hardly anybody sees it.

## try and otherwise

```
Safe = Table.AddColumn(Source, "QtyNumber", each
    try Number.FromText([Qty], "en-IN") otherwise null, type nullable number)
```

`try` tests an expression. If it fails, the value after `otherwise` is used. Without `otherwise` you get a record with the details:

| Field | Content |
|---|---|
| `HasError` | true or false |
| `Value` | The result, if there is no error |
| `Error` | A record with `Reason`, `Message` and `Detail` |

:::warning Never hide errors with zero
`otherwise 0` looks harmless. But an average then counts a zero that nobody measured. Use null and report the row.
:::

## Step by step: a query that reports bad rows

1. Prepare a query `Orders` from the messy file: header removed, types set, amount as a number or null, all columns kept.
2. Right-click on `Orders` → **Reference**. Name the new query `Problems`.
3. Open the Advanced Editor and enter:

```
let
    Source = Orders,
    Codes = List.Buffer(Products[ProductID]),
    Checked = Table.AddColumn(Source, "Problem", each
        if [Amount] = null then "Amount is missing"
        else if [Qty] = null or [Qty] <= 0 then "Quantity is not valid"
        else if not List.Contains(Codes, [Product Code]) then "Product is unknown"
        else null, type nullable text),
    OnlyBad = Table.SelectRows(Checked, each [Problem] <> null)
in
    OnlyBad
```

4. Add a group: **Group By** `Problem` with **Count Rows**. This small table is your quality report.
5. Load it and show it on a page called "Data check". Hide this page from normal readers.

The rules are read from top to bottom, so each row shows only its **first** problem.

## Find duplicates

```
Twice = Table.SelectRows(
    Table.Group(Orders, {"Order No"}, { {"Lines", each Table.RowCount(_), Int64.Type} }),
    each [Lines] > 1)
```

Not every repeated number is an error. In a table with one row for each item, an order number appears several times. So first ask: what is the grain?

## Stop on purpose

Sometimes no report is better than a wrong one. Then raise an error yourself:

```
Result = if Table.RowCount(Orders) < 100
    then error "Only a few rows arrived. Please check the export."
    else Orders
```

The refresh fails, the old data stays, and the owner gets a message.

## Where this is used

Banks compare the sum of payments with the closing balance. Hospitals look for patients without a date of birth. Colleges check marks above 100.

## Guided practice

A file has 1,000 rows. After cleaning, the model has 982 rows. Your colleague says: "The bad ones were removed." What do you ask?

:::solution
Which 18 rows, why, and how much money is in them? The rule is: rows in = rows loaded + rows reported. Here 1,000 = 982 + 18 must be shown in the quality report. Eighteen rows can be harmless duplicates, or the largest orders of the month.
:::

## Independent practice

Add two rules of your own to `Problems`, for example a date in the future or an empty city. Create one bad row in a copy of the file and test whether your rule finds it.

## Common mistakes

- **Remove Errors as the first idea.** This button deletes the whole row.
- **Catching everything.** `try` around the source hides that the file is missing.
- **A report about errors that nobody reads.** Write down who gets it and what this person does.

## Key takeaways

- `try … otherwise null` keeps the refresh alive.
- Every row that you leave out must appear in a list.
- Rows in = rows loaded + rows reported.

## Homework

Finish **Assignment 3: A cleaning pipeline in M**. The lab **Amounts that are not numbers** is a good preparation.
--- quiz
Q easy: What does `try 1 / "a" otherwise null` return?
+ null
- 0
- 1
- The text "a"
> The division fails, so the value after `otherwise` is used.
Q easy: What happens to a cell with an error when the table is loaded into the model?
+ The cell arrives empty
- The cell shows the original text
- The cell is set to the average
- The cell keeps the last good value
> The model cannot store an error. The value is blank, and this is easy to overlook.
Q medium: Why is `otherwise 0` dangerous for a missing amount?
+ Averages then count a value that nobody measured
- The query then runs in the database only
- Zero cannot be stored in a number column
- The other rows of the table are deleted
> Null says "not known". Zero says "known, and it is nothing".
Q medium: What does the command Remove Errors do?
+ It deletes the rows with an error in the chosen columns
- It replaces every error by the value zero
- It repairs the wrong values in the source file
- It moves the wrong rows to a new query
> The whole row is gone, also its good cells. Report such rows before you remove them.
Q medium: A file has 500 rows, 480 are loaded. Which number must the quality report show?
+ 20 rows, each with a reason
- 480 rows, each with a date
- 500 rows, without any reasons
- 0 rows, because the refresh worked
> Rows in must equal rows loaded plus rows reported.
Q medium tf: The expression `try x` without `otherwise` returns a record with the field `HasError`.
+ True
> The record also contains the value or the details of the error.
Q hard: A check query tests "amount missing" first and "product unknown" second. A row has both problems. What does the report show?
+ Only "amount missing", because the first true rule wins
- Only "product unknown", because the last rule wins
- Both problems, because all of the rules are always added
- No problem, because the two rules cancel each other out
> `if … else if` stops at the first true condition. To see all problems, use one column for each rule.
Q hard: The daily file arrives almost empty because an export failed. What is the best behaviour?
+ The refresh stops with a clear message and the old data stays
- The few rows are loaded and the report shows a very bad day
- The missing rows are filled with the values of the day before
- The query ignores the file and shows no message to anybody
> With `error` you stop on purpose. Readers see yesterday's correct data instead of a wrong picture.
=== 3.6 Parameters and Reusable Queries
## From the test folder to the real folder in ten seconds

A report has eight queries, and in each one stands `C:\Users\Rahul\Test`. Before the report goes live, somebody must change eight paths and will forget one. With a **parameter** you change one value.

**Before you start:** finish lesson 3.5. Keep your queries from this unit open.

@pic star | One parameter controls many queries | *Environment: Test or Live | Folder path | Server name | Database name | Number of rows

## Parameters

A parameter is a small query that returns one value, with a window for changing it.

| Field | Good practice |
|---|---|
| Name | Starts with `p`, for example `pFolder` |
| Description | One sentence and an example |
| Type | Never *Any*: the Service cannot change such a parameter |
| Suggested values | **List of values**, if only certain values are allowed |

## Step by step: switch between test and live

1. **Transform data** → **Manage Parameters** → **New Parameter**.
2. Name `pEnvironment`, type **Text**, suggested values **List of values**: `Test`, `Live`. Current value: `Test`.
3. Create a blank query `Folder` and enter:

```
let
    Paths = [
        Test = "C:\Data\Test\",
        Live = "C:\Data\Live\"
    ]
in
    Record.Field(Paths, pEnvironment)
```

4. Use it in your source step:

```
Source = Csv.Document(File.Contents(Folder & "orders-messy.csv"),
    [Delimiter = ",", Encoding = 65001])
```

5. Create both folders and put a copy of the file into each. Delete ten rows in the test copy.
6. Change `pEnvironment` to `Live` and apply the changes. The number of rows changes, and no query was touched.
7. After publishing you can change parameters in the **settings of the semantic model** → **Parameters**, without opening Desktop.

:::tip Small data for development
A parameter `pRows` with `Table.FirstN(Source, pRows)` keeps the test version quick. Do not forget to remove the limit for the live version, for example with `if pEnvironment = "Test" then … else …`.
:::

## Reference or duplicate?

| | Reference | Duplicate |
|---|---|---|
| What it is | Starts with the result of the first query | A full copy of all steps |
| Original changes | The new query changes too | Nothing happens |
| Use | Several tables from one cleaned source | Trying something out |

A referenced query is not a stored result. If three tables refer to `Orders`, Power Query may read the source several times.

## Organise queries for others

1. Make groups: `1 Parameters`, `2 Sources`, `3 Cleaning`, `4 Model`, `5 Checks`. Right-click on a query → **Move To Group**.
2. Switch off **Enable load** for all queries that the model does not need. Their names appear in italics.
3. Rename steps. `Only paid orders` says more than `Filtered Rows3`.
4. Explain the reason, not the action. In the Advanced Editor a comment starts with `//`:

```
// Orders before April 2024 were booked in the old system and are not complete
OnlyNew = Table.SelectRows(Typed, each [Order Date] >= #date(2024, 4, 1))
```

5. Look at **View** → **Query Dependencies**. The arrows should go in one direction, from sources to model tables.

## Where this is used

Companies move a report from development to test to production. In deployment pipelines (Unit 13) parameter rules do this change automatically. Consultants use the same file for several customers and change only the server name.

## Guided practice

A model has the queries `Orders raw`, `Orders clean`, `Sales` and `Problems`. Which ones do you load into the model, and which ones are references?

:::solution
`Orders raw` reads the file and is not loaded. `Orders clean` is a reference to it and is not loaded either. `Sales` and `Problems` are references to `Orders clean`. Both are loaded: `Sales` for the report, `Problems` for the data check page.
:::

## Independent practice

Give your project from this unit to a classmate without a word. After five minutes ask: where is the source, where is the cleaning, how do I switch to the live folder? Note what the person did not find and improve it.

## Common mistakes

- **Passwords in parameters.** Everybody who may edit the file can read them. Credentials belong in the data source settings.
- **Loading helper queries.** The field list fills with tables that nobody understands.
- **A path to your own desktop.** It works on one computer in the world.

## Key takeaways

- Everything that differs between test and live belongs in a parameter.
- Load only the tables that the model needs.
- Good names and groups save the next person hours, and this person is often you.

## Homework

Start **Unit project 1: A data pipeline that lasts**. Set up the groups and parameters first, then the sources.
--- quiz
Q easy: What is a parameter in Power Query good for?
+ Changing one value that many queries use
- Protecting the report with a password
- Drawing a chart from two tables
- Deleting old rows in the database
> The value stands in one place, for example the folder or the server name.
Q easy: Where does a comment begin in a line of M code?
+ After two slashes: `//`
- After a hash sign: `#`
- After two dashes: `--`
- After a question mark: `?`
> `//` starts a comment up to the end of the line. Two dashes are used in SQL and DAX.
Q medium: You want three model tables from one cleaned query, and all must follow its changes. What do you use?
+ Reference
- Duplicate
- Append
- Export to CSV
> A reference starts with the result of the first query. A duplicate is an independent copy.
Q medium: A helper query is only used by other queries. What do you do?
+ Switch off Enable load
- Delete it after the first refresh
- Hide all its columns in the report
- Change all its columns to text
> It still works for the other queries, but no table is created in the model.
Q medium tf: A password should be stored in a text parameter, so that colleagues do not have to look for it.
+ False
> Everybody with access to the file can read parameters. Credentials belong in the data source settings.
Q medium: Which name for a step helps the next developer most?
+ Only paid orders
- Filtered Rows3
- Step 7
- Custom1
> The name should say what the result is, so that nobody has to read the code.
Q hard: After publishing, you cannot change a parameter in the settings of the semantic model. What is a likely reason?
+ The parameter has the type Any
- The parameter has a description
- The parameter has a list of values
- The parameter is used by two queries
> Give each parameter a clear type such as Text. Parameters of the type Any cannot be edited in the Service.
Q hard: Three loaded tables refer to one query that reads a large file. The refresh is slow. Which explanation fits best?
+ A reference is not a stored result, so the file may be read several times
- References are always loaded into the model as hidden copies of the file
- Three tables may not use the same file, so Power Query waits for a lock
- A reference changes the file into a database before the tables are loaded
> Each loaded table runs its own chain of steps. A dataflow or a database table can store the cleaned result.
