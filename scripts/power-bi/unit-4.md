=== 4.1 Facts, Dimensions and Grain
## One question before every model

Two students count the sales of Godavari Retail. One gets {{lines}}, the other gets {{orders}}. Both used the same table and both counted without a mistake. The first counted lines, the second counted orders. The problem was not the counting. Nobody had said what **one row** means.

**Before you start:** finish Unit 3. Open `godavari-model.pbix` from lesson 1.4.

@pic cards | Facts, dimensions and grain | Fact: what happened, how much | Dimension: who, what, where, when | *Grain: what one single row means

## Facts and dimensions

A business process, such as selling or teaching, leaves events behind. A **fact table** stores these events. A **dimension table** describes the things that take part in them.

| | Fact table | Dimension table |
|---|---|---|
| Answers | How much? How many? | Who? What? Where? When? |
| Rows | Many, new ones every day | Few, they change slowly |
| Columns | Keys and numbers | One key and many descriptions |
| In a report | Summed, counted, averaged | Used in slicers, rows and axes |
| In our model | `Sales`, `Targets` | `Products`, `Stores`, `Customers`, `Date` |

## The grain

The **grain** is one sentence: *One row is one …*

- `Sales`: one row is one product line in one order.
- `Targets`: one row is the target of one region in one month. It has {{targetrows}} rows.

These two tables have different grains, so they must stay two tables. Copying the monthly target into every sales line would repeat it many times, and its sum would be far too high.

:::warning Never mix two grains in one table
A delivery fee belongs to an order. If you write the fee of ₹100 into each of the three lines of the order, the sum says ₹300. Keep it in a table with one row for each order, or divide it over the lines by a clear rule.
:::

## Step by step: test the grain

Do not trust the description of a table. Test it.

1. Create three measures in `Sales`:

```
Row Count =
COUNTROWS ( Sales )
```

```
Different Lines =
DISTINCTCOUNT ( Sales[LineID] )
```

```
Different Orders =
DISTINCTCOUNT ( Sales[OrderID] )
```

2. Put them in three cards.
3. `Row Count` and `Different Lines` are both {{lines}}. So `LineID` identifies a row, and the grain sentence is right.
4. `Different Orders` is {{orders}}. So an order can have several rows.
5. In the Model view click on `Sales` and write the grain sentence into **Properties** → **Description**.

## Three kinds of fact tables

| Kind | One row is | Example | Careful |
|---|---|---|---|
| Transaction | One event | A sale, a payment | Can be summed over everything |
| Snapshot | A state at one time | Stock at the end of each day | Do not sum over time |
| Accumulating | One process with several dates | An admission: applied, tested, joined | Rows are updated later |

## Where this is used

A bank, a hospital and a college all start here. In a design meeting the grain sentence comes first, before any drawing. When two reports disagree, a mixed grain is one of the first things to check.

## Guided practice

A college stores attendance: date, student, subject, period and "present" (1 or 0). Write the grain. Which columns are keys to dimensions, and which one is the number?

:::solution
One row is one student in one period of one subject on one day. Date, student, subject and period lead to dimensions. `present` is the number: its sum gives the attended periods, its average the attendance rate.
:::

## Independent practice

Write the grain sentence and three dimensions for each case: a cinema that sells tickets, a hostel that writes down the electricity meter every evening, a bus company with bookings. Which of them is a snapshot?

## Common mistakes

- **Starting with the visuals.** The grain decides which questions can be answered at all.
- **Choosing a grain that is too coarse.** From monthly totals nobody can get back to days.
- **Adding up a snapshot.** Thirty daily stock values do not make a monthly stock.

## Key takeaways

- Facts measure, dimensions describe.
- Say the grain in one sentence and test it with a count.
- One table, one grain.

## Homework

Start **Assignment 4**: write the grain sentence for admissions, attendance and examination results of a college.
--- quiz
Q easy: What does the grain of a table tell you?
+ What one row of the table stands for
- How many rows the table contains
- How fast the table can be loaded
- Which user is allowed to see the table
> The grain is the meaning of one row, for example one product line in one order.
Q easy: Which of these belongs in a dimension table?
+ The city of a store
- The quantity of a sale
- The amount of a payment
- The minutes of a phone call
> A city describes something. The other three are numbers that measure an event.
Q medium: A table has 500 rows and 200 different order numbers. What is the most likely grain?
+ One line of an order
- One complete order
- One customer
- One day of sales
> Order numbers repeat, so a row must be something smaller than an order.
Q medium: Stock is counted every evening. Why is the sum of all days in June wrong as the stock of June?
+ The same goods are counted again on each day
- The stock has no key to a dimension
- Numbers in a snapshot are always estimated
- Power BI cannot add up daily values
> A snapshot shows a state. Use the last day or an average, not a sum over time.
Q medium tf: A fact table may hold monthly targets and single sales in the same rows without any risk.
+ False
> These are two grains. The target would be repeated in many rows and its sum would be too high.
Q medium: Sales is stored by day and Targets by month. How do you model them?
+ As two fact tables that share dimensions
- As one table with the target in each sales row
- As one table with the sales summed by year
- As two models that cannot be compared
> Tables with different grains stay separate and meet in shared dimensions.
Q hard: A delivery fee of ₹90 for an order is stored in each of its three lines. What does the sum show, and what is a clean solution?
+ ₹270; keep the fee in a table with one row for each order
- ₹90; no change is needed because the order is the same
- ₹30; multiply the fee by the number of lines
- ₹270; change the column of the fee to text
> The fee has the grain of the order. In a line table it is counted once for each line.
Q hard: Management may later ask for sales by hour. Today only daily reports are needed, and the source has the time of each sale. What is the best grain?
+ One row for each sale, with its time
- One row for each day, because it is smaller
- One row for each month and store
- One row for each hour, with no other details
> Details can be summed later. A summary can never be split into its details again.
=== 4.2 The Star Schema
## Why one big table is not enough

An Excel user puts everything into one wide table. It feels simple. In our data the text "Vijayawada Central" would then be written {{store1lines}} times. If the store gets a new name, all these cells must change, and one forgotten cell creates a second store in your report.

**Before you start:** finish lesson 4.1. You can state the grain of a table.

@pic star | The star schema of Godavari Retail | *Sales: one row is one order line | Products: what | Stores: where | Customers: who | Date: when

## What makes a star

- The **fact table** stands in the middle. It holds keys and numbers.
- **Dimension tables** stand around it. Each has one row for each thing and one key without repetition.
- Every line goes from a dimension (one) to the fact table (many). Filters flow in this direction.
- Dimensions are not connected to each other.

## One flat table or a star?

| | One flat table | Star schema |
|---|---|---|
| New name for a product | Many cells | One cell |
| Products that were never sold | Invisible | Visible |
| A second fact table, such as targets | Hardly possible | Shares the dimensions |
| Size | Long texts are repeated in the rows | Short keys in the rows |
| DAX | Surprises when filters are removed | Clear: filter a dimension, sum a fact |
| Field list | One long list | Ordered by subject |

Power BI compresses repeated texts well, so the size is not the main reason. **Correct answers and easy measures** are.

## Star or snowflake?

A **snowflake** splits a dimension further: `Products` → `Subcategory` → `Category`. This is normal in many databases. In Power BI it is mostly better to bring the parts together in Power Query, so that one table `Products` has all product columns. There are fewer relationships, and one hierarchy can use all levels.

## Step by step: design a star in five steps

Take the business process "a clinic treats patients".

1. **Name the process:** appointments.
2. **State the grain:** one row is one appointment of one patient with one doctor.
3. **Find the dimensions.** Ask who, what, where, when: `Patient`, `Doctor`, `Treatment`, `Clinic`, `Date`.
4. **Find the numbers:** minutes, fee, waiting time.
5. **Draw it** and test it with three real questions. "Average waiting time by doctor and month" needs `Doctor`, `Date` and one number. It works.

Then look at our course model: open the **Model view**, drag `Sales` to the middle and place the four dimensions around it. Many teams put the dimensions in a row above the facts. The order does not change the numbers, but a tidy picture shows mistakes sooner.

## Several facts, one set of dimensions

`Targets` also uses `Date`. A dimension that serves several fact tables is called a **conformed** (shared) dimension. It lets you put sales and targets side by side in one table by month. Never connect two fact tables directly.

## Where this is used

Data warehouses have used star schemas for decades, and Microsoft recommends the design for Power BI models. If you know one star, you can read the model of a company that you have never seen before.

## Guided practice

A model for a library has the tables `Loans`, `Books`, `Authors` and `Members`. `Authors` is connected to `Books`, `Books` to `Loans`. Each book has one main author. Is it a star? What would you change?

:::solution
It is a snowflake, because `Authors` hangs on `Books` and not on `Loans`. Merge the author columns into `Books` in Power Query and do not load `Authors` as its own table. Then add a `Date` table. If a book can have several authors, it is a different case: you learn it in lesson 5.1.
:::

## Independent practice

Design a star for a food delivery app. Write the grain, five dimensions, three numbers, and three questions that your star can answer. Write one question that it **cannot** answer.

## Common mistakes

- **Descriptions in the fact table.** Store names and categories belong in dimensions.
- **Connecting two fact tables.** Use shared dimensions.
- **A dimension with repeated keys.** Then the relationship becomes many-to-many without your intention.

## Key takeaways

- Facts in the middle, dimensions around them, filters flow inwards.
- A star gives simple measures and correct totals.
- Shared dimensions connect several facts.

## Homework

Continue **Assignment 4**: draw the star for the college on paper. Admissions, attendance and examination results must share at least two dimensions.
--- quiz
Q easy: Which table stands in the middle of a star schema?
+ The fact table
- The date table
- The largest dimension
- The table with the measures only
> The fact table holds the events. The dimensions describe them from the outside.
Q easy: In which direction do filters normally flow in a star schema?
+ From the dimensions to the fact table
- From the fact table to the dimensions
- From one dimension to the next one
- From the visuals to the data source
> You select a store or a product, and the matching fact rows remain.
Q medium: What is a snowflake schema?
+ A star in which a dimension is split into connected tables
- A star with more than one fact table
- A model in which all relationships are inactive
- A flat table with many repeated columns
> For example, Category hangs on Products and not on the fact table.
Q medium: A product was never sold. Where do you still see it?
+ In a star schema, because Products lists all products
- In a flat sales table, because it lists all products
- In both, because Power BI adds missing rows
- In neither, because products without sales are deleted
> A flat table only knows what is in its rows. The dimension also lists products without sales.
Q medium tf: Two fact tables should be connected directly by a relationship if they have a column in common.
+ False
> They should share dimensions. A direct relationship between facts often gives wrong totals.
Q medium: What is a conformed dimension?
+ A dimension that several fact tables share
- A dimension that was checked by Microsoft
- A dimension that has exactly one column
- A dimension that is hidden in the report view
> Shared dimensions make it possible to compare facts, such as sales and targets.
Q hard: A flat table of 2 million rows is already well compressed. Which argument for a star schema is still the strongest?
+ Measures become simpler and filters behave clearly
- Power BI cannot load tables without relationships
- A star schema always loads twice as fast
- The report needs fewer visuals than before
> Size is not the main point. Clear filters and correct results are.
Q hard: You want doctor, clinic and month beside the average waiting time. The fact table has keys for doctor and date, but none for the clinic. Each doctor works in one clinic. What is the cleanest design?
+ Add the clinic columns to the Doctor dimension
- Connect a Clinic table to the Date table
- Write the clinic name into a measure
- Add one fact table for each clinic
> Because each doctor has exactly one clinic, the clinic describes the doctor.
=== 4.3 Relationships and Filter Direction
## The line that decides your numbers

A line between two tables looks harmless. But this line decides which rows are summed. A wrong line gives no error message. It gives a wrong number that looks quite normal.

**Before you start:** finish lesson 4.2. Open the course model in the Model view.

@pic flow | A filter travels along the relationship | Slicer: Category is Electronics | Products: the rows of this category | *Relationship: the ProductIDs | Sales: only the matching lines

## Four settings of a relationship

| Setting | Normal choice | Meaning |
|---|---|---|
| Columns | Key to key | Same type, same values |
| **Cardinality** | One to many (1 : *) | The key is unique on the one side |
| **Cross-filter direction** | Single | The one side filters the many side |
| Active | Yes | Only one active path between two tables |

**Cardinality** describes the data, not your wish:

- **1 : \*** One product, many sales lines. This is the standard.
- **1 : 1** Two tables with the same key. Usually they should be one table.
- **\* : \*** The key repeats on both sides. Use it only on purpose (lesson 5.1).

## Step by step: check a relationship

1. Open the **Model view**. Double-click on the line between `Products` and `Sales`.
2. Read the two marked columns. Both must be `ProductID`.
3. Check **Cardinality**: one to many, with the 1 at `Products`.
4. Check **Cross-filter direction**: Single.
5. Click **Cancel**, because you only wanted to look.
6. Test the line with a table visual: `Products[Category]` and `[Total Sales]`.

| Category | Total Sales |
|---|---|
| Appliances | {{sales_app}} |
| Electronics | {{sales_elec}} |
| Furniture | {{sales_furn}} |
| Stationery | {{sales_stat}} |

7. Now take `Stores[Region]` and `SUM ( Targets[Target] )` in a table. Every region shows the **same** number. This is what a missing relationship looks like: the filter does not arrive.

## The danger of both directions

With **Both**, the many side also filters the one side. It seems practical, for example to show only customers who have bought. But it has a price:

- **Ambiguous paths.** With two fact tables a filter can reach a table in two ways. Power BI refuses some of these relationships. In other cases it picks a path that you did not expect.
- **Slower reports.** Each click has to go through more tables.
- **Surprises in security.** Rules for row-level security need special care with both directions.

You rarely need it. Most wishes have a safer answer:

| Wish | Safer way |
|---|---|
| Slicer shows only customers with sales | Filter the slicer: `[Total Sales]` *is not blank* |
| Count customers who bought | `DISTINCTCOUNT ( Sales[CustomerID] )` |
| One measure needs the other direction | `CROSSFILTER` inside this measure |

```
Customers in Category =
CALCULATE (
    COUNTROWS ( Customers ),
    CROSSFILTER ( Sales[CustomerID], Customers[CustomerID], BOTH )
)
```

Here the direction changes for one measure only. The model stays clean.

## Where this is used

When somebody says "the same number is in every row", experienced developers look at the relationships first. The check takes a minute and solves many support questions.

## Guided practice

A table visual shows `Products[Category]` and a measure `COUNTROWS ( Customers )`. Every row shows {{customers}}. Why? Is the relationship broken?

:::solution
Nothing is broken. The category filters `Products`, then `Sales`. From `Sales` to `Customers` the filter would have to go from the many side to the one side, and the direction is Single. So all {{customers}} customers are counted in each row. Use `DISTINCTCOUNT ( Sales[CustomerID] )` to count the buyers.
:::

## Independent practice

Make a copy of your file. Set the relationship between `Customers` and `Sales` to **Both** and look at the measure from the guided practice again. Write down what changes. Then build the same result with `Customers in Category` and Single direction.

## Common mistakes

- **Relating columns of different types.** The number 7 and the text "7" do not match.
- **Setting Both to repair a wrong number.** Find the reason first.
- **Accepting \*:\* because Power BI suggests it.** Often the dimension has a repeated key. Clean it.

## Key takeaways

- One to many, single direction: the standard.
- The same number in every row means that the filter does not arrive.
- Change the direction in a measure, not in the model.

## Homework

List all relationships of your model for **Assignment 4** with columns, cardinality and direction. Give a reason for every line that is not "1 : *, Single".
--- quiz
Q easy: What is the standard cardinality between a dimension and a fact table?
+ One to many
- Many to many
- One to one
- Many to none
> Each key appears once in the dimension and many times in the fact table.
Q easy: What does the cross-filter direction "Single" mean?
+ The one side filters the many side only
- Only one visual can use the relationship
- Only one column of the table is filtered
- The filter works for a single user
> The filter flows from the dimension to the fact table and not back.
Q medium: A table shows the same target for each region. What is the most likely reason?
+ No filter travels from the region to the targets
- The targets are stored as whole numbers
- The report has not been published yet
- The regions are sorted in the wrong order
> Without a relationship, or a measure that replaces it, the filter does not arrive.
Q medium: How can you use the other filter direction for one measure only?
+ With CROSSFILTER inside CALCULATE
- With a second copy of the report page
- With SUMX over the fact table
- With a slicer that has no relationship
> CROSSFILTER changes the direction while this measure is worked out. The model stays as it is.
Q medium tf: The setting "Both" is a safe standard for all relationships in a model.
+ False
> It can create ambiguous paths, slower reports and surprises in security.
Q medium: Power BI suggests many-to-many between Products and Sales, although each product should be unique. What do you check first?
+ Whether ProductID is repeated or empty in Products
- Whether Sales has more rows than Products
- Whether the report uses too many colours
- Whether Total Sales has the right format
> A repeated or empty key in the dimension prevents the one side.
Q hard: Products filters Sales, and Customers filters Sales, both in single direction. What does COUNTROWS ( Customers ) show for the category Furniture?
+ The number of all customers in the list
- The number of customers who bought furniture
- An error, because the tables are not connected
- Zero, because furniture is not a customer
> The filter stops at Sales. It does not flow back to the one side Customers.
Q hard: A model has two fact tables and two shared dimensions. Somebody sets all relationships to Both. What is the main risk?
+ A filter can reach a table by more than one path
- The fact tables are joined into one table
- The dimensions lose their unique keys
- The measures are changed into columns
> Several paths make the result ambiguous. Power BI refuses the relationship or picks a path that you did not expect.
=== 4.4 The Date Dimension
## Every report asks "when?"

Sales by month, attendance by week, growth against last year: almost every page needs time. One good date table answers all of these questions. Without it, "last year" may quietly compare the wrong days.

**Before you start:** finish lesson 4.3. You switched off Auto date/time in lesson 1.4.

@pic steps | What a good date table needs | One row for each day: no gaps and no repetition | *Complete years: from the first to the last day | A column of type Date: without a time of day | Marked as date table: so that time functions work safely

## Why not use the dates in Sales?

- The shops do not sell on every day. A day without a sale is missing in `Sales`, but it is still a day.
- `Sales` has two dates and `Targets` has a third one. One shared table filters all of them.
- Fiscal year, weekday and holidays have to be stored somewhere, once and not in each fact table.

Our table `Date` has {{days}} rows: every day of 2024 and 2025. 2024 is a leap year.

## Step by step: build a date table in M

1. **Transform data** → **New Source** → **Blank Query** → **Advanced Editor**.
2. Write this code. The query makes the list of days and adds the columns.

```
let
    FirstDay = #date(2024, 1, 1),
    LastDay = #date(2025, 12, 31),
    Days = List.Dates(FirstDay, Duration.Days(LastDay - FirstDay) + 1, #duration(1, 0, 0, 0)),
    AsTable = Table.FromList(Days, Splitter.SplitByNothing(), {"Date"}),
    Typed = Table.TransformColumnTypes(AsTable, { {"Date", type date} }),
    AddYear = Table.AddColumn(Typed, "Year", each Date.Year([Date]), Int64.Type),
    AddMonthNo = Table.AddColumn(AddYear, "MonthNo", each Date.Month([Date]), Int64.Type),
    AddMonth = Table.AddColumn(AddMonthNo, "Month", each Date.ToText([Date], "MMM", "en-IN"), type text),
    AddFiscalYear = Table.AddColumn(AddMonth, "FiscalYear", each
        let y = if [MonthNo] >= 4 then [Year] else [Year] - 1
        in Text.From(y) & "-" & Text.End(Text.From(y + 1), 2), type text),
    AddFiscalMonth = Table.AddColumn(AddFiscalYear, "FiscalMonthNo", each Number.Mod([MonthNo] + 8, 12) + 1, Int64.Type)
in
    AddFiscalMonth
```

3. Name the query `Calendar` and load it.
4. Click on `Calendar[Month]` → **Sort by column** → `MonthNo`.
5. Look at 31 March 2025 and 1 April 2025. The first belongs to **2024-25**, the second to **2025-26**.

In a real project you mark this table as date table and connect it to the facts. In the course model the table `Date` already does this work. For the lab, delete `Calendar` again or keep it in a separate file.

## The Indian financial year

It runs from 1 April to 31 March. April is fiscal month 1, March is fiscal month 12. If a chart shows the months of a fiscal year, sort the month name by `FiscalMonthNo`. A column can have only one sort column, so make a second month column for this purpose, for example `FiscalMonth`.

## Holidays

Keep holidays in a small table with the columns `Date` and `Holiday`, for example in an Excel file that the office can change. Merge it with the date table (left outer join). Then add a column:

```
IsWorkday = Table.AddColumn(WithHolidays, "IsWorkday", each
    Date.DayOfWeek([Date], Day.Monday) < 5 and [Holiday] = null, type logical)
```

The year 2025 has {{weekdays25}} days from Monday to Friday. Without 26 January, 15 August and 2 October, {{workdays25}} working days remain. Only two days are lost, because 26 January 2025 was a Sunday.

## Where this is used

Schools count teaching days, factories count production days, banks count days until payment. Many companies have one official date table, and every model uses it.

## Guided practice

A colleague's date table runs from 15 February 2024, the first sale, to 20 November 2025, the last one. Which problems do you expect?

:::solution
The first and the last year are not complete. A comparison with the same period of last year then misses days, and the averages for each month are wrong at both ends. The table should run from 1 January 2024 to 31 December 2025. With financial years it should run from 1 April to 31 March.
:::

## Independent practice

Add three columns to `Calendar`: the quarter of the financial year (`Q1` for April to June), the name of the weekday, and a column that says "Weekend" or "Weekday". Check five dates with a paper calendar.

## Common mistakes

- **A date with a time.** 5 March 14:30 does not match 5 March. Change the type to Date in the fact table.
- **Months sorted by the alphabet.** Use Sort by column.
- **Putting "Jan" of two years together.** For a line over two years use a column with year and month.

## Key takeaways

- One row a day, complete years, marked as date table.
- Fiscal years and holidays are columns, not complicated measures.
- One date table serves all facts.

## Homework

Build a date table for the academic year of your college, from the first to the last day, with a column `Semester`. You need it for **Assignment 4**.
--- quiz
Q easy: How many rows does a date table have for each day?
+ Exactly one
- One for each sale
- One for each fact table
- None on holidays
> The date is the key of the dimension, so it appears once.
Q easy: On which day does the Indian financial year start?
+ 1 April
- 1 January
- 1 March
- 15 August
> It runs from 1 April to 31 March of the next year.
Q medium: To which financial year does 15 February 2025 belong?
+ 2024-25
- 2025-26
- 2023-24
- 2025-25
> January to March belong to the financial year that started in the April before.
Q medium: The months in a chart appear as Apr, Aug, Dec, Feb. How do you repair this?
+ Sort the month name by the month number
- Change the month name to upper case
- Delete the months without any sales
- Add a relationship to the month name
> Text is sorted by the alphabet until you choose another column for sorting.
Q medium tf: A date table may leave out days on which nothing was sold.
+ False
> Time functions need all days without gaps. Days without sales are also information.
Q medium: The column OrderDate contains a time such as 14:30. Why do sales disappear when they are related to the date table?
+ The date with a time does not equal the date in the table
- A relationship cannot use columns of type Date
- The date table accepts only times after noon
- Sales after 14:00 belong to the next day
> The date table holds midnight for each day. Change the column to the type Date.
Q hard: What does `Number.Mod([MonthNo] + 8, 12) + 1` return for March?
+ 12
- 11
- 3
- 0
> 3 + 8 = 11, the rest after division by 12 is 11, plus 1 gives 12: the last fiscal month.
Q hard: Why do you need a second month column if one report shows calendar years and another one shows financial years?
+ A column can have only one sort order
- A slicer can use a column only once
- Month names differ in the two kinds of years
- A date table can have only one year column
> One month column is sorted by MonthNo, the other one by FiscalMonthNo.
=== 4.5 Keys, Surrogate Keys and Unknown Members
## The small column that holds everything together

A key looks boring: `P07`, `1023`. But if one key is written twice, or one is missing, money lands in a row called **(Blank)**. Then the first question in the meeting is: "Who is Blank, and why does he buy so much?"

**Before you start:** finish lesson 4.3. You know what the one side of a relationship needs.

@pic flow | A sales line without a partner gets a name | Sales: product code X03 | Products: has no X03 | *Unknown: a row that you add yourself | Report: Unknown product instead of Blank

## What makes a good key

| Rule | Bad example | Why it fails |
|---|---|---|
| Unique | Customer name | Two people can be called Rahul Das |
| Never empty | Phone number | Some customers give none |
| Does not change | Email address | People change it, history breaks |
| Same type everywhere | `7` and `"007"` | They do not match |
| Short | Long text with name and city | Slow and easy to misspell |

## Natural key and surrogate key

A **natural key** comes from the business: product code, roll number, registration number. A **surrogate key** is a number without a meaning that you or the data warehouse give: 1, 2, 3 …

Use a surrogate key when

- two source systems use the same code for different things,
- the business changes its codes,
- one product needs several rows, because you keep its history (lesson 5.3),
- the natural key consists of several columns.

If one clean natural key exists, as in our dataset, use it. A surrogate key is not a duty.

:::note Personal data
Aadhaar, PAN or phone numbers are not keys for a report model. They are personal data. Use a customer number.
:::

## Step by step: check keys and find orphans

An **orphan** is a fact row whose key does not exist in the dimension.

1. In Power Query open `Products` → tab **View** → tick **Column distribution** and **Column quality**.
2. Click on `ProductID`. *Distinct* and *unique* must be equal, *Empty* must be 0%. In the status bar change the profile from the first 1,000 rows to the **entire data set**.
3. Back in the report, create a check measure:

```
Products Without Partner =
COUNTROWS (
    EXCEPT ( DISTINCT ( Sales[ProductID] ), DISTINCT ( Products[ProductID] ) )
) + 0
```

4. Put it in a card. The course dataset gives 0: every line has its product.
5. Repeat it for `StoreID` and `CustomerID`. Keep the three cards on a hidden page called "Checks".

## The unknown member

What if the check is not 0? Power BI adds an invisible blank row to the dimension and collects the orphans there. Nothing is lost, but nobody can read it. Better: add your own row and lead the orphans to it.

```
WithUnknown = Table.InsertRows(Products, 0, {
    [ProductID = "P00", Product = "Unknown product", Category = "Unknown", ListPrice = null, StandardCost = null]
})
```

Then, in the fact query, compare each code with the dimension and replace the missing ones:

```
Known = List.Buffer(Products[ProductID]),
Repaired = Table.TransformColumns(Orders, {
    {"Product Code", each if List.Contains(Known, _) then _ else "P00", type text}
})
```

Now the report shows "Unknown product" with its amount. The total is still correct, and somebody can work on the list. Do not delete orphans silently: the total would become too small and nobody would know.

## Where this is used

Shops get new products before the master data is ready. Hospitals treat emergency patients before they are registered. In both cases the event is real, and the description comes later.

## Guided practice

Two shops are merged into one company. In both systems customer 1001 exists, but it is not the same person. How do you build one table `Customers`?

:::solution
The number 1001 is no longer unique. Append the two customer lists with a column `System` ("A" or "B"). Then give every row a new surrogate key, for example with an index column. In the fact table, merge by `System` **and** the old number to bring in the new key. A simple alternative is a combined text key such as `A-1001`.
:::

## Independent practice

Use `orders-messy.csv` from Unit 3. Some orders have a product code that is not in `Products`. Lead them to an unknown member. Then compare the number of orders before and after your step: it must not change.

## Common mistakes

- **Using a name as a key.** It works until the second Rahul Das arrives.
- **Making an index in the dimension and never bringing it into the facts.** A surrogate key must be on both sides.
- **Hiding (Blank) with a filter.** The problem stays, and the total changes.

## Key takeaways

- A key is unique, never empty, stable and of one type.
- Surrogate keys help with several systems and with history.
- Orphans get an "Unknown" row, they are not deleted.

## Homework

For **Assignment 4**: add an unknown member to one dimension of your college model, and one fact row that uses it. Show in a table that the total is still complete.
--- quiz
Q easy: What is a surrogate key?
+ A number without business meaning that identifies a row
- A password that protects a table against changes
- A key that is used by two customers together
- A code that is printed on the product
> It is given by the model or the data warehouse, usually 1, 2, 3 and so on.
Q easy: Why is a customer name a bad key?
+ Two customers can have the same name
- Text columns cannot be used in relationships
- Names are always longer than 100 characters
- Power BI translates names automatically
> A key must be unique, and names are not.
Q medium: What is an orphan in a fact table?
+ A row whose key does not exist in the dimension
- A row that was loaded twice by mistake
- A row without any number in it
- A row that belongs to an inactive relationship
> The row has no partner, so its amount appears under (Blank).
Q medium: What is the best way to treat sales with an unknown product code?
+ Lead them to a row "Unknown product" in the dimension
- Delete them before the table is loaded
- Hide the blank row with a filter on the visual
- Give them the code of the best-selling product
> The total stays complete, and everybody can see that something must be repaired.
Q medium tf: Every dimension must have a surrogate key, even if a clean natural key exists.
+ False
> A clean, stable natural key is enough. Surrogate keys solve special problems.
Q medium: In Power Query, a key column shows 200 distinct and 190 unique values. What does this mean?
+ 10 values appear more than once
- 10 values are empty
- 10 values have the wrong type
- 10 values are missing in the fact table
> Distinct counts different values. Unique counts the values that appear exactly once.
Q hard: Two systems both use the number 500 for different customers. Which key is safe in the common table?
+ A new number for each pair of system and old number
- The old number, because it exists in both systems
- The customer name together with the city
- The old number, after removing duplicates
> Only the pair of system and old number is unique. Removing duplicates would delete a real customer.
Q hard: After you deleted all orphan rows, the (Blank) row is gone. What is the new problem?
+ The total sales are too small and nobody sees it
- The relationship becomes many-to-many
- The dimension has lost its unique key
- The deleted rows come back as zero values
> The sales did happen. An unknown member keeps them in the total and makes them visible.
=== 4.6 From Spreadsheet to Star
## The file you will really get

Nobody sends you a star schema. You get one wide sheet with everything in it. In this lesson you turn such a sheet into a star, and you prove that not one rupee was lost on the way.

**Before you start:** finish lessons 4.2 and 4.5, and know Merge from lesson 3.4.

@pic flow | From one wide sheet to a star | Flat sheet: all columns in one table | *Dimensions: remove duplicates, add a key | Fact: keep keys and numbers | Check: same rows, same total

## Look for groups of columns

Read the headings and ask for each column: *what does it describe?*

| Column in the sheet | Describes | Goes to |
|---|---|---|
| Store, City, Region | The store | `DimStore` |
| Product, Category | The product | `DimProduct` |
| OrderDate | The day | Date table |
| LineID, OrderID | The event | Fact table |
| Quantity, UnitPrice, Discount | How much | Fact table |

## Step by step: first make the flat sheet

So that you can check your result, make the flat table from our data.

1. New file, load `Sales`, `Products` and `Stores` from [godavari-retail.xlsx](/course-files/power-bi/godavari-retail.xlsx) → **Transform Data**.
2. New blank query with the name `Flat`:

```
let
    P = Table.NestedJoin(Sales, {"ProductID"}, Products, {"ProductID"}, "P", JoinKind.LeftOuter),
    P2 = Table.ExpandTableColumn(P, "P", {"Product", "Category"}),
    S = Table.NestedJoin(P2, {"StoreID"}, Stores, {"StoreID"}, "S", JoinKind.LeftOuter),
    S2 = Table.ExpandTableColumn(S, "S", {"Store", "City", "Region"}),
    NoKeys = Table.RemoveColumns(S2, {"ProductID", "StoreID"})
in
    NoKeys
```

This looks like the sheets that offices send: names everywhere, no keys.

3. Write down the control numbers **before** you change anything: {{lines}} rows and net sales of {{sales}}.

## Step by step: now split it

4. Dimension for the stores, a new query `DimStore`:

```
let
    Columns = Table.SelectColumns(Flat, {"Store", "City", "Region"}),
    OnceEach = Table.Distinct(Columns),
    Sorted = Table.Sort(OnceEach, { {"Store", Order.Ascending} }),
    WithKey = Table.AddIndexColumn(Sorted, "StoreKey", 1, 1, Int64.Type)
in
    WithKey
```

5. Do the same with `Product` and `Category`: `DimProduct` with `ProductKey`. It must have {{products}} rows.
6. Fact table, a new query `FactSales`:

```
let
    S = Table.NestedJoin(Flat, {"Store"}, DimStore, {"Store"}, "S", JoinKind.LeftOuter),
    S2 = Table.ExpandTableColumn(S, "S", {"StoreKey"}),
    P = Table.NestedJoin(S2, {"Product"}, DimProduct, {"Product"}, "P", JoinKind.LeftOuter),
    P2 = Table.ExpandTableColumn(P, "P", {"ProductKey"}),
    Result = Table.RemoveColumns(P2, {"Store", "City", "Region", "Product", "Category"})
in
    Result
```

7. Right-click on `Flat`, `Sales`, `Products` and `Stores` → untick **Enable load**. Only the star is loaded.
8. **Close & Apply**, draw the two relationships (1 : \*, Single), and check the control numbers with `COUNTROWS ( FactSales )` and the net sales formula from lesson 1.4.

:::warning If the fact table has more rows than before
Then a name appears twice in a dimension, for example the same store with two cities. The merge finds two partners and doubles the lines. Go back and clean the dimension.
:::

## What belongs to the event?

Try to put `UnitPrice` into `DimProduct`. After removing duplicates you get {{prodprice}} rows instead of {{products}}, because the prices changed from 2024 to 2025. The price at the time of the sale describes the **sale**, not the product. It stays in the fact table.

## Where this is used

School lists, donation lists, exports from accounting programs: most small organisations work with wide sheets. If you can split them safely, you can help almost everybody.

## Guided practice

You split off a customer dimension from the flat sales. It has {{buyers}} customers, but the customer list of the company has {{customers}}. Is your work wrong?

:::solution
No. A flat sales sheet only contains customers who bought something. The others cannot be found in it. If the company has its own customer list, load this list as the dimension. Otherwise questions such as "who has never bought?" cannot be answered.
:::

## Independent practice

Make a flat sheet for a college in Excel: 30 rows with student, department, subject, teacher, exam date and marks. Split it into a star. Compare the number of rows and the sum of the marks before and after.

## Common mistakes

- **No control numbers.** Without a "before" you cannot prove the "after".
- **Removing duplicates over too many columns.** Take only columns that describe the same thing.
- **Different spellings.** "Pune" and "PUNE " become two stores. Clean first, then remove duplicates.

## Key takeaways

- Group the columns by what they describe.
- Dimension: select, clean, remove duplicates, add a key. Fact: merge the key, remove the descriptions.
- Same number of rows, same total: only then you are finished.

## Homework

Finish and hand in **Assignment 4**. Add a small table with your control numbers.
--- quiz
Q easy: What do you write down before you split a flat table?
+ The number of rows and an important total
- The names of all people who opened the file
- The colours of the table header
- The version number of Excel
> With these control numbers you can prove that nothing was lost.
Q easy: Which step makes one row for each store out of a flat table?
+ Remove duplicates from the store columns
- Unpivot the store columns
- Fill down the store columns
- Append the store columns to the facts
> Select the columns of the store, then keep each combination once.
Q medium: After merging the store key, the fact table has more rows than the flat table. Why?
+ A store appears more than once in the dimension
- A store is missing in the dimension
- The key column has the type whole number
- The dimension was sorted by name
> Each line finds two partners and is doubled. A missing store would give an empty key, not more rows.
Q medium: Which of these columns stays in the fact table?
+ The price at the time of the sale
- The category of the product
- The region of the store
- The segment of the customer
> The price can be different in each sale, so it describes the event.
Q medium tf: A customer dimension that is made from a flat sales table also contains customers who never bought.
+ False
> The sheet only knows customers with a sale. Load the complete customer list if there is one.
Q medium: What does it help to untick "Enable load" for the query Flat?
+ The wide table stays out of the model
- The query runs only once a year
- The other queries can no longer use it
- The rows of the query are deleted
> Other queries can still use it, but the model contains only the star.
Q hard: You remove duplicates over Product, Category and UnitPrice and get two rows for most products. What is the right conclusion?
+ The price changed over time and belongs to the facts
- The table was loaded twice and must be deleted
- The product names are written in different ways
- The category must be moved to the fact table
> Name and category are the same, only the price differs. So it does not describe the product itself.
Q hard: Rows and total are the same after the split, but a table by region shows an amount under (Blank). What happened?
+ Some lines did not find a partner and have an empty key
- Some lines were doubled by the merge
- The total was worked out before the split
- The relationship has the direction Single
> A left outer join keeps lines without a partner. The key is empty, so the region is blank.
