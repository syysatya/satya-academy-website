=== 7.1 Filter Context
## One formula, a hundred results

You write `[Total Sales]` once and put it in a matrix with 40 cells. Each cell shows another number, although the formula is always the same. What changes from cell to cell is the **filter context**. If you can say it in words, you can predict each number in a report.

**Before you start:** finish unit 6. Your model has `[Total Sales]` and `[Buyers]` from lesson 6.2.

@pic star | Where the filters of one cell come from | *One cell: all filters together | Row heading: Furniture | Column heading: 2025 | Slicer: a region | Filter pane: page or report | Other visuals: a click on a bar | Measure: CALCULATE

## What is the filter context?

The filter context is **the set of all filters that are active when a formula is worked out**. Before the formula begins, these filters decide which rows of the tables are visible.

Look at a matrix with `Products[Category]` in the rows and `Date[Year]` in the columns:

| | 2024 | 2025 | Total |
|---|---|---|---|
| Furniture | {{furn24}} | {{furn25}} | {{sales_furn}} |
| All categories | {{sales24}} | {{sales25}} | {{sales}} |

Say it aloud for the cell {{furn25}}: "Category is Furniture **and** year is 2025." The filters travel from `Products` and `Date` to `Sales`. Only the matching lines remain, and `[Total Sales]` adds them up. (The numbers are rounded, so a sum can differ by one rupee.)

## Why is the total not the sum?

The total of a column is not made by adding the cells. It is a **cell of its own with fewer filters**. In the last row there is no filter on the category at all. Power BI works out the formula once more, for all lines.

For sales both ways give the same number. For customers they do not:

| | Buyers |
|---|---|
| Appliances | {{buyers_app}} |
| Electronics | {{buyers_elec}} |
| Furniture | {{buyers_furn}} |
| Stationery | {{buyers_stat}} |
| Total | {{buyers}} |

The sum of the rows would be {{buyers_sum}}. But the company has only {{buyers}} different buyers, because most of them bought in several categories.

:::tip When you really want the sum of the rows
Go through the rows yourself: `SUMX ( VALUES ( Products[Category] ), [Buyers] )`. In the total this gives {{buyers_sum}}. Use it only if this number has a meaning for your readers.
:::

## Step by step: read a cell

1. Build the matrix from above with `[Total Sales]`.
2. Add a slicer with `Stores[Region]` and choose **South**.
3. Click on one cell in your mind, for example Furniture and 2025.
4. Write a list: row heading, column heading, slicer, **Filters** pane (visual, page, all pages), clicks in other visuals.
5. Say the sentence: "Category is Furniture and year is 2025 and region is South."
6. Check it: make a new page with a card for `[Total Sales]` and set exactly these filters in the Filters pane. Both numbers must agree.
7. Move the mouse over a visual and click on the small **filter icon**. It lists the filters from outside.

## Let a measure read its context

`SELECTEDVALUE ( Stores[Region] )` returns the region if exactly one is visible. `ISINSCOPE ( Products[Category] )` is true in a row of one category and false in the total. So a measure can show something else in the total:

```
Buyers Rows Only =
IF ( ISINSCOPE ( Products[Category] ), [Buyers] )
```

## Where this is used

Every wrong number in a report begins with the question: "Which filters are active in this cell?" Hospitals ask it for patients by department, colleges for students by subject, banks for customers by product.

## Guided practice

A matrix shows students by course and semester. A slicer is set to "Vijayawada". The page has a filter "status is active". What is the filter context (a) of the cell Physics / Semester 2 and (b) of the grand total?

:::solution
(a) Course is Physics **and** semester is 2 **and** city is Vijayawada **and** status is active. (b) City is Vijayawada **and** status is active. The grand total has no filter on course and semester, but the slicer and the page filter still work. So the grand total is not "all students of the college".
:::

## Independent practice

Build a matrix with `Stores[Region]` and `Date[Quarter]`. Choose three cells, one of them a total. Write their filter context in words, then check each one with a card on a second page.

## Common mistakes

- **Forgetting the Filters pane.** Its filters are invisible on the page.
- **Correcting a total that is right.** First ask which filters it has.
- **Quarter without year.** "Q1" means the first quarters of both years together.

## Key takeaways

- The filter context is the list of all active filters, joined by "and".
- A total is a cell with fewer filters, not a sum.
- Say the context in words before you change a formula.

## Homework

Prepare **Assignment 7: Explain the context**: choose six cells of your own matrix and write their filter context in one sentence each.
--- quiz
Q easy: What is the filter context of a cell?
+ All filters that are active when the cell is worked out
- The column that is used to sort the visual
- The order in which the tables were loaded
- The format that is set for the measure
> Rows, columns, slicers, the Filters pane and other visuals act together.
Q easy tf: The total of a matrix column is always the sum of the cells above it.
+ False
> The total is worked out separately with fewer filters. For distinct counts it differs from the sum.
Q medium: A matrix has regions in the rows and years in the columns. A slicer is set to Furniture. Which filters has the total of the row "South"?
+ Region is South and category is Furniture
- Region is South only
- Region is South and year is the latest year
- Category is Furniture only
> The row total has no filter on the year, but the slicer still works.
Q medium: How are the filters of the row heading and of the slicer combined?
+ Both must be true
- One of them must be true
- The slicer replaces the row heading
- The row heading replaces the slicer
> Filters from different columns are joined by "and".
Q medium: A card shows less than expected, but there is no slicer on the page. Where do you look first?
+ In the Filters pane for page and report filters
- In the format string of the measure
- In the list of display folders
- In the size of the model file
> These filters work although readers do not see them on the page.
Q medium: Where is `ISINSCOPE ( Products[Category] )` false?
+ In the total row of a table by category
- In the row "Furniture" of a table by category
- In each row that has sales
- In each row in which one product is shown under its category
> In the total no single category is grouped, so the function returns false.
Q hard: Buyers by category add up to 560, the total shows 144. What does SUMX over the categories with [Buyers] show in the total?
+ 560
- 144
- 704
- 4
> The iterator works out the buyers of each category and adds the four results.
Q hard: A table by "Q1" to "Q4" shows more sales for Q1 than the finance team has for the first quarter of 2025. What is the most likely reason?
+ There is no filter on the year, so Q1 contains two years
- The finance team uses rupees, the report uses lakh
- Quarters are sorted as text and therefore added up wrongly
- The total of the table was used in place of the row for Q1
> The context is only "quarter is Q1". Add the year to the visual or a slicer.
=== 7.2 Row Context and Context Transition
## The same number in every row

Add a column to `Products` with the formula `SUM ( Sales[Quantity] )`. You expect the pieces sold of each product. Instead, each of the 20 rows shows {{units}}: all pieces of the company. DAX did exactly what you wrote. A row is not a filter.

**Before you start:** finish lessons 6.3 and 7.1.

@pic cards | Two contexts and the bridge between them | Row context: I am in this row and can read its columns | *Transition: CALCULATE turns the row into filters | Filter context: only these rows are visible

## Row context

A **row context** exists in two places: in a calculated column and inside an iterator such as `SUMX` or `FILTER`. It says: "We are now in this row." So you can read `Sales[Quantity]` without any function around it.

It does **not** filter. The function `SUM` looks at the filter context. In a calculated column there is none, so it adds all rows.

| | Row context | Filter context |
|---|---|---|
| Comes from | Calculated column, iterator | Visuals, slicers, `CALCULATE` |
| Meaning | "I am in this row" | "Only these rows are visible" |
| Travels along relationships | No, you need `RELATED` | Yes, from dimension to fact |

## Context transition

`CALCULATE` does something special when it is used in a row context. It takes the values of the current row and makes **filters** out of them. This is called **context transition**:

```
Units Sold =
CALCULATE ( SUM ( Sales[Quantity] ) )
```

As a column in `Products` this gives {{units_laptop}} for Laptop 14 and {{units_pen}} for the Pen Set. The row became a filter, and the filter travelled to `Sales`.

:::note Each measure has an invisible CALCULATE
If you write `[Total Sales]` inside an iterator, DAX puts a `CALCULATE` around it. That is why `AVERAGEX ( Stores, [Total Sales] )` works. The formula of the measure, written directly in the iterator, does not work in the same way.
:::

## Step by step: see the transition

1. In `Products` add the column `Test 1 = SUM ( Sales[Quantity] )`. All rows show {{units}}.
2. Add the column `Test 2 = CALCULATE ( SUM ( Sales[Quantity] ) )`. Each product has its own number.
3. Delete both columns. Now make two measures:

```
Store Average A =
AVERAGEX (
    Stores,
    SUMX ( Sales, Sales[Quantity] * Sales[UnitPrice] * ( 1 - Sales[Discount] ) )
)
```

```
Store Average B =
AVERAGEX ( Stores, [Total Sales] )
```

4. Put both in cards. A shows {{sales}}, B shows {{avgstore}}.
5. Explain it: in A, each of the 8 stores gets the sales of the whole company, and the average of eight equal numbers is the same number. In B, the invisible `CALCULATE` filters `Sales` to one store at a time.

## Two warnings

- **Speed.** A transition for each row of a large table is slow. Go through stores, months or products, not through all sales lines.
- **Equal rows.** The transition filters by the values of all columns in the row. If a table has two equal rows without a key, both are visible each time, and they are counted twice. Tables in an iterator with a measure need a unique key.

## Where this is used

Average per branch, best month, customers above a limit, number of days on which a clinic had more than 100 patients. In all these cases you go through a small list and work out a measure for each entry.

## Guided practice

A college has `Courses` (one row for each course) and `Marks`. Somebody writes the measure `Best Average = MAXX ( Courses, AVERAGE ( Marks[Score] ) )`. It always shows the average of the whole college. Repair it.

:::solution
Inside `MAXX` there is a row context for the course, but `AVERAGE` looks only at the filter context. The transition is missing: `MAXX ( Courses, CALCULATE ( AVERAGE ( Marks[Score] ) ) )`. Or make a measure `[Average Score]` first and use `MAXX ( Courses, [Average Score] )`. The measure brings its own `CALCULATE`.
:::

## Independent practice

Write a measure `Strong Months`: the number of months with sales of more than 4,000,000 rupees. Use `COUNTROWS ( FILTER ( VALUES ( 'Date'[YearMonth] ), … ) )`. Mark the place at which the context transition happens.

## Common mistakes

- **"A row is a filter."** It is not, until `CALCULATE` or a measure comes.
- **Copying the formula of a measure into an iterator.** The invisible `CALCULATE` is lost.
- **A measure for each sales line.** It is slow, and a simple expression with columns would do.

## Key takeaways

- Row context: read this row. Filter context: see only these rows.
- `CALCULATE` in a row context turns the row into filters.
- A measure in an iterator always makes a transition.

## Homework

Solve the lab challenge **The best month**. Write one sentence: where is the row context, and where does it become a filter?
--- quiz
Q easy: Where does a row context exist?
+ In calculated columns and iterators
- In slicers and in the Filters pane
- In the title of each visual
- In all relationships of the model
> Both go through a table row by row.
Q easy: What does CALCULATE do with a row context?
+ It turns the current row into filters
- It deletes the current row
- It sorts the rows of the table
- It stores the row in a new table
> This step is called context transition.
Q medium: A calculated column in Products is `SUM ( Sales[Quantity] )`. What do the rows show?
+ The same total in each row
- The pieces of each product
- An empty value in each row
- The number of lines of each product
> A row context does not filter, so SUM sees all sales.
Q medium tf: A measure that is used inside SUMX makes a context transition, even if you do not write CALCULATE.
+ True
> DAX puts an invisible CALCULATE around each measure.
Q medium: Does a row context travel along a relationship by itself?
+ No, for a value from the one side you need RELATED
- Yes, in both directions of the relationship
- Yes, but only from Products to Sales
- No, and there is also no function for it
> Filters travel on their own, a row context does not.
Q medium: `AVERAGEX ( Stores, SUM ( Sales[Quantity] ) )` shows the total number of pieces. What repairs it?
+ `CALCULATE ( SUM ( Sales[Quantity] ) )` in the second argument
- `VALUES ( Stores )` in place of `Stores` in the first argument
- `SUMX` in place of `AVERAGEX`, with both arguments unchanged
- `COUNTROWS ( Stores )` as a third argument at the end
> Without CALCULATE there is no transition, so each store gets the total.
Q hard: A table without a key contains two equal rows, each with the amount 500. SUMX goes through this table with a measure that adds the amounts. What is the result?
+ 2,000
- 1,000
- 500
- 0
> In each of the two steps both rows match the filter, so 1,000 is added twice.
Q hard: A measure goes through 5 million sales lines and calls another measure for each line. It is slow. What is the best change?
+ Use the columns of the line directly, or go through a smaller table
- Put one more CALCULATE around the measure that is called
- Replace the measure by a variable inside the second argument
- Add a slicer so that readers choose fewer categories
> Five million transitions are expensive. A simple expression with columns needs none.
=== 7.3 CALCULATE in Depth
## The only function that can change the question

All other functions work with the filters which they find. `CALCULATE` can change them. "Sales of the South", "the same month last year", "share of all products": all of these begin with one sentence: **work this out, but with other filters.**

**Before you start:** finish lessons 7.1 and 7.2.

@pic flow | What CALCULATE does, step by step | Read the new filters: in the old context | Transition: row becomes filter | Modifiers: remove or switch | Apply: add or replace | *Work out: the first argument

## Add, replace, remove

| You write | What happens |
|---|---|
| `CALCULATE ( [Total Sales], Stores[Region] = "South" )` and there is no filter on the region | The filter is **added** |
| The same formula in a table by region | The filter on the region is **replaced** |
| `CALCULATE ( [Total Sales], REMOVEFILTERS ( Stores ) )` | The filters on the stores are **removed** |

The second case surprises many people. In a table by region, this measure shows {{south}} in **every** row, also in the row "North":

```
South Sales =
CALCULATE (
    [Total Sales],
    Stores[Region] = "South"
)
```

The row says "North", the measure says "South". Both filters are on the **same column**, so the new one wins. Filters on other columns, such as the year, stay as they are.

## The long form

A short condition is only a friendly way to write a table:

```
South Sales Long =
CALCULATE (
    [Total Sales],
    FILTER (
        ALL ( Stores[Region] ),
        Stores[Region] = "South"
    )
)
```

Now you see why the filter replaces: `ALL` first takes all regions, no matter what is chosen, and then keeps the South.

## The order of evaluation

1. The **filter arguments** are worked out in the old context, before anything has changed.
2. If there is a row context, it becomes a filter (transition).
3. **Modifiers** such as `REMOVEFILTERS` and `USERELATIONSHIP` do their work.
4. The new filters are applied. They replace filters on the same columns.
5. Only now the first argument is worked out in the new context.

So the first argument in the brackets is worked out **last**. Several filters in one `CALCULATE` are joined by "and". Their order does not matter.

:::warning A measure cannot stand in a short condition
`CALCULATE ( [Total Sales], [Total Sales] > 1000000 )` gives an error. Say which list you want to test: `FILTER ( VALUES ( Customers[CustomerID] ), [Total Sales] > 1000000 )`. You learn this in lesson 7.5.
:::

## Step by step: three effects in one table

1. Write `South Sales`. Make a table with `Stores[Region]`, `[Total Sales]` and `[South Sales]`.
2. In all rows `South Sales` shows {{south}}. This is the **replaced** filter.
3. Change the first column to `Products[Category]`. Now each row shows the sales of this category in the South. This is the **added** filter.
4. Compare each category with the best region:

```
Gap to South =
[Total Sales] - [South Sales]
```

5. Go back to `Stores[Region]`. In the row "North" the gap is {{north}} minus {{south}}: a negative number.
6. Use one variable for the comparison and one for the result, and format the measure with a sign.

## Several values

- One of several: `Stores[Region] IN { "North", "East" }` gives {{northeast}}.
- Two columns: `CALCULATE ( [Total Sales], Stores[Region] = "South", 'Date'[Year] = 2025 )`. Both must be true.
- Not: `Stores[Region] <> "South"`.

## Where this is used

Comparison with the best branch, only paid bills, only final examinations, sales with a discount, patients who stayed longer than three days.

## Guided practice

`Paid = CALCULATE ( [Amount], Bills[Status] = "Paid" )`. In a table by status, the rows "Open" and "Cancelled" also show a number. Is the measure wrong?

:::solution
It does what was written: the condition replaces the filter of the row, because both are on the column `Status`. In a table by month it is exactly right. In a table by status it is confusing. Either do not use this column in the visual, or wrap the condition in `KEEPFILTERS` (lesson 7.5). Then "Open" and "Cancelled" stay empty.
:::

## Independent practice

Write a measure `Weekend Sales` for Saturday and Sunday (`'Date'[Weekday]` has the values "Sat" and "Sun"). Put it in a table by category and in a table by weekday. Describe what you see in the second table, and why.

## Common mistakes

- **Expecting the filter to be added when it is on the same column.** It replaces.
- **Reading CALCULATE from left to right.** The filters come first, the first argument last.
- **Calculating before CALCULATE.** A variable from outside does not change any more.

## Key takeaways

- `CALCULATE` adds, replaces or removes filters, then works out its first argument.
- Same column: replace. Other column: add.
- A short condition means `FILTER ( ALL ( column ), … )`.

## Homework

Solve the lab challenges **Sales with a discount** and **Late deliveries**. For each one say: is a filter added, replaced or removed?
--- quiz
Q easy: What can CALCULATE do that SUM cannot?
+ Change the filter context
- Add up a column
- Show a result in a card
- Work with whole numbers
> SUM works with the filters it finds. CALCULATE can change them.
Q easy: How are two filter arguments in one CALCULATE combined?
+ Both must be true
- One of them must be true
- Only the second one is used
- Only the first one is used
> Several filters are joined by "and".
Q medium: A table by region has a measure with the filter `Stores[Region] = "South"`. What does the row "North" show?
+ The sales of the South
- The sales of the North
- An empty value
- The sales of both regions
> The new filter is on the same column, so it replaces the filter of the row.
Q medium: The same measure stands in a table by category. What does the row "Furniture" show?
+ Furniture sales in the South
- All sales in the South
- Furniture sales in all regions
- An error message
> The filters are on different columns, so both work together.
Q medium: Which part of CALCULATE is worked out last?
+ The first argument
- The filter arguments
- The modifiers such as REMOVEFILTERS
- The context transition
> First the filters are prepared and applied, then the expression is worked out.
Q medium tf: The order of the filter arguments inside one CALCULATE changes the result.
+ False
> They are all prepared in the old context and applied together.
Q hard: What does the short condition `Products[Category] = "Furniture"` mean in full?
+ `FILTER ( ALL ( Products[Category] ), Products[Category] = "Furniture" )`
- `FILTER ( VALUES ( Products[Category] ), Products[Category] = "Furniture" )`
- `FILTER ( Sales, RELATED ( Products[Category] ) = "Furniture" )`
- `FILTER ( ALL ( Products ), Products[Category] = "Furniture" )`
> ALL takes all values of this one column, so an existing filter on it is replaced.
Q hard: `CALCULATE ( CALCULATE ( [Total Sales], 'Date'[Year] = 2024 ), 'Date'[Year] = 2025 )` is shown in a card. Which year do you see?
+ 2024, because the inner filter is applied later
- 2025, because the outer filter always wins
- Both years, because the filters are added up
- None, because no date can be in both years
> The outer CALCULATE sets 2025. The inner one then replaces it by 2024.
=== 7.4 ALL, REMOVEFILTERS and ALLSELECTED
## A share of what?

North has {{north_all}} of the sales. Or is it {{north_sel}}? Both are correct. The first is the share of the whole company. The second is the share of North and East together, because the reader chose only these two regions. The lower number of the division decides.

**Before you start:** finish lesson 7.3.

@pic bars | The share of North depends on the comparison | Of all regions: {{north_all}} | *Of the chosen regions: {{north_sel}}

## Three functions for the lower number

| Function | What it does | The share means |
|---|---|---|
| `REMOVEFILTERS ( Stores )` | Removes all filters on this table, also the slicer | Part of all stores |
| `ALL ( Stores )` | In `CALCULATE` the same; also returns a table | Part of all stores |
| `ALLSELECTED ( Stores )` | Removes the filter of the row, keeps the slicer | Part of what the reader sees |

Inside `CALCULATE`, `REMOVEFILTERS` and `ALL` do the same. `REMOVEFILTERS` is easier to read. You need `ALL` when you want a **table**, for example in `COUNTROWS ( ALL ( Stores ) )` or `FILTER ( ALL ( … ), … )`.

## Step by step: both shares

1. Write the first measure:

```
Share of Company =
DIVIDE (
    [Total Sales],
    CALCULATE ( [Total Sales], REMOVEFILTERS ( Stores ) )
)
```

2. Write the second one:

```
Share of Selection =
DIVIDE (
    [Total Sales],
    CALCULATE ( [Total Sales], ALLSELECTED ( Stores ) )
)
```

3. Make a table with `Stores[Region]` and both measures. Format both as percentages.
4. Without a slicer both columns are equal, and the total is 100%.
5. Add a slicer with `Stores[Region]`. Choose North and East.
6. North now shows {{north_all}} of the company and {{north_sel}} of the selection. The total of the second column is 100%, the total of the first one is not.

Both parts for the row "North" are easy to check: {{north}} divided by {{sales}}, and {{north}} divided by {{northeast}}.

:::tip Say it in the name
"Share" alone is not clear. "Share of Company" and "Share of Selection" save you ten questions in a meeting.
:::

## How much do you remove?

| You write | Filters that remain |
|---|---|
| `REMOVEFILTERS ()` | None |
| `REMOVEFILTERS ( Products )` | Year, region, customers |
| `REMOVEFILTERS ( Products[Product] )` | Also the category: a share inside the category |
| `ALLEXCEPT ( Products, Products[Category] )` | Removes all filters on `Products` except the category |

Remove **as little as possible**. A share of all categories should normally still follow the year slicer.

## A trap with months

`Date[Month]` is sorted by `Date[MonthNo]`. A chart by month therefore filters **both** columns. If you write `REMOVEFILTERS ( 'Date'[Month] )`, the filter on `MonthNo` stays, and each month shows a share of 100%. Remove both columns:

```
Share of Year =
DIVIDE (
    [Total Sales],
    CALCULATE (
        [Total Sales],
        REMOVEFILTERS ( 'Date'[Month], 'Date'[MonthNo] )
    )
)
```

## Where this is used

Share of a course in all students, share of a ward in all patients, comparison of a branch with the average of all branches, share of a product inside its category.

## Guided practice

A college wants to see for each course (a) the share of all students of the college and (b) the share of its department. The table `Courses` has the columns `Course` and `Department`. The measure `[Students]` exists. What do you remove in each case?

:::solution
(a) `DIVIDE ( [Students], CALCULATE ( [Students], REMOVEFILTERS ( Courses ) ) )`: both columns are free, so you compare with all students. (b) `DIVIDE ( [Students], CALCULATE ( [Students], REMOVEFILTERS ( Courses[Course] ) ) )`: the department must be in the visual or in a slicer, because its filter stays. If the department is not in the visual, add `VALUES ( Courses[Department] )` as another filter.
:::

## Independent practice

Make a matrix with `Products[Category]` and below it `Products[Product]`. Write a measure for the share of a product inside its category. What does it show in the rows of the categories, and why?

## Common mistakes

- **ALLSELECTED when the company total was meant.** The share jumps with each click.
- **REMOVEFILTERS () for everything.** The year is gone too.
- **Forgetting the sort column.** All months show 100%.

## Key takeaways

- The lower number decides what a share means.
- `REMOVEFILTERS` compares with everything, `ALLSELECTED` with what the reader chose.
- Remove only the filters that must go, and think of sort columns.

## Homework

Solve the lab challenges **Share of all categories** and **Share of what is selected**. Write the difference in one sentence for a manager.
--- quiz
Q easy: Which function removes the filter of the row but keeps the slicer?
+ ALLSELECTED
- REMOVEFILTERS
- ALL
- VALUES
> ALLSELECTED goes back to what the reader has chosen outside the visual.
Q easy tf: Inside CALCULATE, `REMOVEFILTERS ( Stores )` and `ALL ( Stores )` have the same effect.
+ True
> Both remove the filters on the table. Only ALL can also be used as a table.
Q medium: Regions A, B and C sold 50, 30 and 20. The slicer shows A and B. What is the share of B with ALLSELECTED?
+ 37.5%
- 30%
- 60%
- 100%
> 30 divided by the selection of 80 gives 37.5%.
Q medium: A share of all products should still follow the year slicer. What do you write in CALCULATE?
+ `REMOVEFILTERS ( Products )`
- `REMOVEFILTERS ()`
- `REMOVEFILTERS ( 'Date' )`
- `REMOVEFILTERS ( Sales )`
> Only the filters on the products go away. The year stays.
Q medium: Which formula needs ALL and cannot use REMOVEFILTERS?
+ Counting the rows of the complete table Stores
- Removing the filter on the region in a share
- Removing the filters on all products at once
- Removing the filter on one column in CALCULATE
> COUNTROWS needs a table. REMOVEFILTERS returns no table.
Q medium: The slicer shows two of four regions. The column "Share of Company" ends with 29% in the total. What is true?
+ This is right: the chosen regions make 29% of the company
- This is wrong: a total of shares must always be 100%
- The slicer does not work with this kind of measure
- The measure uses ALLSELECTED in its lower part
> The lower number is the whole company, the upper one only the chosen regions.
Q hard: A share by month shows 100% in every month, although the filter on Month is removed. What is the reason?
+ The sort column MonthNo is still filtered
- The date table is not marked as a date table
- The months are stored as numbers in the axis
- The measure should use DIVIDE with a third argument
> A visual by month also filters the column by which the months are sorted.
Q hard: A matrix shows products below their category. `REMOVEFILTERS ( Products[Product] )` is used in the lower part. What do the category rows show?
+ 100%, because only the product filter was removed
- The share of the category in all sales
- An empty value, because no product is chosen
- The share of its largest product
> In a category row there is no product filter to remove, so both parts are equal.
=== 7.5 KEEPFILTERS and Filter Tables
## Do not push the reader away

A reader clicks on "Appliances". Your measure still shows the sales of Electronics and Furniture, because its filter replaced the click. For the reader the report looks broken. Often you do not want to replace the filter of the reader. You want to **add** your own condition.

**Before you start:** finish lesson 7.3.

@pic cards | What happens to the filter that is already there | Normal condition: replaces the filter on the same column | *KEEPFILTERS: both must be true, nothing is overwritten

## KEEPFILTERS

```
Big Two Sales =
CALCULATE (
    [Total Sales],
    KEEPFILTERS ( Products[Category] IN { "Electronics", "Furniture" } )
)
```

| Row | Without KEEPFILTERS | With KEEPFILTERS |
|---|---|---|
| Appliances | {{elecfurn}} | empty |
| Electronics | {{elecfurn}} | {{sales_elec}} |
| Furniture | {{elecfurn}} | {{sales_furn}} |
| Stationery | {{elecfurn}} | empty |
| Total | {{elecfurn}} | {{elecfurn}} |

With `KEEPFILTERS` the row and the condition must **both** be true. "Appliances and (Electronics or Furniture)" fits no product, so the cell is empty. The total is the same in both cases.

## A table as a filter

Each filter of `CALCULATE` is in the end a **table** with the allowed values. You can also build this table yourself. You need this when the condition contains a measure:

```
Sales of Big Customers =
CALCULATE (
    [Total Sales],
    FILTER (
        VALUES ( Customers[CustomerID] ),
        [Total Sales] > 1000000
    )
)
```

Read it from the inside: take all visible customers, work out the sales of each one, keep those above one million, and add up only their sales. {{bigcust}} customers are left. Together they bought for {{bigcust_sales}}.

`VALUES` respects the filters that are there. `ALL ( Customers[CustomerID] )` would begin with all customers again.

:::warning Keep the filter table small
`FILTER ( Sales, … )` goes through all sales lines and filters by all columns of the table. That is slow and can give surprising results. Filter **columns**, not whole fact tables.
:::

## Conditions over two columns

The financial year 2024-25 runs from April 2024 to March 2025. You need pairs of year and month:

```
Sales FY 2024-25 =
CALCULATE (
    [Total Sales],
    FILTER (
        ALL ( 'Date'[Year], 'Date'[MonthNo] ),
        ( 'Date'[Year] = 2024 && 'Date'[MonthNo] >= 4 )
            || ( 'Date'[Year] = 2025 && 'Date'[MonthNo] <= 3 )
    )
)
```

The result is {{fy2425}}. `ALL` with two columns returns each pair of values that exists. In unit 9 you learn time functions for this.

## Step by step

1. Write `Big Two Sales` with `KEEPFILTERS`, and a copy without it. Compare both in a table by category.
2. Write `Sales of Big Customers` and put it in a card: {{bigcust_sales}}.
3. Count the customers:

```
Big Customers =
COUNTROWS (
    FILTER (
        VALUES ( Customers[CustomerID] ),
        [Total Sales] > 1000000
    )
)
```

4. The card shows {{bigcust}}. Now put `[Big Customers]` in a table by category.
5. Only Electronics still has a number, the other rows are empty. The limit is now tested **inside each category**, and nobody bought for more than one million in Furniture alone.
6. If the limit should always look at all categories, remove this filter in the test: `CALCULATE ( [Total Sales], REMOVEFILTERS ( Products ) ) > 1000000`.

## Where this is used

Premium customers of a bank, students with an average above 75, doctors with more than 20 patients a day, products under a price limit that still follow the category slicer.

## Guided practice

A library wants the loans of "active readers": students with more than 10 loans. The measure `[Loans]` exists. A colleague writes `CALCULATE ( [Loans], [Loans] > 10 )` and gets an error. Repair it and say what happens when a month is chosen.

:::solution
```
Loans of Active Readers =
CALCULATE (
    [Loans],
    FILTER ( VALUES ( Students[StudentID] ), [Loans] > 10 )
)
```
The condition with a measure needs a list to test: the students. When a month is chosen, `[Loans]` counts only this month. So "active" then means more than 10 loans **in this month**. If the whole year should count, remove the month filter inside the test.
:::

## Independent practice

Write a measure `Expensive Sales` for products with a list price of 10,000 rupees or more. The total is {{pricey}}. Show it by category and by product. Do you need `KEEPFILTERS`? Give a reason for each of the two tables.

## Common mistakes

- **Replacing the click of the reader by accident.** Think of `KEEPFILTERS` when the column can be on the page.
- **Filtering the whole fact table.** One or two columns are enough.
- **A limit without its context.** "Above one million" in which period, in which category?

## Key takeaways

- `KEEPFILTERS` adds a condition; without it the condition replaces.
- A condition with a measure needs `FILTER` over a list.
- The limit is tested in the context of the cell.

## Homework

Solve the lab challenges **A filter that does not overwrite** and **Do not filter the whole table**.
--- quiz
Q easy: What does KEEPFILTERS do?
+ It joins the new condition with the existing filter
- It stores the filters of the reader for the next visit
- It removes all filters from the table
- It copies the filter to another page
> Both conditions must be true. Nothing is overwritten.
Q easy: When do you need FILTER over a list in CALCULATE?
+ When the condition contains a measure
- When the condition contains a text
- When the condition contains a year
- When the condition uses the sign =
> A short condition works only with columns. A measure must be tested for each entry of a list.
Q medium: A measure uses `KEEPFILTERS ( Products[Category] = "Furniture" )`. What does the row "Stationery" show?
+ An empty cell
- The sales of Furniture
- The sales of Stationery
- The sales of both categories
> No product is in both categories at the same time.
Q medium tf: With and without KEEPFILTERS, a card without any other filter shows the same number.
+ True
> There is no existing filter that could be kept or replaced.
Q medium: What does `VALUES ( Customers[CustomerID] )` return inside a filter?
+ The customers that are visible in the current context
- All customers, whatever has been chosen
- Only the customers with at least one sale
- The number of customers as one value
> VALUES respects the filters. ALL would ignore them.
Q medium: Why should you avoid `FILTER ( Sales, … )` as a filter argument?
+ It goes through all lines and filters by all columns
- It can only be used in calculated columns
- It always returns an empty table in a measure
- It changes the storage mode of the table
> A filter over one or two columns is smaller, quicker and easier to understand.
Q hard: "Customers above one million" shows 27 in the card but only 3 in the row "Electronics". Why?
+ In the row the limit is tested with the Electronics sales only
- In the row only customers who buy nothing else are counted
- In the row the limit is divided by the number of categories
- In the row customers are counted once for each order
> [Total Sales] inside FILTER is worked out in the context of the cell.
Q hard: You want April 2024 to March 2025 with the columns Year and MonthNo. Why do two separate conditions, one for the year and one for the month, not work?
+ The allowed months depend on the year, so pairs must be tested
- CALCULATE accepts only one condition for each date table
- MonthNo is a number, and Year is stored as a text
- The second condition always replaces the first one
> Year IN {2024, 2025} and month >= 4 would lose January to March 2025 and add April to December 2025.
=== 7.6 Expanded Tables and Relationships
## Who did never buy anything?

The list has {{customers}} customers, but only {{buyers}} of them appear in the sales. Who are the other {{never}}? The answer lies between two tables. To find it, you must know how filters and rows move along a relationship.

**Before you start:** finish lessons 4.3 and 7.2.

@pic cards | Three ways between the tables | *Filter: travels by itself from Products to Sales | RELATED: from a sales line to its one product | RELATEDTABLE: from a customer to all of his or her sales lines

## Filters travel down, rows need a function

- A **filter** travels by itself from the one side to the many side: Products → Sales.
- A **row context** does not travel. You call the other table with a function.

| You are in | You want | Function |
|---|---|---|
| `Sales` (many side) | One value from `Products` | `RELATED ( Products[StandardCost] )` |
| `Customers` (one side) | All sales lines of this customer | `RELATEDTABLE ( Sales )` |

`RELATED` returns one value, because each line has exactly one product. `RELATEDTABLE` returns a table, so you need a function around it, such as `COUNTROWS`.

## The expanded table

Think of `Sales` as a wide table: each line also carries the columns of its product, store, customer and date. This is called the **expanded table**. It follows the active relationships from the many side to the one side. It explains three things:

1. `RELATED` works from `Sales`: the columns are already "there".
2. A filter on `Products[Category]` filters `Sales`: the column belongs to the expanded table.
3. `REMOVEFILTERS ( Sales )` also removes filters on products, stores, customers and dates. That is often more than you wanted.

It does not work the other way: `Products` does not carry the columns of `Sales`.

## Use the fact table as a filter

A filter on the category does not reach `Customers`, because it stops at `Sales`. But if you give `Sales` to `CALCULATE` as a filter, its expanded table contains the customers too:

```
Customers with Sales =
CALCULATE (
    COUNTROWS ( Customers ),
    Sales
)
```

By category it shows {{buyers_app}}, {{buyers_elec}}, {{buyers_furn}} and {{buyers_stat}}, in the total {{buyers}}. Without the second argument each row would show {{customers}}. For a simple count, `DISTINCTCOUNT ( Sales[CustomerID] )` is easier. The pattern helps when you need something from `Customers` itself, for example the number of segments.

## Step by step

1. Compare the real cost with the cost from the price list:

```
Cost at Standard =
SUMX (
    Sales,
    Sales[Quantity] * RELATED ( Products[StandardCost] )
)
```

2. Put it beside `[Total Cost]`: {{stdcost}} against {{cost}}. The difference is {{costgap}}, because the purchase costs rose in 2025.
3. Add `Date[Year]`. In 2024 both numbers are equal.
4. Find the customers without sales:

```
Never Bought =
COUNTROWS (
    FILTER (
        Customers,
        ISEMPTY ( RELATEDTABLE ( Sales ) )
    )
)
```

5. The card shows {{never}}. Choose 2025 in a slicer. The number becomes larger. Now the measure means: no sales **in 2025**.
6. Try `RELATED ( Sales[Quantity] )` in a column of `Products`. Power BI refuses it, because one product has many lines.

:::note When RELATED does not work
`RELATED` needs an active relationship to the one side. For an inactive relationship, a many-to-many relationship or tables without a relationship use `LOOKUPVALUE`, `TREATAS` or a better model.
:::

## Where this is used

Students without a submitted assignment, products without sales, real cost against planned cost, patients without a second visit, suppliers without an order.

## Guided practice

`Students` (one side) is related to `Attendance` (many side). The college wants (a) a column in `Students` with the number of attended days, and (b) a measure that counts attendance rows of students from the hostel (`Students[Hostel]` is "Yes"). Write both.

:::solution
(a) `Days = COUNTROWS ( RELATEDTABLE ( Attendance ) )` as a column in `Students`. (b) `CALCULATE ( COUNTROWS ( Attendance ), Students[Hostel] = "Yes" )`. The filter travels from `Students` to `Attendance` by itself, so `RELATED` is not needed. `COUNTROWS ( FILTER ( Attendance, RELATED ( Students[Hostel] ) = "Yes" ) )` gives the same number, but it goes through all rows.
:::

## Independent practice

Write a measure `Products Never Sold` that reacts to the slicers. Test it with one store and one month. Then write in one sentence what the number means with these filters.

## Common mistakes

- **RELATED from the one side.** There are many rows, so use `RELATEDTABLE`.
- **REMOVEFILTERS ( Sales ) for a share of products.** It removes the year too.
- **"Never" with a slicer.** With a year chosen it means "not in this year".

## Key takeaways

- Filters travel from one to many, a row context does not travel.
- `RELATED` gets one value, `RELATEDTABLE` gets a table.
- The fact table carries its dimensions with it: this is the expanded table.

## Homework

Finish **Assignment 7: Explain the context**. Use the words row context, filter context and transition in your explanations. Then solve the lab challenge **Go through fewer rows**.
--- quiz
Q easy: You are in a row of Sales and need the category of the product. Which function helps?
+ RELATED
- RELATEDTABLE
- DISTINCTCOUNT
- ALLSELECTED
> From the many side there is exactly one matching product, so RELATED returns one value.
Q easy: What does RELATEDTABLE return?
+ A table with the matching rows of the many side
- One value from the one side of a relationship
- A list of all relationships in the model
- The number of tables that are connected
> For one customer it returns all of his or her sales lines.
Q medium tf: The expanded table of Products contains the columns of Sales.
+ False
> Tables expand from the many side to the one side: Sales carries Products, not the other way.
Q medium: `CALCULATE ( [Total Sales], REMOVEFILTERS ( Sales ) )` stands in a table by category with a year slicer. What does it show?
+ The sales of all categories and all years
- The sales of all categories in the chosen year
- The sales of the category in all years
- The sales of the category in the chosen year
> Removing the filters of the expanded table Sales also frees Products and Date.
Q medium: A table by category shows `COUNTROWS ( Customers )`. Why is the number the same in each row?
+ The filter on the category stops at Sales and does not reach Customers
- COUNTROWS always counts the complete table without any filter
- Each customer bought at least one product in each of the categories
- The relationship between Customers and Sales is missing in the model
> Filters travel from the one side to the many side, not back up to another dimension.
Q medium: Which measure counts products without sales in the chosen period?
+ COUNTROWS over FILTER of Products, where RELATEDTABLE of Sales is empty
- COUNTROWS over FILTER of Sales, where RELATED of the product is empty
- DISTINCTCOUNT of the ProductID in Sales, minus the number of sales lines
- COUNTROWS of Products, filtered with Sales as second argument of CALCULATE
> You go through the list of all products and keep those with no matching sales lines.
Q hard: Why does `RELATED ( 'Date'[Month] )` in Sales give the month of the order and not of the shipping date?
+ RELATED follows the active relationship, and that is the order date
- RELATED always follows the relationship that was made first
- RELATED chooses the earlier one of the two dates in each row
- RELATED can only read columns that are sorted by another column
> The relationship to ShipDate is inactive, so the expanded table does not use it.
Q hard: "Never bought" shows 6 without a slicer and 24 when 2024 is chosen. What does the 24 mean?
+ 24 customers have no sales in 2024, some of them bought in 2025
- 24 customers have never bought anything since the shop opened
- 18 customers were deleted from the list of customers in 2024
- 24 customers bought in 2024 for the first time
> The slicer filters Sales, so the measure looks only at sales lines of 2024.
