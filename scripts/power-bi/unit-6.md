=== 6.1 Measures, Calculated Columns and Tables
## The same formula, two different answers

A colleague adds a column with the margin of each sales line. Then she shows its average: {{margin_avg}}. You divide total profit by total sales: {{margin}}. Both used the right formula, but only one of you answered the question of the manager. The difference is the place where the formula lives.

**Before you start:** finish lesson 5.6. Your model has the measures `[Total Sales]`, `[Total Cost]` and `[Total Profit]`.

@pic cards | The three homes of a DAX formula | *Measure: worked out when a visual asks, for the filters of that moment | Calculated column: worked out at refresh, one value stored in each row | Calculated table: worked out at refresh, a whole table is stored

## Measure, column or table?

| | Measure | Calculated column | Calculated table |
|---|---|---|---|
| Worked out | At each click | At refresh | At refresh |
| Stored in the model | Only the formula | One value for each row | All rows |
| Knows the slicers | Yes | No | No |
| Use it for | Numbers in visuals | Slicers, axes, sorting, groups | Small helper tables |

One question decides most cases: **do you want to calculate a result or to group by it?** A result is a measure. Something that stands on an axis or in a slicer must be a column.

:::warning Ratios belong in measures
A margin, a share or an average price cannot be added up or averaged from the rows. A pen set would count as much as a laptop. Add up both parts first, then divide.
:::

## Step by step: see the difference

1. Open the **Table view**, click on `Sales`, then **Table tools** → **New column**:

```
Line Margin =
DIVIDE (
    Sales[Quantity] * Sales[UnitPrice] * ( 1 - Sales[Discount] )
        - Sales[Quantity] * Sales[UnitCost],
    Sales[Quantity] * Sales[UnitPrice] * ( 1 - Sales[Discount] )
)
```

2. In the Report view put `Line Margin` in a card and choose **Average**. You see {{margin_avg}}.
3. Now **Home** → **New measure**:

```
Overall Margin =
DIVIDE ( [Total Profit], [Total Sales] )
```

4. Put it in a second card. You see {{margin}}. This is the margin of the company.
5. Delete the column `Line Margin`. It has a different value in nearly each row, so it needs memory and helps nobody.

A good calculated column has few different values, and readers filter by it:

```
Price Band =
SWITCH (
    TRUE (),
    Products[ListPrice] >= 10000, "High",
    Products[ListPrice] >= 2000, "Medium",
    "Low"
)
```

This is a column in `Products`. Now you can show `[Total Sales]` by price band.

:::tip Power Query first
If a column needs only values of its own row, you can often make it in Power Query or in the source. Use DAX when the column needs the finished model, for example a value from a related table.
:::

## Where this is used

| Wish | Choice |
|---|---|
| Pass rate of a college for each course | Measure |
| Slicer "age group" for patients | Column |
| Share of each region that reacts to the year slicer | Measure |
| A date table when the source has none | Calculated table |

## Guided practice

A hospital has the table `Visits` with `Minutes` (waiting time). The manager wants (a) the average waiting time for each department and (b) a slicer with "under 15", "15 to 30" and "over 30" minutes. What do you build?

:::solution
(a) is a result, so it is a measure: `AVERAGE ( Visits[Minutes] )`. It is worked out again for each department. (b) is used to filter, so it must be a column in `Visits`, made with `SWITCH` or in Power Query. A measure cannot be put in a slicer as a list of groups.
:::

## Independent practice

Make a column `Order Size` in `Sales` with the values "1 piece", "2 to 4" and "5 and more". Show `[Total Sales]` by this column. Then explain in two sentences why `Order Size` could not be a measure here.

## Common mistakes

- **A column for each calculation, as in Excel.** The file grows, and slicers do not change the values.
- **Averaging a percentage column.** Divide the totals.
- **Expecting a column to react to a slicer.** Its values are fixed at the last refresh.

## Key takeaways

- Measures answer questions, columns make groups.
- Measures are worked out at each click, columns and tables at refresh.
- Ratios are always measures: first add up, then divide.

## Homework

Solve the lab challenge **Profit margin**. Then look through your last Excel file: which of its formulas would become measures and which ones columns?
--- quiz
Q easy: When is a calculated column worked out?
+ During the refresh of the model
- At each click on a slicer
- When the page is printed
- Only when a reader sorts a visual
> The values are stored in the rows at refresh. A click does not change them.
Q easy: Readers want to filter by "High", "Medium" and "Low" price. What do you make?
+ A calculated column
- A measure
- A card visual
- A display folder
> Something that stands in a slicer or on an axis must be a column.
Q medium: Why is the average of a margin column wrong as the margin of the company?
+ Each line counts the same, whether its sale was small or large
- The function AVERAGE leaves out all negative values
- Columns can only store whole numbers without decimals
- The column is worked out before the prices are loaded
> A ₹260 line gets the same weight as a ₹52,000 line. Add up profit and sales first, then divide.
Q medium: What does the model store for a measure?
+ Only the formula
- One value for each row
- One value for each visual
- A copy of the fact table
> The result is worked out when a visual asks for it.
Q medium tf: A calculated column changes its values when the reader chooses another year in a slicer.
+ False
> The slicer can hide rows, but the stored values stay as they were at the refresh.
Q medium: Which calculated column costs the most memory in a table with 10 million sales lines?
+ An amount with a different value in nearly each row
- A yes/no flag for lines with a discount
- A size group with three different values
- The name of the quarter of the order date
> Columns with many different values compress badly.
Q hard: A share of each region must follow the year slicer. A student writes it as a column in Stores. What happens?
+ The share stays the same for all years, because it was fixed at refresh
- The share is right, because Stores filters Sales in the model
- Power BI turns the column into a measure when a slicer is used
- The share is right for single years but wrong for all years together
> A column does not know the slicers. A measure is worked out again for the chosen year.
Q hard: You need the discount group of a line, using only the column Discount of the same row. Which place is normally best?
+ Power Query or the source, because only the own row is needed
- A measure, because groups must react to every slicer
- A calculated table with one row for each sales line
- A second fact table that is related to the first one
> Simple row logic can be done before loading. DAX columns are for values that need the finished model.
=== 6.2 Aggregation Functions
## Four categories, one total that does not fit

Count the orders by category: {{orders_app}}, {{orders_elec}}, {{orders_furn}} and {{orders_stat}}. Together that makes {{orders_sum}}. But the total row shows {{orders}}. A manager will ask you about this. The answer is one sentence, if you know what your function counts.

**Before you start:** finish lesson 6.1.

@pic bars | Orders by category and the true total | Appliances: {{orders_app}} | Electronics: {{orders_elec}} | Furniture: {{orders_furn}} | Stationery: {{orders_stat}} | *All orders: {{orders}}

## What does each function count?

| Function | Result | In the course data |
|---|---|---|
| `SUM ( Sales[Quantity] )` | Adds the values of one column | {{units}} pieces |
| `COUNTROWS ( Sales )` | Number of rows | {{lines}} lines |
| `COUNT ( Sales[ShipDate] )` | Rows in which the column is not empty | {{shippedlines}} shipped lines |
| `DISTINCTCOUNT ( Sales[OrderID] )` | Number of different values | {{orders}} orders |
| `AVERAGE ( Sales[UnitPrice] )` | Sum of the values divided by their number | {{price_avg}} |
| `MIN`, `MAX` | Smallest and largest value | First and last order date |

An order with a laptop and a pen set belongs to two categories. It is counted in both rows, but only once in the total. So the total is right, and the rows are right too. They must simply not be added.

:::note Empty is not zero
`AVERAGE` leaves out empty cells but includes zeros. A student who was absent (empty) does not lower the class average. A student with 0 marks does. Decide which one is meant before you replace empty values by 0.
:::

## Divide safely

The operator `/` can give an error or "Infinity" when the lower number is 0. `DIVIDE` gives an empty result instead:

```
Sales per Customer =
DIVIDE (
    [Total Sales],
    DISTINCTCOUNT ( Sales[CustomerID] )
)
```

An empty result is usually better than 0. A chart leaves out empty points, but it draws a line down to 0. A third argument such as `DIVIDE ( a, b, 0 )` is only right when zero is really true.

## Step by step

1. Write the measures `Lines` with `COUNTROWS ( Sales )` and `Buyers` with `DISTINCTCOUNT ( Sales[CustomerID] )`.
2. Write `Sales per Customer` as above. Set the format to currency with no decimals.
3. Make a table with `Products[Category]`, `[Lines]`, `[Buyers]` and `[Sales per Customer]`.
4. Add the lines of the four categories by hand. They give {{lines}}, the same as the total. Now add the buyers: {{buyers_sum}}, but the total is {{buyers}}.
5. Write one sentence for the readers: "A customer who buys in two categories is counted in both."

## Which column do you count?

`DISTINCTCOUNT ( Sales[CustomerID] )` counts customers **who bought**: {{buyers}}. `COUNTROWS ( Customers )` counts all customers in the list: {{customers}}. Both are correct numbers for different questions.

`DISTINCTCOUNT` also counts "empty" as one value. If the column has empty cells, use `DISTINCTCOUNTNOBLANK`.

## Where this is used

Different patients in a clinic (not visits), different students who used the library, average marks, cost for each delivery, number of open complaints.

## Guided practice

The table `Loans` of a library has one row for each borrowed book, with `StudentID` and `ReturnedOn`. Write measures for: loans, active students, loans that are still open.

:::solution
Loans: `COUNTROWS ( Loans )`. Active students: `DISTINCTCOUNT ( Loans[StudentID] )`. Open loans: `COUNTROWS ( Loans ) - COUNT ( Loans[ReturnedOn] )`, because `COUNT` leaves out the empty return dates. `COUNTBLANK ( Loans[ReturnedOn] )` gives the same number.
:::

## Independent practice

Write a measure `Lines per Order`. First guess: is it larger in the total or in the rows by category? Check your guess and explain the result.

## Common mistakes

- **Counting orders with COUNTROWS.** The rows of `Sales` are lines, not orders.
- **Adding distinct counts.** The total is not the sum of the rows.
- **Turning every empty result into 0.** Charts and averages change their meaning.

## Key takeaways

- Say aloud what is counted: rows, filled cells or different values.
- Distinct counts do not add up, and that is correct.
- Use `DIVIDE` for each division whose lower number can be 0 or empty.

## Homework

Solve the lab challenge **Average order value**. Write one sentence that explains to a manager why the numbers of orders by category do not add up.
--- quiz
Q easy: Which function gives the number of rows of a table?
+ COUNTROWS
- SUM
- DISTINCTCOUNT
- MAX
> COUNTROWS counts rows, whatever stands in the columns.
Q easy tf: DIVIDE gives an empty result when the lower number is 0.
+ True
> Without a third argument the result is BLANK, not an error.
Q medium: A table has one row for each order line. Which formula counts the orders?
+ `DISTINCTCOUNT ( Sales[OrderID] )`
- `COUNTROWS ( Sales )`
- `COUNT ( Sales[OrderID] )`
- `SUM ( Sales[OrderID] )`
> The number of an order appears in several lines. Only the different values count orders.
Q medium: Five students have the marks 60, 80, 0, 70 and one empty cell. How does AVERAGE calculate?
+ It divides 210 by 4
- It divides 210 by 5
- It divides 210 by 3
- It shows an error
> The empty cell is left out, the 0 is included: 60 + 80 + 0 + 70 divided by four.
Q medium: Category A has 300 buyers, category B 200, the total shows 420. What is true?
+ 80 customers bought in both categories
- 80 customers are missing in the data
- The total must be corrected to 500
- 20 customers bought in both categories
> 300 + 200 − 420 = 80 customers are counted in both rows.
Q medium: What does COUNT over a date column count?
+ The rows in which a date is filled in
- All rows, with and without a date
- The number of different dates
- The days between the first and last date
> COUNT leaves out empty cells. For different dates you need DISTINCTCOUNT.
Q hard: A line chart falls to zero for the future months of the year. The measure is `DIVIDE ( [Total Profit], [Total Sales], 0 )`. What do you change?
+ Leave out the third argument, so that future months stay empty
- Replace DIVIDE by the operator /, so that errors appear
- Use COUNTROWS in the lower part of the division
- Sort the axis so that the empty months come first
> The 0 makes a point for each month without sales. An empty result makes none.
Q hard: ReferredBy is empty for some patients. DISTINCTCOUNT shows 41 doctors, but the list has only 40 names. Why?
+ The empty value is counted as one more value
- The total row is always counted as one more
- One doctor has two patients on the same day
- DISTINCTCOUNT always rounds up to the next value
> DISTINCTCOUNT includes BLANK. DISTINCTCOUNTNOBLANK leaves it out.
=== 6.3 Iterators
## A sales figure that is far too large

A beginner writes: total quantity times total price. The result is {{sumtimessum}}. The true value before discounts is {{gross}}. Each part of the formula was right. Only the order was wrong: first multiply in each row, then add up.

**Before you start:** finish lesson 6.2.

@pic flow | How SUMX works | Table: Sales, as filtered | Row by row: quantity × price | Remember: one result for each row | *Add up: one number

## Functions with an X

An **iterator** goes through a table row by row, works out an expression in each row, and combines the results.

```
Gross Sales =
SUMX (
    Sales,
    Sales[Quantity] * Sales[UnitPrice]
)
```

The first argument is the **table** to go through. The second is the **expression** for one row. `SUMX` adds the results. `AVERAGEX`, `MINX` and `MAXX` combine them in other ways, `COUNTX` counts results that are not empty, and `CONCATENATEX` joins texts.

`SUM ( Sales[Quantity] )` is only a short form of `SUMX ( Sales, Sales[Quantity] )`. So one column needs `SUM`; a calculation in each row needs `SUMX`.

## Choose the table: this decides the meaning

An average always needs the question: average **per what**? The first argument is the answer.

| Formula | Average per | Result |
|---|---|---|
| `AVERAGEX ( Sales, … line amount … )` | Order line | {{avgline}} |
| `AVERAGEX ( VALUES ( 'Date'[YearMonth] ), [Total Sales] )` | Month | {{avgmonth}} |
| `AVERAGEX ( Stores, [Total Sales] )` | Store | {{avgstore}} |

`VALUES ( 'Date'[YearMonth] )` is a table with one column: each month that is visible in the current filter, once.

:::note Empty results are left out
`AVERAGEX ( Customers, [Total Sales] )` gives {{percust}}. It does not divide by all {{customers}} customers, but by the {{buyers}} who bought something. If you want all customers in the average, divide: `DIVIDE ( [Total Sales], COUNTROWS ( Customers ) )` gives {{percust_all}}.
:::

## Step by step

1. Write `Gross Sales` as above and compare it in a card: {{gross}}.
2. Write the average for each month:

```
Average Month =
AVERAGEX (
    VALUES ( 'Date'[YearMonth] ),
    [Total Sales]
)
```

3. Make a matrix with `Stores[Region]` in the rows and `[Average Month]` as the value. The total shows {{avgmonth}}.
4. Add `Date[Year]` to the columns. Now each cell goes only through the 12 months of its year.
5. Write the average price that customers really paid before discounts:

```
Average Price per Piece =
DIVIDE (
    [Gross Sales],
    SUM ( Sales[Quantity] )
)
```

The result is {{price_real}}. The simple `AVERAGE ( Sales[UnitPrice] )` gives {{price_avg}}, because a line with ten pen sets counts there only once. Cheap things are often bought in larger numbers.

## How large is the table?

An iterator over 8 stores is quick. An iterator over all sales lines with simple columns is quick too. It becomes slow when a **measure** is worked out for each of many rows, for example for each sales line. Go through the smallest table that answers the question.

## Where this is used

Bills (hours × rate), exam results (marks × weight), stock value (pieces × price), average cost for each trip, best day of each branch.

## Guided practice

The table `Marks` has `StudentID`, `Subject`, `Score` and `Credits`. The college wants the average weighted by credits. Write the measure.

:::solution
```
Weighted Score =
DIVIDE (
    SUMX ( Marks, Marks[Score] * Marks[Credits] ),
    SUM ( Marks[Credits] )
)
```
The product must be made in each row. The credits alone are one column, so `SUM` is enough for the lower part.
:::

## Independent practice

Write `Average Product Sales`: the average sales for each product. Show it by category. In which category is the average product strongest? Also write down which table you went through.

## Common mistakes

- **SUM ( a ) * SUM ( b ).** Multiply in the row, then add up.
- **The wrong table.** "Average sales" without "per what" has no meaning.
- **SUMX for one single column.** It is not wrong, but `SUM` is easier to read.

## Key takeaways

- Iterators work row by row and then combine the results.
- The first argument decides what an average means.
- Empty results are left out by `AVERAGEX`.

## Homework

Solve the lab challenges **Weighted average discount** and **An iterator that is not needed**.
--- quiz
Q easy: What does the first argument of SUMX tell Power BI?
+ Which table to go through
- Which format to use
- Which page to open
- Which column to sort by
> The first argument is a table, the second one is the expression for each row.
Q easy: Which formula is right for quantity times price in each row?
+ `SUMX ( Sales, Sales[Quantity] * Sales[UnitPrice] )`
- `SUM ( Sales[Quantity] ) * SUM ( Sales[UnitPrice] )`
- `SUM ( Sales[Quantity] ) * AVERAGE ( Sales[UnitPrice] )`
- `COUNTROWS ( Sales ) * SUM ( Sales[UnitPrice] )`
> The product must be made in the row before anything is added up.
Q medium: Two lines: 2 pieces at ₹100 and 3 pieces at ₹50. What does SUMX over quantity times price give?
+ 350
- 750
- 375
- 150
> 2 × 100 + 3 × 50 = 350. The product of the sums (5 × 150) would be 750.
Q medium: Which table do you use as first argument for "average sales per month"?
+ `VALUES ( 'Date'[YearMonth] )`
- `Sales`
- `Products`
- `VALUES ( Sales[OrderID] )`
> The table must have one row for each month.
Q medium tf: `SUM ( Sales[Quantity] )` and `SUMX ( Sales, Sales[Quantity] )` give the same result.
+ True
> SUM is the short form for one single column.
Q medium: Ten shops are listed, two of them sold nothing. What does AVERAGEX over the shops with [Total Sales] divide by?
+ 8, because empty results are left out
- 10, because all shops are in the table
- 2, because only empty shops are counted
- 1, because the total has only one row
> A shop without sales gives BLANK, and AVERAGEX does not count it.
Q hard: The average list price in the sales lines is much higher than the average price per piece. What is the usual reason?
+ Cheap products are sold in larger quantities per line
- Expensive products are sold in larger quantities per line
- The table contains fewer lines than different products
- AVERAGE leaves out all prices below the middle value
> In the simple average ten cheap pieces in one line count only once. Per piece they count ten times.
Q hard: A report needs the average order amount. A student uses AVERAGEX over Sales with the line amount. What does the measure really show?
+ The average of a line, which is lower when orders have several lines
- The average of an order, because lines belong to orders in the model
- The average of a day, because each line has an order date
- The total sales, because all lines are in the table
> The table Sales has one row for each line. For orders you need one row for each order.
=== 6.4 Logical Functions and Variables
## A formula that you can read aloud

"Take the sales of this year, take away the sales of last year, divide by last year. If the store is new, show nothing." Good DAX reads nearly like this. The tools are `SWITCH` for decisions and `VAR` for the steps.

**Before you start:** finish lesson 6.3.

@pic steps | A measure in three parts | VAR: work out the values and give them names | *RETURN: say what is shown | Check: return one variable alone when a result looks wrong

## Decisions with IF and SWITCH

`IF` is fine for one question. For more than two cases use `SWITCH`:

```
Store Rating =
SWITCH (
    TRUE (),
    [Total Sales] >= 14000000, "Strong",
    [Total Sales] >= 10000000, "Solid",
    NOT ISBLANK ( [Total Sales] ), "Small"
)
```

`SWITCH ( TRUE (), … )` checks the conditions from top to bottom. The **first** true one wins, so the order matters. If nothing fits and there is no last value, the result is empty.

Combine conditions with `&&` (and), `||` (or) and `IN` for lists: `Stores[Region] IN { "North", "East" }`.

## Steps with VAR

```
Growth 2025 =
VAR SalesNow =
    CALCULATE ( [Total Sales], 'Date'[Year] = 2025 )
VAR SalesBefore =
    CALCULATE ( [Total Sales], 'Date'[Year] = 2024 )
RETURN
    DIVIDE ( SalesNow - SalesBefore, SalesBefore )
```

Three advantages:

- **Readable:** the name says what the value means.
- **Quick:** the value is worked out once, even if you use it three times.
- **Easy to test:** write `RETURN SalesBefore` for a moment and look at this step alone.

:::warning A variable does not change any more
A variable keeps the value from the place where it was written. This measure does **not** show the sales of the South:

`VAR S = [Total Sales] RETURN CALCULATE ( S, Stores[Region] = "South" )`

`S` is already a finished number, so the filter comes too late. Write the measure itself inside `CALCULATE`.
:::

## Step by step

1. Write `Store Rating`. Make a table with `Stores[Store]`, `[Total Sales]` and `[Store Rating]`.
2. Count the results: {{strong}} stores are "Strong", {{solid}} "Solid" and {{small}} "Small".
3. Look at the total row. It says "Strong", because the whole company sold more than 14 million. That has no meaning.
4. Show the rating only for a single store:

```
Store Rating Clean =
VAR Amount = [Total Sales]
RETURN
    IF (
        HASONEVALUE ( Stores[Store] ),
        SWITCH (
            TRUE (),
            Amount >= 14000000, "Strong",
            Amount >= 10000000, "Solid",
            NOT ISBLANK ( Amount ), "Small"
        )
    )
```

5. Write `Growth 2025`, format it as a percentage and put it in a card: {{growth}}.
6. Change the last line to `RETURN SalesBefore` and compare: {{sales24}}. Then change it back.

## Names for variables

Use names that say what the value is: `SalesBefore`, `OpenOrders`. A variable cannot have the name of a table, and it has no spaces. Some teams put an underscore in front: `_Sales`. Choose one style and keep it.

## Where this is used

Marks to grades, traffic lights for stock, bonus steps, delivery status, limits for lab values in a clinic.

## Guided practice

A college gives grades: 75 and more "Distinction", 60 and more "First class", 40 and more "Pass", below that "Fail". A student with 80 marks gets "Pass". The measure tests 40 first. What is wrong?

:::solution
`SWITCH ( TRUE (), … )` stops at the first true condition. 80 is also at least 40, so "Pass" wins at once. Begin with the strictest condition: 75, then 60, then 40. "Fail" is the last value. Check first whether marks exist at all; otherwise absent students get "Fail".
:::

## Independent practice

Write a measure `Margin Signal`: "Good" for a margin of 25% and more, "Check" for 18% and more, "Low" below that. Use one variable for the margin. Show it by category.

## Common mistakes

- **Conditions in the wrong order.** Put the strictest one first.
- **The same long expression three times.** Use a variable.
- **A filter around a variable.** It has no effect.

## Key takeaways

- `SWITCH ( TRUE (), … )` replaces nested `IF`; the first true condition wins.
- `VAR` gives names to steps and works them out once.
- A variable is a finished value.

## Homework

Solve the lab challenge **Commission in three steps**. Use a variable for each step.
--- quiz
Q easy: Which keyword tells a measure with variables what to show?
+ RETURN
- SWITCH
- TRUE
- FILTER
> After the VAR lines, RETURN gives the result.
Q easy: Several conditions in SWITCH ( TRUE (), … ) are true. Which one is used?
+ The first one from the top
- The last one from the top
- The one with the largest number
- All of them, one after another
> SWITCH stops at the first true condition.
Q medium tf: A filter in CALCULATE changes the value of a variable that was defined before it.
+ False
> The variable was already worked out. Put the measure itself inside CALCULATE.
Q medium: The limits are 40 for "Pass" and 75 for "Distinction". Why must 75 be tested first?
+ Because 80 is also at least 40 and would stop there
- Because DAX sorts the conditions by size on its own
- Because SWITCH can only test numbers that go down
- Because the last condition is always left out
> Begin with the strictest condition, or the weaker one wins too early.
Q medium: No condition fits in SWITCH, and there is no last value. What is the result?
+ BLANK
- 0
- An error message
- The text "FALSE"
> Without an "else" value the result is empty.
Q medium: What is the quickest way to test one step of a long measure?
+ Return only this variable for a moment
- Delete all other measures of the model
- Refresh the data and compare the time
- Change the format of the measure to text
> RETURN with the name of the variable shows this step alone.
Q hard: A rating by store shows "Strong" in the total row. Why, and what do you do?
+ The total is tested like a single store; show a rating only when one store is visible
- The total takes the most frequent rating; count the ratings in a second measure
- The total takes the rating of the first store; sort the stores by their sales
- The total has no data; replace the empty result by the word "Total" in Power Query
> The limit for one store is compared with the sum of all. HASONEVALUE limits the result to single stores.
Q hard: `VAR S = [Total Sales] RETURN DIVIDE ( S, CALCULATE ( S, ALL ( Stores ) ) )` is used by region. What does it show?
+ 100% in each region, because S stays the same number
- The right share of each region in all stores
- An error, because ALL cannot be used with variables
- An empty result, because S has no value inside CALCULATE
> S is a finished value. CALCULATE cannot change it, so the measure divides S by S.
=== 6.5 Text, Date and Format Functions
## A title that never lies

A page shows the sales of the South. The title still says "Sales of all regions", because somebody typed it last month. A title made by a measure cannot become old. It is the smallest measure with a large effect.

**Before you start:** finish lesson 6.4.

@pic cards | Two ways to make a number look good | *Format string: the value stays a number, only its look changes | FORMAT: the result is text and can only be read

## Titles from the filters

```
Sales Title =
VAR RegionName =
    SELECTEDVALUE ( Stores[Region], "all regions" )
VAR YearName =
    SELECTEDVALUE ( 'Date'[Year], "all years" )
RETURN
    "Sales of " & RegionName & ", " & YearName
```

`SELECTEDVALUE` gives the value if exactly **one** is visible, otherwise the text after the comma. The sign `&` joins texts.

If the reader chooses North and East, the title says "all regions". That is not true. So list the names:

```
Region List =
IF (
    ISFILTERED ( Stores[Region] ),
    CONCATENATEX (
        VALUES ( Stores[Region] ),
        Stores[Region],
        ", ",
        Stores[Region]
    ),
    "all regions"
)
```

## Step by step: use the title

1. Write both measures. In `Sales Title` replace the first variable by `[Region List]`.
2. Click on a chart → **Format visual** → **General** → **Title**.
3. Click on the **fx** button beside the text. Choose **Field value** and the measure `Sales Title`.
4. Click on North, then add East with the Ctrl key. The title follows.
5. Add a small card at the bottom of the page:

```
Data Status =
"Data up to "
    & FORMAT (
        CALCULATE ( MAX ( Sales[OrderDate] ), ALL ( Sales ) ),
        "dd mmmm yyyy"
    )
```

It shows: Data up to {{lastday}}.

## FORMAT or format string?

`FORMAT ( [Total Sales], "#,##0" )` makes **text**. Text cannot be a bar in a chart, it sorts "1,000" before "200", and Excel cannot calculate with it. So use `FORMAT` only inside sentences.

For normal numbers choose the look in the ribbon: click on the measure → **Measure tools** → **Format**. In the box you can also type your own format string:

| Format string | 1234567.8 looks like |
|---|---|
| `#,##0` | 1,234,568 |
| `₹#,##0` | ₹1,234,568 |
| `0.0%` | For ratios: 0.174 becomes 17.4% |
| `#,##0.0,,` | 1.2 (each comma at the end divides by one thousand) |

:::tip Lakh and crore
There is no simple format string for lakh, because its commas count in thousands. Write a measure `Sales in Lakh = DIVIDE ( [Total Sales], 100000 )` and put the unit in its name. The course data gives {{lakh}}.
:::

A **dynamic format string** changes the look with the size of the number, and the value remains a number. You find it in the same list under **Dynamic**.

## Date functions for every day

| Formula | Result |
|---|---|
| `DATEDIFF ( Sales[OrderDate], Sales[ShipDate], DAY )` | Days between two dates of a row |
| `EOMONTH ( DATE ( 2025, 2, 10 ), 0 )` | 28 February 2025 |
| `EDATE ( DATE ( 2025, 1, 31 ), 1 )` | 28 February 2025 |
| `WEEKDAY ( DATE ( 2025, 8, 15 ), 2 )` | 5: Friday, when Monday is 1 |

`DATEDIFF` counts borders, not full periods. From 31 December to 1 January it gives **1** with `YEAR`, although only one day has passed. Never use it like this for the age of a person.

## Where this is used

Titles that name the chosen class, "Data up to" lines, delivery days, age groups, sentences such as "Sales grew by {{growth}}".

## Guided practice

A bar chart does not accept your measure `Sales Nice = FORMAT ( [Total Sales], "₹#,##0" )`. In a table the values are also sorted strangely. What do you do?

:::solution
The measure gives text. A bar needs a number, and text is sorted character by character. Use `[Total Sales]` itself and set the format string `₹#,##0` in the ribbon. Delete `Sales Nice`.
:::

## Independent practice

Write a sentence measure for the top of a page: "2025: sales of … , … more or less than 2024." It must choose the word "more" or "less" itself. Use variables, `IF` and `FORMAT`.

## Common mistakes

- **FORMAT for values in charts.** The number is lost.
- **SELECTEDVALUE without a second argument in a title.** The title is empty when two values are chosen.
- **DATEDIFF with YEAR for ages.** It counts new years, not birthdays.

## Key takeaways

- Titles can be measures; the button is **fx**.
- A format string changes the look, `FORMAT` changes the type.
- Test a title with none, one and two chosen values.

## Homework

Begin with **Assignment 6: Twelve base measures**. Build its dynamic title today and test it with none, one and two regions.
--- quiz
Q easy: What type of value does the function FORMAT give?
+ Text
- A whole number
- A date
- A true/false value
> FORMAT turns a value into text. It can be read, but not calculated with.
Q easy: Which sign joins two texts in DAX?
+ &
- +
- #
- %
> "Sales of " & "North" gives "Sales of North".
Q medium: Two regions are chosen. What does `SELECTEDVALUE ( Stores[Region], "several" )` give?
+ several
- The first region of the two
- Both names with a comma
- An error message
> Only one visible value is returned. In all other cases you get the second argument.
Q medium: A measure must be a bar in a chart and show the rupee sign. What is right?
+ Keep the number and set a format string
- Use FORMAT with the rupee sign in the text
- Join the sign and the number with &
- Write the sign in the name of the table
> The format string changes only the look, so the bar still has a number.
Q medium: What does `DATEDIFF ( DATE ( 2025, 12, 31 ), DATE ( 2026, 1, 1 ), YEAR )` give?
+ 1
- 0
- 365
- 2026
> The function counts how many year borders lie between the dates.
Q medium tf: A text column with "1,000" and "200" is sorted by the size of the numbers.
+ False
> Text is sorted character by character, so "1,000" comes before "200".
Q hard: A title uses SELECTEDVALUE with "all regions" as second argument. A reader chooses North and East. What is the problem?
+ The title says "all regions" although only two are shown
- The title shows only North, because it comes last
- The title is empty, because two values are visible
- The title shows both names, but without a comma
> The second argument is used for "none" and for "more than one". List the names with CONCATENATEX.
Q hard: Which format string shows 25,000,000 as 25.0?
+ `#,##0.0,,`
- `#,##0.0,`
- `0.0%`
- `##,##,##0`
> Each comma directly after the number part divides by one thousand. Two commas make millions.
=== 6.6 Testing and Documenting Measures
## "Are you sure about this number?"

This question comes in every meeting. A good answer is not "Power BI says so". A good answer is: "I checked it in Excel for one region and one month, and here is the comparison." Ten minutes of testing protect your name.

**Before you start:** finish lesson 6.5. Have the file `godavari-retail.xlsx` open.

@pic star | Five tests for a measure | *Measure: is it right? | One cell: check it by hand | Total: does it make sense? | Empty: no data at all | Second way: Excel or SQL | Filters: none, one, two

## Five tests

| Test | Question |
|---|---|
| **One small cell** | One store, one day: can I work it out by hand? |
| **The total** | Is the total the sum of the rows? If not, can I explain why? |
| **The empty case** | What is shown for a customer without sales? |
| **A second way** | Do Excel, SQL or another formula give the same number? |
| **Filters** | Is it still right with none, one and two values in a slicer? |

A second way must be really different. If you copy the same idea into a second measure, you copy the mistake too.

## Step by step: compare with Excel

1. Choose the check: `[Total Sales]` of Furniture. Power BI shows {{sales_furn}}.
2. In Excel add a column `Category` to the sheet `Sales` with `XLOOKUP` from the sheet `Products`.
3. Add a column `Net`: quantity × unit price × (1 − discount).
4. Add up `Net` with `SUMIFS` for "Furniture". The number must be the same, also in the last rupee.
5. For the whole company one formula is enough: `=SUMPRODUCT(Sales[Quantity]*Sales[UnitPrice]*(1-Sales[Discount]))`. It gives {{sales}}.
6. Write down the date, the filter and both numbers. This is your **test sheet**.

## Step by step: the DAX query view

In the **DAX query view** (left side of Power BI Desktop) you can test many values at once, without a visual:

```
EVALUATE
SUMMARIZECOLUMNS (
    Products[Category],
    "Sales", [Total Sales],
    "Lines", COUNTROWS ( Sales ),
    "Margin", DIVIDE ( [Total Profit], [Total Sales] )
)
ORDER BY Products[Category]
```

Press **Run**. Keep the query in the file. After each change of the model you run it again and compare.

:::tip Let the model write its own list
In the DAX query view, `EVALUATE INFO.VIEW.MEASURES ()` lists the measures with their formulas and descriptions. Copy the result into your documentation. If the function is unknown, check your version.
:::

## Names, formats, descriptions

- **Name:** the word that the business uses. "Sales per Customer", not "SalesCustAvg2".
- **Unit:** put it in the name when it is not clear, for example "Sales in Lakh" or "Waiting Time (min)".
- **Format:** set it for each measure. Percentages with one decimal, rupees usually with none.
- **Description:** what is counted, what is left out, which date is used.
- **Home:** all measures in one table, in display folders (lesson 5.4).

A comment in the formula explains **why**, not what:

```
Shipped Lines =
-- Open lines are left out: the warehouse reports them itself
COUNT ( Sales[ShipDate] )
```

## Where this is used

Audits, monthly closing in accounting, handover to a new colleague, and each update of a report that managers already trust.

## Guided practice

Your measure for active students shows 480. The office says 512. Name three possible reasons and how you test each one.

:::solution
(1) Different definition: the office counts registered students, you count students with a visit. Ask for the definition in writing. (2) Different date: the office has numbers from today, your last refresh was on Monday. Compare the date of the data. (3) Different rows: a filter on the page or in Power Query removes a course. Compare the numbers course by course until one differs. Then look only at this course.
:::

## Independent practice

Make a test sheet with five rows for your measures from this unit. Columns: measure, filter, result in Power BI, second way, result, date. Include one empty case and one total.

## Common mistakes

- **Testing only the grand total.** Two mistakes can hide each other there.
- **A test with the same formula.** It proves nothing.
- **Descriptions that repeat the name.** "Total sales: the total sales" helps nobody.

## Key takeaways

- Test one small cell, the total, the empty case, a second way and the filters.
- Definitions differ more often than formulas.
- Keep the test query in the file and run it after each change.

## Homework

Finish **Assignment 6: Twelve base measures**. Three of your measures need a comparison with Excel. Add the test sheet to your file.
--- quiz
Q easy: What is the best first check of a new measure?
+ Work out one small cell by hand
- Look only at the grand total
- Change the colour of the visual
- Ask a colleague to guess the result
> A small cell, such as one store on one day, can be checked by hand.
Q easy: What belongs in the description of a measure?
+ What is counted and what is left out
- The name of the measure once more
- The colour of the chart it is used in
- The size of the file in megabytes
> The description answers questions which the name leaves open.
Q medium tf: A second measure with the same formula is a good independent test.
+ False
> It repeats the same mistake. Use Excel, SQL or a really different calculation.
Q medium: A test of the grand total is right. Why can the measure still be wrong?
+ Mistakes in single rows can hide each other in the sum
- The grand total is never worked out by Power BI itself
- Grand totals are always rounded to whole thousands
- The grand total ignores the format string of a measure
> One region too high and another too low can give a correct sum.
Q medium: Which place in Power BI Desktop lets you run EVALUATE without a visual?
+ DAX query view
- Model view
- Power Query Editor
- Selection pane
> In the DAX query view you write and run queries on the model.
Q medium: Which name helps the readers most?
+ Waiting Time (min)
- WaitAvgM_v2
- Measure 14
- Calculation of time
> It uses the word of the business and names the unit.
Q hard: Your report shows 480 students, the office 512. What do you do first?
+ Compare the two definitions and the dates of the data
- Add 32 to the measure so that both numbers agree
- Refresh the report until the number has changed
- Tell the office that its list has 32 mistakes
> Differences usually come from another definition or another date, not from the formula.
Q hard: After a change in the model you want to know quickly whether 20 measures still give the same values. What helps best?
+ A saved query with these measures, whose results you compare with the last run
- A new page on which each of the measures stands in its own card visual
- A new description for each measure with the date on which it was changed
- A copy of the file in which all measures are deleted and written again
> The same query before and after the change shows at once which value is different.
