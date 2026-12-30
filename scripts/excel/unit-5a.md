=== 5.1 Introduction to Power Query
minutes: 40
obj: Explain what Power Query does and why the steps are recorded
obj: Name the four parts of the Power Query Editor
obj: Make a first query from a table and load the result
## Do it once, not every month

In Unit 3 you cleaned a list with formulas, Find and Replace and Text to Columns. Next month a new file arrives, and you start again. **Power Query** records every step. Next month you press **Refresh**, and all steps run again by themselves.

**Before you start:** finish Units 3 and 4. Download the [Unit 5 practice workbook](/course-files/excel/unit-5-practice.xlsx).

![Get, transform, load, and again with Refresh](/course-img/excel/5-1-flow.svg)

:::note Which versions have it?
- **Windows:** Excel 2016 and later, and Excel 365. Look for **Get & Transform Data** on the Data tab.
- **Mac:** Excel 365, with files such as Excel, CSV and JSON as sources. Reading a whole **folder** (lesson 5.7) needs Windows.
- **Excel for the web:** you can import and refresh from some sources.

Microsoft describes the differences on its page [About Power Query in Excel](https://support.microsoft.com/en-us/excel/about-power-query-in-excel). This unit is written for Windows.
:::

## Three stages

1. **Get:** connect to a source: a file, a folder, a table, a web page, a database.
2. **Transform:** clean and rearrange. You click, and Power Query writes each click down.
3. **Load:** put the result in a table or in the data model.

The source is **never changed**. Power Query only reads it. That is a big difference from cleaning by hand.

## The editor

![The Power Query Editor with its four parts](/course-img/excel/5-1-editor.svg)

| No. | Part | What it is for |
|---|---|---|
| 1 | **Ribbon** | The commands: Home, Transform, Add Column, View |
| 2 | **Queries** | The list of your queries, at the left |
| 3 | **Preview** | The data after the step you have selected |
| 4 | **Applied Steps** | Every step in order. Click one to see the data at that moment |

Applied Steps is the heart. Click the cross beside a step to delete it, the gear to change it. There is no **Undo**, and you do not need it: delete the step.

## Step by step: your first query

1. Open the sheet **Products** and click in the table.
2. Data → **From Table/Range**. The editor opens.
3. Look at **Applied Steps**: Source and Changed Type are there already.
4. Click the heading **Category**, then the arrow, and keep only **Electronics**.
5. Right-click **Code** → **Remove**.
6. Add Column → **Custom Column**. Name: `Price with GST`. Formula: `[Price]*1.18`.
7. At the right, give the query the name `Electronics`.
8. Home → **Close & Load**. A new sheet with the result appears.

:::answer Check your work
| Product | Category | Price | Price with GST |
|---|---|---|---|
| Calculator | Electronics | 550 | 649 |
| Desk lamp | Electronics | 850 | 1,003 |
| Headset | Electronics | 1,800 | 2,124 |

The table `Products` still has all eight rows and all its columns.
:::

9. Now the best part. Change the price of the Headset in `Products` to 2,000. Go to the result → right-click → **Refresh**. It shows 2,360. Set the price back to 1,800.

## Power Query, formulas or a macro?

| Task | Best tool |
|---|---|
| Clean and join data that comes again and again | Power Query |
| Calculate while somebody is typing | Formulas |
| Summarise | Pivot table |
| Click and press buttons for the user | Macro (Unit 6) |

## Where this is used

An assistant used to spend every first Monday of the month on the same report: open five files, delete rows, copy, paste. Since she built it in Power Query, it takes one click and ten minutes of checking. Nobody asks any more why two reports show different numbers.

## Guided practice

1. Click the step **Source** in your query. What do you see? Click the last step again.
2. Delete the filter step. How many rows are left?

:::answer Check your work
1: The data as it was before all changes. 2: Eight products. To open the editor again: Data → Queries & Connections → double-click the query.
:::

## Independent practice

Make a query from the table `Customers` that shows only schools, with the columns Customer and City, sorted by city.

:::answer Check your work
Three rows: Bright School in Hyderabad, Eastern College in Kolkata and Green Valley School in Pune.
:::

## Common mistakes

- **Changing the result table by hand.** The next Refresh overwrites it.
- **Looking for Undo.** Delete the step.
- **Typing capitals wrongly.** Power Query distinguishes `price` and `Price`.
- **Names such as Query1.** Give each query a clear name straight away.

## Key takeaways

- Get, transform, load. Then only Refresh.
- Every click becomes a step you can see, change and delete.
- The source stays as it is.

## Homework

Look for a task in your life or work that you repeat every week or month with the same steps. Write down the steps as a numbered list. This is your first Power Query plan.
--- quiz
Q easy: What happens to the source file when you transform data in Power Query?
+ Nothing, it is only read
- It is cleaned as well
- It is deleted
- It is renamed
> The result is written to a new place.
Q easy: Where do you see everything the query does, in order?
+ Applied Steps
- The formula bar of the sheet
- The Name Box
- Page Layout
> Click a step to see the data at that moment.
Q medium: New data has arrived in the source. What do you do?
+ Refresh
- Build the query again
- Copy the new rows into the result
- Delete the result
> All recorded steps run again.
Q medium: You notice a wrong step. How do you undo it?
+ Delete the step in Applied Steps
- Ctrl + Z
- Close Excel
- Undo in the source file
> The editor has no Undo, but every step can be removed or changed.
Q medium: Somebody types a correction directly in the result table. What happens at the next Refresh?
+ The correction is lost
- It is kept
- It goes to the source
- Refresh is refused
> Correct it in the source or in the query.
Q hard: Which task fits Power Query best?
+ Cleaning the same export every month
- Showing a total while an order is typed
- Drawing a chart
- Locking cells with a password
> It is made for steps that are repeated with new data.
Q easy tf: In Power Query, `Price` and `price` are the same column name.
+ False
> Power Query looks at capital letters.
Q medium: Which command makes a query from a table in the open workbook?
+ Data → From Table/Range
- Insert → Table
- Home → Format as Table
- Data → Text to Columns
> The editor opens with the table as its source.
=== 5.2 Importing Data
minutes: 45
obj: Import a CSV file with the right data types
obj: Keep leading zeros and read dates in the right order
obj: Choose where the result is loaded
## The first minute decides

Most problems with imported data come from one moment: the program **guesses** what is a number and what is a date. In this lesson you take over the decision.

**Before you start:** download the [orders file](/course-files/excel/unit-5-orders.csv). It has {{u5.n}} orders from January to March 2026. Do not open it in Excel. Save it in a folder such as `C:\Excel`.

![The same line read wrongly and correctly](/course-img/excel/5-2-types.svg)

## Sources

Data → **Get Data** shows the list:

| From File | From Other Sources |
|---|---|
| Text/CSV, Workbook, JSON, XML, PDF, Folder | Table/Range, Web, databases |

PDF needs Excel 365 for Windows. For a web page, Power Query looks for tables in the page. This works well for simple tables, and not for pages that load their content later.

## What Power Query guesses

After import, look for the step **Changed Type**. It was made automatically, from the first 200 rows:

| Column | File | Guess | Right |
|---|---|---|---|
| CustomerID | `0002` | Whole number: 2 | **Text**: 0002 |
| Date | `02/01/2026` | Depends on the computer: 2 January or 1 February | **Date, day first** |
| Units | `2` | Whole number | Whole number |

:::warning Decide yourself
Delete the automatic step **Changed Type**, and set every type yourself. This takes 30 seconds and prevents most later mistakes.
:::

The small sign in each heading shows the type: `ABC` text, `123` whole number, `1.2` decimal, a calendar for a date, `ABC123` not decided.

## Step by step

1. In a new workbook: Data → **From Text/CSV** → choose the file.
2. In the preview, check the separator (comma). Press **Transform Data**, not Load.
3. Applied Steps: delete **Changed Type**. Every column is text now, and `0002` has its zeros again.
4. Click the sign in the heading of **Units** → **Whole Number**.
5. **Date:** click the sign → **Using Locale** → Data Type: Date, Locale: **English (India)** → OK. Now day and month are read in the right order on **every** computer.
6. Leave OrderNo, CustomerID and Code as text: click the sign → **Text**.
7. Name the query `Orders`. Home → **Close & Load**.

:::answer Check your work
{{u5.n}} rows. The first order is N1001 on 2 January 2026 by customer 0002, and no date is empty or shows Error. The Units add up to {{u5.units}}.
:::

## Close & Load To

The small arrow below Close & Load offers **Close & Load To…**:

| Choice | Use it when |
|---|---|
| Table | You want to see the rows |
| PivotTable Report | You need only a summary |
| **Only Create Connection** | The query is an intermediate step for others |
| Add this data to the Data Model | You have many rows or several tables (5.11) |

A worksheet ends at 1,048,576 rows. With a connection or the data model you can work with more.

:::tip See only what you need
Remove columns and rows you do not need **early**, as one of the first steps. The query becomes faster, and the file smaller.
:::

## Where this is used

An online shop gets a file from its payment company every day, with amounts such as `1.200,50`, because the company is in Germany. With **Using Locale → German**, Power Query reads 1200.50. Before that, somebody replaced points and commas by hand and was sometimes wrong by a factor of a hundred.

## Guided practice

1. Import the sheet `Customers` from the practice workbook into the same new workbook (Get Data → From Workbook).
2. What happens to CustomerID there? Why?

:::answer Check your work
1: The Navigator shows sheets and tables. Choose the **table** (the sign has a blue heading row), because it contains no title rows. 2: The zeros stay, because the cells are stored as text in the workbook. Check it all the same.
:::

## Independent practice

Import the CSV a second time, and leave the automatic step Changed Type as it is. Compare the two results: CustomerID and Date. Then delete this query.

## Common mistakes

- **Pressing Load at once** and not looking.
- **Opening the CSV in Excel first and saving it.** Excel has then already destroyed the zeros in the file.
- **Two steps Changed Type,** one automatic and one by hand. The first has already done the damage.
- **Files on the desktop of one person.** Others cannot refresh the query.

## Key takeaways

- Choose Transform Data, delete the automatic types, set your own.
- Codes are text; dates with Using Locale.
- Decide where the result is loaded: table, pivot table or only a connection.

## Homework

Find a CSV file, for example open data from a government website or an export from your bank. Import it with the right types. Write down which columns were guessed wrongly and what you did.
--- quiz
Q easy: What do you press in the preview when you want to check the data first?
+ Transform Data
- Load
- Cancel
- Refresh
> The editor opens, and you can set the types yourself.
Q medium: The code `0002` appears as 2. Which step caused it?
+ The automatic Changed Type
- Source
- Close & Load
- Promoted Headers
> The column was turned into a number. Delete the step and choose Text.
Q medium: A file has dates such as `02/01/2026` for 2 January. How do you make sure that every computer reads them correctly?
+ Change the type Using Locale, with the right country
- Format the cells as a date
- Sort the column
- Change the settings of each computer
> The locale tells Power Query how the date is written in the file.
Q medium: A query is needed only as a step for another query. How do you load it?
+ Only Create Connection
- As a table on a new sheet
- As a chart
- As a PDF
> It then takes no space on a sheet.
Q medium: When should you remove columns you do not need?
+ As early as possible
- After loading
- Never
- Only if the file is smaller than 1 MB
> The later steps then have less to do.
Q hard: Why should you not open a CSV in Excel and save it before the import?
+ Excel may already have changed codes and dates in the file
- The file becomes too large
- Power Query cannot read saved files
- The separator is always lost
> Leading zeros and 16-digit numbers would be gone for ever.
Q easy tf: The sign `ABC` in a column heading means text.
+ True
> `123` means a whole number, and a calendar means a date.
Q hard: A German file has the amount `1.200,50`. You import it with the locale English (India). What is the problem?
+ Point and comma have the opposite meaning
- The amount is negative
- There are too many decimals
- Nothing, it is read correctly
> Use the locale German for this column.
=== 5.3 Data Transformation
minutes: 55
obj: Turn a report made for people into a list made for Excel
obj: Remove rows, use the first row as headings and fill down
obj: Unpivot columns into rows
## Reports are for eyes, lists are for Excel

You have seen it in lesson 4.1: a pivot table needs one row for each record. But what you get is often a pretty report with a title, empty cells, totals, and months side by side. Power Query turns it into a list with seven clicks.

**Before you start:** save the [Unit 5 practice workbook](/course-files/excel/unit-5-practice.xlsx) and close it. Work in a **new** workbook.

![A report with months as columns becomes a list](/course-img/excel/5-3-unpivot.svg)

## What is wrong with the report

| Problem | Step in Power Query |
|---|---|
| Three rows with a title above the table | Remove Rows → **Remove Top Rows** |
| The headings are ordinary data | **Use First Row as Headers** |
| The region stands only in the first row | **Fill Down** |
| Totals between the data | **Filter** |
| Jan, Feb and Mar as columns | **Unpivot** |

## Step by step

1. Data → Get Data → From File → **From Workbook** → choose the practice workbook → the **sheet** `5.3 Report` → Transform Data.
2. If there are automatic steps such as Promoted Headers or Changed Type, delete them, so that only Source and Navigation are left.
3. Home → Remove Rows → **Remove Top Rows** → `3`.
4. Home → **Use First Row as Headers**. Delete the new Changed Type step.
5. Click **Region** → Transform → **Fill → Down**.
6. Arrow at **City** → untick **(null)**. All total rows are gone, because they have no city.
7. Right-click **Total** → Remove.
8. Click **Region**, hold **Ctrl**, click **City** → right-click → **Unpivot Other Columns**.
9. Double-click the headings: Attribute becomes `Month`, and Value becomes `Sales`. Set the type of Sales to Whole Number.
10. Name the query `Report` → Close & Load.

:::answer Check your work
{{u5.widen}} rows: six cities × three months. The sum of Sales is {{u5.wide}}, the same as the grand total of the report. The first rows:

| Region | City | Month | Sales |
|---|---|---|---|
| South | Chennai | Jan | 50 |
| South | Chennai | Feb | 62 |
| South | Chennai | Mar | 58 |
| South | Hyderabad | Jan | 71 |
:::

:::key Unpivot Other Columns
There is also "Unpivot Columns" for the three months. But **Other** is better: you say which columns stay. If April appears next month, it is included by itself.
:::

## The order matters

If you **sort** before you fill down, the cities get the wrong region. If you unpivot **before** you remove the Total column, "Total" becomes a month. After each step, look at the preview and ask: is this what I expected?

## More tools you will need often

| Tab | Command | Example |
|---|---|---|
| Transform | Format → Trim, Clean, Capitalize Each Word | Names |
| Transform | Split Column → By Delimiter | `Rao, Kavya` |
| Transform | Replace Values | `Hyd` → `Hyderabad` |
| Transform | Pivot Column | The opposite of unpivot |
| Transform | Group By | A summary, like a pivot table |
| Add Column | Conditional Column | If…then without a formula |
| Add Column | Column From Examples | Like Flash Fill, but it can be repeated |

The commands on **Transform** change the column. Those on **Add Column** keep the old one and add a new one.

## Where this is used

A ministry publishes the number of students for each district with a column for each year from 2010 to 2025. For a line chart you need a list with district, year and number. Unpivot does it in one click, and next year's column is included at the next refresh.

## Guided practice

1. Click through the steps of your query from top to bottom, and describe each change in one sentence.
2. Make a pivot table from the result: Region in Rows, Month in Columns.

:::answer Check your work
2: South 121, 128, 138; East 68, 69, 75; West 154, 155, 169. It looks like the old report, but now you can filter and group it.
:::

## Independent practice

Right-click your query → **Reference**. In the new query, use Transform → **Group By** to get the sum of Sales for each city. Which city is first?

:::answer Check your work
Mumbai with 272, then Hyderabad 217, Pune 206, Chennai 170, Kolkata 123 and Bhubaneswar 89.
:::

## Common mistakes

- **Unpivoting the months** and not "other columns": April is left out later.
- **Filtering total rows by their name.** "South total" is found today, but not the total of a new region. An empty city is the safer sign.
- **Loading the report and the list** to the same workbook without clear names.
- **Fill Down finds nothing,** because the cells hold an empty text and not `null`. Replace the empty text by `null` first.

## Key takeaways

- Top rows away, headings, fill down, filter, unpivot.
- One record for each row, one kind of information for each column.
- The order of the steps matters. Compare the total at the end.

## Homework

Find a table on the internet with years or months as columns. Turn it into a list with Power Query and make a line chart from it. Hand in a screenshot of Applied Steps.
--- quiz
Q easy: What does Unpivot do?
+ It turns columns into rows
- It deletes columns
- It sorts columns
- It adds up columns
> Three month columns become one column Month and one column Sales.
Q medium: Why is "Unpivot Other Columns" safer than unpivoting Jan, Feb and Mar?
+ New months are included by themselves
- It is faster
- It keeps the totals
- It changes the source
> You name the columns that stay, and all others are unpivoted.
Q medium: The region stands only in the first row of each block. Which command repeats it?
+ Fill → Down
- Replace Values
- Split Column
- Group By
> It copies each value into the empty cells below.
Q medium: You sort the rows by sales **before** you fill down the region. What is the result?
+ Many cities get the wrong region
- Nothing changes
- All regions are deleted
- The query is faster
> Fill Down copies the value from the row above, so the original order must still be there.
Q hard: Six cities and three months are unpivoted. How many rows are there?
+ 18
- 9
- 6
- 24
> Each city gets one row for each month: 6 × 3.
Q medium: What is the difference between the tabs Transform and Add Column?
+ Transform changes a column, and Add Column makes a new one
- Transform is for text, and Add Column is for numbers
- There is no difference
- Add Column changes the source
> Many commands are on both tabs.
Q easy: Which command makes the first row of data into headings?
+ Use First Row as Headers
- Fill Down
- Remove Top Rows
- Pivot Column
> It is on the Home tab.
Q medium tf: The column Total should be removed before you unpivot.
+ True
> Otherwise Total appears as one more month, and every sum is twice as high.
=== 5.4 Removing Errors
minutes: 40
obj: Find out why Power Query shows an error
obj: Replace, remove or keep errors on purpose
obj: Tell a cell error from a step error
## Two kinds of errors

- **Cell error:** one cell shows `Error`, and the rest is fine. The value does not fit the type.
- **Step error:** the whole preview is replaced by a yellow message. A step cannot run, for example because a column is missing.

**Before you start:** repeat lesson 3.9. Open the sheet **5.4 Errors** in the [Unit 5 practice workbook](/course-files/excel/unit-5-practice.xlsx).

![Errors, empty cells and good values in one column](/course-img/excel/5-4-errors.svg)

## See the quality of a column

View → tick **Column quality**, **Column distribution** and **Column profile**. Above each column you see what is Valid, Error and Empty. Below the preview you find count, minimum and maximum.

:::warning Only the first 1,000 rows
At the bottom left it says "Column profiling based on top 1000 rows". Click it and choose **entire data set**. Otherwise an error in row 5,000 stays hidden.
:::

## Step by step

1. Click in the table on the sheet → Data → From Table/Range.
2. The column Amount has mixed content. Set its type to **Decimal Number**.
3. Three cells show `Error`. Click **beside** the word in the cell E04. Below the preview you read the reason: the text `5oo` cannot be turned into a number.
4. Keep the errors for the report first: right-click the query → **Duplicate** → name it `Error list`. Select Amount → Home → Keep Rows → **Keep Errors**.
5. Back in the first query: select Amount → Transform → Replace Values → **Replace Errors** → type `null`.
6. Close & Load.

:::answer Check your work
| Order | What it was | After the type change | At the end |
|---|---|---|---|
| E02 | `n/a` | Error | null |
| E04 | `5oo`, with two letters o | Error | null |
| E06 | empty | null | null |
| E07 | text `1,500` | 1500 | 1500 |
| E08 | `#DIV/0!` | Error | null |

Six amounts are left: 450, 1,200, 800, 1,500, 300 and 950. Together 5,200.
:::

## null is not zero

`null` means "nothing there". Sums skip it, but a calculation with it gives null again: `null + 5` is null. If you want 0, replace null by 0, and be sure that 0 is true (lesson 3.9).

## Three ways to treat errors

| Command | Use it when | Danger |
|---|---|---|
| **Replace Errors** | You want to keep the row | Nobody sees it any more |
| **Remove Errors** | The row is useless without the value | Rows disappear silently |
| **Keep Errors** | You want a list of problems | |

The best solution is often two queries: one clean result, and one list of errors that somebody looks at after each refresh. It should be empty.

## Step errors and their reasons

| Message | Usual reason | What to do |
|---|---|---|
| The column 'Amt' of the table wasn't found | A heading has changed | Correct the name in the step |
| Could not find file | The file was moved or renamed | Source → gear → new path |
| We couldn't convert to Number | A type change in the middle | Look at the error cell |
| The key didn't match any rows | A sheet or table was renamed | Correct the Navigation step |

Click through the steps from top to bottom. The **first** step that shows the message is the one to repair.

## Where this is used

A logistics company reads 30 files from drivers every night. The query `Error list` sends its rows to the planner's sheet. On most mornings it is empty. When it is not, she calls the driver before the invoice is written, not after.

## Guided practice

1. Correct `5oo` in the sheet to `500` and refresh. What changes in both queries?
2. Why does `1,500` not give an error?

:::answer Check your work
1: The sum rises to 5,700, and the error list gets shorter by one row. 2: Power Query uses the locale of your computer. With an Indian, UK or US setting, the comma separates thousands. With a German setting, it would be 1.5.
:::

## Independent practice

Add Column → **Conditional Column** named `Status`: "Empty" if Amount equals null, otherwise "OK". Then think: at which place among the steps does it have to stand, so that errors and empty cells can still be told apart?

:::answer Check your work
Before Replace Errors, the errors are still errors, and the column would show an error too. After it, both are null. To tell them apart, you need `try` in a custom column. The sheet **M 5.4 errors** in the [Unit 5 solutions workbook](/course-files/excel/unit-5-solutions.xlsx) shows how.
:::

## Common mistakes

- **Removing errors without counting them.**
- **Profiling only 1,000 rows.**
- **Repairing the last step,** although the first one is broken.
- **Replacing errors by 0.**

## Key takeaways

- Cell error: look at the value. Step error: look at the first broken step.
- Keep a list of the errors before you replace them.
- null is a gap, and not a zero.

## Homework

Take the CSV from your lesson 5.2 homework. Turn on Column quality for the entire data set and write a short report: valid, error and empty for each column. Build an error list as a second query.
--- quiz
Q easy: One cell in a column shows `Error`, and the rest is fine. What is the usual reason?
+ The value does not fit the type of the column
- The file was moved
- The query has no name
- The column is too narrow
> For example a text in a number column.
Q easy: Where do you see quickly how many values are valid, wrong or empty?
+ View → Column quality
- Home → Close & Load
- Data → Refresh All
- File → Options
> Change it to the entire data set at the bottom left.
Q medium: What does `null` mean?
+ There is no value
- The number 0
- An error
- An empty text
> Sums skip it, but a direct calculation with null gives null.
Q medium: You want to know which rows had errors. What do you do before you replace them?
+ Make a second query with Keep Errors
- Sort the column
- Save the file
- Remove the column
> The list shows the problems after each refresh.
Q medium: The message says that the column 'Amt' was not found. What is likely?
+ The heading in the source has changed
- The file is too large
- The numbers are text
- The query is not loaded
> Correct the name in the first step that uses it.
Q hard: A query has eight steps, and the last four show an error. Which one do you repair?
+ The first one that shows the error
- The last one
- All four, starting from the end
- The Source step in every case
> The later steps fail only because they build on it.
Q hard: Why can Remove Errors be dangerous?
+ Rows disappear without a warning
- It deletes the source
- It changes numbers into text
- It removes empty cells as well
> The total is then too low, and nobody knows why.
Q medium tf: By default, column profiling looks at all rows of a large file.
+ False
> It uses the first 1,000 rows until you change it.
=== 5.5 Merging Queries
minutes: 50
obj: Join two tables by a common key
obj: Choose the right kind of join
obj: Find rows without a partner with an anti join
## XLOOKUP for whole tables

The orders hold only codes: product `P107`, customer `0002`. Names and prices are in other tables. In lesson 2.10 you used `XLOOKUP`, one formula for each column. **Merge** joins two tables in one step, for all rows and as many columns as you like.

**Before you start:** repeat lesson 2.8. Use the sheets **Orders**, **Products** and **Customers** in the [Unit 5 practice workbook](/course-files/excel/unit-5-practice.xlsx).

![Orders and products are joined by the code](/course-img/excel/5-5-merge.svg)

## Kinds of joins

| Join kind | What you get | Question |
|---|---|---|
| **Left Outer** | All rows of the first table, with matches from the second | "Add the price to each order" |
| **Inner** | Only rows with a match in both | "Only orders with a known product" |
| **Left Anti** | Rows of the first table **without** a match | "Which orders have a wrong code?" |
| **Full Outer** | All rows of both | "Compare two lists" |

Left Outer is the usual choice. It is the one that works like `XLOOKUP`.

## Step by step: prices for the orders

1. Load each of the three tables: click in the table → From Table/Range → Close & Load To → **Only Create Connection**. The names are `Orders`, `Products` and `Customers`.
2. Data → Get Data → Combine Queries → **Merge**.
3. At the top choose `Orders`, and at the bottom `Products`. Click **Code** in both.
4. Join Kind: **Left Outer**. Below, Excel says how many rows match: 89 of 90. → OK.
5. The new column shows `Table` in each row. Click the **two arrows** in its heading → tick Product, Category and Price → untick "Use original column name as prefix" → OK.
6. Add Column → Custom Column: `Amount` = `[Units]*[Price]`. Set the type to Decimal Number.
7. Name it `Order details` → Close & Load.

:::answer Check your work
{{u5.n}} rows. The sum of Amount is **{{u5.sales}}**. By category:

| Category | Orders | Sales |
|---|---|---|
{{u5.cat}}
:::

## One of 90 has no partner

Do the same merge once more with **Left Anti**. One row is left: order {{u5.bad}}, with the code `P110` and {{u5.badunits}} units. It is not in the product list.

This is the most useful check of all: after every merge, look for rows without a partner. In the result of Left Outer they have `null` in Product and Price, so their amount is missing from the total.

:::warning More rows than before?
If the key is **twice** in the second table, every matching order appears twice, and the sales are too high. Before a merge, check the second table: Home → Keep Rows → **Keep Duplicates** on the key must give no rows. After it, compare the number of rows.
:::

## Two more joins

1. Merge the result with `Customers` by CustomerID, and take City and Type.
2. Which product was **never** sold? Start with `Products`, then `Orders`, Left Anti.

:::answer Check your work
2: The Desk lamp, P106. In the same way you find customers without an order: {{u5.never}}.
:::

## Merge or relationship?

With Merge you make **one** wide table. In lesson 5.11 you will connect tables with relationships and leave them separate. For a list with a few extra columns, Merge is right. For several large tables and many questions, the data model is better.

## Where this is used

A school compares the list of registered students with the list of those who have paid. Left Anti gives the students who have not paid, and Right Anti shows payments that belong to nobody. Before, two people compared the lists for a whole day.

## Guided practice

1. Sales by city: use the result with the customers.
2. What is different if you choose Inner in step 4?

:::answer Check your work
| City | Orders | Customers | Sales | Share |
|---|---|---|---|---|
{{u5.city}}

2: Only 89 rows, because {{u5.bad}} is left out. The sum of the amounts is the same, because this order has no amount anyway.
:::

## Independent practice

The key can consist of two columns: a price for each product **and** each city. Think of an example, build two small tables, and merge them. Hold **Ctrl** while you click the two columns, in the same order in both tables.

## Common mistakes

- **Different types:** `0002` as text and 2 as a number do not match. You get no matches or an error.
- **Spaces and capitals:** `p107` is not `P107` here. Clean the key first.
- **A key that is there twice** in the second table.
- **Forgetting to expand** the column with `Table` in it.

## Key takeaways

- Merge joins side by side with a key.
- Left Outer adds, Left Anti finds what is missing.
- Count the rows before and after, and look for null.

## Homework

Join two lists of your own with a common key, for example students and marks, or books and authors. Hand in the result, and also the two anti joins with a sentence about what they show.
--- quiz
Q easy: What does Merge do?
+ It joins two tables side by side with a key
- It puts two tables under each other
- It removes duplicates
- It joins two cells
> Putting tables under each other is called Append.
Q easy: You want every order, with the price where there is one. Which join?
+ Left Outer
- Inner
- Left Anti
- Right Anti
> All rows of the first table stay.
Q medium: Which join shows orders with an unknown product code?
+ Left Anti
- Left Outer
- Inner
- Full Outer
> Anti means: only rows without a partner.
Q medium: After a merge there are 95 rows and not 90. What is the likely reason?
+ Some keys are there more than once in the second table
- Some orders are missing
- The join kind was Inner
- The types are different
> Each repeat in the second table makes one more row.
Q medium: The key is text in one table and a number in the other. What happens?
+ The rows do not match
- Excel changes the type by itself
- All rows match
- The numbers are deleted
> Set the same type before the merge.
Q hard: One order has no match, and its price is null. What is its amount, calculated as units × price?
+ null
- 0
- The number of units
- An error
> A calculation with null gives null, so the order is missing from the total.
Q medium: What do you do with the column that shows `Table` in every row?
+ Click the two arrows and choose the columns
- Delete it
- Set its type to text
- Sort it
> This is called expanding.
Q medium tf: Power Query matches `P107` and `p107` as the same key.
+ False
> It looks at capitals. Clean the key first.
=== 5.6 Appending Queries
minutes: 35
obj: Put tables with the same columns under each other
obj: Correct headings that differ before appending
obj: Add a column that says where each row comes from
## Under each other

January is on one sheet and February on another. For a report over both you need **one** list. **Append** puts tables under each other.

**Before you start:** open the sheet **5.6 Append** in the [Unit 5 practice workbook](/course-files/excel/unit-5-practice.xlsx). It has the tables `January` and `February`.

![Two tables are put under each other, with and without the same headings](/course-img/excel/5-6-append.svg)

## Merge or Append?

| | Merge | Append |
|---|---|---|
| Direction | Side by side | Under each other |
| Makes | More **columns** | More **rows** |
| Needs | A common key | The same headings |
| Example | Prices for the orders | January + February |

## The trap: headings

Append compares the **names** of the columns, not their position. In January the column is called `Amount`, in February `Amt`. So you get **both** columns, each half empty:

| Date | Product | Amount | Amt |
|---|---|---|---|
| 28-Jan | Bag | 1,998 | null |
| 3-Feb | Pen | null | 900 |

There is no error message. The sum of Amount simply shows January only.

## Step by step

1. Load both tables as queries (From Table/Range → Only Create Connection).
2. In the query `February`: double-click the heading `Amt` and type `Amount`.
3. **Source column:** in both queries, Add Column → Custom Column named `Month`, with `"January"` and `"February"` as the formula. The quotes are part of it.
4. In both, set the types: Date, Text, Decimal Number, Text.
5. Get Data → Combine Queries → **Append** → January and February → OK.
6. Name it `All months` → Close & Load.

:::answer Check your work
Seven rows and four columns. January 5,748, February 4,675, together **10,423**.
:::

:::tip Set the types after appending, too
If the types differ, the column becomes `ABC123`, "not decided". A last step with the right types keeps the result clean.
:::

## Three or more tables

In the Append window choose **Three or more tables**. But if a new table arrives every month, you do not want to add it by hand each time. Then use a folder (lesson 5.7).

If all the tables are in **one** workbook, there is a trick: Get Data → From Other Sources → **Blank Query**, and type `=Excel.CurrentWorkbook()` in the formula bar. You get a list of all tables. Filter the names, for example "begins with Sales", and expand. Be careful to leave out the **result** table itself, otherwise it is added to itself at each refresh.

## Rows with a mark

The column `Month` or `Source` is worth gold. If a total looks strange, you see at once from which table it comes. With files, the file name does the same job.

## Where this is used

Two companies have joined and have two customer lists. The headings are `Phone` and `Mobile`, `Town` and `City`. With renaming and Append there is one list the same day. The column `Company` stays until all customers have been checked.

## Guided practice

1. Undo the renaming of `Amt`. What does the result look like?
2. Count the products: how many **different** ones are in the joined list?

:::answer Check your work
1: Five columns, with Amount and Amt each half empty. 2: Five: Notebook, Pen, Marker, Bag and Calculator. (Home → Keep the column Product → Remove Duplicates, in a copy of the query.)
:::

## Independent practice

Add a table `March` with three rows and a column more, `Discount`. Append it. What do January and February show in Discount? How would you deal with it?

:::answer Check your work
They show `null`. If there was no discount at that time, replace null by 0. If nobody wrote it down, leave it as null.
:::

## Common mistakes

- **Different headings:** `City ` with a space at the end is a different column.
- **Append and Merge confused.** More rows: Append. More columns: Merge.
- **The same table twice.** Check the total.
- **Total rows** at the end of each table. Filter them out before you append.

## Key takeaways

- Append adds rows. The headings must be the same, letter for letter.
- Give each row a source.
- Compare the total with the sum of the single tables.

## Homework

Make three small tables with your expenses for three weeks. Write one heading differently on purpose. Append them, first without and then with the correction, and explain the difference in two sentences.
--- quiz
Q easy: What does Append do?
+ It puts tables under each other
- It joins tables with a key
- It adds up two columns
- It adds a column
> The result has more rows.
Q easy: What must be the same when you append two tables?
+ The headings
- The number of rows
- The sheet
- The first value
> Append compares the names of the columns.
Q medium: One table has `Amount` and the other `Amt`. What does Append give you?
+ Two columns, each with gaps
- An error message
- One column with all values
- Only the first table
> The names are different, so both columns are kept.
Q medium: Why do you add a column with the source?
+ To see where each row comes from
- To sort faster
- Append needs it
- To remove duplicates
> It helps you to find mistakes.
Q medium: You have orders and a price list. You want to add the price. What do you need?
+ Merge
- Append
- Unpivot
- Fill Down
> A price is one more column, found by a key.
Q hard: January has 40 rows, February 35, and the result has 115. What is likely?
+ One table was added twice
- Five rows are missing
- The headings are different
- The dates are text
> 40 + 35 = 75, and 75 + 40 = 115.
Q medium: A new file arrives every month. What is better than appending by hand?
+ Reading a whole folder
- Copy and paste
- A new workbook each month
- Merge
> Then new files are included at the next refresh.
Q medium tf: Append gives a warning if the headings do not match.
+ False
> It makes more columns without saying anything.
=== 5.7 Combining Multiple Files
minutes: 50
obj: Read all files of a folder into one table
obj: Understand the helper queries Excel makes
obj: Protect the query against files that do not belong there
## A folder is a source

Every month a new file arrives with the same structure. You tell Power Query: "Take **everything** in this folder." In April you put the fourth file into the folder and press Refresh.

**Before you start:** you need Excel for Windows. Download the [three monthly files](/course-files/excel/unit-5-monthly-files.zip) and extract the ZIP (right-click → Extract All). You get a folder `Monthly` with three CSV files. Move it to a fixed place such as `C:\Excel\Monthly`.

![Three files in a folder become one table](/course-img/excel/5-7-folder.svg)

## Step by step

1. Data → Get Data → From File → **From Folder** → choose `Monthly`.
2. You see the list of files. Choose **Transform Data**, not Combine yet.
3. **Protect the query:** filter Extension for `.csv`, and Name for **Text Filters → Begins With** `sales-`.
4. In the heading of **Content**, click the **double arrow** (Combine Files). Check the preview → OK.
5. Excel makes several helper queries and a table with all rows. The first column, **Source.Name**, holds the file name.
6. Set the types as in lesson 5.2: Date **Using Locale** English (India), CustomerID as text. Look also into **Transform Sample File**: if there is a step Changed Type, delete it there. Otherwise the zeros are lost before you see them.
7. Name the query `All orders` → Close & Load.

:::answer Check your work
| Month | Orders | Units | Sales |
|---|---|---|---|
{{u5.months}}

{{u5.n}} rows and {{u5.units}} units in all. The sales need the prices, so merge with `Products` as in lesson 5.5: {{u5.sales}}. These are the same orders as in the CSV of lesson 5.2.
:::

## What the helper queries do

| Query | Task |
|---|---|
| **Sample File** | Takes the first file as a pattern |
| **Transform Sample File** | Here you make steps for **each** file, such as removing title rows |
| **Transform File** | A function made from it, used for every file |
| **All orders** | The joined result. Steps here are done once, for all rows |

:::key Where does a step belong?
Something that is different in each file, or must happen before joining (remove the first three rows, unpivot), belongs in **Transform Sample File**. Something for the whole list (types, prices, filters) belongs in the **last** query.
:::

## Rules for the folder

- All files have the same structure and the same headings.
- Only files of this kind are in it. The filters in step 3 also protect you from the temporary files `~$…` that Excel makes for open workbooks.
- File names with year and month: `sales-2026-04.csv`. Then you can take the month from the name.
- **Do not** put your result file into the same folder. It would read itself.

## Where this is used

20 branches send their sheet every Friday to one folder. The query joins them, and the column Source.Name shows who has already sent it. An anti join with the list of branches shows who is missing.

## Guided practice

1. Get the month out of the file name: Add Column → **Column From Examples**, or Extract → Text Between Delimiters.
2. How many units did each file bring?

:::answer Check your work
1: From `sales-2026-02.csv` you get 2026-02. 2: See the table above. A pivot table with Source.Name in Rows shows it.
:::

## Independent practice

Open one of the CSV files in a text editor, change the heading `Units` to `Qty` and save. Refresh. What happens? Set it back afterwards.

:::answer Check your work
It depends on which file you changed. The first file is the pattern: if **it** has changed, a step fails, because `Units` is not found. If another file has changed, its units are `null`, **without an error**. That is why you check the units for each file after every refresh.
:::

## Common mistakes

- **A file with a different structure** in the folder.
- **Types changed in the sample file** without noticing.
- **The folder on one person's computer.** Use a shared folder for the team.
- **No check for each file.** One file with null is easy to miss among 20.

## Key takeaways

- From Folder reads every file, also those of next month.
- Steps for each file: Transform Sample File. Steps for all: last query.
- Filter by name and extension, and check the result for each file.

## Homework

Make a folder with four small CSV files of your own, for example temperatures of four weeks. Join them, add a column from the file name, and make a chart. Then add a fifth file and refresh.
--- quiz
Q easy: What is the advantage of reading a folder?
+ New files are included at the next refresh
- Files are deleted after reading
- Files may have any structure
- It needs no query
> You only put the new file into the folder.
Q easy: Which column shows where each row comes from?
+ Source.Name
- Content
- Extension
- Date accessed
> It holds the name of the file.
Q medium: Each file has three title rows. Where do you remove them?
+ In Transform Sample File
- In the last query
- In each file by hand
- In the pivot table
> This step must be done for each file before joining.
Q medium: Why do you filter the file names at the beginning?
+ So that files which do not belong there are ignored
- To sort them
- To make the names shorter
- Because Excel can read only three files
> A single wrong file can stop the whole query.
Q medium: What happens if the result file is saved in the same folder?
+ The query tries to read its own result
- It is refreshed faster
- Nothing
- It is protected
> Keep results in another place.
Q hard: One file, not the first one, has the heading `Qty` in place of `Units`. What do you see?
+ Its units are null, without an error
- An error for all files
- The file is skipped
- Excel renames the column
> Compare the sums for each file after a refresh.
Q hard: The customer numbers have lost their zeros, although you set the last query to text. Why?
+ A type change in Transform Sample File came first
- CSV files cannot hold zeros
- The folder is too large
- The file name has no zeros
> Once `0002` has become 2, text only gives you "2".
Q medium tf: For joining files from a folder, all files should have the same headings.
+ True
> The first file is the pattern for all others.
