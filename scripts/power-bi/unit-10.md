=== 10.1 Table Functions and Virtual Tables
## A table that nobody sees

"How many months sold more than 40 lakh?" No column holds the answer. You would make a small list of months, write the sales beside each one, keep the high ones and count. DAX can do the same inside a measure. The list exists only while the measure is worked out. It is called a **virtual table**.

**Before you start:** finish units 7 and 8. You should know context transition.

@pic flow | A virtual table is built, extended, filtered and reduced to one number | Group: SUMMARIZE makes the rows | *Add: ADDCOLUMNS writes a value in each row | Keep: FILTER removes rows | Reduce: COUNTROWS or SUMX gives one number

## The building blocks

| Function | What it returns |
|---|---|
| `VALUES` | The visible values of one column |
| `SUMMARIZE` | The combinations that really occur in a table |
| `ADDCOLUMNS` | A table with extra columns |
| `SELECTCOLUMNS` | Only the columns you name |
| `FILTER` | Only the rows that meet a condition |

A query shows what such a table looks like:

```
EVALUATE
ADDCOLUMNS (
    SUMMARIZE ( Sales, Products[Category], 'Date'[Year] ),
    "@Sales", [Total Sales]
)
ORDER BY Products[Category], 'Date'[Year]
```

| Category | 2024 | 2025 |
|---|---|---|
| Appliances | {{app24}} | {{app25}} |
| Electronics | {{elec24}} | {{elec25}} |
| Furniture | {{furn24}} | {{furn25}} |
| Stationery | {{stat24}} | {{stat25}} |

The query returns these eight values in eight rows, one for each pair of category and year.

:::tip Group with SUMMARIZE, calculate with ADDCOLUMNS
`SUMMARIZE` can also add calculated columns, but this way is slow and can give surprising results. Use it only for grouping. Start the name of an added column with `@`. Everybody then sees that it is not a column of the model.
:::

## Use it in a measure

```
Strong Months =
VAR Months =
    ADDCOLUMNS (
        SUMMARIZE ( Sales, 'Date'[YearMonth] ),
        "@Sales", [Total Sales]
    )
RETURN
    COUNTROWS ( FILTER ( Months, [@Sales] > 4000000 ) )
```

The card shows {{strongmonths}} of 24 months: {{strong24}} in 2024 and {{strong25}} in 2025. `[Total Sales]` is a measure, so each row becomes a filter: context transition from lesson 7.2. With `SUM` in place of the measure, each row would show the same total.

## Step by step

1. Open the **DAX query view** with the icon on the left.
2. Type the query above and press **Run**. Compare the result with the table.
3. Change `'Date'[Year]` to `Stores[Region]`. Run it again and look at the number of rows.
4. Go to **Report view** → **New measure** and write `Strong Months`.
5. Put it into a card and add a slicer for the year. Check both years.
6. Remove `COUNTROWS` and `FILTER` for a moment. Read the error: a measure must return one value, not a table. Undo the change.

## Where this is used

Number of active days, average of monthly results, customers above a limit, best week of each shop.

## Guided practice

How many customers bought from all four categories? Write the measure.

:::solution
```
Customers with Four Categories =
VAR List =
    ADDCOLUMNS (
        VALUES ( Sales[CustomerID] ),
        "@Categories",
            CALCULATE ( COUNTROWS ( SUMMARIZE ( Sales, Products[Category] ) ) )
    )
RETURN
    COUNTROWS ( FILTER ( List, [@Categories] = 4 ) )
```
The answer is {{cats4}} of {{buyers}} buyers. `CALCULATE` is needed here: `COUNTROWS` is not a measure, so nothing else turns the row into a filter.
:::

## Independent practice

Write `Average Strong Month`: the average sales of all months above 40 lakh. Use the same virtual table and `AVERAGEX`. First build the table in a query and check it by eye.

## Common mistakes

- **Forgetting `CALCULATE`** around a plain aggregation in `ADDCOLUMNS`. Each row shows the same value.
- **Writing everything at once.** Look at the table in a query first, then add the last step.
- **Very large virtual tables.** One row for each sales line is slow. Group first.

## Key takeaways

- A virtual table lives only inside the measure.
- `SUMMARIZE` groups, `ADDCOLUMNS` calculates.
- Group, add, keep, reduce: this order solves many questions.

## Homework

Write a query that returns one row for each region and year, with sales and profit. Explain in two sentences why the number of rows is not always regions times years.
--- quiz
Q easy: What is a virtual table in DAX?
+ A table that exists only while a formula runs
- A table that is stored in the source
- A hidden table in the Power Query editor
- A matrix without visible totals
> It is built in memory for one calculation and then disappears.
Q easy: Which function adds columns to a table?
+ ADDCOLUMNS
- COUNTROWS
- VALUES
- FILTER
> ADDCOLUMNS returns the same rows with one or more new columns.
Q medium: What does `SUMMARIZE ( Sales, Products[Category], 'Date'[Year] )` return?
+ The pairs of category and year that occur in Sales
- All possible pairs, also those without sales
- The total sales of each category
- One row for each sales line
> SUMMARIZE starts from Sales, so a pair without any sales line does not appear.
Q medium: Each row of `ADDCOLUMNS` shows the same total. What is the likely reason?
+ A plain `SUM` is used without `CALCULATE`
- The table has too few rows
- The new column has an `@` in its name
- The measure is used in a card
> Without CALCULATE or a measure there is no context transition, so the row does not filter the sum.
Q medium: Why do many authors start the name of an added column with `@`?
+ To show that the column is not part of the model
- To make the calculation faster
- To hide the column from the readers
- To format the column as text
> It is only a habit, but it makes long formulas easier to read.
Q medium tf: A measure may return a table with several rows to a card.
+ False
> A measure must return one value. Reduce the table with COUNTROWS, SUMX, MAXX or a similar function.
Q hard: You need the number of days with sales above 1 lakh. Which order of steps is right?
+ Group by day, add the sales, filter, count the rows
- Filter the sales lines above 1 lakh, then count the lines
- Count the days, add the sales, then group by day
- Add all sales, divide by 1 lakh, then round
> The limit belongs to the day total. So the day must be built before the filter is used.
Q hard: Which pattern is recommended for a grouped table with sales?
+ `ADDCOLUMNS ( SUMMARIZE ( … ), "@Sales", [Total Sales] )`
- `SUMMARIZE ( …, "@Sales", SUM ( … ) )`
- `FILTER ( SUM ( … ), [Total Sales] )`
- `VALUES ( SUMMARIZE ( [Total Sales] ) )`
> Keep the two jobs apart: SUMMARIZE only groups, ADDCOLUMNS calculates.
=== 10.2 Window Functions
## Look one row up

In Excel you compare a row with the row above without thinking: `=B3-B2`. Classic DAX has no "row above". **Window functions** fill this gap. They sort a table, find the current row, and return other rows at a position you choose.

**Before you start:** finish lessons 8.1, 9.3 and 10.1.

@pic cards | The three window functions and what they return | OFFSET: a row some steps before or after the current row | INDEX: a row at a fixed position, for example the first | *WINDOW: a range of rows, for example the last three

## The three functions

| Function | Question | Example |
|---|---|---|
| `OFFSET` | What was it one step before? | Previous month, next rank |
| `INDEX` | What does the first or last row show? | Gap to the best product |
| `WINDOW` | What do these rows give together? | Running total, moving average |

They need a table and an order. `ORDERBY` sorts, and `PARTITIONBY` starts again for each group.

## OFFSET: the month before

```
Sales Month Before =
CALCULATE (
    [Total Sales],
    OFFSET ( -1, ALL ( 'Date'[YearMonth] ), ORDERBY ( 'Date'[YearMonth], ASC ) )
)
```

In a table with `'Date'[YearMonth]` in the rows, June 2025 shows the sales of May: {{m25_5}}. January 2024 is empty, because there is no row above it.

## INDEX: distance to the best

```
Gap to Best =
IF (
    ISINSCOPE ( Products[Product] ),
    CALCULATE (
        [Total Sales],
        INDEX ( 1, ALLSELECTED ( Products[Product] ), ORDERBY ( [Total Sales], DESC ) )
    ) - [Total Sales]
)
```

| Product | Total Sales | Gap to Best |
|---|---|---|
| {{name1}} | {{top1}} | ₹0 |
| {{name2}} | {{top2}} | {{gap2}} |
| {{name3}} | {{top3}} | {{gap3}} |

## WINDOW: from here to there

Each border has a number and a type. `REL` counts from the current row. `ABS` counts from the start of the table.

```
Sales Three Months =
CALCULATE (
    [Total Sales],
    WINDOW (
        -2, REL,
        0, REL,
        ALL ( 'Date'[YearMonth] ),
        ORDERBY ( 'Date'[YearMonth], ASC )
    )
)
```

December 2025 shows {{roll_dec}}: October, November and December. For a running total, use `1, ABS, 0, REL`: from the first row to this one. To start again each year, use `ALL ( 'Date'[Year], 'Date'[YearMonth] )` and add `PARTITIONBY ( 'Date'[Year] )`.

:::warning Position, not time
Window functions count **rows**. If a month is missing in the table, `OFFSET ( -1 … )` returns the last month that is there. `DATEADD` counts on the calendar. `ALL` on the date table keeps every month in the list.
:::

## Step by step

1. Build a table with `'Date'[YearMonth]` and `[Total Sales]`. Set the year month to **Don't summarize**.
2. Write `Sales Month Before` and add it. Check two rows by hand.
3. Write `Sales Three Months` and check December 2025.
4. Build a second table with products and `Gap to Best`. Sort it by sales.
5. Add a slicer for the category. The best product is now the best one of the selection, because of `ALLSELECTED`.

## Old or new?

| Task | Older pattern | Window function |
|---|---|---|
| Previous month | `DATEADD`, needs a date table | `OFFSET`, works with any order |
| Running share | `FILTER` over all rows | `WINDOW`, shorter |
| Previous product in a ranking | Long and hard to read | `OFFSET`, short |

For normal calendar questions, time intelligence stays the clearest choice. Window functions are strong where the order is not a calendar.

## Where this is used

Rankings with the distance to the next place, steps in a process, running balances, comparison with the previous visit of a patient.

## Guided practice

Write `Running Sales` that starts again each January. What does it show in June 2025?

:::solution
```
Running Sales =
CALCULATE (
    [Total Sales],
    WINDOW (
        1, ABS,
        0, REL,
        ALL ( 'Date'[Year], 'Date'[YearMonth] ),
        ORDERBY ( 'Date'[YearMonth], ASC ),
        PARTITIONBY ( 'Date'[Year] )
    )
)
```
With year and year month in the rows, June 2025 shows {{ytd_6}}. This equals the year to date of lesson 9.1, a good test.
:::

## Independent practice

Write `Gap to Next Place`: how much a product sells less than the product one rank better. Use `OFFSET` and order by sales. What should the first place show?

## Common mistakes

- **No clear order.** With equal values, the position is not certain. Add a second order column.
- **Another date column in the visual.** A filter on `Month` stays active and hides the other rows. Use the same columns in the visual and in the function.
- **Mixing up `REL` and `ABS`.** `1, REL` is the next row; `1, ABS` is the first row.

## Key takeaways

- `OFFSET` moves, `INDEX` picks, `WINDOW` takes a range.
- Order is necessary, partitions are optional.
- Window functions count rows, not days.

## Homework

Start **Assignment 10**: rewrite one ranking with a window function and compare both versions.
--- quiz
Q easy: Which function returns the row directly before the current one?
+ OFFSET with -1
- INDEX with 1
- WINDOW with 1, ABS
- RANKX with DESC
> OFFSET moves a number of steps from the current row. Minus one is the row before.
Q easy: What does `PARTITIONBY` do?
+ It starts the calculation again for each group
- It sorts the rows from large to small
- It removes rows without a value
- It splits a table into two files
> Each group, for example each year, is treated as its own list.
Q medium: What does `WINDOW ( -2, REL, 0, REL, … )` cover?
+ The current row and the two rows before it
- The first two rows of the table
- The current row and the two rows after it
- Only the row two steps before
> REL counts from the current row: from two steps before up to the row itself.
Q medium: Which borders give a running total from the first row?
+ `1, ABS, 0, REL`
- `0, REL, 1, ABS`
- `-1, REL, 1, REL`
- `1, REL, 0, ABS`
> The range starts at the absolute first row and ends at the current row.
Q medium: March is missing in the list of months. What does `OFFSET ( -1, … )` return in April?
+ The February row, because it is the row before
- An empty value, because March is missing
- The March row with a zero
- An error message in the visual
> Window functions count rows. They do not know the calendar.
Q medium tf: Window functions need a marked date table.
+ False
> They work with any table that can be sorted, for example products ordered by sales.
Q hard: A reader filters the category. `Gap to Best` must compare with the best product in this selection. What belongs inside `INDEX`?
+ `ALLSELECTED ( Products[Product] )`
- `ALL ( Products )`
- `VALUES ( Products[Product] )`
- `DISTINCT ( Sales[ProductID] )`
> ALLSELECTED keeps the choice of the reader and ignores only the product of the current row.
Q hard: Two products have exactly the same sales. What makes their order certain?
+ A second column in `ORDERBY`, such as the product name
- A larger number in `OFFSET`
- A partition by category
- A card in place of the table
> The second column decides when the first values are equal.
=== 10.3 Calculation Groups
## Two switches on one report

In lesson 9.6 you built a group for time. Now the manager wants a second switch: normal value, value in lakh, or average per day. Both switches work on all measures. But who goes first: "year to date" or "per day"? The order changes the result, and you decide it.

**Before you start:** finish lesson 9.6 and keep that file.

@pic steps | The order in which two calculation groups are used | Measure: the reader sees Total Sales in June 2025 | *Time View, precedence 20: applied first, it sets the period January to June | Unit, precedence 10: applied next, it divides inside this period | Result: average for each day since January

## Calculation items for units

| Item | Formula | Dynamic format string |
|---|---|---|
| Normal | `SELECTEDMEASURE ()` | none |
| In Lakh | `DIVIDE ( SELECTEDMEASURE (), 100000 )` | `"#,##0.0"` |
| Per Day | `DIVIDE ( SELECTEDMEASURE (), COUNTROWS ( 'Date' ) )` | none |

June 2025 in lakh: {{jun_lakh}}. Per day: {{junday}}.

An item should not change measures for which it makes no sense. A margin in lakh is nonsense, so leave it alone:

```
In Lakh =
IF (
    ISSELECTEDMEASURE ( [Overall Margin] ),
    SELECTEDMEASURE (),
    DIVIDE ( SELECTEDMEASURE (), 100000 )
)
```

The format string needs the same test. In it, `SELECTEDMEASUREFORMATSTRING ()` returns the normal format of the measure.

## Precedence

**Precedence** is a whole number on each group. The group with the **highest** number is applied first. It becomes the outer formula, and the next group works inside it.

June 2025, `YTD` and `Per Day` chosen together:

| Applied first | Formula that results | Value |
|---|---|---|
| Time View (right) | sales since January ÷ 181 days | {{junday_right}} |
| Unit (wrong) | sales since January ÷ 30 days | {{junday_wrong}} |

In the second row the sales are those of six months, but the days are only those of June. No error appears. The number is simply wrong.

:::tip Say it as a sentence
"The average per day, **in the period** since January." The part that sets the period must be outside, so it gets the higher number.
:::

## Step by step

1. Open the copy of your file with the group `Time View`.
2. **Model view** → **Calculation group**. Name it `Unit` and its column `Show As`.
3. Create the items `Normal`, `In Lakh` and `Per Day` with the formulas above.
4. Switch on **Dynamic format string** for `In Lakh`.
5. Select the group `Time View` → **Properties** → **Calculation group precedence** → `20`. Give `Unit` the value `10`.
6. **Report view** → matrix: `'Date'[YearMonth]` in the rows, `View` in the columns, `[Total Sales]` in the values. Add a slicer with `Show As`, **Single select**.
7. Choose `Per Day` and compare June 2025 under YTD with the table.
8. Change the two numbers, look at the wrong result, and change them back.

Names of menus can differ. Check your version.

## When nothing or too much is chosen

If no item or several items are chosen, the measure normally shows its own value. Newer versions have a **selection expression** for these cases. It can show a message such as "Choose one view". Without it, single select is the simple protection.

## Where this is used

Currency switches, actual against budget, values in thousand or lakh, "per employee" views in personnel reports.

## Guided practice

A group `Time View` has the item `YoY %`, a group `Unit` has the item `In Lakh`. A reader chooses both. What happens when `Unit` is applied first? What when `Time View` is applied first?

:::solution
`Unit` first: the growth is divided by 100,000. The result is nearly zero and useless. `Time View` first: both years are divided by 100,000, and then the growth is worked out. The division cancels out, and the growth is right: {{jun_yoy}} for June 2025. So `Time View` gets the higher precedence.
:::

## Independent practice

Add an item `Per Order` that divides the chosen measure by the number of orders. For which measures is it useful? Exclude the others with `ISSELECTEDMEASURE`.

## Common mistakes

- **Leaving the precedence to chance.** Set the numbers as soon as there are two groups.
- **Numbers 1 and 2.** Use 10 and 20, so that a group can be added between them.
- **Too many items.** Ten choices confuse readers. Three to five are enough.

## Key takeaways

- One group for each question: time in one, unit in the other.
- The highest precedence is applied first.
- Test each pair of items with one number that you worked out by hand.

## Homework

Continue **Assignment 10**: replace the time measures of Assignment 9 by a calculation group and test it with three measures.
--- quiz
Q easy: What does precedence decide?
+ Which calculation group is applied first
- Which visual is loaded first
- Which item is shown at the top
- Which user may see the group
> With two or more groups, the one with the highest number is applied first.
Q easy tf: Precedence matters only when a model has more than one calculation group.
+ True
> With a single group there is nothing to put in order.
Q medium: Group A has precedence 20, group B has 10. Which statement is right?
+ A is applied first and B works inside it
- B is applied first and A works inside it
- Both are applied at the same time
- Only A is used and B is ignored
> The highest number comes first and becomes the outer formula.
Q medium: "YTD" and "Per Day" are chosen for June. The days must be counted from January. What is needed?
+ The time group needs the higher precedence
- The unit group needs the higher precedence
- Both groups need the same precedence
- The date table needs a second relationship
> Then the division happens inside the period that the time group has set.
Q medium: An item "In Lakh" should leave the margin unchanged. Which function helps?
+ ISSELECTEDMEASURE
- HASONEVALUE
- ISFILTERED
- ISBLANK
> It tests which measure is in the visual, so the item can return that measure unchanged.
Q medium: What does `SELECTEDMEASUREFORMATSTRING ()` return?
+ The format of the measure in the visual
- The name of the measure as a text
- The value of the measure as a text
- The format of the calculation group column
> Use it in a dynamic format string when an item should keep the normal format.
Q hard: "YoY %" and "In Lakh" are chosen together, and the growth is nearly zero. What is the cause?
+ The growth itself was divided by 100,000
- The year before has no sales
- The slicer allows only one choice
- The measure has no decimal places
> The unit group was applied first. Give the time group the higher number.
Q hard: Why are 10 and 20 better precedence values than 1 and 2?
+ A third group can later be placed between them
- Larger numbers are calculated faster
- Values below 10 are kept for the system
- Only multiples of ten are allowed
> Any whole number works. Gaps save you from changing all groups later.
=== 10.4 Field Parameters and Dynamic Reports
## One chart, five questions

Five charts show sales by region, by category, by segment, by store and by month. Readers look at one of them. A **field parameter** lets you keep one chart and a slicer: the reader chooses the field, and the chart changes.

**Before you start:** finish lessons 6.5 and 10.3.

@pic flow | The choice of the reader goes through the field parameter into chart and title | Slicer: the reader chooses Region | *Field parameter: a small table with fields | Chart: uses the chosen field | Title: names the same choice

## Three ways to give a choice

| Tool | The reader changes | Good for |
|---|---|---|
| Field parameter | The column or measure in a visual | View by region, category or segment |
| Calculation group | The calculation | Current, YTD, last year |
| Measure with `SWITCH` | One number | Cards and special logic |

## What Power BI creates

A field parameter is a calculated table. You can read and change its formula:

```
View By = {
    ("Region", NAMEOF ( 'Stores'[Region] ), 0),
    ("Category", NAMEOF ( 'Products'[Category] ), 1),
    ("Segment", NAMEOF ( 'Customers'[Segment] ), 2)
}
```

The first value is the name that the reader sees. `NAMEOF` points to the field. The number gives the order in the slicer. To add a field, add a line.

## Step by step

1. **Modeling** → **New parameter** → **Fields**.
2. Name it `View By`. Tick `Region`, `Category` and `Segment`. Leave **Add slicer to this page** on → **Create**.
3. Build a bar chart: `View By` on the axis, `[Total Sales]` in the values.
4. Click through the slicer. The bars change each time.
5. Select the slicer → **Format** → **Slicer settings** → **Selection** → **Single select**.
6. Double-click a name in the formula to change it, for example `"Customer type"` in place of `"Segment"`.
7. Create a second parameter `Show` with the measures `[Total Sales]` and `[Total Profit]`. Use it in the values of the chart.

Two slicers and one chart now replace six charts.

## A title that follows

`SELECTEDVALUE` gives an error on the column of a field parameter, because its columns belong together as one key. Take both columns into a small table first:

```
Chart Title =
VAR Chosen =
    SUMMARIZE ( 'View By', 'View By'[View By], 'View By'[View By Fields] )
RETURN
    "Sales by " & CONCATENATEX ( Chosen, 'View By'[View By], ", " )
```

Select the chart → **Format** → **General** → **Title** → **fx** → **Field value** → `Chart Title`. If the reader chooses Category, the title is "Sales by Category".

:::note Start with a good first choice
Before you publish, choose the field that answers the main question. Many readers never touch a slicer. They see only what you have saved.
:::

## What to keep in mind

- Use measures that you wrote yourself. Columns that Power BI sums by itself are not allowed as values in a field parameter.
- Choose fields of similar size. Four regions and 150 customers need different charts.
- A field parameter changes the view, not the rights. It does not protect data.

## Where this is used

Sales reviews with several views, self-service reports for departments, small pages for phones, where there is no room for many charts.

## Guided practice

A college wants a chart of pass rates by subject, by teacher or by year, with a fitting title. Which tools do you use? Is there a risk in this choice?

:::solution
A field parameter with the three columns, one measure `Pass Rate`, and a title measure. The risk is in the field "teacher": small groups give unstable rates, and the chart can look like a judgement of persons. Ask who may see it, and show the number of students beside the rate.
:::

## Independent practice

Extend the title: it should also name the measure and the chosen year, for example "Profit by Region, 2025". If no single year is chosen, it should say "all years".

## Common mistakes

- **Too many choices.** With ten fields the reader has to search again.
- **A fixed title over a changing chart.** The chart shows categories, the title still says region.
- **Multi-select without a plan.** Two chosen fields make the chart drill into levels.

## Key takeaways

- A field parameter switches columns or measures.
- Its formula is a normal table that you can edit.
- Title, order and first choice belong to the work.

## Homework

Solve the lab challenge **Let the reader choose the measure**. Then build the same with a field parameter and write down one advantage of each way.
--- quiz
Q easy: What does a field parameter let the reader choose?
+ The column or measure that a visual shows
- The data source of the report
- The colour theme of the page
- The time of the next refresh
> It switches fields in a visual, usually with a slicer.
Q easy: Where do you create a field parameter?
+ Modeling → New parameter → Fields
- Home → Transform data → Parameters
- View → Themes → Fields
- Insert → Buttons → Parameter
> The Modeling ribbon has New parameter with the choices for numbers and fields.
Q medium: What does `NAMEOF` do in the formula of a field parameter?
+ It points to the column or measure to use
- It returns the value chosen by the reader
- It renames the column in the model
- It gives the order of the slicer
> The first value is the shown name, NAMEOF holds the reference, and the number sorts.
Q medium: The chart changes with the slicer, but its title always says "Sales by Region". What do you do?
+ Use a title measure that reads the choice
- Remove the title from the chart
- Write all possible names into the title
- Create one page for each field
> A measure in the title follows the choice, so the title is always true.
Q medium: Year to date and last year should work for all measures. Which tool fits best?
+ A calculation group
- A field parameter with columns
- A bookmark for each measure
- A separate page for each year
> This changes the calculation, not the field. Calculation groups are made for it.
Q medium tf: A field parameter is a good way to hide secret columns from some readers.
+ False
> It changes only the view. Protection needs security rules in the model.
Q hard: Why does `SELECTEDVALUE ( 'View By'[View By] )` give an error?
+ The columns of the parameter table form one key together
- The parameter table has no relationship to Sales
- The slicer allows only a single choice
- The names in the table are in quotation marks
> The column must be used together with its partner column, for example in SUMMARIZE.
Q hard: A parameter holds Region (4 values) and Customer (150 values) for one column chart. What is the problem?
+ A chart that fits 4 values is unreadable with 150
- A parameter may hold only numeric columns
- The two columns come from different tables
- The chart needs a relationship to the parameter
> Fields from different tables are fine. The number of values must suit the same visual.
=== 10.5 Basket and Cohort Analysis
## Bought together, stayed together

Two questions come up in nearly every shop. Which products do people buy in the same order? And do customers who came last year still buy today? The first is **basket analysis**. The second is **cohort analysis**: you follow a group of customers who started at the same time.

**Before you start:** finish lessons 8.3 and 10.1.

@pic cards | Three numbers of a basket analysis | Support: How often are both in one order? | Confidence: How often is B there when A is there? | *Lift: Is that more than chance?

## The numbers of a basket

Example: Keyboard and Printer Paper in {{orders}} orders, {{baskets2}} of them with two or more products.

| Number | How | Result |
|---|---|---|
| Orders with Keyboard | count | {{kb}} |
| Orders with Printer Paper | count | {{pp}} |
| Orders with both | count | {{pair}} |
| Confidence | {{pair}} ÷ {{kb}} | {{conf}} |
| Share of Printer Paper in all orders | {{pp}} ÷ {{orders}} | {{pp_all}} |
| **Lift** | confidence ÷ share | {{lift}} |

A lift of 1 is chance. Above 1, the products meet more often than by chance; below 1, less often. Here chance alone would give about {{pair_exp}} common orders. Laptop 14 and Webcam have a lift of {{lwlift}} with {{lw}} common orders.

:::warning Small numbers are noisy
The data of this course is invented, and products were drawn at random. Even so, one pair reaches {{lift}}. With 190 possible pairs, some always look special. Check a pair in a second period before you act.
:::

## Measures for the basket

You need a second list of products that is not connected to the model:

```
Other Product =
SELECTCOLUMNS (
    Products,
    "Other ID", Products[ProductID],
    "Other Name", Products[Product]
)
```

```
Orders = DISTINCTCOUNT ( Sales[OrderID] )
```

```
Orders Both =
VAR OrdersOther =
    CALCULATETABLE (
        VALUES ( Sales[OrderID] ),
        REMOVEFILTERS ( Products ),
        TREATAS ( VALUES ( 'Other Product'[Other ID] ), Products[ProductID] )
    )
RETURN
    CALCULATE ( [Orders], OrdersOther )
```

The variable holds all orders with the second product. `CALCULATE` then counts the orders of the first product that are in this list.

## A cohort table

Give each customer the quarter of the first order, as a calculated column in `Customers`:

```
Cohort =
VAR FirstDay = CALCULATE ( MIN ( Sales[OrderDate] ) )
RETURN
    IF ( NOT ISBLANK ( FirstDay ), YEAR ( FirstDay ) & " Q" & QUARTER ( FirstDay ) )
```

```
Cohort Share =
DIVIDE ( DISTINCTCOUNT ( Sales[CustomerID] ), COUNTROWS ( Customers ) )
```

| Cohort | Customers | 2024 Q3 | 2024 Q4 | 2025 Q1 | 2025 Q4 |
|---|---|---|---|---|---|
| 2024 Q1 | {{c1_1}} | {{cp1_3}} | {{cp1_4}} | {{cp1_5}} | {{cp1_8}} |
| 2024 Q2 | {{c2_2}} | {{cp2_3}} | {{cp2_4}} | {{cp2_5}} | {{cp2_8}} |

Read along a row: what part of the group bought in this quarter?

## Step by step

1. **Modeling** → **New table** → write `Other Product`. Do not connect it.
2. Write the measures `Orders` and `Orders Both`.
3. Matrix: `Products[Product]` in the rows, `Other Name` in the columns, `Orders Both` in the values.
4. Find Keyboard and Printer Paper and check {{pair}}. On the diagonal you see the orders of the product itself.
5. Add the column `Cohort` to `Customers`.
6. New matrix: `Cohort` in the rows, `'Date'[Year]` and `'Date'[Quarter]` in the columns, `Cohort Share` in the values. Expand the columns to quarters.
7. **Cell elements** → **Background color**: light for low, dark for high.

## Where this is used

Offers in shops, placement of goods, subscriptions, return visits in clinics, students who continue after the first course.

## Guided practice

In the cohort 2024 Q1 many customers are perhaps not new: the data starts in January 2024. What does this mean for the table?

:::solution
The first cohort holds all old customers who bought in this quarter, together with real beginners. It is much larger than the others, and it cannot show how new customers behave. Say so below the table, or leave this cohort out when you speak about new customers.
:::

## Independent practice

Write the measure `Lift` from `Orders`, `Orders Both` and the number of all orders. Test it with the pair above. Hide the diagonal with `IF`.

## Common mistakes

- **Looking only at common orders.** Popular products meet often by chance. Lift corrects this.
- **Reading cause into lift.** Bought together does not mean bought because of each other.
- **Comparing unequal cohorts.** In a group of five, one customer is 20%.

## Key takeaways

- Support counts, confidence gives a share, lift compares with chance.
- A cohort is a group with the same start.
- Small groups and the start of the data need a note.

## Homework

Solve the lab challenge **Customers who bought from both categories**. Explain how this question differs from a basket.
--- quiz
Q easy: What does a basket analysis look for?
+ Products that are bought in the same order
- Customers who never came back
- Stores with the largest stock
- Orders that were delivered late
> The basket is one order. The analysis counts which products meet in it.
Q easy: What is a cohort?
+ A group of customers with the same starting period
- A list of the best customers
- A set of products in one order
- A region with several stores
> The group stays the same, and you follow it over time.
Q medium: What does a lift of 1 mean?
+ The two products meet as often as by chance
- The two products are always bought together
- The two products are never bought together
- One order contains both products
> Lift compares the real share with the share expected by chance.
Q medium: A is in 200 orders, B in 100, both in 50. What is the confidence from A to B?
+ 25%
- 50%
- 15%
- 75%
> 50 of the 200 orders with A also contain B.
Q medium: Why is the second product list not connected to the model?
+ The reader must filter two products independently
- Calculated tables cannot have relationships
- The list would otherwise be sorted wrongly
- The list contains no product numbers
> A relationship would filter Sales to the second product directly, and both conditions would block each other.
Q medium tf: A high lift proves that one product causes the sale of the other.
+ False
> It shows that they occur together. The reason can be something else, or chance.
Q hard: 1,000 orders: A in 100, B in 200, both in 40. What is the lift?
+ 2.0
- 0.4
- 1.0
- 4.0
> Confidence is 40 ÷ 100 = 40%. B is in 20% of all orders. 40% ÷ 20% = 2.
Q hard: The first cohort of a dataset is far larger than all others. What is the most likely reason?
+ It also contains old customers from before the data starts
- New customers always arrive in the first quarter
- The measure counts each order as a customer
- The date table is not sorted by quarter
> Everybody who bought before the first date looks like a beginner in the first period.
=== 10.6 User-Defined Functions and DAX Query View
## Write it once, test it once

You have written "new minus old, divided by old" perhaps twenty times. One day somebody writes it the wrong way round. Programmers solve this with functions: the rule has one name and one place. DAX can do this too. And the **DAX query view** is the place to test both functions and measures.

**Before you start:** finish lessons 6.6 and 9.2.

@pic steps | From an idea to a tested function in the model | Define: write the function or measure in the query | *Test: compare it with a result that you know | Save: update the model with the change | Use: call it in many measures

## A query has two parts

`DEFINE` holds things that exist only for this query. `EVALUATE` returns a table.

```
DEFINE
    MEASURE Sales[Test Margin] = DIVIDE ( [Total Profit], [Total Sales] )
EVALUATE
SUMMARIZECOLUMNS (
    'Date'[Year],
    "Sales", [Total Sales],
    "Margin", [Test Margin]
)
ORDER BY 'Date'[Year]
```

| Year | Sales | Margin |
|---|---|---|
| 2024 | {{sales24}} | {{margin24}} |
| 2025 | {{sales25}} | {{margin25}} |

The query shows the margin as a plain decimal number. The model is unchanged until you decide to save.

## A test that finds mistakes

Compare an old and a new version over all months, and show only the rows that differ:

```
EVALUATE
FILTER (
    SUMMARIZECOLUMNS (
        'Date'[YearMonth],
        "Old", [Sales Previous Month],
        "New", [Sales Month Before]
    ),
    ABS ( [Old] - [New] ) > 0.5
)
```

**No rows** is the best result: both versions agree everywhere. Keep such queries. After each change of the model, run them again.

## A function of your own

```
DEFINE
    /// Growth from an old to a new value
    FUNCTION Growth = ( newValue : NUMERIC, oldValue : NUMERIC ) =>
        DIVIDE ( newValue - oldValue, oldValue )

EVALUATE
{ Growth ( 120, 100 ) }
```

The result is 0.2. After saving it in the model, each measure can call it:

```
Sales Growth = Growth ( [Total Sales], [Sales Last Year] )
```

For 2025 this gives {{growth}}. User-defined functions are a normal part of Power BI since June 2026. If yours does not know the word `FUNCTION`, install the current version.

## Value or expression?

A parameter can receive its content in two ways:

| Mode | What the function gets | Use it when |
|---|---|---|
| `VAL` (normal) | A finished value | The function only calculates with it |
| `EXPR` | The formula itself | The function must evaluate it under another filter |

```
DEFINE
    FUNCTION LastYear = ( calculation : EXPR ) =>
        CALCULATE ( calculation, SAMEPERIODLASTYEAR ( 'Date'[Date] ) )
```

With `VAL`, the sales would be worked out **before** the function starts. `CALCULATE` could no longer change them, and you would get this year's value.

## Step by step

1. Open the **DAX query view**. Run the first query.
2. Type the function `Growth` and run the query with 120 and 100. Test also `Growth ( 50, 0 )`: the result is empty, not an error.
3. Above `FUNCTION` a small line offers **Update model**. Click it. The function now stands in the model.
4. Create the measure `Sales Growth` and check 2025.
5. Right-click a measure in the **Data** pane → **Quick queries** → **Define and evaluate**. Power BI writes a query for you.
6. Save your test queries under clear names in the tabs at the bottom.

## Where this is used

Company rules such as growth, tax or rounding; tests before a release; checks of a model that somebody else built.

## Guided practice

Write a function `InLakh` that divides an amount by 100,000 and test it with 250,000.

:::solution
```
DEFINE
    /// Rupees to lakh
    FUNCTION InLakh = ( amount : NUMERIC ) =>
        DIVIDE ( amount, 100000 )

EVALUATE
{ InLakh ( 250000 ) }
```
The result must be 2.5. Choose test values that you can work out in your head.
:::

## Independent practice

Write a query that compares `[Sales YTD]` with `[Running Sales]` of lesson 10.2 for each year and month. Show only the differences. What do you learn if some rows remain?

## Common mistakes

- **Testing only the total.** A total can be right while single months are wrong.
- **A function for everything.** Use functions for rules that appear several times. A single sum does not need one.
- **`VAL` where `EXPR` is needed.** If a filter inside the function has no effect, look here first.

## Key takeaways

- `DEFINE` prepares, `EVALUATE` returns a table.
- A test that returns no rows is a good test.
- A function keeps one rule in one place.

## Homework

Finish **Assignment 10**. Add one test query that proves that both versions give the same result.
--- quiz
Q easy: Which word starts the part of a query that returns a table?
+ EVALUATE
- DEFINE
- RETURN
- MEASURE
> DEFINE prepares measures and functions, EVALUATE returns the result.
Q easy: What is the main benefit of a user-defined function?
+ A rule is written once and used in many places
- A report gets more pages
- A refresh starts automatically
- A visual needs no measure
> If the rule changes, you change it in one place only.
Q medium tf: A measure in the `DEFINE` part changes the model as soon as the query runs.
+ False
> It exists only for the query. You must choose to update the model.
Q medium: A test query shows only months in which two measures differ. It returns no rows. What does this mean?
+ The two measures agree in all tested months
- The two measures are both empty
- The query has a typing mistake
- The date table has no months
> The filter keeps differences. No rows means no differences in this test.
Q medium: Why is a test with the total alone not enough?
+ Mistakes in single months can cancel out or stay hidden
- A query cannot return a single value
- The total is always rounded by Power BI
- Totals are worked out only in a matrix
> Compare on the level on which readers will use the numbers.
Q medium: What does `Growth ( 50, 0 )` return with the function of this lesson?
+ An empty value
- An error
- 50
- 0
> DIVIDE returns blank when the divisor is zero.
Q hard: A function wraps its parameter in `CALCULATE` with last year's dates, but returns this year's value. What is the cause?
+ The parameter is passed as `VAL` and not as `EXPR`
- The function has no comment above it
- The parameter name is too long
- The query has no `ORDER BY`
> A finished value cannot be worked out again under another filter.
Q hard: Which case is the best reason for a user-defined function?
+ Twelve measures use the same rule for growth
- One card shows the sum of the quantity
- A slicer needs a different order
- A page needs a second chart
> A function pays off when the same rule is repeated and must stay equal everywhere.
