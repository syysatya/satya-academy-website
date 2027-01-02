=== 8.1 Ranking and Top N
## Who is number one?

"Show me the five best products" sounds simple. Then the questions start: best of all products, or best in the category that I have chosen? What happens when two products sell the same? A ranking needs clear rules, and you write these rules in DAX.

**Before you start:** finish unit 7. You need iterators and `ALL`.

@pic bars | The five products with the highest sales, in rupees | *Laptop 14: {{top1}} | Tablet 10: {{top2}} | Water Purifier: {{top3}} | Office Desk: {{top4}} | Monitor 24: {{top5}}

## Rank with RANKX

```
Rank of Product =
IF (
    ISINSCOPE ( Products[Product] ),
    RANKX ( ALL ( Products[Product] ), [Total Sales],, DESC, DENSE )
)
```

`RANKX` goes through the list in the first argument, works out the measure for each entry, and looks for the place of the current one. The list decides who takes part:

| First argument | The product is compared with |
|---|---|
| `ALL ( Products[Product] )` | All products. Other filters, such as the category, stay |
| `ALLSELECTED ( Products[Product] )` | The products that the reader has chosen |
| `VALUES ( Products[Product] )` | Only itself, so everybody is number 1 |

`ISINSCOPE` keeps the total row empty. Without it the total has rank 1, which means nothing.

## Ties

Four shops sold 90, 80, 80 and 70.

| Rule | Ranks | Say |
|---|---|---|
| `SKIP` (standard) | 1, 2, 2, 4 | "Two are second, nobody is third" |
| `DENSE` | 1, 2, 2, 3 | "The next one is third" |

Neither is wrong. Write the rule into the description of the measure.

## The newer function RANK

`RANK` belongs to the window functions. You give the list and the order:

```
Rank with Window =
IF (
    ISINSCOPE ( Products[Product] ),
    RANK (
        DENSE,
        ALLSELECTED ( Products[Product] ),
        ORDERBY ( [Total Sales], DESC )
    )
)
```

`ORDERBY` can take a second column, for example the product name, to break ties. Unit 10 shows more window functions.

## Top N

`TOPN` returns a **table** with the best rows. Use it as a filter:

```
Sales of Top 5 =
CALCULATE (
    [Total Sales],
    KEEPFILTERS ( TOPN ( 5, ALL ( Products[Product] ), [Total Sales] ) )
)
```

In a card it shows {{top5sum}}. This is {{run5}} of all sales.

:::note TOPN can return more than N
If two products share the fifth place, `TOPN` returns both. Add a second order column if you need exactly five.
:::

## Step by step

1. Make a table with `Products[Product]`, `[Total Sales]` and `Rank of Product`. Laptop 14 has rank 1.
2. Put `Products[Category]` in a slicer and choose Electronics. Headphones now has rank 4. Without the slicer it has rank 11.
3. This happens because `ALL ( Products[Product] )` removes only the filter on the product. The category stays.
4. Write `Sales of Top 5`. Put it in the same table: only five rows have a number.
5. Without a measure: select the visual → **Filters** pane → `Product` → **Top N** → 5 → drag `[Total Sales]` to **By value** → **Apply filter**.

## Where this is used

Best branches of a bank, longest waiting times in hospitals, top students of a class, most delayed trains, suppliers with the most complaints.

## Guided practice

A teacher ranks 40 students by `[Average Mark]` with `RANKX ( VALUES ( Students[Name] ), [Average Mark] )`. Everybody has rank 1. Why? Repair it, so that the rank is right within the chosen class.

:::solution
In each row `VALUES` contains only the student of this row. The list has one entry, so the rank is 1. Use `ALLSELECTED ( Students[Name] )`: all students that are visible on the page take part. A slicer on the class still works, because it limits the list. If two students have the same name, rank over the student number too.
:::

## Independent practice

Rank the eight stores by `[Total Profit]`. Show the ranks for 2024 and 2025 next to each other. Which stores changed their place? Write one sentence on what a manager should ask next.

## Common mistakes

- **`VALUES` instead of `ALL` or `ALLSELECTED`.** All ranks become 1.
- **A rank in the total row.** Hide it with `ISINSCOPE`.
- **Ranking by a column with the same text twice.** Two customers called "Aarav Rao" become one. Use the key.

## Key takeaways

- The first argument of `RANKX` decides who competes.
- Choose the rule for ties and write it down.
- `TOPN` returns a table that you use as a filter.

## Homework

Solve the lab challenges **Rank the products** and **Sales of the top five**.
--- quiz
Q easy: What does the first argument of RANKX decide?
+ Which entries are compared with each other
- Which number is shown in the total row
- How many entries the visual can show
- Which colour the best entry receives
> RANKX goes through this list and finds the place of the current entry in it.
Q easy tf: TOPN returns a table, not a single number.
+ True
> It returns the best rows. Inside CALCULATE this table works as a filter.
Q medium: The values are 100, 90, 90 and 60. Which ranks does the rule SKIP give?
+ 1, 2, 2, 4
- 1, 2, 2, 3
- 1, 2, 3, 4
- 1, 1, 2, 3
> After two second places the rank 3 is left out.
Q medium: All rows of a table show rank 1. What is the most likely reason?
+ The list in RANKX is made with VALUES
- The measure has no number format
- The visual is sorted by the product name
- The rule for ties is set to DENSE
> VALUES contains only the entry of the current row, so there is nobody to compare with.
Q medium: A rank uses `ALL ( Products[Product] )`, and a slicer shows one category. Who is compared?
+ The products of the chosen category
- All products of the company
- Only the product of the current row
- The categories with each other
> ALL removes only the filter on the column Product. The filter on Category stays.
Q medium: What does ISINSCOPE do in a ranking measure?
+ It keeps the total row empty
- It breaks ties by the name
- It sorts the visual by rank
- It limits the list to five rows
> In the total no single product is in scope, so the measure returns an empty result.
Q hard: TOPN with 5 returns six products. What is the reason?
+ Two products share the fifth place
- The total row is counted as a product
- One product has no category
- The slicer adds the last chosen product
> TOPN keeps all rows that are equal at the border. A second order column breaks the tie.
Q hard: "Sales of Top 5" is written without KEEPFILTERS and shown by product. What do the rows show?
+ The same sum of the top five in each row
- Only the five best rows with their own sales
- The rank of each product from 1 to 5
- An error, because TOPN needs a card
> The table of TOPN replaces the filter of the row, so each row shows the sum of the five.
=== 8.2 Pareto and ABC Analysis
## Few products, most of the money

In many companies a small part of the products brings most of the sales. This idea is called the **Pareto principle**, often "80 to 20". It is a rule of thumb, not a law. Your data shows how strong it really is. An **ABC analysis** then puts each product into a class, so that the team knows where to look first.

**Before you start:** finish lesson 8.1.

@pic cards | The three classes of our 20 products | *A, {{nA}} products: {{abcpA}} of sales, never out of stock | B, {{nB}} products: {{abcpB}} of sales, check every month | C, {{nC}} products: {{abcpC}} of sales, keep it simple

## The running share

Sort the products from large to small and add them up step by step:

| Product | Sales | Running share |
|---|---|---|
| Laptop 14 | {{top1}} | {{run1}} |
| Tablet 10 | {{top2}} | {{run2}} |
| Water Purifier | {{top3}} | {{run3}} |
| Office Desk | {{top4}} | {{run4}} |
| Monitor 24 | {{top5}} | {{run5}} |

The running share of a product is the sales of **all products that are at least as strong**, divided by the sales of all products:

```
Running Share =
VAR ThisSales = [Total Sales]
VAR Stronger =
    FILTER ( ALLSELECTED ( Products[Product] ), [Total Sales] >= ThisSales )
RETURN
    DIVIDE (
        SUMX ( Stronger, [Total Sales] ),
        CALCULATE ( [Total Sales], ALLSELECTED ( Products[Product] ) )
    )
```

`ThisSales` is stored **before** the filter goes through the list. Inside `FILTER`, `[Total Sales]` belongs to the product that is being tested.

## Classes

A usual rule: class A up to 80% running share, class B up to 95%, class C the rest. As a calculated column in `Products`:

```
ABC Class =
VAR ThisSales = [Total Sales]
VAR Stronger = FILTER ( Products, [Total Sales] >= ThisSales )
VAR Share =
    DIVIDE ( SUMX ( Stronger, [Total Sales] ), SUMX ( Products, [Total Sales] ) )
RETURN
    SWITCH ( TRUE (), Share <= 0.8, "A", Share <= 0.95, "B", "C" )
```

| Class | Products | Sales | Share |
|---|---|---|---|
| A | {{nA}} | {{abcA}} | {{abcpA}} |
| B | {{nB}} | {{abcB}} | {{abcpB}} |
| C | {{nC}} | {{abcC}} | {{abcpC}} |

The ninth product takes the running share from {{run8}} to {{run9}}. With our rule it is in class B. Another team may say: the product that **crosses** the 80% still belongs to A. Agree on one rule.

:::warning Column or measure?
The column is worked out at refresh. It can be used in a slicer, but it does not change when the reader chooses a year or a region. A measure follows the reader, but it cannot be a slicer or an axis.
:::

## Step by step: the Pareto chart

1. Insert a **Line and clustered column chart**.
2. **X-axis**: `Products[Product]`. **Column y-axis**: `[Total Sales]`. **Line y-axis**: `[Running Share]`.
3. Open **More options** (three points) → **Sort axis** → `Total Sales` → **Sort descending**.
4. Give `[Running Share]` the percent format. Set the secondary axis from 0 to 1.
5. Add a constant line at 0.8 for the secondary axis, if your version offers it. Otherwise write a measure `Limit = 0.8` and add it as a second line.
6. Write the column `ABC Class` and show sales and number of products by class. Compare with the table above.

## Where this is used

Stock rules in a pharmacy, service levels for customers, the few causes behind most complaints, the few machines behind most breakdowns.

## Guided practice

A hospital counts 1,000 complaints: waiting time 520, food 210, parking 120, noise 90, other 60. Work out the running share and say which causes the team should work on first.

:::solution
Waiting time 52%, food 73%, parking 85%, noise 94%, other 100%. Two causes bring 73% of all complaints. Start with waiting time: it alone is more than half. But also ask how serious a complaint is. A rare complaint about a wrong medicine is more important than parking.
:::

## Independent practice

Do an ABC analysis of the customers instead of the products. Use `Customers[CustomerID]`, not the name. How many customers are in class A? Is the 80 to 20 rule true here?

## Common mistakes

- **Sorting the chart by name.** The line then goes up and down.
- **Dropping class C at once.** A cheap pen set may bring the customer into the shop.
- **Classes by sales only.** A class by profit can look different.

## Key takeaways

- Running share = all stronger entries divided by all entries.
- Store the value of the current entry in a variable first.
- The limits 80% and 95% are an agreement, not a law.

## Homework

Solve the lab challenges **Running share for a Pareto chart** and **How many products make 80%?**, and begin with the first page of Assignment 8.
--- quiz
Q easy: What does the running share of a product contain?
+ The sales of this product and of all stronger products
- The sales of this product in all earlier months
- The sales of all products of the same category
- The sales of this product and of all weaker products
> The products are sorted from large to small and added step by step.
Q easy tf: The Pareto principle says that in every company exactly 20% of the products bring 80% of the sales.
+ False
> It is a rule of thumb. Your own data shows the real relation.
Q medium: Why is the sales of the current product stored in a variable before FILTER?
+ Inside FILTER the measure belongs to the tested product
- FILTER can only work with variables and texts
- The variable makes the chart sort from large to small
- Without a variable the result is always a text
> The variable keeps the value of the current row while the list is tested.
Q medium: Readers want to choose "A", "B" or "C" in a slicer. What do you need?
+ A column with the class of each product
- A measure that returns the class as a text
- A card with the number of products
- A line chart with a constant line
> A slicer needs a column. A measure cannot be used there.
Q medium: The sales are 50, 30, 15 and 5. What is the running share of the second product?
+ 80%
- 30%
- 50%
- 95%
> 50 and 30 are 80 of 100.
Q medium: The line of a Pareto chart goes up and down. What is the most likely reason?
+ The chart is not sorted by sales
- The secondary axis begins at 0
- The line has a percent format
- There are more than ten products
> The running share only grows when the products are sorted from large to small.
Q hard: A class column says "A". The reader chooses a region where this product sold nothing. What does the column show?
+ Still "A", because columns do not follow the slicer
- "C", because the product has no sales there
- An empty value, because the region has no row
- "B", because the class is worked out again
> The column was worked out at refresh over all regions. Use a measure if the class must follow the reader.
Q hard: Two products have exactly the same sales. What does `[Total Sales] >= ThisSales` do with them?
+ Both get the same running share, which includes both
- Only the first one in the alphabet is counted
- Both are left out of the running share
- The second one gets a lower share than the first
> Each of the two is "at least as strong" as the other, so both are added for both.
=== 8.3 New, Returning and Lost Customers
## The same sales, two different stories

Two shops sell for the same amount. The first one has loyal customers. The second one loses many customers and finds new ones with expensive advertising. The sales figure hides this. Customer groups show it.

**Before you start:** finish lessons 7.5 and 8.1.

@pic flow | How the customers moved from 2024 to 2025 | Buyers 2024: {{buy24}} customers | Lost: {{lost25}} did not buy in 2025 | *Returning: {{ret25}} bought again | New: {{new25}} bought for the first time | Buyers 2025: {{buy25}} customers

## First the words, then the DAX

| Group | Definition in this lesson |
|---|---|
| **New** | The first order ever is in the chosen period |
| **Returning** | Bought in the period, and also at some time before it |
| **Lost** | Bought in the same period one year earlier, but not now |

Other definitions are possible. For a supermarket a customer is "lost" after 60 days, for a car dealer after five years. Agree on the words with the business team and write them into the measure descriptions.

:::warning The data has a beginning
In 2024 every customer looks new, because our data starts on 1 January 2024. Do not show the first year as "126 new customers".
:::

## Returning customers

```
Returning Customers =
VAR PeriodStart = MIN ( 'Date'[Date] )
RETURN
    COUNTROWS (
        FILTER (
            VALUES ( Sales[CustomerID] ),
            CALCULATE ( MIN ( Sales[OrderDate] ), REMOVEFILTERS ( 'Date' ) )
                < PeriodStart
        )
    )
```

Read it from the inside. `VALUES` gives the customers who bought in the period. For each one `CALCULATE` finds the first order of all time. `REMOVEFILTERS ( 'Date' )` lets it look back. The customer stays in the list if this first order was before the period.

For **new** customers the comparison is the other way: `>= PeriodStart`. This is a lab challenge.

## Lost customers

Sets make this easy. `EXCEPT` returns the rows of the first list that are not in the second list:

```
Lost Customers =
VAR BuyersNow = VALUES ( Sales[CustomerID] )
VAR BuyersBefore =
    CALCULATETABLE (
        VALUES ( Sales[CustomerID] ),
        SAMEPERIODLASTYEAR ( 'Date'[Date] )
    )
RETURN
    COUNTROWS ( EXCEPT ( BuyersBefore, BuyersNow ) )
```

For 2025 the result is {{lost25}}. These customers bought for {{lostsales24}} in 2024. This is the list for the sales team.

## Sales of a group

Put the list into `CALCULATE` instead of counting it:

```
Sales to Returning =
VAR PeriodStart = MIN ( 'Date'[Date] )
VAR Returning =
    FILTER (
        VALUES ( Sales[CustomerID] ),
        CALCULATE ( MIN ( Sales[OrderDate] ), REMOVEFILTERS ( 'Date' ) )
            < PeriodStart
    )
RETURN
    CALCULATE ( [Total Sales], Returning )
```

In 2025 returning customers bought for {{retsales25}} and new ones for {{newsales25}}, which is {{newshare25}} of the sales.

## Step by step

1. Make a table with `'Date'[Year]` and the three counting measures. Look at the row 2025.
2. Check it: returning + new = {{ret25}} + {{new25}} = {{buy25}}, the number of buyers in 2025.
3. Check again: {{buy24}} buyers of 2024 minus {{lost25}} lost = {{ret25}}.
4. Now use `'Date'[Quarter]` for 2025. New customers by quarter: {{newq1}}, {{newq2}}, {{newq3}} and {{newq4}}. The sum is right, because each customer has only one first order.
5. Lost customers by quarter are different: somebody who buys only once a year looks "lost" in three quarters. Use this measure for years only.

## Where this is used

Bank accounts without movement, students who come back for a second course, blood donors, app users, members of a gym.

## Guided practice

A dental clinic asks for "lost patients". Patients should come every 6 months, many come after 8 or 9. Which definition do you suggest, and why is "no visit this month" wrong?

:::solution
Suggest "no visit in the last 12 months". This gives patients some time after the 6 months. "No visit this month" would call nearly everybody lost, because most patients come only once or twice a year. The time in the definition must be longer than the normal time between two visits.
:::

## Independent practice

Write `Quiet Customers`: customers who bought at some time, but not in the last 90 days before the last visible date. For all data the result is {{quiet90}}. Hint: find the last order of each customer and compare it with the last day minus 90.

## Common mistakes

- **No written definition.** Two reports then show two numbers, and both teams are sure.
- **Adding customers over periods.** A returning customer is counted in each quarter.
- **Forgetting the beginning of the data.**

## Key takeaways

- Define the groups in words first.
- `REMOVEFILTERS ( 'Date' )` lets you look at the whole history.
- `EXCEPT` and `INTERSECT` compare two lists of customers.

## Homework

Solve the lab challenges **New customers** and **Customer retention**. Then build the second page of Assignment 8.
--- quiz
Q easy: What should you do first when somebody asks for "lost customers"?
+ Agree on a written definition
- Delete customers without an order
- Write the measure with EXCEPT
- Ask for a larger dataset
> After how long is a customer lost? The answer depends on the business.
Q easy: What does EXCEPT return?
+ The rows of the first list that are not in the second
- The rows that are in both lists
- The rows of both lists without duplicates
- The rows of the second list that are not in the first
> The order of the two lists matters.
Q medium: Why does the measure for returning customers use `REMOVEFILTERS ( 'Date' )`?
+ To find the first order in the whole history
- To show the result in each year
- To make the list of customers shorter
- To count customers without any order
> Without it the measure sees only the orders of the chosen period.
Q medium tf: New customers by quarter can be added up to the new customers of the year.
+ True
> Each customer has only one first order, so nobody is counted twice.
Q medium: A shop had 200 buyers last year and 210 this year. 150 bought in both years. How many were lost?
+ 50
- 60
- 10
- 150
> 200 buyers of last year minus 150 who came back.
Q medium: Your data starts in January 2024. What is wrong with "new customers in 2024"?
+ Older customers look new, because their history is missing
- The year 2024 has one day more than other years
- New customers can only be counted by month
- The measure returns an empty result for the first year
> The first order in the data is not always the first order in real life.
Q hard: Lost customers are shown by month, with last year's same month as comparison. Nearly everybody is lost. Why?
+ Most customers do not buy in the same month each year
- EXCEPT works only with lists of products
- SAMEPERIODLASTYEAR cannot go back from a month
- The customer key is stored as a number
> The period must be longer than the usual time between two purchases.
Q hard: Returning customers in Q1 are 80 and in Q2 are 85. What can you say about the first half of the year?
+ At least 85 customers bought, the exact number is not known
- Exactly 165 returning customers bought
- Exactly 5 customers are new in Q2
- At most 85 customers bought in both quarters together
> Many customers buy in both quarters. Work the number out again for the half year.
=== 8.4 Budget Against Actual
## Are we on the way?

A sales figure alone says little. Is 97 lakh good or bad? You need a goal next to it. Targets usually come from another team, in another file, and in less detail than the sales. This lesson joins both correctly.

**Before you start:** finish lessons 4.1 (grain) and 7.6.

@pic bars | Target reached in 2025 by region, in percent | East: {{ach_east}} | *North: {{ach_north}} | South: {{ach_south}} | West: {{ach_west}}

## Two tables with different grain

| Table | One row is | Knows |
|---|---|---|
| `Sales` | One product in one order | Day, store, customer, product |
| `Targets` | One region in one month | Month and region only |

The month is easy: `'Date'[Date]` is related to `Targets[MonthStart]`. The region is a problem. `Stores[Region]` has each region several times, so it cannot be the "one" side of a relationship. When you show `SUM ( Targets[Target] )` by `Stores[Region]`, every row shows the target of the whole company.

## TREATAS: a relationship inside a measure

`TREATAS` takes a list of values and uses it **as if** it came from another column:

```
Sales Target =
CALCULATE (
    SUM ( Targets[Target] ),
    TREATAS ( VALUES ( Stores[Region] ), Targets[Region] )
)
```

Read: "Take the regions that are visible in `Stores`. Use them as a filter on `Targets[Region]`."

Then the comparison is simple:

```
Target Reached =
DIVIDE ( [Total Sales], [Sales Target] )
```

```
Gap to Target =
[Total Sales] - [Sales Target]
```

| Region, 2025 | Sales | Target | Reached |
|---|---|---|---|
| East | {{east25}} | {{aim_east}} | {{ach_east}} |
| North | {{north25}} | {{aim_north}} | {{ach_north}} |
| South | {{south25}} | {{aim_south}} | {{ach_south}} |
| West | {{west25}} | {{aim_west}} | {{ach_west}} |
| Total | {{sales25}} | {{aim25}} | {{ach25}} |

The company reached its target, but North and South did not. The total hides them.

## Do not show a target that does not exist

There is no target for a product or a single store. In a table by store, `[Sales Target]` shows the target of the **region** in each row. Readers will compare wrong numbers. It is better to show nothing:

```
Sales Target Safe =
IF (
    NOT ISCROSSFILTERED ( Products[Product] )
        && NOT ISFILTERED ( Stores[Store] ),
    [Sales Target]
)
```

The same is true for time. The target of a month sits on its first day. In a table by day, only the first day has a target.

:::tip The other way: a small region table
In a model for many reports, make a dimension `Regions` with one row for each region and relate it to `Stores` and `Targets`. Then you do not need `TREATAS`. Use `TREATAS` when you cannot change the model.
:::

## Step by step

1. Write `Sales Target`, `Target Reached` and `Gap to Target`. Format the second one as a percentage.
2. Make a matrix: `Stores[Region]` in the rows. Add the three measures and a slicer for the year. Choose 2025 and compare with the table above.
3. Replace `[Sales Target]` by `SUM ( Targets[Target] )` for a moment. All regions show {{aim25}}.
4. Select the visual → **Format** → **Cell elements** → **Background color** for `Target Reached` → **fx** → rules: below 0.9 one colour, from 0.9 to 1 a second, above 1 no colour.
5. Add `Products[Category]` to the rows and use `Sales Target Safe`. The target is empty below the region.

## Where this is used

Budgets of departments, planned and real hours of a project, admission targets of a college, planned and real beds of a hospital.

## Guided practice

The cost budget of a school is given by **year and department**. The bills are by **day, department and supplier**. Readers ask for "budget by month". What do you answer?

:::solution
The budget has no months. Three honest ways: show the budget only by year; ask the finance team for a monthly plan; or divide the year by 12 and say clearly that this is an assumption. Dividing by 12 is often wrong for a school, because books are bought in one month and nothing in the holidays.
:::

## Independent practice

Which months of 2025 did region North miss? Make a column chart with `Gap to Target` by month. North missed the year by {{gap_north}}. Write three sentences for the regional manager: fact, size, question.

## Common mistakes

- **Joining `Targets` to `Sales` directly.** Two fact tables meet through shared dimensions.
- **Averaging percentages.** Work out the total as sales divided by target, not as the mean of the regions.
- **Showing a target on a level that has none.**

## Key takeaways

- Compare tables only on the level that both know.
- `TREATAS` moves a filter without a relationship.
- Hide the target where it has no meaning.

## Homework

Solve the lab challenges **Targets without a relationship** and **Did the regions reach their targets?**.
--- quiz
Q easy: What does TREATAS do?
+ It uses a list of values as a filter on another column
- It changes the data type of a column
- It copies a table into another model
- It creates a permanent relationship in the model
> The filter moves only inside the measure. The model does not change.
Q easy: Sales are 90 and the target is 120. How much of the target is reached?
+ 75%
- 133%
- 30%
- 90%
> 90 divided by 120 is 0.75.
Q medium: Targets exist for region and month. On which level can you compare fairly?
+ Region and quarter
- Product and month
- Store and month
- Region and day
> Months can be added up to quarters. There is no target for products, stores or days.
Q medium: Without TREATAS the same target stands in each region row. Why?
+ The filter on the region does not reach the table Targets
- The targets are stored as texts
- The regions in both tables have different names
- The measure SUM ignores all filters
> There is no relationship between Stores and Targets, so the target of all regions is shown.
Q medium tf: The percentage of the company is the average of the percentages of its regions.
+ False
> Regions have different sizes. Divide the total sales by the total target.
Q medium: Why can `Stores[Region]` not be the "one" side of a relationship to Targets?
+ Each region appears in several rows of Stores
- The column contains texts and not numbers
- Stores already has a relationship to Sales
- Targets has fewer rows than Stores
> The one side needs unique values. A small table with one row for each region would work.
Q hard: A table shows sales and target by store, and the target is the same for all stores of a region. What is best?
+ Leave the target empty on store level
- Divide the target by the number of stores without a note
- Add the targets of all rows in the total
- Remove the column with the store names from the model
> There is no target for a store. An empty cell is honest, a repeated value misleads the reader.
Q hard: The target of a month is stored on its first day. A reader filters 10 to 20 March. What does the target show?
+ Nothing, because 1 March is not in the filter
- The full target of March
- One third of the target of March
- The target of April
> The relationship finds only the day on which the target is stored. Show targets for whole months.
=== 8.5 Semi-Additive Measures
## Never add up your bank balance

On Monday you have ₹5,000 in the bank, on Tuesday ₹5,000, on Wednesday ₹5,000. Do you have ₹15,000? Of course not. But a normal `SUM` says so. Balances, stock and the number of employees can be added over shops, but **not over time**. Such numbers are called **semi-additive**.

**Before you start:** finish lesson 7.3.

@pic cards | Three kinds of numbers | Additive: sales and pieces, add over everything | *Semi-additive: stock and balances, add over shops but not over days | Non-additive: margins and averages, work out again on each level

## A stock table for practice

Our dataset has no stock. Make a small table yourself: **Modeling** → **New table**.

```
Stock =
DATATABLE (
    "Date", DATETIME, "Product", STRING, "Pieces", INTEGER,
    {
        { "2025-10-31", "Laptop 14", 40 }, { "2025-10-31", "Desk Lamp", 120 },
        { "2025-11-30", "Laptop 14", 25 }, { "2025-11-30", "Desk Lamp", 90 },
        { "2025-12-31", "Laptop 14", 30 }, { "2025-12-30", "Desk Lamp", 60 }
    }
)
```

Connect `'Date'[Date]` with `Stock[Date]` (one to many). Look at the last line: in December the lamps were counted one day earlier.

## Three ways to take the last value

```
Stock Last Day =
CALCULATE ( SUM ( Stock[Pieces] ), LASTDATE ( 'Date'[Date] ) )
```

This takes the last **calendar** day. For December it shows 30. The lamps are missing, because nobody counted them on 31 December.

```
Stock Last Count =
VAR LastCount = MAX ( Stock[Date] )
RETURN
    CALCULATE ( SUM ( Stock[Pieces] ), 'Date'[Date] = LastCount )
```

This takes the last day **with data**. It helps when the calendar goes on after the last count. For December it is still 30, because the last count of any product is 31 December.

```
Stock per Product =
SUMX (
    VALUES ( Stock[Product] ),
    VAR LastCount = CALCULATE ( MAX ( Stock[Date] ) )
    RETURN
        CALCULATE ( SUM ( Stock[Pieces] ), 'Date'[Date] = LastCount )
)
```

Now each product finds its own last day: 30 + 60 = 90. For the whole year it is also 90.

:::note Which one is right?
Ask how the numbers are counted. If everything is counted every evening, the first way is enough. If products are counted on different days, you need the third.
:::

## Balances from events

Often there is no stock table, only events. Then work the balance out. How many order lines were ordered but not yet shipped at the end of each month?

```
Open Lines =
VAR LastDay = MAX ( 'Date'[Date] )
RETURN
    CALCULATE (
        COUNTROWS ( Sales ),
        REMOVEFILTERS ( 'Date' ),
        Sales[OrderDate] <= LastDay,
        FILTER (
            ALL ( Sales[ShipDate] ),
            ISBLANK ( Sales[ShipDate] ) || Sales[ShipDate] > LastDay
        )
    )
```

| End of | Open lines |
|---|---|
| October 2025 | {{open_oct}} |
| November 2025 | {{open_nov}} |
| December 2025 | {{open_dec}} |
| Quarter 4 | {{open_dec}}, not {{open_sum}} |

The quarter shows the state on its last day. This is what "open at the end of the quarter" means.

## Step by step

1. Make the table `Stock` and the relationship.
2. Put `'Date'[YearMonth]` and `SUM ( Stock[Pieces] )` in a table. Filter the year 2025. The total is 365, a number without meaning.
3. Add the three measures. Explain the difference in December.
4. Write `Open Lines` and show it by month for 2025. Compare with the table above.
5. Show `Open Lines` by region. Over regions you **can** add: the sum of the regions is the total.

## Where this is used

Bank balances, beds in use, students enrolled, employees, open tickets, water level of a tank.

## Guided practice

A college counts its students on the 1st of each month: 800 in June, 1,000 in July, 1,000 in August. A report shows 2,800 students for the quarter. Give two better numbers and say when you would use each.

:::solution
The last value, 1,000: it answers "how many students do we have now?". The average, about 933: it answers "how many students did we care for in this time?", for example to plan the canteen. 2,800 is the number of monthly counts, not the number of students.
:::

## Independent practice

Write `Average Open Lines`: the average of `[Open Lines]` at the end of each month. Use `AVERAGEX` over `VALUES ( 'Date'[YearMonth] )`. For quarter 4 of 2025 you get {{open_sum}} divided by 3. When is this more useful than the last value?

## Common mistakes

- **`SUM` over days for a state.** Ask: would it make sense to add Monday and Tuesday?
- **The last day without data.** The card is empty, although there is stock.
- **The opening value forgotten.** A balance from events is only right if all earlier events are in the model.

## Key takeaways

- States are added over things, not over time.
- Choose: last calendar day, last day with data, or last day for each product.
- A balance can be worked out from events.

## Homework

Write down three additive, three semi-additive and three non-additive numbers from your own life or college. Then bring all measures of this unit into the file for Assignment 8.
--- quiz
Q easy: Which number is semi-additive?
+ The stock at the end of the day
- The sales amount of a line
- The profit margin of a shop
- The number of pieces sold
> Stock can be added over shops, but not over days.
Q easy tf: The balances of two different bank accounts on the same day can be added.
+ True
> Over accounts you can add. Only over time it makes no sense.
Q medium: A shop has 20 pieces on Monday, 15 on Tuesday and 18 on Wednesday. What is the stock of these three days?
+ 18, the value of the last day
- 53, the sum of the three days
- 20, the value of the first day
- 15, the smallest value
> For a state you normally report the last value of the period.
Q medium: LASTDATE over the calendar gives an empty card in the current month. What is the usual reason?
+ The calendar goes on after the last day with data
- The stock table contains whole numbers only
- The measure is formatted as a date
- The month has more than 30 days
> The last calendar day is in the future. Take the last day with data.
Q medium: Products are counted on different days. Which measure shows the full stock?
+ One that finds the last count for each product
- One that takes the last calendar day for all
- One that adds all counts of the month
- One that takes the first count of the month
> SUMX over the products lets each product use its own last day.
Q medium: "Open Lines" shows 45, 36 and 42 for three months. What should the quarter show?
+ 42
- 123
- 45
- 41
> The state at the end of the quarter is the state at the end of its last month.
Q hard: Why does "Open Lines" remove the filter from the date table?
+ Orders from earlier months can still be open
- Orders without a shipping date have no order date
- The date table has no relationship to Sales
- The measure must show the same value in each month
> In December an order from November may still wait. The month filter would hide it.
Q hard: A model contains events from 2024 on, but the shop opened in 2015. What is wrong with a stock worked out from these events?
+ The stock at the beginning of 2024 is missing
- The events of 2024 are counted twice
- The stock can only be shown by year
- The result is always larger than the real stock
> Add an opening balance. Without it each later value is wrong by the same amount.
=== 8.6 Mid-Course Review and Assessment
## Halfway: show what you can do

You have finished half of the course. You can connect, clean, model and calculate. The mid-course assessment does not ask for tricks. It asks for a clean model, right numbers and clear answers in 120 minutes. This lesson helps you to prepare.

**Before you start:** finish units 1 to 7 and lessons 8.1 to 8.5.

@pic steps | A plan for the 120 minutes | Read everything: 10 minutes, mark the words that need a definition | Part A, short questions: 30 minutes, skip what you do not know and come back | *Model: 25 minutes, star schema, date table, relationships | Measures: 35 minutes, base measures first, then the rest | Check and explain: 20 minutes, compare totals, name the measures, save

## What you should be able to do

| Unit | Ask yourself |
|---|---|
| 1 | Can I explain which engine works during refresh and which during a click? |
| 2 | Can I load a folder of files and a database view? |
| 3 | Can I find rows with errors before they reach the model? |
| 4 | Can I say the grain of each table in one sentence? |
| 5 | Can I solve a many-to-many situation with a bridge table? |
| 6 | Can I say why a total is not the average of the rows? |
| 7 | Can I predict the filter context of any cell? |
| 8 | Can I rank, group customers and compare with a target? |

Answer each line with "yes", "nearly" or "no". Repeat the lessons with "no" first.

## Step by step: the order of work

1. **Look at the data before you load it.** Which table holds events, which tables describe things?
2. **Set the types** in Power Query. Dates and decimal numbers cause most errors.
3. **Build the star.** One to many, single direction, one marked date table.
4. **Compare the row number** of each table with the source.
5. **Write base measures** and check one total by hand or in Excel.
6. **Write the other measures** from the base measures. Test each one in a small table.
7. **Answer in words.** One sentence for each question: number, period, meaning.

:::tip When you are stuck
Put the measure in a table with the columns that it uses. Remove one filter after the other until the number is right. The last filter that you removed is the problem.
:::

## A sample case

The manager for **South and West** asks for a page about 2025. Work with the course dataset and a clock: 35 minutes.

1. Sales of both regions together in 2025.
2. Number of orders.
3. Target and percentage reached.
4. Growth against 2024.
5. Sales of the three best products of these regions.
6. Customers who bought in South or West for the first time in 2025.

## Where this is used

Companies often give a small case like this in job interviews: a file, one or two hours, a few questions. They look at the way you work, not only at the result.

## Guided practice

Compare your results of the sample case. If a number is different, find the reason before you read on.

:::solution
1. {{sw_sales}}
2. {{sw_orders}} orders
3. Target {{sw_aim}}, reached {{sw_ach}}
4. Growth {{sw_growth}}
5. {{sw_top3}}
6. {{sw_new}} customers. "First time" here means the first order in these two regions. Somebody who bought in Delhi before is counted too.

Usual reasons for other numbers: no filter on the region in the target (use `TREATAS`), lines counted instead of orders, or a top three for the whole company.
:::

## Independent practice

Choose another pair of regions and change question 5 to customers instead of products. Give the case to a classmate, and solve the one that he or she made for you. Compare the numbers and talk about the differences.

## Common mistakes

- **Starting with the visuals.** Nice pages with wrong numbers bring few marks.
- **No time for the check.** Keep the last 20 minutes free.
- **One very long measure.** Use variables and small steps. Parts of it can then still be right.
- **Measures called "Measure 7".** Names are part of the work.

## Key takeaways

- Model first, base measures second, everything else after that.
- Check one number by hand before you build on it.
- Say what a word means when it can be understood in two ways.

## Homework

Hand in Assignment 8. Then do the **Mid-course assessment** at the time that your teacher gives you. It covers units 1 to 8 and takes 120 minutes.
--- quiz
Q easy: What do you build first in a practical case?
+ The model with its relationships
- The colours of the report page
- The longest measure
- The title and the buttons
> All measures depend on the model. Wrong relationships make all numbers wrong.
Q easy tf: A measure that shows the right grand total is also right in every row.
+ False
> Test it in a table with several rows and with different filters.
Q medium: A table of orders has 12,000 rows in the source and 11,400 in the model. What do you do first?
+ Look for the step that removed 600 rows
- Multiply all totals by 12,000 / 11,400
- Hide the table and go on with the measures
- Change the relationship to both directions
> A filter, a merge or removed errors can be the reason. Find it before you calculate.
Q medium: A new dataset has customers, products, bills and bill lines. Which table is the best fact table for sales by product?
+ The bill lines
- The customers
- The products
- The bills
> Only the lines know which product was sold and how many pieces.
Q medium: You have 15 minutes left and one measure is wrong. What is the best plan?
+ Test its steps in a small table and note what you find
- Delete the model and build it again
- Add more visuals, so that the error is not seen
- Type the expected number into a card
> A clear note about a problem is better than a hidden error.
Q medium: A question says "active customers", without a definition. What do you do in an assessment?
+ Write down your definition and use it
- Leave the question out
- Count all rows of the customer table
- Use a different definition in each visual
> A written assumption can be checked and discussed.
Q hard: Sales by region are right, the target shows the company total in each row, and the percentage is far too low. Where is the error?
+ The region filter does not reach the target table
- The sales measure uses the wrong price column
- The percentage has too few decimal places
- The date table is not sorted by month
> The lower number of the division is too large, because all targets are added. Use TREATAS or a shared dimension.
Q hard: The number of customers by product adds up to 900, the total says 140. Which answer is right?
+ Both are right, because customers buy several products
- The total is wrong and must be replaced by 900
- The rows are wrong, because they must add up to 140
- The relationship between products and sales is missing
> A distinct count is worked out again in the total. Each customer counts once there.
