=== 4.1 Introduction to Pivot Tables
minutes: 35
obj: Explain what a pivot table does and when to use one
obj: Name the four areas of a pivot table
obj: Check whether data is ready for a pivot table
## 500 rows, one answer

You have 500 orders. The director asks, "How much did each region sell?" You could write a `SUMIFS` for each region. Then she asks, "And by product? And by month? And only the South?" With formulas you start again each time. With a **pivot table** you drag a field from one place to another.

**Before you start:** repeat lessons 1.12 (tables) and 2.3 (`SUMIFS`). Download the [Unit 4 practice workbook](/course-files/excel/unit-4-practice.xlsx) and open the sheet **4.1 Small**.

![A list of sales becomes a summary by region](/course-img/excel/4-1-pivot.svg)

## What it does

A pivot table does three things at once:

1. It finds every **different** value of a field: East, North, South, West.
2. It puts all rows with the same value in one **group**.
3. It works out one **number** for each group: a sum, a count, an average.

Your original data never changes. A pivot table is only a view of it.

## The four areas

| Area | What you put there | Example |
|---|---|---|
| **Rows** | What should stand down the side | Region |
| **Columns** | What should stand across the top | Quarter |
| **Values** | The numbers to work out | Sum of Net Sales |
| **Filters** | What limits the whole table | Category |

:::key A question becomes a pivot table
"**Net sales** for each **region** and **quarter**, only **Computers**." The number goes to Values, the words after "each" go to Rows and Columns, and the word after "only" goes to Filters.
:::

## Is your data ready?

A pivot table needs a clean list:

- One heading for each column, in one row. An empty heading stops Excel with an error.
- One record in each row, with no empty rows and no totals inside.
- One column for each **kind** of information. Months as 12 columns are a problem:

| Not good | Good |
|---|---|
| `Region, Jan, Feb, Mar…` | `Region, Month, Sales` |

- Real dates and real numbers (lesson 3.1), and one spelling for each city (lesson 3.10).

Make it an Excel Table first. Then new rows are included after a refresh.

## Step by step: a pivot table with your own hands

Before you let Excel do it, do it once yourself, with 12 sales.

1. On the sheet **4.1 Small**, look for all rows with East and add up their amounts.
2. Write the result in `I2`. Do the same for North, South and West.
3. Add up the four numbers in `I6`, and compare with the sum of column F.

:::answer Check your work
East 3,850, North 2,775, South 10,400 and West 5,340. Together 22,365. You have just built a pivot table: Region in Rows, Sum of Amount in Values.
:::

## Pivot table, formulas or filter?

| You want | Best tool |
|---|---|
| To look at data from many sides, quickly | Pivot table |
| A fixed report with an exact layout | `SUMIFS` |
| To see the single rows | Filter |
| Numbers that update without a click | Formulas |

A normal pivot table does **not** update by itself. You press **Refresh** after the data has changed.

## Where this is used

A hospital has 40,000 visits in a year. In the morning meeting somebody asks how many patients came on Mondays, in which department, and of what age. The manager answers each question in ten seconds by dragging a field, while everybody is watching.

## Guided practice

Which field goes to which area?

1. Number of orders for each salesperson.
2. Average order for each category and region.
3. Units of each product, only in Pune.

:::answer Check your work
1: Salesperson in Rows, Order ID in Values (count). 2: Category in Rows, Region in Columns, Net Sales in Values (average). 3: Product in Rows, Units in Values, City in Filters.
:::

## Independent practice

Look at the sheet **Sales** in the practice workbook. Write five questions a sales director could ask, and the four areas for each. You will build them in the next lessons.

## Common mistakes

- **Starting with the tool and not with the question.** First write the question.
- **Data with totals inside.** They are added again, and the result is too high.
- **Months as columns.** Bring the data into a list first (Power Query does it in Unit 5).
- **Trusting it blindly.** Always compare the grand total with the sum of the original column.

## Key takeaways

- A pivot table groups rows and works out one number for each group.
- Rows, Columns, Values and Filters: every question fits into these four.
- Clean, long data first. Then the pivot table is easy.

## Homework

Find a list with at least 100 rows, such as your bank entries or a public dataset. Check it with the list above. Write down what you would have to clean, and three questions a pivot table could answer.
--- quiz
Q easy: What happens to your data when you make a pivot table?
+ Nothing, the pivot table is only a view of it
- It is sorted
- It is moved to a new sheet
- Repeated rows are deleted
> You can change or delete the pivot table without any risk for the data.
Q easy: Where do you put the numbers that should be added up?
+ Values
- Rows
- Columns
- Filters
> The Values area sums, counts or averages.
Q medium: "Number of orders for each city, only in 2025." What goes to Rows?
+ City
- Order number
- Year
- Number
> The word after "each" goes to Rows, and "only" points to Filters.
Q medium: Which list is ready for a pivot table?
+ One row for each sale, with Date, Region and Amount
- One row for each region, with a column for each month
- A list with a subtotal after each region
- A list with two heading rows
> Each row is one record, and each column is one kind of information.
Q medium: The data contains a total row for each month. What does the pivot table show?
+ Totals that are too high
- The right totals
- An error
- Only the total rows
> The total rows are added to the single sales, so everything is counted twice.
Q easy tf: A normal pivot table changes by itself as soon as you type a new row in the data.
+ False
> You must refresh it.
Q hard: Why is `Region, Month, Sales` better than one column for each month?
+ Month becomes a field that you can group, filter and move
- It needs fewer rows
- Excel cannot add up 12 columns
- Months must be numbers
> With 12 separate columns you have 12 fields, and you cannot ask about "Month".
Q medium: How do you check a pivot table quickly?
+ Compare its grand total with the sum of the original column
- Count its rows
- Print it
- Compare it with last year
> If the totals differ, rows are missing or counted twice.
=== 4.2 Creating Pivot Tables
minutes: 45
obj: Create a pivot table from an Excel Table
obj: Arrange fields, change the calculation and format the numbers
obj: Refresh, look behind a number and copy a pivot table
## Ten seconds to the first answer

**Before you start:** open the sheet **Sales** in the [Unit 4 practice workbook](/course-files/excel/unit-4-practice.xlsx). It holds 500 orders of 2025 in a table named `Sales`. The last column, Net Sales, is units × price after the discount.

![The four areas and the finished pivot table](/course-img/excel/4-2-fields.svg)

## Step by step: net sales by region

1. Click any cell in the table → **Insert → PivotTable**.
2. The range shows `Sales`. Keep **New Worksheet** → **OK**.
3. The field list appears on the right. Drag **Region** to **Rows**.
4. Drag **Net Sales** to **Values**. It becomes "Sum of Net Sales".
5. Right-click a number → **Number Format** → Number, 0 decimals, with a separator.
6. Click the heading "Row Labels" and type `Region`. Rename the sheet to `Pivot`.

:::answer Check your work
| Region | Net sales |
|---|---|
| East | 2,903,693 |
| North | 2,887,993 |
| South | 4,453,995 |
| West | 3,851,108 |
| **Grand Total** | **14,096,788** |
:::

:::tip Number Format, not Format Cells
**Number Format** in the right-click menu belongs to the field. It stays when you rearrange the table. A normal cell format can get lost.
:::

## Add a second question

Drag **Category** to **Columns**. Now every region is split into four categories:

| Region | Accessories | Computers | Network | Office |
|---|---|---|---|---|
| East | 392,138 | 1,911,225 | 379,470 | 220,860 |
| North | 739,798 | 880,275 | 729,000 | 538,920 |
| South | 1,183,115 | 1,598,375 | 1,009,050 | 663,455 |
| West | 661,258 | 1,440,175 | 1,237,425 | 512,250 |

Drag Category from Columns to **Rows**, below Region. It is the same information in another form. Drag it out of the list, and it is gone. You cannot break anything, so try things out.

## Sum, count or average?

Right-click a value → **Summarize Values By**. You can also drag a field to Values **twice** and use it in two ways.

1. Drag **Order ID** to Values. Because it is text, Excel **counts** it: the number of orders.
2. Drag **Net Sales** to Values again → Summarize Values By → **Average**. This is the average order.

:::answer Check your work
| Region | Orders | Average order |
|---|---|---|
| East | 72 | 40,329 |
| North | 107 | 26,991 |
| South | 181 | 24,608 |
| West | 140 | 27,508 |
| All | 500 | 28,194 |

East has the fewest orders, but by far the largest ones. You would never have seen this in the sum alone.
:::

:::warning "Count of…" where you wanted a sum
If Excel counts a number field, the column contains text or empty cells. Correct the data and refresh.
:::

## Look behind a number

**Double-click** the 72 orders of East. Excel makes a new sheet with exactly these 72 rows. This is the best answer to "Where does this number come from?". Delete the sheet afterwards.

## Refresh

After a change in the data: right-click → **Refresh**, or **Alt + F5**. **Data → Refresh All** updates every pivot table in the file. Because the source is an Excel Table, new rows are included. Some newer versions of Excel 365 can also refresh on their own.

If the column widths jump each time: right-click → PivotTable Options → untick **Autofit column widths on update**.

## Where this is used

The owner of three shops gets the till data as one long list. Every Monday his assistant pastes it into the table, presses Refresh All and prints the same page as last week. The work takes two minutes.

## Guided practice

1. Which category has the most orders, and which one the highest net sales?
2. Sort the regions by net sales, highest first.

:::answer Check your work
1: Accessories has 281 orders, but only 2,976,308 in net sales. Computers has 74 orders and 5,830,050. 2: Right-click a number → Sort → Largest to Smallest: South, West, East, North.
:::

## Independent practice

1. Show units by product, highest first. Which product is on top?
2. Put City in Filters and choose Pune. What are the net sales there?
3. Copy the pivot table and paste it beside the first one. Change the copy to salespeople.

:::answer Check your work
1: Mouse, with 1,243 units. 2: 1,944,663. 3: Anjali Rao leads with 2,377,878.
:::

## Common mistakes

- **Forgetting to refresh.** The old numbers look perfectly fine.
- **Typing in the pivot table.** Values cannot be changed. Correct them in the source.
- **A fixed range such as `A1:K501`** as the source. New rows are missed. Use a table.
- **Formulas beside the pivot table** that point to `B5`. When the table grows, `B5` is something else. Use the `GETPIVOTDATA` formula Excel offers when you click a value.

## Key takeaways

- Insert → PivotTable, then drag: words to Rows or Columns, numbers to Values.
- Format numbers with Number Format on the field.
- Double-click shows the rows behind a number.
- Refresh after every change.

## Homework

Use a list of your own with at least 50 rows. Build three pivot tables that answer three questions. For each, write the question above it and one sentence with the answer below it.
--- quiz
Q easy: How do you update a pivot table after the data has changed?
+ Right-click → Refresh
- Save the file
- Build it again
- Press F2
> Alt + F5 does the same. Refresh All updates all pivot tables.
Q easy: What happens when you double-click a value in a pivot table?
+ Excel lists the rows behind it on a new sheet
- You can type a new value
- The value is deleted
- The table is sorted
> This is a quick way to check a number.
Q medium: Net Sales appears as "Count of Net Sales". What is the likely reason?
+ The column contains text or empty cells
- There are too many rows
- The field is in Rows
- The numbers are too large
> Excel counts when not every value is a number.
Q medium: You drag Order ID, a text field, to Values. What does Excel show?
+ The number of orders
- The sum of the order numbers
- The first order number
- An error
> Text can only be counted.
Q medium: Why should the source be an Excel Table?
+ New rows are included after a refresh
- Pivot tables work only with tables
- The file becomes smaller
- The numbers get a format
> A fixed range does not grow with the data.
Q hard: Region has 72 orders with net sales of 2,903,693. What is the average order?
+ About 40,329
- About 28,194
- About 209,065
- About 4,033
> 2,903,693 ÷ 72 = 40,329.
Q medium: Where do you change the number format so that it stays?
+ Right-click → Number Format
- Home → Font
- Page Layout
- In the source table
> It belongs to the field and not to the cell.
Q medium tf: You can correct a wrong amount directly in the pivot table.
+ False
> Correct it in the source and refresh.
=== 4.3 Grouping and Summarizing Data
minutes: 45
obj: Group dates into months, quarters and years
obj: Group numbers into ranges and text into your own groups
obj: Sort, show the top values and choose a clear layout
## From days to quarters

The 500 orders lie on many different days. A table with one line for each day helps nobody. **Grouping** turns days into months, prices into price ranges and products into families.

**Before you start:** finish lesson 4.2.

![Dates grouped into quarters](/course-img/excel/4-3-quarters.svg)

## Dates

1. Make a new pivot table from `Sales`. Drag **Date** to Rows and **Net Sales** to Values.
2. Excel 365 often groups by month at once and adds fields such as Months. If not, right-click a date → **Group**.
3. Choose **Quarters** and untick everything else → OK.

:::answer Check your work
| Quarter | Orders | Net sales |
|---|---|---|
| Q1 | 103 | 2,704,650 |
| Q2 | 107 | 3,395,058 |
| Q3 | 138 | 3,683,488 |
| Q4 | 152 | 4,313,593 |
:::

If the data covers several years, tick **Months and Years** together. With Months alone, January 2024 and January 2025 become one group. **Ungroup** in the right-click menu brings the days back.

:::warning "Cannot group that selection"
At least one date is text or empty. Find it with the checks from lesson 3.1, correct it, refresh, and try again.
:::

## Numbers

How large are the orders? Drag **Net Sales** to **Rows** and **Order ID** to Values. Right-click a number in Rows → Group: starting at `0`, ending at `300000`, by `50000`.

| Order size | Orders |
|---|---|
| 0–50,000 | 434 |
| 50,000–100,000 | 43 |
| 100,000–150,000 | 10 |
| 150,000–200,000 | 6 |
| 200,000–250,000 | 3 |
| 250,000–300,000 | 4 |

87% of all orders are below 50,000. A few very large ones carry a big part of the sales. This picture is called a **distribution**.

## Your own groups

Select several items with **Ctrl**, such as Mouse, Keyboard and Headset → right-click → **Group**. Type a name in place of Group1. Use this for a quick test. If you need the group again and again, add a column to the source.

## Sorting and top values

- **Sort:** right-click a value → Sort → Largest to Smallest.
- **Only the best three:** the arrow at the row heading → **Value Filters → Top 10** → change 10 to 3.
- **Your own order:** drag an item by its border to another place.

:::answer The best three salespeople
Anjali Rao 2,377,878, Isha Patel 2,283,578 and Kiran Naidu 2,076,118. The **Grand Total** now shows only these three. Clear the filter to see all eight.
:::

## A layout people can read

On the **Design** tab:

| Setting | Use it for |
|---|---|
| Report Layout → **Tabular Form** | Each field gets a column of its own |
| Report Layout → **Repeat All Item Labels** | Copying the result to another place |
| Subtotals → Do Not Show | A list without lines in between |
| Grand Totals → On or Off | When a sum makes no sense |

**Compact Form**, the standard, saves space but puts several fields into one column.

## Step by step: a monthly report by region

1. Date in Rows, grouped by **Months**. Region in Columns. Net Sales in Values.
2. Report Layout → Tabular Form.
3. Change the format to 0 decimals.
4. Find the best month of all, and the best month of each region.

:::answer Check your work
Best month of all: October, with 1,900,988. East: June (578,295). North: April (527,035). South: August (697,898). West: October (648,000).
:::

## Where this is used

A bus company groups its tickets by the hour. It sees that the line to the station is full from 7 to 9 and almost empty after 20. Two buses in the morning are paid for by one bus fewer in the evening.

## Guided practice

1. By what percentage are the sales in Q4 higher than in Q1?
2. Which three products bring in the most?

:::answer Check your work
1: 4,313,593 ÷ 2,704,650 − 1 = 59.5%. 2: Laptop 4,212,000, Switch 1,678,075 and Router 1,676,870.
:::

## Independent practice

1. Group the products into "Small" (Mouse, Keyboard, Headset) and "Large" (all others). What share do the small ones have?
2. Show for each region only its best salesperson.

:::answer Check your work
1: 2,976,308 of 14,096,788, which is 21.1%. This is the category Accessories. 2: Region and Salesperson in Rows, then Top 10 → 1 on Salesperson: East Mita Bose, North Ritu Sharma, South Anjali Rao, West Isha Patel.
:::

## Common mistakes

- **Months without years** when there are several years.
- **Believing the grand total** while a top filter is on.
- **Groups with gaps or overlaps.** Start at a round number.
- **Too much at once.** Three fields in Rows make a table that nobody reads.

## Key takeaways

- Right-click → Group for dates and numbers; Ctrl and Group for text.
- Months **and** Years, as soon as there is more than one year.
- Top values, sorting and Tabular Form make the message visible.

## Homework

Use a list with dates. Group it by month and by weekday (add a weekday column with `TEXT` in the source). Write two sentences about what you see, and one guess about the reason.
--- quiz
Q easy: How do you turn days into quarters in a pivot table?
+ Right-click a date → Group → Quarters
- Format the dates
- Sort the dates
- Add a slicer
> Untick Months if you want only quarters.
Q medium: The data covers 2024 and 2025. You group only by Months. What is the problem?
+ January of both years is added together
- Excel shows an error
- Only 2025 is shown
- The months are not sorted
> Tick Months and Years.
Q medium: Excel says "Cannot group that selection" for dates. What do you check?
+ Whether a date is text or missing
- Whether the table has a name
- Whether there are more than 100 dates
- Whether the pivot table is on another sheet
> One wrong value is enough to stop the grouping.
Q medium: A Top 3 filter is on for salespeople. What does the grand total show?
+ The sum of these three
- The sum of all salespeople
- The average
- Nothing
> Filtered items are not part of the total.
Q medium: Which layout gives each field a column of its own?
+ Tabular Form
- Compact Form
- Page Layout
- Freeze Panes
> It is on the Design tab under Report Layout.
Q hard: 434 of 500 orders are below 50,000. Which statement is right?
+ Most orders are small, but the few large ones may still bring much of the sales
- Large orders are not important
- The average order must be below 25,000
- 86 orders are wrong
> The number of orders and the amount of sales are two different things.
Q medium: How do you make your own group of three products?
+ Select them with Ctrl, then right-click → Group
- Type the name in the Values area
- Sort them by hand
- Use Refresh
> Then type a better name than Group1.
Q easy tf: Ungroup brings back the single days.
+ True
> The data itself was never changed.
=== 4.4 Pivot Table Calculations
minutes: 50
obj: Show values as a share, a difference, a running total or a rank
obj: Add a calculated field, and know when it goes wrong
obj: Choose the right kind of percentage for a question
## The number is not enough

"South sold 4.45 million." Is that much? A number says something only when it is compared: with the whole, with last quarter, with the others. Pivot tables do this without a formula.

**Before you start:** finish lesson 4.3.

![The same numbers as percentages of the column, the row and the total](/course-img/excel/4-4-percent.svg)

## Show Values As

Right-click a value → **Show Values As**:

| Choice | Answers the question |
|---|---|
| **% of Grand Total** | What share of everything? |
| **% of Column Total** | Within this column, what share has each row? |
| **% of Row Total** | Within this row, what share has each column? |
| **Difference From / % Difference From** | How much more than the one before? |
| **Running Total In** | How much up to now? |
| **Rank Largest to Smallest** | Who is first, second, third? |

Drag the field to Values **twice**: once as a number, once as a percentage. Then both stand side by side.

:::answer Shares of the regions
East 20.6%, North 20.5%, South 31.6% and West 27.3%.
:::

## Row or column?

Region in Rows, Category in Columns. For Computers in East:

- **% of Row Total: 65.8%.** Two thirds of what **East** sells are computers.
- **% of Column Total: 32.8%.** East sells one third of all **computers**.

Both are right, and they answer different questions. Say the sentence aloud before you put it in a report: "of **what**?"

## Growth and running total

1. Make a pivot table with **Quarters** in Rows and Net Sales in Values, three times.
2. Second column: Show Values As → **% Difference From** → Base field: Quarters (or Date) → Base item: **(previous)**.
3. Third column: **Running Total In** → the same base field.

:::answer Check your work
| Quarter | Net sales | Growth | Running total |
|---|---|---|---|
| Q1 | 2,704,650 | | 2,704,650 |
| Q2 | 3,395,058 | 25.5% | 6,099,708 |
| Q3 | 3,683,488 | 8.5% | 9,783,195 |
| Q4 | 4,313,593 | 17.1% | 14,096,788 |
:::

## Calculated fields

You want 3% commission for each salesperson: PivotTable Analyze → **Fields, Items & Sets → Calculated Field**. Name: `Commission`, formula: `='Net Sales'*3%`.

:::answer Check your work
Commission for all: 422,904. For Anjali Rao: 71,336.
:::

:::warning It calculates with sums
A calculated field first adds up each field and then uses the formula. For `=Units*'Unit Price'` this is wrong. For the product Mouse, Excel takes 1,243 units × 61,050 (the price 550, added up 111 times) = 75,885,150. The right value is 1,243 × 550 = 683,650. For units × price, add a column in the **source**, as with Net Sales here.
:::

It is fine for a fixed percentage and for ratios of sums: `='Net Sales'/Units` gives the right average price for each unit.

## Averages of averages

The average order of all regions is 28,194. The average of the four region averages is 29,859. Only the first is right, because the regions have different numbers of orders. The pivot table does it correctly in the Grand Total; do not work it out by hand from the averages.

## Step by step: do discounts help?

1. **Discount** in Rows.
2. In Values: Order ID (count), Units (average) and Net Sales (average).
3. Compare the lines.

:::answer Check your work
| Discount | Orders | Units for each order | Average order |
|---|---|---|---|
| 0% | 213 | 9.2 | 27,311 |
| 5% | 137 | 7.4 | 26,204 |
| 10% | 84 | 10.7 | 30,876 |
| 15% | 66 | 11.1 | 31,758 |

Orders with 10% or more are larger. But careful: perhaps large orders **get** a discount because they are large. The table shows that the two go together, and not which one is the reason.
:::

## Where this is used

A school group compares its fees. School A has the higher income, but "% of Row Total" shows that half of it comes from one course. If that course ends, the school is in trouble. The sum alone would have hidden the risk.

## Guided practice

1. What share of net sales comes from laptops?
2. Which category has the highest rank in the North?

:::answer Check your work
1: 4,212,000 of 14,096,788 = 29.9%, from only 30 of 500 orders. 2: Computers, with 880,275.
:::

## Independent practice

1. Compare each region with South: Show Values As → % Of → Base item: South.
2. Show the running total by month. In which month did sales pass 10 million?

:::answer Check your work
1: East 65.2%, North 64.8%, South 100% and West 86.5%. 2: After September the total is 9,783,195, so it is passed in October.
:::

## Common mistakes

- **A percentage without "of what".**
- **Units × price as a calculated field.**
- **Taking "goes together" for "is the reason".**
- **% Difference From with the wrong order:** sort the quarters first.

## Key takeaways

- Show Values As compares without a formula.
- Row, column or grand total: each answers another question.
- Calculated fields work with sums. Row calculations belong in the source.

## Homework

Take one of your pivot tables and show the same field in four ways: as a sum, a share, a rank and a running total. Write below each one the question that it answers.
--- quiz
Q easy: Which setting shows each region's share of all sales?
+ % of Grand Total
- Running Total In
- Rank
- Difference From
> The grand total is 100%.
Q medium: Region is in Rows and Category in Columns. "What part of East's sales are computers?" Which setting?
+ % of Row Total
- % of Column Total
- % of Grand Total
- Running Total In
> East is a row, and its whole row is 100%.
Q medium: What does `% Difference From (previous)` show for quarters?
+ The growth compared with the quarter before
- The share of the year
- The sum up to this quarter
- The rank of the quarter
> The first quarter has no value, because there is nothing before it.
Q hard: Why does the calculated field `=Units*'Unit Price'` give wrong results?
+ It multiplies the sum of the units by the sum of the prices
- It ignores the units
- It rounds the prices
- It works only with text
> Add the column in the source, where each row is multiplied on its own.
Q medium: Which calculated field gives a correct result?
+ `='Net Sales'*3%`
- `=Units*'Unit Price'`
- `='Unit Price'*Discount`
- `=Units*Discount`
> A fixed percentage of a sum is the same as the sum of the percentages.
Q hard: Two regions have averages of 100 (10 orders) and 200 (90 orders). What is the average of all orders?
+ 190
- 150
- 300
- 100
> (10 × 100 + 90 × 200) ÷ 100 = 190.
Q medium: Sales are 200, 300 and 100. What is the running total in the third row?
+ 600
- 100
- 500
- 200
> 200 + 300 + 100 = 600.
Q medium tf: If orders with a discount are larger, this proves that the discount is the reason.
+ False
> Perhaps large orders get a discount because they are large.
=== 4.5 Pivot Charts
minutes: 40
obj: Make a chart that is connected to a pivot table
obj: Clean up a pivot chart so that the message is visible
obj: Know which chart types a pivot table does not support
## A picture that moves with the table

A **pivot chart** is tied to a pivot table. Filter the table, and the chart follows. Drag a field in the chart, and the table follows. This is what makes interactive dashboards possible.

**Before you start:** finish lesson 4.3.

![The same chart before and after tidying up](/course-img/excel/4-5-clean.svg)

## Step by step: sales by month

1. Make a pivot table: Date in Rows, grouped by **Months**; Net Sales in Values.
2. Click in it → PivotTable Analyze → **PivotChart** → **Line** → OK.
3. **Hide the grey buttons:** right-click one of them → **Hide All Field Buttons on Chart**.
4. Delete the legend. There is only one line.
5. Click the title and type what the chart **says**: `October was the best month`.
6. Right-click the axis → Format Axis → Display units: **Millions**.
7. Click the point of October **twice** → right-click → Add Data Label.

:::answer Check your work
The line starts at 0.75 million in January, has its highest point in October (1.90 million) and ends at 1.08 million in December.
:::

## Two charts, two pivot tables

A chart always shows **everything** in its pivot table. If you want sales by month in one chart and by region in another, you need two pivot tables. Copy the first one (it uses the same data in memory, so the file stays small), change the fields, and add a chart.

Keep the pivot tables on a sheet named `Analysis` and the charts on `Dashboard`. Cut a chart with **Ctrl + X** and paste it there. It stays connected.

## What does not work

Pivot charts cannot be scatter, bubble, stock, histogram, waterfall or treemap charts. If you need one of these:

1. Write `=Pivot!A4` and `=Pivot!B4` in empty cells beside the pivot table, and copy them down.
2. Make a normal chart from these cells.

Also remember: a sum by month is a **pivot** question, but a relation between two numbers of each row (such as hours and marks) is not.

## Good habits

| Do | Do not |
|---|---|
| Say the message in the title | "Sum of Net Sales by Months" |
| Start bars at 0 | Cut the axis to make differences look bigger |
| Use one colour, and a second for the important thing | A different colour for each bar |
| Sort bars by size | Keep the order of the alphabet |
| Use millions or thousands | 14,096,787.50 at the axis |

You will learn the reasons in lessons 4.7 and 4.8.

## Where this is used

A company has a screen in the hall with last month's sales. Nobody draws anything. Every night the data is refreshed, and in the morning the chart shows the new numbers.

## Guided practice

1. Make a bar chart of net sales by product, sorted, with the longest bar on top.
2. Filter the pivot table for the South. What happens to the chart?

:::answer Check your work
1: Sort the pivot table from smallest to largest, because a bar chart draws the first row at the **bottom**. Or format the axis with "Categories in reverse order". Laptop is on top. 2: The chart changes as well: Laptop 930,800, Monitor 667,575, Switch 509,980.
:::

## Independent practice

Make a column chart with quarters on the axis and the four regions as colours (Region in Columns). Then try **stacked** columns. Which one shows better how the total grows? Which one shows better which region is ahead?

:::answer Check your work
Stacked columns show the total. Columns side by side show the comparison between the regions. With more than four groups, both become hard to read.
:::

## Common mistakes

- **Field buttons left on** in a finished report.
- **One pivot table for two charts.** When you change one, the other changes too.
- **The standard title.** It repeats the axis and says nothing.
- **A line for regions.** Lines are for time. Regions have no order.

## Key takeaways

- Table and chart are one: change one, and the other follows.
- One pivot table for each chart, on a sheet of its own.
- Hide buttons, delete the legend, write a message in the title.

## Homework

Make two pivot charts from one of your lists: one over time and one by category. Tidy both up with the five steps from this lesson. Show them to somebody for five seconds and ask what they say.
--- quiz
Q easy: What happens to a pivot chart when you filter its pivot table?
+ It shows only the filtered data
- Nothing
- It is deleted
- It becomes a normal chart
> The two are always connected.
Q easy: How do you remove the grey buttons from a pivot chart?
+ Right-click a button → Hide All Field Buttons on Chart
- Delete the fields
- Change the chart type
- Refresh the table
> The fields stay in the pivot table.
Q medium: You need sales by month and sales by region in two charts. How many pivot tables do you need?
+ Two
- One
- Four
- None
> Each chart shows everything in its pivot table.
Q medium: Which chart type is **not** possible as a pivot chart?
+ Scatter
- Column
- Line
- Pie
> Build a normal chart from cells that point to the pivot table.
Q medium: Which title is best for a chart of sales by month?
+ October was the best month
- Sum of Net Sales by Months
- Chart 1
- Sales, months, 2025, all regions, net
> The title should say what the reader ought to see.
Q hard: In a bar chart the largest product is at the bottom, although the table is sorted from largest to smallest. Why?
+ A bar chart draws the first row at the bottom
- The chart is not connected
- The numbers are text
- The chart needs a legend
> Reverse the axis or the sort order.
Q medium: Where do you put the pivot tables of a dashboard?
+ On a separate sheet
- Behind the charts
- In another workbook
- In the source table
> The reader sees only the charts and the KPI cards.
Q easy tf: A line chart is a good choice for comparing four regions in one year.
+ False
> Lines suggest a course over time. Use columns or bars for categories.
=== 4.6 Slicers and Timelines
minutes: 40
obj: Filter pivot tables with slicers and timelines
obj: Connect one slicer to several pivot tables
obj: Arrange and format slicers for a dashboard
## Filters that anybody can use

The filter arrow of a pivot table is small, and nobody can see what is chosen. A **slicer** is a set of buttons. A **timeline** is a bar for dates. Your manager can use both without a lesson.

**Before you start:** finish lesson 4.5. You need two or three pivot tables from `Sales` in one file.

![One slicer controls three pivot tables](/course-img/excel/4-6-slicer.svg)

## Step by step: a slicer for the region

1. Click in a pivot table → PivotTable Analyze → **Insert Slicer** → tick **Region** and **Category** → OK.
2. Click **South**. The table and its chart show only the South.
3. Click **Computers** in the second slicer. Both filters work together.
4. For two regions, hold **Ctrl** and click the second one.
5. Click the **funnel with the red cross** in the corner to show everything again.

:::answer Check your work
South: 4,453,995 with 181 orders. South and Computers: 1,598,375 with 26 orders.
:::

A button turns grey if it has no data with the other filters. This is information too: this region has no such orders.

## A timeline for dates

PivotTable Analyze → **Insert Timeline** → Date. At the right you choose Years, Quarters, Months or Days. Drag across several months to select a period. It needs a field with real dates.

:::answer Check your work
Quarters → Q4: 4,313,593. Together with South: 1,125,853.
:::

## One slicer for everything

At first, a slicer controls only one pivot table. To connect more:

1. Click the slicer → tab **Slicer** → **Report Connections**.
2. Tick all pivot tables that should follow. Good names help: PivotTable Analyze → PivotTable Name, such as `pvMonth` and `pvRegion`.

:::warning A pivot table is missing from the list
Slicers can connect only pivot tables that use the **same data in memory**. This is the case if you made the second one by **copying** the first, or from the same Excel Table.
:::

:::tip Not everything should follow
If a chart compares the regions with each other, do not connect it to the region slicer. Otherwise only one bar is left as soon as somebody clicks. Decide for each chart.
:::

## Make them look good

- Slicer → **Columns**: 4 buttons side by side save space.
- Slicer Settings: untick **Display header** if the buttons explain themselves.
- Slicer Settings: tick **Hide items with no data**, if grey buttons disturb.
- Choose a style with your brand colour, the same for all.
- Right-click → Size and Properties → **Don't move or size with cells**, so that nothing jumps.

Slicers also work for Excel Tables: Table Design → Insert Slicer. This is a friendly filter for a normal list.

## Where this is used

The head of sales opens the monthly meeting with one dashboard and three slicers. Somebody asks about the West, about headsets, about spring. Three clicks each time. Nobody says "I will send you that later" any more.

## Guided practice

1. What did Pune sell in the category Network? Add a slicer for City.
2. Which months are weakest in the East? Use the slicer and a chart by month.

:::answer Check your work
1: 439,930. You can check it with a filter on the table `Sales` and `=SUBTOTAL(109,Sales[Net Sales])`. 2: Click East and read the chart. The first quarter is by far the weakest: 184,388 of 2,903,693.
:::

## Independent practice

Build a sheet with three pivot tables (month, region, product), one slicer for Category and one timeline. Connect both to all three. Test: choose Office and Q3. The three grand totals must be the same.

:::answer Check your work
Office in Q3: 619,680 in all three tables. If one differs, it is not connected.
:::

## Common mistakes

- **Not connected:** the slicer changes one chart, and the others show old numbers. The reader does not notice it. Always test with one click and compare the totals.
- **Too many slicers.** Three or four are enough. Nobody uses ten.
- **A slicer for 200 customers.** Use a search field or the normal filter.
- **Sending the file with a filter on.** Clear all slicers before you save.

## Key takeaways

- Slicers for words, timelines for dates.
- Report Connections joins one slicer to several pivot tables.
- Test the connections by comparing the grand totals.

## Homework

Add two slicers and, if you have dates, a timeline to your pivot tables from lesson 4.3. Let somebody who does not know Excel answer three questions with them. Note where he or she hesitated, and improve it.
--- quiz
Q easy: What is a slicer?
+ A filter with buttons
- A chart type
- A way to split cells
- A kind of formula
> It shows clearly what is chosen.
Q easy: What do you need for a timeline?
+ A field with real dates
- A field with months as text
- Two pivot tables
- A line chart
> Dates stored as text do not work.
Q medium: How do you choose two buttons in a slicer?
+ Hold Ctrl and click both
- Double-click
- Right-click the second one
- Press F4
> There is also a multi-select button at the top of the slicer.
Q medium: One slicer should control three pivot tables. Where do you set this?
+ Report Connections
- Number Format
- Value Field Settings
- Page Layout
> Tick every pivot table that should follow.
Q hard: A pivot table is missing in Report Connections. What is the likely reason?
+ It uses other data in memory
- It has no chart
- It is on another sheet
- It has too many rows
> Copy an existing pivot table to use the same data.
Q medium: Why might you **not** connect the region slicer to the chart that compares regions?
+ After a click only one bar would be left
- The chart would be deleted
- Slicers do not work with charts
- Regions cannot be filtered
> The comparison is the purpose of this chart.
Q medium: How do you test that all connections work?
+ Click one button and compare the grand totals of all tables
- Save and open the file again
- Count the slicers
- Print the sheet
> Different totals mean that one table is not connected.
Q medium tf: Slicers can also be used with a normal Excel Table.
+ True
> Table Design → Insert Slicer.
