=== 5.1 Many-to-Many and Bridge Tables
## One customer, two clubs

A customer is in the Festival Club and also gets the Newsletter. How much do the club members buy? And the newsletter readers? If you add both results, you count this customer twice. Such cases are everywhere: students and courses, doctors and hospitals, films and actors.

**Before you start:** finish Unit 4. Open a copy of `godavari-model.pbix`.

@pic flow | A bridge table connects two sides | Groups: one row for each group | *Members: one row for each pair | Customers: one row for each customer | Sales: the lines of these customers

## Recognise the situation

Say two sentences: *One customer can be in many groups. One group can have many customers.* If both are true, it is **many-to-many**.

There are two different kinds:

| Kind | Example | Solution |
|---|---|---|
| Two dimensions belong together | Customers and groups | **Bridge table** with one row for each pair |
| Two facts have different detail | Sales by store, targets by region | A **shared dimension** with one row for each region |

## Step by step: build a bridge

1. **Home** → **Enter data**. Create the table `Groups`:

| GroupID | Group |
|---|---|
| 1 | Festival Club |
| 2 | Newsletter |

2. **Enter data** again. Create the bridge `Members`. Customer 1002 is in both groups:

| CustomerID | GroupID |
|---|---|
| 1001 | 1 |
| 1002 | 1 |
| 1002 | 2 |
| 1003 | 2 |

3. In the Model view connect `Groups[GroupID]` to `Members[GroupID]`, and `Customers[CustomerID]` to `Members[CustomerID]`. Both lines are 1 : \*, Single.
4. Put `Groups[Group]` and `[Total Sales]` in a table. Both rows show the same number: the filter stops at `Members`, because it cannot go up to the one side `Customers`.
5. Open this way for one measure:

```
Group Sales =
CALCULATE (
    [Total Sales],
    CROSSFILTER ( Members[CustomerID], Customers[CustomerID], BOTH )
)
```

6. Hide the table `Members`. Readers do not need it.

| Group | Group Sales |
|---|---|
| Festival Club | {{club}} |
| Newsletter | {{news}} |
| Both groups selected in a slicer | {{clubnews}} |

Add the two rows by hand and you get {{clubplusnews}}. That is more, because the {{cust1002}} of customer 1002 are in both rows. Power BI counts them once when both groups are selected. **This is not an error.** Write a note under the visual: "Customers can be in several groups."

Without a selection, the total of the table shows the sales of **all** customers, also of those without a group. Decide if your readers expect this.

## The second kind: a shared dimension

`Stores` has several rows for the region South, and `Targets` has one row for each region and month. Connecting them directly gives \* : \*. Better: in Power Query make a reference of `Stores`, keep only the column `Region` and remove duplicates. The new table `Region` filters `Stores` and `Targets`, each with 1 : \*. Use `Region[Region]` in your visuals.

:::note And the cardinality \* : \* itself?
Power BI allows it. The relationship is then *limited*: rows without a partner do not appear under (Blank), so missing keys are easy to overlook. A bridge or a shared dimension shows more clearly what happens.
:::

## Where this is used

Bank accounts with two owners, patients with several diagnoses, students in several clubs, products with several labels such as "new" and "organic".

## Guided practice

Two owners share a bank account with ₹1,00,000. The report shows ₹1,00,000 for each of them. The manager wants the rows to add up to the total. What can you do?

:::solution
Add a column `Share` to the bridge, for example 0.5 for each owner. The shares of one account must add up to 1. The measure multiplies the balance by the share, so each owner shows ₹50,000 and the sum is right. The bank must decide the rule. Without a rule, keep the full balance and explain that the rows overlap.
:::

## Independent practice

Add a third group "Students" with the customers 1003 and 1004. Say **before** you look which rows change and which do not. Then check.

## Common mistakes

- **Setting the bridge to Both for the whole model.** It works, but other measures change too. Start with the measure.
- **Repeated pairs in the bridge.** The same customer and the same group must appear only once.
- **Repairing a total that is not wrong.** Overlapping groups do not add up.

## Key takeaways

- Two dimensions: bridge. Two facts with different detail: shared dimension.
- `CROSSFILTER` opens the way for one measure.
- Tell the readers when rows overlap.

## Homework

Start **Assignment 5**: build the groups, the bridge and the measure, and write two sentences that explain the total.
--- quiz
Q easy: What does one row of a bridge table stand for?
+ One pair, for example one customer in one group
- One customer with all groups in a single text
- One group with the number of its members
- One sale with the name of the customer
> The bridge has a row for each combination that exists.
Q easy: Which situation is many-to-many?
+ Students and the courses that they attend
- A store and the city in which it stands
- An order and its order lines
- A product and its only category
> A student attends several courses, and a course has several students.
Q medium: Group A shows ₹300 and group B ₹500, but both together show ₹650. What is the reason?
+ Some customers are in both groups and are counted once
- The bridge has lost some of its rows
- The measure rounds the values of each group
- The relationship to the date table is inactive
> ₹150 belong to customers who are in both groups. The total counts them only once.
Q medium: Groups filters Members, but the sales are the same for each group. What is missing?
+ A way for the filter from Members to Customers
- A relationship between Groups and the date table
- A second copy of the table Sales
- A sort column in the table Groups
> Members is on the many side of Customers. CROSSFILTER opens this direction for a measure.
Q medium tf: If the rows of overlapping groups do not add up to the total, the measure must be wrong.
+ False
> Members of several groups appear in several rows, but only once in the total.
Q medium: Sales are stored by store, targets by region. What connects both cleanly?
+ A table with one row for each region
- A bridge with one row for each sale
- A relationship from Targets to Products
- A calculated column with the target in Sales
> The shared dimension Region filters the stores and the targets, each with one to many.
Q hard: A joint account belongs to three owners, and the rows for the owners must add up to the balance. What do you add?
+ A share in the bridge that adds up to 1 for each account
- A relationship in both directions for all tables
- A third key column in the fact table
- A measure that divides the total by the number of accounts
> With weights each owner gets a part, and the parts add up to the full balance.
Q hard: Why can a relationship with the cardinality many-to-many hide a data problem?
+ Rows without a partner are not shown under (Blank)
- It deletes the rows that have no partner
- It cannot be used together with any measure
- It turns all keys into whole numbers
> A limited relationship adds no blank row, so missing keys are easy to overlook.
=== 5.2 Role-Playing and Inactive Relationships
## Ordered in January, shipped in February

The sales team counts an order on the day it was placed. The warehouse counts it on the day it left. Both are right, and both want a chart by month. For January 2024 the first one shows {{jan24_order}}, the second one {{jan24_ship}}. One date table must play two roles.

**Before you start:** finish lesson 4.4. Your model has the dashed line from `Date` to `Sales[ShipDate]`.

@pic cards | Two ways to use several dates | *One date table: one active line, the others wake up in a measure | Several date tables: one for each role, all lines active

## Why one line is dashed

Between two tables only **one** relationship can be active. If both were active, a filter on January would be unclear: ordered or shipped in January? So the others are **inactive** and wait until a measure calls them.

A dimension that is used in several meanings is called a **role-playing dimension**. Examples: order date and shipping date, airport of departure and arrival, doctor who examines and doctor who operates.

## Step by step: wake up the second relationship

1. In the Model view click on the dashed line. In the properties you see `ShipDate` and **Make this relationship active**: not ticked. Leave it so.
2. Write the measure:

```
Shipped Sales =
CALCULATE (
    [Total Sales],
    USERELATIONSHIP ( Sales[ShipDate], 'Date'[Date] )
)
```

3. Make a table with `Date[YearMonth]`, `[Total Sales]` and `[Shipped Sales]`.
4. Compare January 2024: {{jan24_order}} ordered, {{jan24_ship}} shipped. Late January orders left in February.
5. Look at the end of the table. There is a row without a month. It holds {{openlines}} lines that were not shipped before the end of the data. Their `ShipDate` is empty.

`USERELATIONSHIP` changes nothing in the model. It works only inside `CALCULATE` (and similar functions), and the relationship must already exist.

## One date table or two?

| | One table and a measure | Two date tables |
|---|---|---|
| Reader chooses | One slicer for time | Two slicers: order date, ship date |
| Question "ordered in March, shipped in April" | Difficult | Easy |
| Measures | One more for each role | The same measure for each role |
| Model | Small and clear | More tables, needs good names |

**Rule:** if the roles are compared on the same time axis, use one table. If readers want to filter both dates at the same time, make a second table.

For a second table, make a reference of `Date` in Power Query and call it `Ship Date`. Rename its columns too: `Ship Month`, `Ship Year`. Otherwise nobody knows which "Month" is on the page.

## A measure that compares both dates

```
Average Days to Ship =
AVERAGEX (
    FILTER ( Sales, NOT ISBLANK ( Sales[ShipDate] ) ),
    DATEDIFF ( Sales[OrderDate], Sales[ShipDate], DAY )
)
```

This needs no second relationship. Both dates stand in the same row.

## Where this is used

Logistics (ordered, shipped, delivered), schools (applied, admitted, left), accounting (invoice date and payment date), hospitals (admission and discharge).

## Guided practice

A college wants a chart by month with two lines: applications (by `AppliedOn`) and admissions (by `AdmittedOn`). Both dates are in the table `Applications`. How do you build it?

:::solution
Use one date table on the axis. `AppliedOn` gets the active relationship, `AdmittedOn` the inactive one. Measure 1: `COUNTROWS ( Applications )`. Measure 2: the same inside `CALCULATE` with `USERELATIONSHIP` for `AdmittedOn`, and only for rows in which `AdmittedOn` is not empty. Two date tables would not work well here, because one axis cannot belong to both.
:::

## Independent practice

Write a measure `Open Lines`: the number of sales lines without a shipping date. Then show it by order month. In which month are nearly all of them, and why?

## Common mistakes

- **Making the dashed line active to repair one chart.** All other measures change at the same moment.
- **Using USERELATIONSHIP without a relationship.** Draw the inactive line first.
- **Two date tables with the same column names.** Readers choose the wrong one.

## Key takeaways

- One active relationship between two tables, the others are inactive.
- `USERELATIONSHIP` uses an inactive one for one measure.
- Two filters at the same time need two tables.

## Homework

Solve the lab challenge **Sales by shipping date**. Then write three sentences: which date should the sales team use, which one the warehouse, and what must stand in the title of the chart?
--- quiz
Q easy: How many active relationships can exist directly between two tables?
+ One
- Two
- One for each date column
- As many as you need
> All further relationships between the same two tables are inactive.
Q easy: Which function uses an inactive relationship in a measure?
+ USERELATIONSHIP
- RELATED
- DATEDIFF
- COUNTROWS
> It is written inside CALCULATE and needs the two related columns.
Q medium: What is a role-playing dimension?
+ A dimension that is used in several meanings
- A dimension that only certain roles can open
- A dimension that changes its rows each month
- A dimension that is hidden from all readers
> For example, one date table serves as order date and as shipping date.
Q medium: Readers want to choose "ordered in March" and "shipped in April" at the same time. What fits best?
+ Two date tables, one for each date
- One date table with two active relationships
- One slicer that contains both months
- A measure that adds both months together
> Two independent filters need two tables, each with its own active relationship.
Q medium tf: USERELATIONSHIP changes the model, so all other measures use the other date from then on.
+ False
> It works only while this one measure is calculated.
Q medium: A measure by shipping date shows an amount in a row without a month. What are these sales?
+ Lines that have no shipping date yet
- Lines that were shipped on a holiday
- Lines that belong to the previous year
- Lines that were deleted by the relationship
> An empty date finds no partner in the date table, so the amount appears under (Blank).
Q hard: One axis shows months, one line counts applications and the other one admissions. Why is a single date table better here?
+ Both lines need the same axis
- Two date tables cannot be loaded in one file
- Admissions are always later than applications
- Inactive relationships are faster than active ones
> An axis comes from one column. One date table can serve both measures, the second one with USERELATIONSHIP.
Q hard: Which question about two dates needs no second relationship at all?
+ The average number of days between order and shipping
- The sales by month of the shipping date
- The number of lines shipped in each quarter
- The shipped sales of the last financial year
> Both dates are in the same row of Sales, so the difference is worked out row by row.
=== 5.3 Slowly Changing Dimensions
## When the past changes by itself

On 1 July the company moves the Desk Lamp from Furniture to Electronics. The next morning the report for **last year** shows different numbers. Nobody sold anything new. The past has changed, because the product table only knows today.

**Before you start:** finish lesson 4.5. You need to know what a surrogate key is.

@pic cards | Two ways to treat a change | Type 1: overwrite, only today's value is known | *Type 2: add a new row, each time keeps its own value

## Type 1 and type 2

A **slowly changing dimension** (SCD) is a dimension whose descriptions change now and then: a customer moves, an employee changes the department, a product gets another category.

| | Type 1 | Type 2 |
|---|---|---|
| What happens | The old value is overwritten | A new row is added |
| Old sales appear under | The value of today | The value of that time |
| Rows for each product | One | One for each version |
| Key | Product code is enough | Surrogate key is needed |
| Good for | Corrected spelling | A real change that matters |

**Ask the business, not the computer:** "Should last year's report look the same tomorrow?" If yes, you need type 2.

## What it does to our numbers

The Desk Lamp changes on 1 July 2025. These are the sales of both years:

| Category | Type 1 (today) | Type 2 (at that time) |
|---|---|---|
| Electronics | {{elec_now}} | {{elec_then}} |
| Furniture | {{furn_now}} | {{furn_then}} |

The total is the same in both columns. Only the place of the lamp is different.

## Step by step: build type 2 in Power Query

1. In a copy of your file make a new query `ProductHistory`. It gives the lamp (`P11`) two versions:

```
let
    Names = {"ProductID", "Product", "Category", "ValidFrom", "ValidTo"},
    Base = Table.SelectColumns(Products, {"ProductID", "Product", "Category"}),
    AddFrom = Table.AddColumn(Base, "ValidFrom", each #date(2024, 1, 1), type date),
    AddTo = Table.AddColumn(AddFrom, "ValidTo", each
        if [ProductID] = "P11" then #date(2025, 6, 30) else #date(9999, 12, 31), type date),
    NewVersion = #table(Names, { {"P11", "Desk Lamp", "Electronics", #date(2025, 7, 1), #date(9999, 12, 31)} }),
    AllVersions = Table.Combine({AddTo, NewVersion}),
    WithKey = Table.AddIndexColumn(AllVersions, "ProductKey", 1, 1, Int64.Type)
in
    WithKey
```

2. Bring the key into the facts. New query `SalesHistory`:

```
let
    Joined = Table.NestedJoin(Sales, {"ProductID"}, ProductHistory, {"ProductID"}, "H", JoinKind.LeftOuter),
    Versions = Table.ExpandTableColumn(Joined, "H", {"ProductKey", "ValidFrom", "ValidTo"}),
    RightTime = Table.SelectRows(Versions, each [OrderDate] >= [ValidFrom] and [OrderDate] <= [ValidTo]),
    Result = Table.RemoveColumns(RightTime, {"ValidFrom", "ValidTo"})
in
    Result
```

3. Check that `OrderDate`, `ValidFrom` and `ValidTo` have the type Date. Then **Close & Apply**.
4. Connect `ProductHistory[ProductKey]` to `SalesHistory[ProductKey]` (1 : \*, Single).
5. Count the rows of `SalesHistory`. It must be {{lines}}, exactly as in `Sales`. More rows mean that two versions overlap. Fewer rows mean that there is a gap between two versions.
6. Write a net sales measure for `SalesHistory` and compare with the table above.

:::note Where does the history come from?
Many sources only store the present. Then somebody has to save the changes: usually a data warehouse, which compares the data every night and adds new versions. Power Query cannot find a value that was overwritten yesterday.
:::

## Where this is used

Sales areas of employees, addresses of customers, fee categories of students, price groups. In audits the report of last year must be the same when it is opened again.

## Guided practice

A salesperson moves from the region North to West on 1 October. Her bonus depends on the region in which she worked at the time of the sale. In addition, her surname was misspelled and is corrected. Which type fits each change?

:::solution
The region is type 2: old sales stay in North, new sales go to West. The spelling is type 1: the wrong name should disappear everywhere, so correct it in **all** versions. One table can use both types, a separate decision for each column.
:::

## Independent practice

Give a second product a new category from 1 January 2025. Make sure that the old version ends on 31 December 2024. Then make a mistake on purpose: let the old version end on 31 January 2025. How many rows does `SalesHistory` have now, and why?

## Common mistakes

- **Connecting by ProductID in type 2.** The code is no longer unique. Use the surrogate key.
- **Overlapping dates.** The new version starts one day after the old one ends.
- **Counting versions as products.** Use `DISTINCTCOUNT` of `ProductID`, not the number of rows.

## Key takeaways

- Type 1 overwrites, type 2 keeps the history.
- The fact row gets the key of the version that was valid on its date.
- The total never changes, only the place of the sales.

## Homework

Continue **Assignment 5**: build the product with the changed category. Show both results, type 1 and type 2, and write which one you recommend.
--- quiz
Q easy: What happens in type 1 when a value changes?
+ The old value is overwritten
- A new row with dates is added
- The fact table is loaded twice
- The row is deleted from the dimension
> Type 1 only knows the present value.
Q easy: What happens in type 2 when a value changes?
+ A new version of the row is added
- The old value is replaced everywhere
- The relationship becomes inactive
- The change is written into a measure
> Each version has its own key and its own period of time.
Q medium: Why does type 2 need a surrogate key?
+ The product code appears in several versions
- The product code is a text column
- The surrogate key hides the old versions
- The date table has no product code
> With several versions the code is no longer unique, so it cannot be the one side.
Q medium: The name of a city was written with a spelling mistake. How do you treat the correction?
+ As type 1, because the wrong spelling has no value
- As type 2, because every change must be kept
- As a new city with a new region
- As a measure with two different names
> Nobody wants to report by a spelling mistake. Overwrite it.
Q medium tf: After changing from type 1 to type 2, the total sales of the company become different.
+ False
> The same lines are summed. Only the group in which some of them appear is different.
Q medium: After bringing in the version key, the fact table has more rows than before. What is the likely reason?
+ The periods of two versions overlap
- There is a gap between two versions
- The surrogate key starts with 1 and not with 0
- The dimension has a column for the category
> A sale on a day in both periods matches two versions and is doubled.
Q hard: Version 1 of a product ends on 30 June, version 2 starts on 2 July. What happens to a sale on 1 July when you keep only matching versions?
+ It disappears from the fact table
- It appears in both versions
- It moves to the version that ends in June
- It causes an error during the refresh
> No version is valid on 1 July, so the filter removes the line. The row count shows it.
Q hard: A source system overwrites addresses, and nobody saved the old ones. A manager wants sales by the address of that time. What is the honest answer?
+ It works only from the day on which we begin to save changes
- Power Query can restore the old addresses during a refresh
- An inactive relationship to the address brings them back
- Type 1 will show the old addresses after the next refresh
> History that was overwritten is gone. A process that stores new versions helps from now on.
=== 5.4 Hierarchies, Display Folders and Descriptions
## A model that explains itself

Imagine a kitchen in which all spices stand in one drawer without labels. The cook who sorted them finds everything. Everybody else gives up. A model with 80 measures in one list is such a drawer.

**Before you start:** finish lesson 4.2. Open your course model with some measures from the lab.

@pic star | What makes a model easy to use | *Clear model: others find and trust it | Hierarchies: a path for drilling | Folders: measures by subject | Descriptions: what the number means | Hidden columns: nothing useless | Formats: rupees, percent

## Hierarchies

A **hierarchy** is a fixed path from large to small: Year → Quarter → Month → Date. A reader can go down a level with one click.

A good hierarchy

- has levels in which each small thing belongs to exactly **one** larger thing,
- has three to five levels,
- lives in one table.

Region → City → Store is good. Category → Region is not a hierarchy, because a category is sold in all regions.

## Step by step: tidy up the model

**Hierarchy**

1. In the **Data** pane right-click on `Date[Year]` → **Create hierarchy**.
2. Right-click on `Quarter` → **Add to hierarchy** → the new hierarchy. Do the same with `Month` and `Date`.
3. Rename it `Calendar Path`. Put it on the axis of a column chart and use the arrows above the visual.
4. Make a second one: `Region`, `City`, `Store`.

**Folders**

5. Open the **Model view**. Select several measures with Ctrl.
6. In the **Properties** pane write `Sales` into **Display folder**. For a folder inside a folder write `Sales\Growth`.

**Descriptions**

7. Click on `[Total Sales]` and fill in **Description**: *Net sales in rupees after discount, without GST, by order date.* Authors see this text when they hold the mouse over the measure.

**Hide and format**

8. Hide the key columns in the fact table: `ProductID`, `StoreID`, `CustomerID` and the two dates. Click on the eye symbol.
9. For columns such as `StoreID` and `Year` set **Summarize by** to **None**. Otherwise a report shows the sum of years.
10. Give each measure a format: rupees without decimals, percent with one decimal.

## What belongs in a description?

| Part | Example |
|---|---|
| What is counted | Net sales in rupees |
| What is included or not | After discount, without GST |
| Which date | By order date |
| Special cases | Blank if there was no sale |

Do not repeat the formula. The formula is already there. Say what a reader **cannot** see. Descriptions also help tools such as Copilot to choose the right measure.

## A list of all measures

In the **DAX query view** you can make your own documentation:

```
EVALUATE
SELECTCOLUMNS (
    INFO.VIEW.MEASURES (),
    "Measure", [Name],
    "Folder", [DisplayFolder],
    "Description", [Description]
)
```

Copy the result into Excel, and the data dictionary is almost finished. This function needs a recent version of Power BI Desktop, so check your version.

## Where this is used

In companies, one person builds the model and twenty others build reports with it. If names and descriptions are good, the model builder gets fewer questions every week.

## Guided practice

A model contains the measures `Sales2`, `Sales_new`, `m_Profit%` and `Test`. A new colleague needs the margin for a report. What do you improve?

:::solution
Give names that a reader understands: `Total Sales`, `Sales Last Year`, `Profit Margin`. Delete `Test`, and delete the old version of the sales measure if no report uses it. Put the measures into folders, write descriptions and set the percent format. Reports that are connected to this model use the names, so rename **before** others start to work with it, or tell them.
:::

## Independent practice

Let a friend open your model for three minutes. Ask: "Which measure shows what we earned after costs, and does it contain GST?" Do not help. Write down where your friend stopped, and improve these places.

## Common mistakes

- **Hierarchies over a wrong path.** Each city must belong to one region only.
- **A folder for each measure.** Five to eight folders are enough.
- **Hiding as protection.** Hidden columns are only out of sight. Sensitive data does not belong in the model, or it needs security (Unit 14).

## Key takeaways

- Hierarchy: a natural path from large to small.
- Folder, description and format for each measure.
- Hide what report authors do not need.

## Homework

Prepare the model of **Unit project 2**: two hierarchies, folders, a description for every measure, hidden keys. Then make the data dictionary.
--- quiz
Q easy: What is a hierarchy in a model?
+ A fixed path of levels from large to small
- A list of users with their permissions
- A folder that contains several measures
- An order in which tables are refreshed
> For example Year, Quarter, Month, Date.
Q easy: Where do you write the display folder of a measure?
+ In the Properties pane of the Model view
- In the first line of the DAX formula
- In the name of the PBIX file
- In the title of the visual
> Select the measure in the Model view and fill in the field Display folder.
Q medium: Which path is a natural hierarchy?
+ Region, City, Store
- Category, Region, Month
- Segment, Product, Weekday
- Discount, Customer, City
> Each store is in one city and each city in one region. In the other paths this is not true.
Q medium: A table visual shows 48,600 under the column Year. What was forgotten?
+ Setting "Summarize by" to None for the year
- Creating a hierarchy for the date table
- Writing a description for the year
- Marking the fact table as a date table
> Power BI adds up number columns by default. A sum of years has no meaning.
Q medium tf: Hiding a column protects its content safely from all users of the model.
+ False
> Hiding only cleans up the list. Protection needs security rules or leaving the data out.
Q medium: Which description of a measure helps other authors most?
+ Net sales after discount, without GST, by order date
- SUMX over Sales with three columns
- Important measure, please do not change it
- Total Sales shows the total of the sales
> It says what is included and which date is used. The formula can be read anyway.
Q hard: What does the entry `Sales\Growth` in the field Display folder do?
+ It puts the measure into the folder Growth inside Sales
- It divides sales by growth in the measure
- It creates two copies of the measure
- It moves the measure into a table named Growth
> The backslash makes a folder inside a folder. The measure itself does not change.
Q hard: Ten reports use your shared model. You want to rename a measure. What is the danger?
+ Visuals in connected reports may no longer find the measure
- The numbers of the measure are rounded differently
- The model loses all its relationships
- The measure is refreshed only once a week
> Connected reports store the name of the measure. Check who uses it and tell them first.
=== 5.5 Aggregations and Composite Models
## Do not read the whole book for one sentence

A manager asks for the sales by month. The database holds two billion rows and starts to read all of them. A small summary with a few thousand rows would give the same answer at once. That is the idea of an **aggregation table**.

**Before you start:** finish lesson 1.3 (storage modes) and lesson 4.1 (grain).

@pic flow | The model chooses the smallest table that can answer | Question: sales by month | *Summary fits? Then use it: small and in memory | If not: ask the detail table in the source | Answer: the same number

## The idea

| | Detail table | Aggregation table |
|---|---|---|
| Grain | One sales line | One month, category and region |
| Rows | Millions or billions | Thousands |
| Storage mode | DirectQuery | Import |
| Answers | Everything | Only questions at its level or above |

Readers and report authors do not see the difference. They use `Sales`, and the model takes the summary when it can. A question about a single order goes to the detail table.

A **composite model** makes this possible: it mixes storage modes. The dimensions are set to **Dual**, so they can work with the imported summary and also with the source.

## Step by step: feel the effect with our data

Our file is an Excel workbook, so DirectQuery is not possible. But you can build the summary and test it.

1. **Modeling** → **New table**:

```
Sales Summary =
SUMMARIZECOLUMNS (
    'Date'[YearMonth],
    Products[Category],
    Stores[Region],
    "Net Sales", [Total Sales]
)
```

2. Look at the number of rows in the **Table view**: {{aggrows}} instead of {{lines}}.
3. Compare the total. Create `Summary Sales = SUM ( 'Sales Summary'[Net Sales] )`. It must be {{sales}}, the same as `[Total Sales]`.
4. Try to answer "sales of the product Laptop 14" from the summary. It is not possible: the product is below the grain.
5. Delete the table again. In a small import model it has no use.

## Step by step: in a real project

You need a source that supports DirectQuery, for example SQL Server.

1. Connect the detail table `Sales` as **DirectQuery**.
2. Make the summary in the source, for example as a view, with keys and sums. Connect it and set it to **Import**.
3. Set the dimensions to **Dual**. Connect them to both tables.
4. Right-click on the summary → **Manage aggregations**. For each column choose the summarization (*GroupBy*, *Sum*, *Count*) and the matching column of the detail table.
5. Power BI hides the summary. Test with **Performance Analyzer**: if a visual has no DirectQuery part, the summary was used.

:::warning Simple sums work, complicated ones often do not
The summary can replace `SUM ( Sales[NetAmount] )`. It usually cannot replace a row by row formula such as quantity × price × discount. So let the source deliver a finished column `NetAmount`.
:::

## Combine modes safely

- **Start with import.** Many "large" tables have a few million rows and need none of this.
- **Mind the borders.** A relationship between tables of different sources is limited and can be slow. Keep the number of different values in the key small.
- **Mind the privacy.** In a composite model, values from one source can be sent to another source inside a query. Do not mix confidential and public sources without asking.
- **Mind the time.** The summary is as old as its last refresh, the details are current. For the current day the two can differ. Refresh the summary often, or say it on the page.

## Where this is used

Telephone companies with billions of calls, web shops with every click, factories with a sensor value each second. Most questions are about days and months, and only few about one event.

## Guided practice

A summary has the grain day, product and store. Which of these questions can it answer: sales by month and category, sales by customer segment, the largest single order, sales by region and quarter?

:::solution
Month and category: yes, days add up to months and products to categories. Region and quarter: yes. Customer segment: no, the customer is not in the summary. Largest single order: no, the order is not in the summary either. These two go to the detail table.
:::

## Independent practice

Extend `Sales Summary` by the product. How many rows does it have now? Then replace the month by the day. At which point is the summary no longer much smaller than the detail table? Write one sentence about what this means.

## Common mistakes

- **A summary with too much detail.** If it is half as large as the original, it does not help.
- **Storing averages.** Averages cannot be added up. Store the sum and the count.
- **Building it "for later".** Measure first, then decide.

## Key takeaways

- An aggregation table answers the frequent questions, the source answers the rare ones.
- Import for the summary, DirectQuery for the details, Dual for the dimensions.
- Both must give the same number. Test it.

## Homework

Write a decision note of half a page: a bus company has 900 million ticket rows. 95% of the questions are about routes and days. Which tables, which grain, which storage modes, and how do you check the result?
--- quiz
Q easy: What is an aggregation table?
+ A smaller table with values that are already summed
- A table that lists all measures of a model
- A backup copy of the detail table
- A table that connects two many sides
> It holds sums at a higher grain, for example by month and category.
Q easy: What do you call a model that mixes storage modes?
+ A composite model
- A snowflake model
- A flat model
- A live model
> For example, an imported summary and details in DirectQuery in one model.
Q medium: Which storage mode is usual for the dimensions beside an imported summary and DirectQuery details?
+ Dual
- Live connection
- DirectQuery only
- No storage mode at all
> Dual tables work with the imported table and also with the source.
Q medium: A summary has the grain month and category. Which question can it answer?
+ Sales by year
- Sales by product
- Sales by weekday
- Sales by customer
> Months add up to years. The other details are not in the summary.
Q medium tf: An aggregation table should store the average price, because averages can be added up later.
+ False
> Averages cannot be added up. Store the sum and the count, then divide.
Q medium: An order detail visual is slow, but the monthly chart is fast. What does this tell you about the aggregation?
+ It works for months, and details go to the source
- It is broken and must be deleted
- It has too few rows for the monthly chart
- It is used for the orders but not for the months
> This is the expected behaviour. Only questions at or above the grain use the summary.
Q hard: The detail table has 10 million rows, the summary 7 million. What is the best decision?
+ Choose a coarser grain or do without the summary
- Import the summary twice to make it faster
- Change the detail table to a calculated table
- Add more key columns to the summary
> The summary is hardly smaller, so it brings work and almost no speed.
Q hard: At noon the monthly chart shows less for today's month than the list of orders. The summary is refreshed at night. What is the reason?
+ The details are current, the summary is from last night
- The summary leaves out the largest orders
- The dimensions are in the wrong storage mode
- DirectQuery counts each order more than once
> Two storage modes have two different ages. Refresh more often or tell the readers.
=== 5.6 Shared Semantic Models
## Ten reports, one truth

In many companies each report has its own copy of the data and its own formula for sales. Then two managers bring two different numbers to the same meeting. The answer is not another report. It is **one model for all reports**.

**Before you start:** finish lesson 5.4. For the steps in the Power BI Service you need a work or college account.

@pic flow | One model feeds many reports | Sources: files and databases | *Shared semantic model: tables, relationships, measures | Reports: sales, stores, managers | Readers: see the same numbers

## Separate the model from the report

A PBIX file normally contains both parts. In a shared design you separate them:

| Part | Contains | Who takes care of it |
|---|---|---|
| **Model file** | Queries, relationships, measures, security | One person or a small team |
| **Report file** ("thin report") | Only pages and visuals | Many authors |

A thin report has a **live connection** to the published model. It stores no data, so the file is small, and it needs no refresh of its own.

## Step by step: publish and reuse

1. Clean up the model (lesson 5.4). Save it as `Godavari Model.pbix`, with a single page that explains the model and shows the control numbers.
2. **Home** → **Publish** → choose a workspace.
3. Open a **new** file in Power BI Desktop. **Home** → **Get data** → **Power BI semantic models** → `Godavari Model` → **Connect**.
4. Look at the Data pane: all tables, folders and descriptions are there. The queries are missing, because they live in the model.
5. Build one page and publish it.
6. In the Service open the workspace → **Lineage view**. You see the way from the source to the model and to both reports.
7. Change a description in the model file and publish it again. Open the thin report: the new text is there.

## Who may do what?

- **Read** permission lets people see the reports.
- **Build** permission lets people make **new** reports from the model, also in Excel with *Analyze in Excel*. Give it to authors, not to every reader.
- An **endorsement** shows trust: *Promoted* means "ready to use", *Certified* means "checked by the persons whom the organisation has chosen".

## When a report needs something extra

| Need | Way |
|---|---|
| A small calculation for one report | A measure inside the thin report |
| A measure that many need | Ask for it in the shared model |
| An extra table, for example an own target list | **Make changes to this model**: a composite model on top of the shared one |

The last way is useful, but it creates a new model that depends on the first one. Use it rarely. The settings of your organisation decide if it is allowed.

:::warning Changes reach everybody
If you rename or delete a measure in a shared model, visuals in other reports can break. Before a change open **Impact analysis** in the Service and see which reports use the model. Test the change in a development workspace first.
:::

## Where this is used

A typical company has a sales model, a finance model and a staff model. Each has an owner. New reports begin with the question: "Which model do we already have?"

## Guided practice

A college has five departments. Each has its own PBIX file with the same student data and its own measure for the attendance rate. The results differ. Plan the change in four steps.

:::solution
1. Agree on **one** definition of the attendance rate and write it down.
2. Build one model with the student data, the definition as a measure and a description. Publish it.
3. Give the authors of the five departments Build permission. They rebuild their pages as thin reports.
4. Compare the old and the new numbers, explain the differences, then switch off the old files.

If each department may only see its own students, the model also needs row-level security (Unit 14).
:::

## Independent practice

If you have an account, build two thin reports for different readers on your course model: one for the store managers, one for the director. Without an account, draw the plan: model, reports, readers, permissions.

## Common mistakes

- **One giant model for the whole company.** Better one model for each subject, with shared dimensions.
- **Copying the PBIX "only for a small change".** The next different number is born.
- **No owner.** A model without a responsible person is out of date soon.

## Key takeaways

- Model and report are two different things and can be two files.
- One definition, one place, many reports.
- Check the impact before each change.

## Homework

Hand in **Assignment 5**. Then start **Unit project 2**: decide which reports could use your model and who should get Build permission.
--- quiz
Q easy: What does a thin report contain?
+ Only pages and visuals, no data of its own
- Only tables, without any visuals
- A compressed copy of the shared data
- A single page with a small font
> The data and the measures come from the shared model through a live connection.
Q easy: What is the main benefit of a shared semantic model?
+ All reports use the same definitions
- Reports can be read without an account
- Visuals choose their colours automatically
- The source needs no refresh any more
> A measure is defined once, so all reports show the same number for it.
Q medium: Which permission does a colleague need to make a new report from your model?
+ Build
- Read only
- No permission at all
- Owner of the data source
> Build permission allows new content on top of the model, also with Analyze in Excel.
Q medium: What does the lineage view show?
+ How sources, models and reports depend on each other
- How long each reader has opened a report
- How many rows each table contains
- How the measures were written over time
> It shows the way of the data from the source to the reports.
Q medium tf: A thin report needs its own scheduled refresh of the data.
+ False
> It holds no data. When the shared model is refreshed, the report shows the new values.
Q medium: Five reports need the same new measure. Where should it be written?
+ In the shared model
- In each of the five reports
- In a new copy of the model
- In a text box on each page
> One place means one definition. Five copies will differ sooner or later.
Q hard: You want to delete a measure from a shared model. What do you do first?
+ Look at the impact analysis and inform the authors
- Hide all pages of your own report
- Give all readers the Build permission
- Remove the endorsement from the model
> Other reports may use the measure. First find out which ones and who is responsible.
Q hard: An author connects to the shared model, chooses "Make changes to this model" and adds an own table. What is the result?
+ A new composite model that depends on the shared one
- A change in the shared model for all readers
- A copy of the data that never needs the shared model
- A thin report that still contains no model
> The extra table lives in the new model. If the shared model changes, the new one is affected too.
