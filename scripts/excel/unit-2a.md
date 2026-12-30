=== 2.1 Understanding Formula Syntax
minutes: 40
obj: Read a function's help text and tell required from optional arguments
obj: Write text, numbers, comparisons and cell references correctly inside a formula
obj: Find and correct the usual syntax mistakes
## Formulas have grammar

"Dog the runs" uses English words, but it isn't a sentence. Formulas are the same: the right parts in the wrong order give an error. The grammar is small. Once you know it, you can use a function you have never seen before.

**Before you start:** finish Unit 1. Download the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx) and open the sheet **2.1 Syntax**.

![The parts of an IF function](/course-img/excel/2-1-syntax.svg)

## The five rules

1. A formula starts with `=`.
2. A function name is followed directly by an opening bracket: `=SUM(`.
3. Arguments are separated by commas, in a fixed order.
4. Every opening bracket has a closing one.
5. **Text goes in double quotes.** Numbers, cell addresses and function names do not.

| Kind of value | Right | Wrong |
|---|---|---|
| Text | `"High"` | `High` |
| Number | `100` | `"100"` |
| Per cent | `10%` or `0.1` | `"10%"` |
| Cell | `A2` | `"A2"` |
| Range | `A2:A6` | `A2-A6` |
| Nothing | `""` | |

:::warning Do not type commas into numbers
In `=IF(A2>1,000,"High","Low")` Excel reads the comma as the end of an argument. Write `1000`.
:::

## Let Excel show you the order

Type `=ROUND(` and Excel shows `ROUND(number, num_digits)`. The argument you are typing is bold. An argument in square brackets, as in `VLOOKUP(…, [range_lookup])`, is **optional**. Do not type the square brackets.

## Comparisons

A comparison gives `TRUE` or `FALSE`. You will need it in every `IF`.

| Sign | Meaning | With 120 in `A2` |
|---|---|---|
| `=` | equal to | `=A2=120` is TRUE |
| `<>` | not equal to | `=A2<>120` is FALSE |
| `>` `<` | greater, less | `=A2>100` is TRUE |
| `>=` `<=` | or equal to | `=A2>=120` is TRUE |

Text is compared without looking at capitals, so `="hyd"="HYD"` is TRUE. The sign `&` joins text: `="Total: "&A2` gives `Total: 120`.

## Step by step: repair six formulas

Column A holds 120, 80, 200, 50 and 150. Column E shows six formulas with one mistake each.

1. Read `E2`: `=SUM(A2:A6`. What is missing?
2. Type the correct formula in `F2`. You get 600.
3. Go on to `E7`. Name the broken rule before you correct it.

:::answer All six corrections
| With a mistake | Correct | Result | Reason |
|---|---|---|---|
| `=SUM(A2:A6` | `=SUM(A2:A6)` | 600 | Bracket missing |
| `=SUMM(A2:A6)` | `=SUM(A2:A6)` | 600 | Name misspelt: `#NAME?` |
| `=AVERAGE(A2-A6)` | `=AVERAGE(A2:A6)` | 120 | `-` subtracts, `:` makes a range |
| `=IF(A2>100,High,Low)` | `=IF(A2>100,"High","Low")` | High | Text needs quotes |
| `=ROUND(A2/7)` | `=ROUND(A2/7,2)` | 17.14 | Second argument missing |
| `=MAX A2:A6` | `=MAX(A2:A6)` | 200 | Brackets missing |
:::

The third one is dangerous. It shows no error: `A2-A6` is −30, and the average of one number is −30. A wrong result without an error is worse than an error.

## Where this is used

A new analyst inherits a report with a formula nobody understands. She clicks each function name in the formula bar and reads the help text below it. After five minutes she knows what every argument does, without any documentation.

## Guided practice

1. What does `=A2>A3` show?
2. Write a formula that shows `Sales: 600`, using the sum of `A2:A6`.
3. Type `=ROUND(1234.567,-2)`. What does a negative second argument do?

:::answer Check your work
1: `TRUE`, because 120 > 80. 2: `="Sales: "&SUM(A2:A6)`. 3: 1200. It rounds to hundreds.
:::

## Independent practice

Type `=PMT(` and read the help text. Which arguments are optional? Then find the monthly payment for a loan of 500,000 at 9% a year for 5 years.

:::answer Check your work
`fv` and `type` are optional. `=PMT(9%/12,5*12,-500000)` = 10,379.18. The rate and the number of payments must both be monthly.
:::

## Common mistakes

- **Curly quotes** copied from Word or a website. Excel needs straight ones: `"`.
- **Quotes around a cell address:** `="A2"` shows the text A2.
- **A missing comma** between two arguments.
- **Accepting Excel's correction without reading it.** The suggestion may not be what you meant.

## Key takeaways

- Name, bracket, arguments in order, bracket.
- Text in quotes; numbers and addresses without.
- Arguments in square brackets are optional.
- A formula without an error can still be wrong. Test it with a case you know.

## Homework

Choose three functions you don't know from the **Formulas** tab. For each, write down its name, its arguments, which of them are optional, and one working example.
--- quiz
Q easy: Which formula writes the word High correctly?
+ `=IF(A2>100,"High","Low")`
- `=IF(A2>100,High,Low)`
- `=IF(A2>100;'High';'Low')`
- `=IF("A2>100",High,Low)`
> Text inside a formula needs double quotes.
Q medium: The help text shows `VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])`. What do the square brackets mean?
+ The argument is optional
- The argument must be a range
- You must type the brackets
- The argument must be text
> You may leave out an argument shown in square brackets, but then Excel uses a default value.
Q medium: What does `=AVERAGE(A2-A6)` do?
+ It gives the difference of the two cells
- It gives the average of `A2` to `A6`
- It shows `#NAME?`
- It counts the cells
> The minus sign subtracts. A range needs a colon: `A2:A6`.
Q easy: Which sign means "not equal to"?
+ `<>`
- `!=`
- `=/`
- `><`
> Excel uses `<>` for "not equal to".
Q medium tf: `="hyd"="HYD"` gives TRUE.
+ True
> The equals sign does not look at capitals. `EXACT` does.
Q hard: Why does `=IF(A2>1,000,"High","Low")` not work as planned?
+ The comma in 1,000 starts a new argument
- 1,000 is too large
- The quotes are wrong
- `IF` needs two brackets
> Write numbers in formulas without thousands separators.
Q easy: Which sign joins text and values?
+ `&`
- `+`
- `:`
- `,`
> `="Total: "&A2` joins the text and the value of `A2`.
Q hard: A formula shows a number and no error. What do you know about it?
+ Only that Excel could calculate it
- That it is correct
- That all cells hold numbers
- That the range is complete
> A correct syntax can still give a wrong answer. Check with a case you can work out yourself.
Q medium: `A2` holds 120. What does `=A2>=120` show?
+ TRUE
- FALSE
- 120
- 0
> `>=` means greater than or equal to.
=== 2.2 Relative, Absolute and Mixed References
minutes: 45
obj: Build a running total with a range that grows
obj: Combine relative and locked references in a report
obj: Name a cell or range and use the name in formulas
## Beyond a single `$`

In lesson 1.10 you locked one cell. Real reports need more: a total that grows row by row, a share of the year, a growth rate that everybody can find. All of them are made with the same small sign, used cleverly.

**Before you start:** repeat lesson 1.10. Open the sheet **2.2 References** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx).

## A range that grows

![A running total: the start is locked and the end moves](/course-img/excel/2-2-running.svg)

`=SUM($B$2:B2)` locks the **start** of the range and leaves the **end** free. Copied down, it becomes `=SUM($B$2:B3)`, then `=SUM($B$2:B4)`. Each row adds up everything from January to that month.

:::key One question for each part
Ask for every reference: "Should this part move when I copy the formula?" If not, lock it. In a range, the two ends may have different answers.
:::

## Names instead of `$H$1`

A **name** is always absolute, and it says what the cell means.

1. Click the cell, here `H1` with 10%.
2. Click in the **Name Box**, type `Growth` and press **Enter**.
3. Now write `=B2*(1+Growth)`.

A name cannot contain spaces, cannot begin with a digit and cannot look like a cell address: `Q1` is refused, `Sales_Q1` is fine. **Formulas → Name Manager** (**Ctrl + F3**) shows, changes and deletes names.

| Use | Best choice |
|---|---|
| One rate or target for the whole workbook | A name |
| Columns of data that grow | An Excel Table |
| A two-way table | Mixed references `$A2`, `B$1` |
| A running total | `$B$2:B2` |

## Step by step: a sales report

The sheet holds sales in thousands for 12 months in `B2:B13`.

1. In `B14` type `=SUM(B2:B13)`. You get 1,800.
2. In `C2` type `=SUM($B$2:B2)` and fill down to `C13`. The last value must be 1,800 again. That is your check.
3. In `D2` type `=B2/$B$14`, fill down and format as a percentage. December has the largest share, 11.9%.
4. Name `H1` as `Growth`. In `E2` type `=B2*(1+Growth)` and fill down. January becomes 132.
5. Change `H1` to 15%. Column E updates at once.

## Where this is used

A sales team has a target of 1,500 for the year. With the running total, the manager sees that it was passed in November (1,585). Without it, she would have to add up again every month.

## Guided practice

1. By which month had the company sold more than half of the year's total?
2. `C2` holds `=SUM(B2:B2)` without `$`. What does `C5` show after filling down, and why is it wrong?

:::answer Check your work
1: Half is 900. The running total passes it in July (905). 2: The range moves as a whole and becomes `B5:B5`, so `C5` shows only April, 110, and not 475.
:::

## Independent practice

1. In a new column, show how much is **still to come** in the year after each month.
2. Work out the average of all months up to the current one.

:::answer Check your work
1: `=$B$14-C2`, or `=SUM(B3:$B$14)` with care. December must show 0. 2: `=AVERAGE($B$2:B2)`. December shows 150.
:::

:::note Why "with care"?
`B14` is the total itself. `=SUM(B3:$B$14)` would add the total too. `=$B$14-C2` is safer.
:::

## Common mistakes

- **Locking both ends**, `$B$2:$B$2`, so that every row shows January.
- **A name that exists twice**, once for a sheet and once for the workbook. Look in the Name Manager.
- **Pressing F4 in the wrong place.** It changes the reference where the cursor stands. Select the whole range to change both ends.
- **No check.** The last running total must equal the grand total.

## Key takeaways

- `$B$2:B2` grows when it is copied down.
- Names are absolute and easy to read.
- End every running total or share with a check: the grand total, or 100%.

## Homework

Record the pages you read or the minutes you studied on 14 days. Add a running total, the share of each day and a named target. Write one sentence: on which day did you reach half of your target?
--- quiz
Q easy: `C2` holds `=SUM($B$2:B2)`. What does it become in `C5`?
+ `=SUM($B$2:B5)`
- `=SUM($B$5:B5)`
- `=SUM($B$2:B2)`
- `=SUM(B5:B5)`
> The start is locked and the end moves down.
Q medium: What must the last cell of a running total equal?
+ The grand total
- 100%
- The last month's sales
- 0
> The last row adds up every value, so it is the same as the total.
Q medium: Which name will Excel refuse?
+ `Q1`
- `Sales_Q1`
- `Growth`
- `TaxRate`
> `Q1` is a cell address, so it cannot be used as a name.
Q easy tf: A named cell behaves like an absolute reference when you copy a formula.
+ True
> A name always means the same cell.
Q medium: Sales are in `B2:B13` and the total in `B14`. Which formula for the share can be filled down?
+ `=B2/$B$14`
- `=$B$2/B14`
- `=B2/B14`
- `=$B$2/$B$14`
> The month moves and the total stays.
Q hard: Which formula gives the average of all months up to the current row?
+ `=AVERAGE($B$2:B2)`
- `=AVERAGE(B2:$B$2:B2)`
- `=AVERAGE($B$2:$B$13)`
- `=AVERAGE(B2:B2)`
> It is the same idea as a running total, with `AVERAGE` in place of `SUM`.
Q medium: Where do you see and delete all names of a workbook?
+ In the Name Manager
- In the Name Box only
- In Page Layout
- In Format Cells
> Formulas → Name Manager, or Ctrl + F3.
Q hard: Every row of a running total shows the January value. What is the reason?
+ Both ends of the range are locked
- No end of the range is locked
- The column is too narrow
- `SUM` was used instead of `COUNT`
> With `$B$2:$B$2` nothing moves. The end of the range must be free.
=== 2.3 Mathematical Functions
minutes: 45
obj: Add with one or more conditions using SUMIF and SUMIFS
obj: Multiply and add in one step with SUMPRODUCT
obj: Choose between ROUND, ROUNDUP, ROUNDDOWN and INT, and use MOD
## The question behind most reports

"How much did we sell **in the South**?" "How much **of Notebook in the South**?" Managers rarely ask for the total. They ask for a part of it. `SUMIFS` answers that without sorting or filtering.

**Before you start:** open the sheet **2.3 Maths** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx). It has the 12 sales from lesson 1.12, with the amount in column F.

![SUMIFS checks two columns and adds a third](/course-img/excel/2-3-sumifs.svg)

## Adding with conditions

**One condition**, `SUMIF(where to look, what to find, what to add)`:

`=SUMIF(C2:C13,"South",F2:F13)` gives 10,400.

**One or more conditions**, `SUMIFS(what to add, where to look, what to find, …)`:

`=SUMIFS(F2:F13,B2:B13,"Notebook",C2:C13,"South")` gives 1,800.

Notice that the range to add comes **last** in `SUMIF` and **first** in `SUMIFS`.

:::tip Just use SUMIFS
It also works with one condition, so you need to remember only one order: `=SUMIFS(F2:F13,C2:C13,"South")`.
:::

**Conditions with signs go in quotes:** `">2000"`, `"<>South"`. If the limit is in a cell, join it: `">"&H1`. A star stands for any text: `"Note*"` finds Notebook.

## SUMPRODUCT

`=SUMPRODUCT(D2:D13,E2:E13)` multiplies units by price in each row and adds the results: 22,365. You need no extra column for the amounts.

## Rounding: which one?

| Function | What it does | 16.67 | −2.7 |
|---|---|---|---|
| `ROUND(x,0)` | To the nearest | 17 | −3 |
| `ROUNDUP(x,0)` | Away from zero | 17 | −3 |
| `ROUNDDOWN(x,0)` | Towards zero | 16 | −2 |
| `INT(x)` | Down to the whole number below | 16 | −3 |

You have 200 pens and 12 fit in a box:

- `=INT(200/12)` gives 16 **full** boxes.
- `=MOD(200,12)` gives 8 pens **left over**.
- `=ROUNDUP(200/12,0)` gives 17 boxes **needed** for all.

Others you will meet: `SQRT(144)` is 12, `ABS(80-95)` is 15, `POWER(2,3)` is 8, and `RANDBETWEEN(1,6)` rolls a dice each time the sheet calculates.

## Step by step: a region report

1. On a free part of the sheet, type the headings `Region` and `Sales` in `L1:M1`, and South, North, East and West in `L2:L5`.
2. In `M2` type `=SUMIFS($F$2:$F$13,$C$2:$C$13,L2)`.
3. Fill down to `M5`. The ranges are locked and the region moves.
4. In `M6` add the four results. You must get 22,365, the same as `=SUM(F2:F13)`.

:::answer Check your work
South 10,400, North 2,775, East 3,850 and West 5,340.
:::

## Where this is used

A restaurant owner lists every expense with a category. Six `SUMIFS` formulas show the spending for each category this month. She types only the expenses; the report is always finished.

## Guided practice

1. What is the sum of all sales above 2,000?
2. What is the total for all products that are **not** in the South?
3. What did Notebook bring in, in all regions?

:::answer Check your work
1: `=SUMIF(F2:F13,">2000")` = 10,840. The sale of exactly 2,000 is not included. 2: `=SUMIFS(F2:F13,C2:C13,"<>South")` = 11,965. 3: `=SUMIFS(F2:F13,B2:B13,"Note*")` = 6,075.
:::

## Independent practice

1. Build a two-way table: products down the side, regions across the top, and one `SUMIFS` formula for all cells. (Think of `$L2` and `M$1`.)
2. 1,000 students travel in buses with 45 seats. How many buses are needed, and how many seats stay empty?

:::answer Check your work
1: `=SUMIFS($F$2:$F$13,$B$2:$B$13,$L2,$C$2:$C$13,M$1)`. The whole table adds up to 22,365. 2: `=ROUNDUP(1000/45,0)` = 23 buses, and `=23*45-1000` = 35 empty seats.
:::

## Common mistakes

- **Mixing up the order** of `SUMIF` and `SUMIFS`.
- **Ranges of different length:** `F2:F13` with `C2:C12` gives `#VALUE!` in `SUMIFS`.
- **A hidden space** in the data: `South ` is not `South`, so the row is left out.
- **Rounding too early.** Round the final result, not every step.

## Key takeaways

- `SUMIFS`: first what to add, then pairs of range and condition.
- Lock the ranges with `$`, and point to the condition in a cell.
- `INT` and `MOD` answer "how many full ones" and "how much is left".
- Check that the parts add up to the total.

## Homework

Use your expense list from Unit 1. Make a summary with `SUMIFS` for each category, and one for each category in the first week only. Check both against the total.
--- quiz
Q easy: What comes first in `SUMIFS`?
+ The range to add up
- The condition
- The range to check
- The number of conditions
> In `SUMIFS` the sum range comes first. In `SUMIF` it comes last.
Q medium: Which formula adds the amounts in F for the region South in C?
+ `=SUMIFS(F2:F13,C2:C13,"South")`
- `=SUMIFS(C2:C13,"South",F2:F13)`
- `=SUMIF(F2:F13,"South",C2:C13)`
- `=SUM(F2:F13,"South")`
> First what to add, then where to look and what to find.
Q medium: The limit is in `H1`. How do you write "greater than H1"?
+ `">"&H1`
- `">H1"`
- `>H1`
- `">"+H1`
> `">H1"` would look for the text H1. Join the sign and the cell with `&`.
Q easy: What does `=MOD(200,12)` give?
+ 8
- 16
- 17
- 16.67
> 12 × 16 = 192, and 200 − 192 = 8 is left.
Q medium: 95 books must be packed, 10 in each box. Which formula gives the number of boxes needed?
+ `=ROUNDUP(95/10,0)`
- `=INT(95/10)`
- `=ROUNDDOWN(95/10,0)`
- `=MOD(95,10)`
> The last five books need a box too, so round up to 10.
Q medium: What does `=SUMPRODUCT(D2:D13,E2:E13)` do?
+ It multiplies row by row and adds the results
- It adds all numbers in both columns
- It multiplies the two totals
- It counts the rows
> It saves a helper column for units × price.
Q hard: `=SUMIFS(F2:F13,C2:C12,"South")` shows `#VALUE!`. Why?
+ The two ranges do not have the same size
- South is misspelt
- `SUMIFS` needs two conditions
- Column F holds text
> The sum range and every condition range must have the same number of rows and columns.
Q hard: What does `=INT(-2.7)` give?
+ −3
- −2
- 2
- −2.7
> `INT` goes down to the whole number below. `ROUNDDOWN(-2.7,0)` gives −2.
Q medium tf: `=SUMIF(F2:F13,">2000")` includes a sale of exactly 2,000.
+ False
> Use `">=2000"` to include it.
=== 2.4 Statistical Functions
minutes: 45
obj: Count and average with conditions
obj: Choose between average and median
obj: Rank values and describe how far they are spread
## One number can hide the truth

A company says, "Our average salary is 42,857." Six of its seven people earn 30,000 or less, and the owner earns 146,000. The average is correct, and it still misleads. This lesson shows how to describe data honestly.

**Before you start:** repeat lesson 1.9, and open the sheet **2.4 Statistics** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx).

![Seven salaries with their average and median](/course-img/excel/2-4-median.svg)

## Average or median?

- **Average:** `=AVERAGE(E2:E8)` = 42,857.14. All values share equally.
- **Median:** `=MEDIAN(E2:E8)` = 25,000. The value in the **middle** when all are sorted.

:::key Which one to report
If one or two values are far away from the rest, as with salaries, house prices or waiting times, the median describes the normal case better. If the two are far apart, say so.
:::

## Counting and averaging with conditions

The sheet has 12 students with section (B) and marks (C).

| Question | Formula | Result |
|---|---|---|
| How many have 75 or more? | `=COUNTIF(C2:C13,">=75")` | 6 |
| And in section A? | `=COUNTIFS(B2:B13,"A",C2:C13,">=75")` | 2 |
| Average of section A? | `=AVERAGEIF(B2:B13,"A",C2:C13)` | 68.83 |
| Average of section B? | `=AVERAGEIF(B2:B13,"B",C2:C13)` | 80.67 |

`AVERAGEIFS` works like `SUMIFS`: first what to average, then pairs of range and condition.

## Position and spread

| Question | Formula | Result |
|---|---|---|
| Second highest mark | `=LARGE(C2:C13,2)` | 91 |
| Third lowest mark | `=SMALL(C2:C13,3)` | 62 |
| Rank of Anitha (78) | `=RANK.EQ(C2,$C$2:$C$13)` | 6 |
| Most frequent mark | `=MODE.SNGL(C2:C13)` | 73 |
| Spread | `=STDEV.S(C2:C13)` | 14.46 |

The **standard deviation** tells you how far the marks usually lie from the average. Two classes can both have an average of 75. With a spread of 5, all are close together. With 20, some are excellent and some need help. Use `STDEV.S` for a sample and `STDEV.P` when your data is the whole group.

## Step by step: compare two sections

1. In free cells, type `A` and `B` in `K2:K3`, and the headings Students, Average, Highest and 75 or more in `L1:O1`.
2. Students, in `L2`: `=COUNTIFS($B$2:$B$13,K2)`.
3. Average, in `M2`: `=AVERAGEIFS($C$2:$C$13,$B$2:$B$13,K2)`.
4. Highest, in `N2`: `=MAXIFS($C$2:$C$13,$B$2:$B$13,K2)` (Excel 2019 and later).
5. In `O2`: `=COUNTIFS($B$2:$B$13,K2,$C$2:$C$13,">=75")`.
6. Fill all four down to row 3.

:::answer Check your work
Section A: 6 students, 68.83, highest 95, 2 students. Section B: 6, 80.67, 91 and 4. The **best** student is in A, but the better **section** is B.
:::

## Where this is used

A delivery service has an average delivery time of 38 minutes and a median of 29. The difference shows that a few deliveries take very long. The manager does not need faster drivers. He needs to find out what went wrong with those few.

## Guided practice

1. Add a column `Rank` for all students. Which two share a rank, and which rank is then missing?
2. How many students are between 60 and 80, both included?

:::answer Check your work
1: Ganesh and Jyothi both have 73 and rank 7. Rank 8 is missing, and the next student has rank 9. 2: `=COUNTIFS(C2:C13,">=60",C2:C13,"<=80")` = 5.
:::

## Independent practice

1. Take out the owner's salary. How do the average and the median change?
2. Which percentage of all students reached 75 or more?

:::answer Check your work
1: The average falls from 42,857 to 25,666.67. The median stays at 25,000. 2: `=COUNTIF(C2:C13,">=75")/COUNT(C2:C13)` = 50%.
:::

## Common mistakes

- **Ranking without `$`.** The list moves down and the ranks are wrong.
- **Averaging averages.** The average of two section averages is right only if both sections have the same size.
- **`AVERAGEIF` with no match** gives `#DIV/0!`, because nothing was found.
- **Reporting only one number.** Give at least the count and the average, and the median if it differs.

## Key takeaways

- `COUNTIFS` and `AVERAGEIFS` answer "how many" and "how much on average" for a group.
- The median is not disturbed by extreme values.
- `LARGE`, `SMALL` and `RANK.EQ` show positions; the standard deviation shows spread.

## Homework

Ask ten people how many hours they slept. Work out average, median, highest, lowest and standard deviation. Add one extreme value, such as 2 hours. Describe in two sentences what changed and what did not.
--- quiz
Q easy: What is the median?
+ The middle value of the sorted data
- The most frequent value
- The sum divided by the count
- The highest minus the lowest value
> Half of the values lie below the median and half above it.
Q medium: Salaries are 20, 22, 24, 25 and 200 (in thousands). Which value describes a normal salary best?
+ The median, 24
- The average, 58.2
- The highest, 200
- The sum, 291
> One extreme value pulls the average up. The median is not affected.
Q medium: Which formula counts the students in section A (column B) with 75 or more (column C)?
+ `=COUNTIFS(B2:B13,"A",C2:C13,">=75")`
- `=COUNTIF(B2:C13,"A",">=75")`
- `=COUNTIFS("A",B2:B13,">=75",C2:C13)`
- `=COUNT(B2:B13="A",C2:C13>=75)`
> `COUNTIFS` takes pairs: a range, then its condition.
Q easy: What does `=LARGE(C2:C13,2)` give?
+ The second highest value
- The two highest values
- The value in the second row
- Every value above 2
> The second argument is the position from the top.
Q medium: Two classes have an average of 70. One has a standard deviation of 4 and the other 18. What does this tell you?
+ The marks in the second class differ much more
- The second class is better
- The first class has fewer students
- One average must be wrong
> The standard deviation measures how far values lie from the average.
Q hard: Three students share rank 2. What rank does the next one get with `RANK.EQ`?
+ 5
- 3
- 4
- 2
> Ranks 2, 3 and 4 are used up by the three equal values.
Q hard tf: The average of two class averages is always the average of all students.
+ False
> It is true only if both classes have the same number of students.
Q medium: `=AVERAGEIF(B2:B13,"C",C2:C13)` shows `#DIV/0!`. What is the likely reason?
+ There is no section C in the list
- The marks are too high
- The formula needs `$`
- Column C is hidden
> No value was found, so Excel divides by zero.
=== 2.5 Logical Functions
minutes: 45
obj: Make decisions with IF
obj: Combine conditions with AND, OR and NOT
obj: Build grades with nested IF and with IFS
## Teach Excel your rules

"If the marks are 35 or more, the student passes, otherwise not." You decide things like this all day. With `IF` you write the rule once, and Excel applies it to every row without getting tired.

**Before you start:** finish lesson 2.1, and open the sheet **2.5 Logic** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx).

![How IF decides](/course-img/excel/2-5-if.svg)

## IF

`=IF(test, value if TRUE, value if FALSE)`

`=IF(B2>=35,"Pass","Fail")` reads: if `B2` is at least 35, show Pass, otherwise Fail. The answers may also be numbers or calculations: `=IF(B2>1000,B2*5%,0)`.

## AND, OR, NOT

| Function | TRUE when | Example |
|---|---|---|
| `AND` | **all** conditions are true | `=AND(C2>=75%,D2="Yes")` |
| `OR` | **at least one** is true | `=OR(B2<35,C2<75%)` |
| `NOT` | the condition is false | `=NOT(D2="Yes")` |

They are usually placed inside an `IF`:

`=IF(AND(C2>=75%,D2="Yes"),"Allowed","Blocked")`

:::warning No double comparisons
In maths you write 60 ≤ x < 75. In Excel, `=60<=B2<75` gives a wrong answer without an error. Write `=AND(B2>=60,B2<75)`.
:::

## More than two answers

For grades you need several steps. An `IF` can hold another `IF` in its last argument:

`=IF(B2>=75,"A",IF(B2>=60,"B",IF(B2>=35,"C","E")))`

Excel stops at the **first** test that is true. That is why the highest limit comes first. If you began with `B2>=35`, every student who passes would get a C.

`IFS` (Excel 2019 and later) is easier to read:

`=IFS(B2>=75,"A",B2>=60,"B",B2>=35,"C",TRUE,"E")`

The `TRUE` at the end means "in all other cases". Without it, a low mark gives `#N/A`.

:::tip More than four steps?
Put the limits in a small table and look them up (lesson 2.8). Then you can change a limit without touching the formula.
:::

## Step by step: exam entry list

The rules: a pass needs 35 marks. Exam entry needs 75% attendance **and** the fee. Parents are called if marks are below 35 **or** attendance is below 75%.

1. `E2`: `=IF(B2>=35,"Pass","Fail")`
2. `F2`: `=IF(AND(C2>=75%,D2="Yes"),"Allowed","Blocked")`
3. `G2`: the grade formula from above.
4. `H2`: `=IF(OR(B2<35,C2<75%),"Call parent","")`
5. Fill all four down to row 7.

:::answer Check your work
| Name | Result | Exam entry | Grade | Follow-up |
|---|---|---|---|---|
| Anitha | Pass | Allowed | A | |
| Bhavesh | Pass | Blocked | A | Call parent |
| Charan | Fail | Allowed | E | Call parent |
| Divya | Pass | Blocked | A | |
| Eswar | Pass | Allowed | C | |
| Fathima | Pass | Allowed | B | |
:::

Look at Fathima: 60 marks and exactly 75%. She gets a B and may enter, because of `>=`. Always test the values **on the limit**.

## Where this is used

A finance company marks each loan: "Overdue" if the due date has passed and the amount is not paid, "Due soon" if it falls in the next seven days, otherwise "OK". Staff filter for Overdue every morning and know whom to call.

## Guided practice

1. Give a bonus of 5% on sales above 50,000 in `A2`, otherwise 0.
2. Show "Check" if `A2` is empty, otherwise the value times 2.
3. How many students are allowed? Count them with a function.

:::answer Check your work
1: `=IF(A2>50000,A2*5%,0)`. 2: `=IF(A2="","Check",A2*2)`. 3: `=COUNTIF(F2:F7,"Allowed")` = 4.
:::

## Independent practice

A shop's delivery is free for orders of 999 or more, or for members. Otherwise it costs 60. The amount is in `A2`, and `B2` holds Yes for members. Write the formula, and test it with 999, 998 and a member who buys for 100.

:::answer Check your work
`=IF(OR(A2>=999,B2="Yes"),0,60)`. The results are 0, 60 and 0.
:::

## Common mistakes

- **Wrong order of limits** in a nested `IF`.
- **`>` where the rule says "or more".** Test the limit itself.
- **Numbers in quotes:** `IF(B2>=35,"1","0")` gives text that cannot be added up.
- **Closing brackets.** Three `IF`s need three closing brackets. Excel colours the pairs.

## Key takeaways

- `IF(test, yes, no)` writes a rule once for every row.
- `AND` needs all conditions, `OR` needs one.
- Start nested tests with the strictest limit, and test the values on each limit.

## Homework

Write down a rule from your college, workplace or sport that has at least two conditions. Turn it into a formula and test it with five cases, including one exactly on the limit.
--- quiz
Q easy: `B2` holds 35. What does `=IF(B2>=35,"Pass","Fail")` show?
+ Pass
- Fail
- TRUE
- 35
> 35 is equal to 35, so the test is true.
Q medium: A student needs 75% attendance and a paid fee. Which function do you need for the test?
+ `AND`
- `OR`
- `NOT`
- `SUM`
> `AND` is true only if all conditions are true.
Q medium: What does `=IF(B2>=35,"C",IF(B2>=60,"B",IF(B2>=75,"A","E")))` show for 90?
+ C
- A
- B
- E
> Excel stops at the first true test. Start with the highest limit.
Q hard: How do you test whether `B2` is from 60 up to, but not including, 75?
+ `=AND(B2>=60,B2<75)`
- `=60<=B2<75`
- `=OR(B2>=60,B2<75)`
- `=B2>=60<75`
> Each comparison is a separate condition inside `AND`.
Q medium: What is the job of `TRUE` at the end of an `IFS` formula?
+ It catches all cases that did not match before
- It makes the formula faster
- It rounds the result
- It ends every formula
> Without it, a value that matches no test gives `#N/A`.
Q medium: What does `=IF(A2="","Check",A2*2)` show if `A2` is empty?
+ Check
- 0
- An error
- An empty cell
> `""` means nothing. The test is true for an empty cell.
Q easy tf: `OR` is TRUE if only one of its conditions is true.
+ True
> One true condition is enough for `OR`.
Q hard: `=IF(B2>=35,"1","0")` is filled down and added up with `SUM`. The result is 0. Why?
+ The quotes make text of the numbers
- `SUM` cannot add results of formulas
- Nobody passed
- The range is too small
> Write `1` and `0` without quotes.
=== 2.6 Text Functions
minutes: 50
obj: Clean names with TRIM, PROPER, UPPER and LOWER
obj: Take parts out of a text with LEFT, RIGHT, MID and FIND
obj: Join text with &, TEXTJOIN and TEXT
## Data from people is messy

People type `  ravi   kumar `, `PRIYA NAIR` and `arjun  das`. To Excel these are not proper names but different strings of characters. Text functions clean them in seconds and take codes apart.

**Before you start:** open the sheet **2.6 Text** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx).

![The code HYD-2026-014 taken apart with LEFT, MID and RIGHT](/course-img/excel/2-6-text.svg)

## Cleaning

| Function | What it does | Example | Result |
|---|---|---|---|
| `TRIM` | Removes spaces at both ends and extra ones between words | `=TRIM(A2)` | `ravi kumar` |
| `PROPER` | First Letter Of Each Word | `=PROPER("PRIYA NAIR")` | `Priya Nair` |
| `UPPER`, `LOWER` | All capitals, all small | `=UPPER("hyd")` | `HYD` |
| `SUBSTITUTE` | Replaces one text by another | `=SUBSTITUTE(C2,"-","")` | `HYD2026014` |
| `LEN` | Counts the characters | `=LEN(A2)` | 15 |

`=PROPER(TRIM(A2))` does both at once: `Ravi Kumar`.

:::tip Find invisible spaces
If two cells look the same but do not match, compare `LEN`. Here `LEN(A2)` is 15, and after `TRIM` it is 10. Text copied from websites may contain a special space that `TRIM` leaves in place. `=TRIM(SUBSTITUTE(A2,CHAR(160)," "))` removes it.
:::

## Taking text apart

| Function | Takes | Example with `HYD-2026-014` | Result |
|---|---|---|---|
| `LEFT(text, n)` | the first n characters | `=LEFT(C2,3)` | `HYD` |
| `RIGHT(text, n)` | the last n | `=RIGHT(C2,3)` | `014` |
| `MID(text, start, n)` | n characters from a position | `=MID(C2,5,4)` | `2026` |

When the length changes, find the position first. `FIND("@",B2)` gives the place of the @, and one less is the length of the name:

`=LEFT(B2,FIND("@",B2)-1)` gives `ravi.kumar`.

`FIND` looks at capitals; `SEARCH` does not. If nothing is found, both give `#VALUE!`.

:::note Newer and shorter
In Excel 365 and Excel 2024: `=TEXTBEFORE(B2,"@")`, `=TEXTAFTER(B2,"@")` and `=TEXTSPLIT(C2,"-")`. Use them if everybody who opens the file has one of these versions.
:::

## The result is text

`=MID(C2,5,4)` gives the **text** 2026. To calculate with it, use `=VALUE(MID(C2,5,4))`.

## Joining

- `=D2&" ("&E2&")"` gives `Ravi Kumar (HYD)`.
- `=TEXTJOIN(", ",TRUE,E2:E5)` gives `HYD, CHN, PUN, MUM`. `TRUE` skips empty cells (Excel 2019 and later).
- Numbers lose their format when joined. `TEXT` gives it back: `="Total: "&TEXT(20655.9,"#,##0.00")` gives `Total: 20,655.90`.

## Step by step: clean a contact list

1. `D2`, clean name: `=PROPER(TRIM(A2))`
2. `E2`, city: `=LEFT(C2,3)`
3. `F2`, year as a number: `=VALUE(MID(C2,5,4))`
4. `G2`, number with its zero: `=RIGHT(C2,3)`
5. `H2`, name from the email: `=LEFT(B2,FIND("@",B2)-1)`
6. `I2`, first name: `=LEFT(D2,FIND(" ",D2)-1)`
7. Fill everything down. Then copy column D and paste it as **values** (Ctrl + Shift + V), so that you can delete the messy column.

:::answer Check your work
Row 5: Meera Shah, MUM, 2024, 118, meera, Meera.
:::

## Where this is used

A hospital merges two patient lists. The same person is in one as `K. LAKSHMI ` and in the other as `K. Lakshmi`. After `PROPER(TRIM())` in both lists the names match, and double entries can be found.

## Guided practice

1. Write the initials of the clean name in `D2`, such as RK.
2. Take the domain out of the email in `B2`: `example.com`.

:::answer Check your work
1: `=LEFT(D2,1)&MID(D2,FIND(" ",D2)+1,1)`. 2: `=MID(B2,FIND("@",B2)+1,100)`. 100 is simply more than enough; `MID` stops at the end of the text.
:::

## Independent practice

Make an email address for each clean name: small letters, a dot in place of the space, and `@example.com` at the end.

:::answer Check your work
`=LOWER(SUBSTITUTE(D2," ","."))&"@example.com"` gives `ravi.kumar@example.com`.
:::

## Common mistakes

- **`PROPER` on every text.** It turns `HDFC` into `Hdfc` and `McDonald` into `Mcdonald`.
- **Forgetting the −1** after `FIND`: the @ is then part of the result.
- **Adding up text numbers.** Use `VALUE` first.
- **Deleting the source column** while formulas still use it. Paste as values first.

## Key takeaways

- `PROPER(TRIM(…))` cleans names; compare `LEN` to find hidden spaces.
- `LEFT`, `MID` and `RIGHT` take parts; `FIND` tells you where.
- `&` and `TEXTJOIN` join; `TEXT` keeps the number format.

## Homework

Write ten names and addresses the way different people would type them, with extra spaces and mixed capitals. Clean them with formulas only: first name, last name, city, and a label with everything in one cell.
--- quiz
Q easy: Which function removes extra spaces?
+ `TRIM`
- `LEN`
- `LEFT`
- `CLEANUP`
> `TRIM` removes spaces at both ends and leaves one between words.
Q easy: `C2` holds `HYD-2026-014`. What does `=MID(C2,5,4)` give?
+ `2026`
- `HYD-`
- `-202`
- `014`
> It starts at the 5th character and takes 4.
Q medium: Which formula takes the part before the @ in `B2`?
+ `=LEFT(B2,FIND("@",B2)-1)`
- `=LEFT(B2,FIND("@",B2))`
- `=RIGHT(B2,FIND("@",B2))`
- `=MID(B2,"@",1)`
> `FIND` gives the position of the @. One less is the length of the name.
Q medium: Two cells both show `South`, but Excel says they are different. What do you check first?
+ `LEN` of both cells, to find a hidden space
- The font of both cells
- The column width
- The sheet name
> A space at the end cannot be seen, but it counts as a character.
Q medium: What does `="Total: "&TEXT(1500,"#,##0")` show?
+ `Total: 1,500`
- `Total: 1500`
- `Total: #,##0`
- An error
> `TEXT` turns the number into text with the format you give.
Q medium tf: The result of `=RIGHT("A-25",2)` is a number.
+ False
> Text functions give text. Use `VALUE` to turn it into a number.
Q hard: What does `=PROPER("HDFC bank")` give?
+ `Hdfc Bank`
- `HDFC Bank`
- `Hdfc bank`
- `hdfc bank`
> `PROPER` makes every letter small except the first one of each word.
Q hard: You want all names in `A2:A20` in one cell, separated by commas, without empty cells. Which formula fits?
+ `=TEXTJOIN(", ",TRUE,A2:A20)`
- `=A2:A20&", "`
- `=SUM(A2:A20)`
- `=TEXTJOIN(A2:A20,", ")`
> The separator comes first, then `TRUE` to skip empty cells, then the range.
=== 2.7 Date and Time Functions
minutes: 50
obj: Calculate days, months and years between dates
obj: Find due dates, month ends and working days
obj: Calculate with times
## Dates are numbers with a costume

In lesson 1.5 you learned that Excel counts days: 31 March 2026 is day 46,112. So you can subtract dates, add days and compare them. The functions in this lesson take care of the difficult part: months have 28 to 31 days, and offices are closed at weekends.

**Before you start:** open the sheet **2.7 Dates** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx). `B1` holds the report date, 31 March 2026.

![Useful dates around 31 January 2023](/course-img/excel/2-7-dates.svg)

## Today, and parts of a date

| Formula | Result |
|---|---|
| `=TODAY()` | Today's date, new every day |
| `=NOW()` | Date and time |
| `=YEAR(B1)`, `=MONTH(B1)`, `=DAY(B1)` | 2026, 3, 31 |
| `=DATE(2026,3,31)` | A real date from three numbers |
| `=TEXT(B4,"dddd")` | `Monday` |
| `=WEEKDAY(B1,2)` | 2, a Tuesday (Monday is 1) |

:::warning `TODAY` changes every day
Use `TODAY()` for "days left". For a date that must stay, such as an invoice date, press **Ctrl + ;** instead. For reports, put the date in one cell, as here, so that the results can be repeated.
:::

## How long? DATEDIF

`=DATEDIF(start, end, unit)` counts **complete** units:

| Unit | Counts | Asha, joined 17 June 2019 |
|---|---|---|
| `"Y"` | Full years | 6 |
| `"M"` | Full months | 81 |
| `"YM"` | Months after the full years | 9 |

So Asha has worked for 6 years and 9 months. Excel does not suggest `DATEDIF` while you type, but it works. The start must come before the end, otherwise you see `#NUM!`. For days, simply subtract: `=B10-B9`.

## Moving by months

- `=EDATE(B5,6)`: the same day six months later. For 31 January 2023 this is 31 July 2023.
- `=EDATE(B7,6)`: for 31 March 2021 this is **30 September**, because September has no 31st.
- `=EOMONTH(B4,0)`: the last day of the same month. With `1` you get the end of the next month, with `-1` the end of the month before.
- The first day of a month: `=EOMONTH(B1,-1)+1`.

These functions may show a number such as 45138. The result is right; give the cell a date format.

## Working days

- `=NETWORKDAYS(B9,B10,B11)`: the working days from 1 to 30 April 2026, without the holiday in `B11`: 21. Both the first and the last day are counted.
- `=WORKDAY(B9,10,B11)`: ten working days **after** the start: 16 April 2026.

Saturday and Sunday are free days. For another weekend, use `NETWORKDAYS.INTL` and `WORKDAY.INTL`: code `11` means that only Sunday is free, which fits many Indian offices.

## Times are parts of a day

One day is 1, so 12:00 is 0.5 and one hour is 1/24. If work starts at 9:15 and ends at 17:45, `=(B13-B12)*24` gives **8.5 hours**. Use this number for wages. Totals over 24 hours need the format `[h]:mm`, otherwise 25 hours are shown as 1:00.

## Step by step: a staff list

1. `C4`: `=DATEDIF(B4,$B$1,"Y")`
2. `D4`: `=DATEDIF(B4,$B$1,"YM")`
3. `E4`: `=TEXT(B4,"dddd")`
4. `F4`: `=EDATE(B4,6)`, with a date format
5. `G4`: `=EOMONTH(B4,0)`, with a date format
6. Fill down to row 7.

:::answer Check your work
Bala: 3 years, 2 months, Tuesday, 31 Jul 2023, 31 Jan 2023. Dev: 5 years, 0 months, Wednesday, 30 Sep 2021, 31 Mar 2021.
:::

## Where this is used

An office lists its contracts with their end dates. `=B2-TODAY()` shows the days left. One `IF` writes "Renew now" when fewer than 60 are left, so that no contract ends by surprise.

## Guided practice

1. How many days lie between 1 April and 30 April 2026? How many days does the project **last**?
2. An invoice of 31 March 2026 is due in 45 days. On which date?

:::answer Check your work
1: `=B10-B9` is 29, but the project lasts 30 days, because the first day counts too: `=B10-B9+1`. 2: `=B1+45` = 15 May 2026.
:::

## Independent practice

1. Work out your exact age in years, months and days. (The unit for the days is `"MD"`, but Microsoft warns that it can be wrong. Find another way.)
2. Write a formula that shows the quarter of the date in `B1` as `Q1`.

:::answer Check your work
1: The days are the date minus the last full month: `=TODAY()-EDATE(A2,DATEDIF(A2,TODAY(),"M"))`, with your birthday in `A2`. 2: `="Q"&ROUNDUP(MONTH(B1)/3,0)` gives `Q1`.
:::

## Common mistakes

- **Dates stored as text.** They sit on the left, and calculations give `#VALUE!`.
- **Years by dividing:** `(end-start)/365` is wrong around birthdays because of leap years.
- **Forgetting +1** when both days count.
- **A negative time** shows `#####`. For a night shift use `=MOD(B13-B12,1)*24`.

## Key takeaways

- Subtract dates for days; use `DATEDIF` for full months and years.
- `EDATE` and `EOMONTH` know the length of every month.
- `NETWORKDAYS` counts working days, `WORKDAY` finds a date.
- Multiply a time by 24 to get hours.

## Homework

Make a list of five important dates in the coming year. Show the weekday, the days left, the working days left and the end of that month. Then add a note: "Soon" if fewer than 30 days are left.
--- quiz
Q easy: Which function gives today's date and updates every day?
+ `TODAY`
- `DATE`
- `DAY`
- `EDATE`
> `TODAY()` has no arguments, but it needs the brackets.
Q medium: Which formula gives full years between `B4` and `B1`?
+ `=DATEDIF(B4,B1,"Y")`
- `=B1-B4`
- `=YEAR(B1-B4)`
- `=DATEDIF(B1,B4,"Y")`
> The earlier date comes first. Otherwise you see `#NUM!`.
Q medium: What does `=EDATE(DATE(2021,3,31),6)` give?
+ 30 September 2021
- 1 October 2021
- 31 September 2021
- An error
> September has only 30 days, so `EDATE` takes the last one.
Q medium: Which formula gives the last day of the month of the date in `B4`?
+ `=EOMONTH(B4,0)`
- `=EOMONTH(B4,1)`
- `=DAY(B4)`
- `=EDATE(B4,0)`
> 0 means the same month and 1 means the next one.
Q medium: `NETWORKDAYS` from Monday to Friday of the same week, without holidays, gives:
+ 5
- 4
- 7
- 2
> Both the first and the last day are counted.
Q hard: Work starts at 9:15 (`B12`) and ends at 17:45 (`B13`). Which formula gives 8.5?
+ `=(B13-B12)*24`
- `=B13-B12`
- `=(B13-B12)*60`
- `=B12-B13`
> A time is a part of a day, so multiply by 24 to get hours.
Q easy tf: `EDATE` shows 45138. This means that the formula is wrong.
+ False
> It is a date without a date format. Change the format of the cell.
Q hard: A project runs from 1 April to 30 April, and both days are worked. How many calendar days is this?
+ 30
- 29
- 31
- 28
> End minus start is 29. Add 1, because the first day counts too.
