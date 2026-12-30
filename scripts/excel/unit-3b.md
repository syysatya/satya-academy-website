=== 3.8 Conditional Formatting
minutes: 45
obj: Highlight cells with ready-made rules, data bars and colour scales
obj: Colour whole rows with a formula
obj: Manage the order of several rules
## Colours that think

You could colour all missed targets red by hand. Tomorrow the numbers change, and your colours are wrong. **Conditional formatting** follows a rule: when the value changes, the colour changes too.

**Before you start:** repeat mixed references (lesson 1.10). Open the sheet **3.8 Formatting** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx).

![Rows coloured by a rule](/course-img/excel/3-8-formatting.svg)

## Ready-made rules

Home → **Conditional Formatting**:

| Group | Use it for |
|---|---|
| Highlight Cells Rules | Greater than, less than, between, text that contains, duplicates, dates |
| Top/Bottom Rules | The best three, the lowest 10%, above average |
| Data Bars | Comparing sizes in a column |
| Colour Scales | Finding patterns in a large table (heat map) |
| Icon Sets | Arrows and lights for a status |

One of these for each column is enough. Bars, colours and icons together only confuse the reader.

## A rule with a formula

To colour the **whole row** when only one cell decides, you need a formula:

1. Select `A2:D9`, starting in `A2`.
2. Conditional Formatting → **New Rule** → **Use a formula to determine which cells to format**.
3. Type `=$D2>=100%`.
4. **Format** → choose a light green fill → OK.

:::key Why `$D2`?
Write the formula as if it were for the **first** cell, `A2`. Excel copies it to every other cell. The column must stay D, so it gets a `$`. The row must move, so it gets none.
:::

The formula must give TRUE or FALSE. It is the same kind of test as in `IF`, without the `IF`.

## The order of the rules

Several rules can fit the same cell. Conditional Formatting → **Manage Rules** shows the list. The rule at the **top** wins. With **Stop If True**, the rules below it are not used for this cell.

Choose "Show formatting rules for: **This Worksheet**" to see all of them.

## Step by step: a target report

1. Green rows for everybody who has reached the target: `=$D2>=100%`.
2. Red rows for everybody below 75%: `=$D2<75%`.
3. Data bars for Sales in `C2:C9`.
4. Change the sales of Bhavesh from 87 to 100. His row turns green. Undo.
5. In `H2` and `H3` count the people below the target and below 75%.

:::answer Check your work
Green: Anitha, Charan and Eswar. Red: Divya (68%) and Harika (58%). Without colour: Bhavesh, Fathima and Ganesh. The counts are 5 and 2.
:::

Charan has exactly 100% and is green, because of `>=`.

## Dates that remind you

If the due dates are in column E:

- Overdue: `=AND($E2<TODAY(),$E2<>"")`
- Due in the next seven days: `=AND($E2>=TODAY(),$E2<=TODAY()+7)`

Without `$E2<>""`, all empty rows would be red, because an empty cell counts as 0, a very early date.

## Colour is not enough

About one man in twelve cannot tell red from green easily, and many reports are printed in black and white. Add a word such as "Late" in a column of its own, or an icon. Use blue and orange in place of green and red.

## Where this is used

A clinic has a list of medicines with their expiry dates. Orange means 60 days, red means 14 days. The nurse looks at the list for ten seconds in the morning and knows what to order.

## Guided practice

1. Highlight the two highest values in Sales with a ready-made rule.
2. Colour the name of everybody whose sales are above the average.

:::answer Check your work
1: Top/Bottom Rules → Top 10 Items → 2: Eswar (134) and Charan (120). 2: Select `A2:A9`, formula `=$C2>AVERAGE($C$2:$C$9)`. The average is 94.6: Anitha, Charan, Eswar and Fathima.
:::

## Independent practice

Make a list of 10 tasks with a due date and a status. Rules: done tasks are grey, overdue tasks that are not done are red, tasks for this week are yellow. Which rule must be at the top?

:::answer Check your work
Done, `=$C2="Done"`, must be at the top with Stop If True. Otherwise a finished task with an old date would be red.
:::

## Common mistakes

- **`D2` or `$D$2` in place of `$D2`:** the colours are shifted, or every row has the same colour.
- **Selecting from the bottom up.** The formula must fit the active cell.
- **Copying rows** makes many small copies of the same rule. Clean up in Manage Rules.
- **Filtering by meaning that exists only as a colour.** Add a status column as well.

## Key takeaways

- The colour follows the value, by rule.
- For whole rows: a formula with `$` before the column.
- The rule at the top wins; Stop If True ends the search.
- Never let colour be the only information.

## Homework

Make a calendar of your study plan for four weeks, with subject and hours. Use one rule for weekends, one for days without study and one for today. Explain each formula in one sentence.
--- quiz
Q easy: What happens to the colour when the value of the cell changes?
+ It changes according to the rule
- It stays the same
- It disappears
- You must set it again
> The rule is checked again after every change.
Q medium: You want to colour whole rows in `A2:D9` if column D is below 75%. Which formula is right?
+ `=$D2<75%`
- `=D2<75%`
- `=$D$2<75%`
- `=IF(D2<75%,"red")`
> The column is locked, and the row moves.
Q medium: All rows have the same colour, although their values differ. What is the likely mistake?
+ The formula uses `$D$2`
- The formula uses `$D2`
- The colour is too light
- The list has a filter
> With `$D$2`, every cell looks at the same value.
Q medium: Two rules fit a cell, and both set the fill colour. Which one is used?
+ The one that is higher in the list
- The one that was made first
- A mixture of both colours
- None
> Change the order in Manage Rules.
Q medium: Why are all empty rows red with the rule `=$E2<TODAY()`?
+ An empty cell counts as 0, which is before today
- `TODAY` is not calculated
- The rule has no `$`
- Empty cells hold text
> Add the condition `$E2<>""`.
Q easy: Which tool is best for comparing sizes in a column?
+ Data bars
- Format Painter
- Duplicate Values
- Borders
> The length of the bar shows the value.
Q hard: What is the job of Stop If True?
+ Rules further down are not used for this cell
- The workbook stops calculating
- The rule is used only once
- The cell can no longer be changed
> It is useful for exceptions such as finished tasks.
Q medium tf: A formula in conditional formatting must give TRUE or FALSE.
+ True
> The format is used where the result is TRUE.
=== 3.9 Handling Missing Values
minutes: 40
obj: Tell a real zero from a missing value
obj: Find gaps and fill them down when that is right
obj: Choose and explain a way to treat missing values
## Nothing is not zero

A shop's sales list has an empty cell on Thursday. Was the shop closed? Did nobody buy anything? Or did somebody forget to write it down? The three answers lead to three different averages.

**Before you start:** open the sheet **3.9 Missing** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx). It has the sales of ten days, with gaps.

![Three averages from the same ten days](/course-img/excel/3-9-missing.svg)

## Three averages, one list

The list has seven numbers, one of them 0 (the shop was closed), two empty cells and one `n/a`.

| Question | Formula | Result |
|---|---|---|
| Average of all numbers, with the 0 | `=AVERAGE(B2:B11)` | 1,214.29 |
| Average of the days with sales | `=AVERAGEIF(B2:B11,">0")` | 1,416.67 |
| Every gap counted as 0 | `=SUM(B2:B11)/ROWS(B2:B11)` | 850.00 |

All three are calculated correctly. Only one of them answers the question that was asked. "What do we sell on a day when we are open?" is 1,416.67.

## Finding gaps

- Empty cells: `=COUNTBLANK(B2:B11)`.
- Everything that is not a number, with `n/a`: `=ROWS(B2:B11)-COUNT(B2:B11)` = 3.
- Jump to them: Home → Find & Select → **Go To Special** → **Blanks**.
- In a filter: tick only **(Blanks)**.

## Four ways to treat them

| Way | When it is right | Risk |
|---|---|---|
| **Leave it empty** and say how many are missing | Almost always the best start | The reader must read the note |
| **Get the value** from the source | The value exists somewhere | Costs time |
| **Fill it** with a sensible value | Repeated labels; short gaps in measurements | You invent data |
| **Remove the row** | Few rows, missing by chance | The rest may no longer be typical |

:::warning Do not hide what you did
If you fill in values, add a column "estimated" and write down the rule. Never fill in marks, medical values or money without asking.
:::

## Fill down labels

Reports often show a region only once:

| Region | City | Sales |
|---|---|---|
| South | Chennai | 500 |
| | Hyderabad | 700 |
| East | Kolkata | 400 |

Here the empty cell is not missing. It means "the same as above". To fill all of them:

1. Select the column from the first to the last row.
2. Home → Find & Select → **Go To Special** → **Blanks** → OK.
3. Type `=`, press the **↑** key, then press **Ctrl + Enter**.
4. Copy the column and paste it as **values**.

Without step 4, sorting would mix up everything, because each formula points to the cell above.

## Step by step: a status column

1. In `C2` type `=IF(ISNUMBER(B2),IF(B2=0,"Closed","OK"),"Missing")` and fill down.
2. Work out the five questions in `G2:G6`.
3. Write one sentence for the report.

:::answer Check your work
Three days are Missing, one is Closed and six are OK. A good sentence: "On the six days with sales we sold 1,417 on average. The shop was closed on one day, and data is missing for three of the ten days."
:::

## Where this is used

A weather station loses its connection for two hours. For the daily temperature, the technicians fill the gap with values between the last and the next one, and mark them as estimated. For rain they do not, because rain can start and stop at any time.

## Guided practice

1. What is the median of the days with sales? Is it far from the average?
2. What happens to `AVERAGE` if you type 0 in the three gaps?

:::answer Check your work
1: The six values are 1,200, 1,350, 1,400, 1,450, 1,500 and 1,600. The median is 1,425, close to 1,416.67. 2: It falls from 1,214.29 to 850.
:::

## Independent practice

A survey asked 200 people for their income. 60 gave no answer. A colleague wants to remove these 60 rows and report the average. What question should you ask first?

:::answer A possible answer
Who are the 60? If mostly people with a high income did not answer, the average of the others is too low. Report that 30% gave no answer, and compare age or city of the two groups.
:::

## Common mistakes

- **Typing 0 for "unknown".**
- **`n/a`, `-`, `?` and empty** in the same column. Choose one way.
- **Filling down in the wrong order.** Fill first, then sort.
- **Not telling anybody** how many values were missing.

## Key takeaways

- A zero is a value. A gap is a question.
- Count the gaps before you calculate.
- Every treatment is a decision, so write it down.

## Homework

Record something for ten days, such as steps or water, and leave two days empty on purpose. Work out three averages and write a short report in which the reader understands which one you chose, and why.
--- quiz
Q easy: Does `AVERAGE` include empty cells?
+ No, it skips them
- Yes, as 0
- Yes, as 1
- It shows an error
> Empty cells and text are skipped, but zeros are counted.
Q easy: What is the difference between 0 and an empty cell in a sales list?
+ 0 means that nothing was sold; empty means that we do not know
- There is no difference
- Empty means that the shop was closed
- 0 means that the value is missing
> A zero is a value, and a gap is a question.
Q medium: Numbers are in 7 of 10 cells and their sum is 8,500. Which formula gives 850?
+ `=SUM(B2:B11)/ROWS(B2:B11)`
- `=AVERAGE(B2:B11)`
- `=SUM(B2:B11)/COUNT(B2:B11)`
- `=MEDIAN(B2:B11)`
> `ROWS` counts all 10 rows, also those without a number.
Q medium: How do you select all empty cells in a column at once?
+ Go To Special → Blanks
- Ctrl + A
- Remove Duplicates
- Sort A to Z
> It is under Home → Find & Select.
Q medium: After Blanks are selected, you type `=`, press ↑ and Ctrl + Enter. What happens?
+ Every empty cell takes the value of the cell above
- Every empty cell becomes 0
- The empty rows are deleted
- Only the first empty cell is filled
> Afterwards paste as values, so that sorting is safe.
Q hard: 60 of 200 people did not give their income. Why can it be wrong to remove them?
+ They may be different from the people who answered
- 140 rows are too few for `AVERAGE`
- Excel cannot delete 60 rows
- Their income is 0
> If the gaps are not by chance, the rest is no longer typical.
Q medium: You fill gaps with estimated values. What must you do?
+ Mark them and write down the rule
- Colour the whole table
- Round them to 10
- Nothing, if the values look normal
> Others must be able to see what was measured and what was estimated.
Q hard tf: `=ROWS(B2:B11)-COUNT(B2:B11)` also counts cells with the text n/a as missing.
+ True
> `COUNT` counts only numbers, so text and empty cells are both missing.
=== 3.10 Data Cleaning Techniques
minutes: 55
obj: Clean a list in a fixed order with formulas
obj: Correct spellings with a mapping table
obj: Prove with checks that the cleaned data is right
## From a mess to a table

You now know the single tools. This lesson joins them into a **process** that you can use for every list, and that others can follow.

**Before you start:** finish lessons 3.1 to 3.9. Open the sheet **3.10 Cleaning** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx). It has eight rows with almost every problem from this unit.

![Raw data on the left, clean data on the right](/course-img/excel/3-10-cleaning.svg)

## Seven steps

1. **Keep the original.** Work on a copy, or write the clean columns beside the raw ones.
2. **Look** and write a quality report (lesson 3.1).
3. **Text:** spaces, capitals, spellings.
4. **Types:** real numbers and real dates.
5. **Missing values:** mark them.
6. **Repeats:** find them **after** cleaning, never before.
7. **Check** and write down what you did.

The order matters. Two rows for `Priya Nair` and `priya  nair` are found as repeats only after step 3.

## The mapping table

`Hyd`, `Bombay`, `PUNE`: you could correct them with Find and Replace. If the list comes every month, a **mapping table** is better. In `G2:H7` each spelling stands beside the correct one:

`=IF(TRIM(C2)="","Unknown",IFERROR(VLOOKUP(TRIM(C2),$G$2:$H$7,2,FALSE),"CHECK"))`

- An empty cell gives Unknown.
- A known spelling gives the correct city. `VLOOKUP` does not look at capitals.
- A **new** spelling gives CHECK. You add it to the table, and next month it is known.

## Repairing amounts and dates

**Amounts** such as `1,200` or `₹ 800` as text: take out the signs one by one, then turn the text into a number:

`=IF(E2="","",VALUE(SUBSTITUTE(SUBSTITUTE(SUBSTITUTE(E2,"₹","")," ",""),",","")))`

**Dates** such as `05-03-2026` as text: keep real dates and build the others from their parts:

`=IF(ISNUMBER(D2),D2,DATE(RIGHT(D2,4),MID(D2,4,2),LEFT(D2,2)))`

This is safe only if you **know** that the text is day-month-year. Ask, if you are not sure.

## Step by step

Write the headings Name, City, Joined, Amount and Which time? in `J1:N1`.

1. `J2`: `=PROPER(TRIM(B2))`
2. `K2`: the mapping formula from above
3. `L2`: the date formula, with a date format
4. `M2`: the amount formula
5. `N2`: `=COUNTIF($A$2:A2,A2)`
6. Fill everything down to row 9.
7. Filter `N` for 1, and look for CHECK and Unknown.

:::answer Check your work
| ID | Name | City | Joined | Amount |
|---|---|---|---|---|
| C01 | Ravi Kumar | Hyderabad | 2 Mar 2026 | 1,200 |
| C02 | Priya Nair | Chennai | 4 Mar 2026 | 900 |
| C03 | Arjun Das | Pune | 5 Mar 2026 | 1,500 |
| C04 | Meera Shah | Mumbai | 9 Mar 2026 | 800 |
| C05 | Kavya Rao | Unknown | 11 Mar 2026 | 650 |
| C06 | Imran Khan | Hyderabad | 12 Mar 2026 | 1,100 |
| C07 | Sahana Iyer | Chennai | 15 Mar 2026 | empty |

The second row for C02 has a 2 in `N` and is left out.
:::

## Prove it

| Check | Raw | Clean |
|---|---|---|
| Rows | 8 | 7: one repeat removed |
| Sum of the amounts | 5,050 | 6,150 |

Can you explain the difference? + 1,200 and + 800 are now numbers, and − 900 is the repeat: 5,050 + 1,200 + 800 − 900 = 6,150. If you can explain every difference, your cleaning is right.

## The cleaning log

| Date | What | Rows | Decision |
|---|---|---|---|
| 30 Dec | City spellings corrected with the table | 4 | |
| 30 Dec | Text amounts turned into numbers | 2 | |
| 30 Dec | C02 was there twice | 1 | Second row left out |
| 30 Dec | C05 without a city | 1 | Unknown; sales team asked |

Four lines like these answer most questions your manager will ask.

## Where this is used

A charity gets donation lists from 20 volunteers. With one mapping table for the cities and the same seven steps, the list for the annual report is finished in an hour and not in a week. The log is part of the audit.

## Guided practice

1. Type `Hydrabad` in `C2`. What do you see, and what do you do?
2. Why does the city formula use `TRIM` inside `VLOOKUP`?

:::answer Check your work
1: CHECK. Add `Hydrabad` with Hyderabad to the mapping table, and enlarge the range in the formula, or make the mapping table an Excel Table. 2: `hyderabad ` in row 8 has a space at the end. Without `TRIM` it would not be found.
:::

## Independent practice

Add three rows with new problems: a phone number in the city column, an amount `1.5k`, and a date from the year 2062. Which formulas find the problem, and which let it pass? Add one check that catches the date.

:::answer Check your work
The city gives CHECK, and the amount gives `#VALUE!`. The date passes without a warning. A check: `=IF(L2>TODAY(),"CHECK","OK")`.
:::

## Common mistakes

- **Removing repeats first.** Different spellings are then not found.
- **`IFERROR(…,"")`** in place of CHECK: the problem disappears.
- **No values pasted.** Before you delete the raw columns, paste the clean ones as values.
- **No log.** After two weeks you will not remember why 12 rows are missing.

## Key takeaways

- Copy, look, text, types, gaps, repeats, check.
- A mapping table learns, and Find and Replace does not.
- Explain every difference between raw and clean.

## Homework

Ask three people to type the same ten addresses without any rules. Join the lists and clean them with the seven steps. Hand in the clean table, the mapping table and a log.
--- quiz
Q easy: What is the first step of cleaning?
+ Keep a copy of the original
- Remove repeats
- Make a chart
- Delete empty rows
> You must always be able to go back.
Q medium: Why do you remove repeats only after you have cleaned the text?
+ Different spellings hide repeats
- Excel cannot remove repeats in text
- It is faster
- Cleaning makes new repeats
> `Priya Nair` and `priya  nair` are the same only after cleaning.
Q medium: What is the advantage of a mapping table over Find and Replace?
+ It can be used again every month, and it shows new spellings
- It needs no formula
- It changes the original
- It finds missing amounts
> A new spelling gives CHECK, and you add it once.
Q medium: Which formula turns the text `₹ 800` in `E2` into a number?
+ `=VALUE(SUBSTITUTE(SUBSTITUTE(E2,"₹","")," ",""))`
- `=VALUE("₹")`
- `=TRIM(E2)`
- `=ROUND(E2,0)`
> First take out the signs, then turn the rest into a number.
Q hard: The raw sum is 5,050 and the clean sum is 6,150. What do you do?
+ Explain the difference row by row
- Use the higher number
- Use the average of both
- Start again from the beginning
> If every difference has a reason, the cleaning is right.
Q hard: `=DATE(RIGHT(D2,4),MID(D2,4,2),LEFT(D2,2))` reads `05-03-2026` as:
+ 5 March 2026
- 3 May 2026
- 26 March 2005
- An error
> Year from the right, month from the middle, day from the left.
Q medium: The mapping formula shows CHECK. What does this mean?
+ The spelling is not in the mapping table yet
- The city is correct
- The cell is empty
- The row is a repeat
> Look at the entry and add it to the table.
Q easy tf: A cleaning log should also contain what you did **not** know.
+ True
> Open questions and decisions are the most important part of the log.
=== 3.11 What-If Analysis
minutes: 45
obj: Build a model with inputs, calculations and results
obj: Answer what-if questions with one-variable and two-variable data tables
obj: Say which input matters most
## Try it before you do it

"What happens to our profit if we raise the price by 10?" You could try it in real life and lose customers. Or you try it in Excel, where mistakes cost nothing.

**Before you start:** finish lesson 2.2. Open the sheet **3.11 What-if** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx).

![Inputs, calculation and result of a small café](/course-img/excel/3-11-model.svg)

## A model has three parts

A **model** is a small copy of reality in numbers. The sheet describes a café:

| Part | Cells | Content |
|---|---|---|
| **Inputs** (yellow) | `B1:B4` | Price 120, cups 500, cost of one cup 70, fixed cost 18,000 |
| **Calculation** | `B6:B7` | Revenue `=B1*B2`, total cost `=B3*B2+B4` |
| **Result** | `B8` | Profit `=B6-B7` = 7,000 |

Fixed cost is there even if nobody buys anything: rent, salaries. The cost of one cup is there for every cup: milk, coffee, cup.

Change a yellow cell and the result changes. Never type a number into a formula of the model, or a question can no longer be asked.

## One question, many answers: the data table

What is the profit at a price of 110, 120, 130 and 140? A **data table** tries all of them for you.

1. The prices are in `D2:D5`.
2. In `E1`, one row **above** and one column to the **right**, type `=B8`.
3. Select `D1:E5`.
4. Data → What-If Analysis → **Data Table**.
5. The prices stand in a **column**, so type `B1` in **Column input cell**. Leave the other box empty. → OK.

Excel puts each price into `B1`, notes the profit and puts the old price back.

:::answer Check your work
| Price | Profit |
|---|---|
| 110 | 2,000 |
| 120 | 7,000 |
| 130 | 12,000 |
| 140 | 17,000 |

Every 10 rupees more bring 5,000, if the number of cups stays at 500.
:::

But will it stay at 500? If the price rises, fewer people will come. So you need two inputs.

## Two inputs at once

1. The prices are in `D9:D12`, and the numbers of cups in `E8:H8`.
2. In the corner, `D8`, type `=B8` in place of the text.
3. Select `D8:H12` → Data → What-If Analysis → **Data Table**.
4. Row input cell: `B2` (cups). Column input cell: `B1` (price).

![Profit for each price and number of cups](/course-img/excel/3-11-table.svg)

:::answer Check your work
| Price | 400 | 500 | 600 | 700 |
|---|---|---|---|---|
| 110 | −2,000 | 2,000 | 6,000 | 10,000 |
| 120 | 2,000 | 7,000 | 12,000 | 17,000 |
| 130 | 6,000 | 12,000 | 18,000 | 24,000 |
| 140 | 10,000 | 17,000 | 24,000 | 31,000 |
:::

Now you can read a decision from the table. At 120 with 500 cups you earn 7,000. If the price goes up to 140 and 100 customers stay away, you still earn 10,000.

## Rules for data tables

- The input cells must be on the **same sheet** as the table.
- You cannot change or delete a single result. Delete the whole block.
- With very large tables, Excel becomes slow. Formulas → Calculation Options → **Automatic Except for Data Tables** helps. Then press **F9** to update.

## Which input matters most?

Change each input by 10%, one after the other, and note the profit:

| Change | Profit | Difference |
|---|---|---|
| Price +10% (132) | 13,000 | +6,000 |
| Cups +10% (550) | 9,500 | +2,500 |
| Cost of one cup −10% (63) | 10,500 | +3,500 |
| Fixed cost −10% (16,200) | 8,800 | +1,800 |

The price has the strongest effect. This is called **sensitivity analysis**, and managers love it, because it shows where to look first.

## Where this is used

A tutor plans group classes. The table shows the income for 4 to 10 students and three prices. She sees at once that six students at the middle price are enough for the room, and decides without fear.

## Guided practice

1. What is the profit if milk becomes more expensive and one cup costs 80?
2. Add a second result to the first table: the revenue.

:::answer Check your work
1: 2,000. 2: Type `=B6` in `F1`, select `D1:F5` and make the table again. Revenue at 130 is 65,000.
:::

## Independent practice

Build a model for a school trip: bus 12,000, entry fee 150 for each student, 40 students. Result: the cost for each student. Make a data table for 25, 30, 35, 40 and 45 students.

:::answer Check your work
Cost for each student = 12,000 ÷ students + 150. The results are 630, 550, 492.86, 450 and 416.67.
:::

## Common mistakes

- **Row and column input cells swapped.** Look at one result you can check by hand.
- **The result formula in the wrong cell** of a one-variable table.
- **Numbers typed into the formulas** of the model.
- **Believing the model.** It is only as good as its assumptions. Write them down.

## Key takeaways

- Inputs, calculation and result are kept apart.
- A data table answers many what-if questions at once.
- Change one input after the other to see which one matters most.

## Homework

Make a model of something you plan: a trip, a party or a small business. Use at least four inputs. Make one data table with two inputs, and write three sentences: the decision, the most important input, and the assumption you trust least.
--- quiz
Q easy: What are the inputs of a model?
+ The values you can change
- The results
- The formulas
- The headings
> Keep them in cells of their own, marked with a colour.
Q easy: A café sells 500 cups at 120. One cup costs 70 and the fixed cost is 18,000. What is the profit?
+ 7,000
- 25,000
- 42,000
- 60,000
> 500 × (120 − 70) − 18,000 = 7,000.
Q medium: The prices stand in a column. Where do you enter the price cell in the Data Table window?
+ Column input cell
- Row input cell
- In both boxes
- In the corner of the table
> The values are in a column, so they replace the column input cell.
Q medium: Where does the result formula stand in a table with two variables?
+ In the top left corner
- Below the table
- In the top right corner
- In every cell
> The corner is the meeting point of the row and the column of inputs.
Q medium: What happens to your price cell when Excel calculates a data table?
+ It keeps its old value
- It gets the last price of the table
- It becomes empty
- It becomes the average price
> Excel only tries the values and then goes back.
Q hard: Price +10% raises the profit by 6,000, and fixed cost −10% by 1,800. What do you learn?
+ The profit reacts more strongly to the price
- Fixed cost is not important at all
- The price should always be raised
- The model is wrong
> Sensitivity shows where a change has the largest effect. It does not say what customers will do.
Q hard: The cost of a bus is 12,000 and the entry fee is 150. What does each of 30 students pay?
+ 550
- 400
- 450
- 580
> 12,000 ÷ 30 + 150 = 550.
Q medium tf: You can delete a single result inside a data table.
+ False
> A data table is one block. Delete all of its results together.
=== 3.12 Goal Seek
minutes: 35
obj: Find the input that leads to a wanted result
obj: Calculate a break-even point with Goal Seek and with a formula
obj: Know the limits of Goal Seek
## Asking backwards

What-if asks: "If I sell 600 cups, what do I earn?" Often the question is the other way round: "I need 15,000. **How many cups must I sell?**" Goal Seek tries values until the result fits.

**Before you start:** finish lesson 3.11. Open the sheet **3.12 Goal Seek** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx).

![Goal Seek changes the number of cups until the profit is 15,000](/course-img/excel/3-12-goal.svg)

## Three fields

Data → What-If Analysis → **Goal Seek**:

| Field | Meaning | Example |
|---|---|---|
| **Set cell** | The result. It must hold a **formula** | `B8` (profit) |
| **To value** | What you want, typed as a number | `15000` |
| **By changing cell** | The input Excel may change. It must hold a **typed value** | `B2` (cups) |

## Step by step

1. **Break-even:** set `B8` to `0` by changing `B2`. You get **360** cups. Below this number the café loses money. Press **Cancel** to keep the old value.
2. **Goal:** set `B8` to `15000` by changing `B2`. You get **660** cups.
3. **Another way to the same goal:** set `B8` to `15000` by changing `B1`, with 500 cups. You get a price of **136**.

Now you have two plans: 160 more cups, or 16 more for each cup. Which one is easier in real life? This is a question for a human being, not for Excel.

:::warning OK overwrites the input
Goal Seek writes its answer into the input cell. Note the old value, press Cancel, or use Ctrl + Z.
:::

## Two more examples on the sheet

- **Marks:** three tests are 72, 65 and 80. The average of four must be 75. Set `E5` to `75` by changing `E4`. You need **83**.
- **Loan:** 500,000 at 9% for 60 months costs 10,379.18 a month. You can pay 15,000. Set `H4` to `15000` by changing `H1`. You can borrow about **722,600**.

## The same with a formula

Simple questions can be solved with a little algebra. The advantage: a formula updates.

| Question | Formula | Result |
|---|---|---|
| Break-even | `=B4/(B1-B3)` | 360 |
| Cups for a profit of 15,000 | `=(15000+B4)/(B1-B3)` | 660 |
| Fourth test | `=75*4-SUM(E1:E3)` | 83 |

Price minus the cost of one cup, here 50, is what each cup gives towards the fixed cost. 18,000 ÷ 50 = 360.

## Limits

- Only **one** input can change. For several inputs and conditions there is the **Solver** add-in (File → Options → Add-ins).
- The answer is close, but not always exact: 359.9998 instead of 360. Round it, and think about the direction: 360.2 cups means 361.
- Sometimes there is **no** answer, or more than one. Then the starting value matters. Begin with a sensible number.
- It works once. When an input changes, start it again.

## Where this is used

A family wants a house loan and can pay 25,000 a month. The bank employee uses Goal Seek and says at once how much they can borrow. Then he changes the rate by half a per cent, to show the risk.

## Guided practice

1. How much may one cup cost at most, so that the café earns 10,000 with 500 cups at 120?
2. How many months does it take to pay back the loan of 500,000 with 12,000 a month?

:::answer Check your work
1: Set `B8` to 10000 by changing `B3`: 64. 2: Set `H4` to 12000 by changing `H3`: about 50.1 months, so 51 payments, the last one smaller.
:::

## Independent practice

You save 5,000 a month at 7% interest a year. After how many months do you have 500,000? Build the model with `=FV(rate/12,months,-5000)`.

:::answer Check your work
About 79 months. `=NPER(7%/12,-5000,0,500000)` gives 79.01.
:::

## Common mistakes

- **The changing cell holds a formula.** Excel refuses it.
- **No connection** between the two cells: the result does not move, and no solution is found.
- **A percentage typed wrongly:** for 9% as a goal, type `0.09` or `9%`, not `9`.
- **Taking the first answer** without asking whether it is possible. −40 cups is not a plan.

## Key takeaways

- Set cell: a formula. Changing cell: a typed input.
- Goal Seek answers "what do I need for…?" for one input.
- Check, round in the right direction, and ask whether the answer makes sense.

## Homework

Find three questions of the type "What do I need for…?" in your life: marks, savings, a sale. Solve each with Goal Seek, and one of them also with a formula.
--- quiz
Q easy: What must the set cell contain?
+ A formula
- A typed number
- Text
- Nothing
> Goal Seek changes an input until the formula gives the wanted result.
Q easy: How many inputs can Goal Seek change at once?
+ One
- Two
- As many as you like
- Three
> For several inputs, use Solver.
Q medium: The fixed cost is 18,000 and each cup gives 50 after its own cost. Where is break-even?
+ 360 cups
- 900 cups
- 50 cups
- 36 cups
> 18,000 ÷ 50 = 360.
Q medium: What happens to the input cell if you press OK?
+ It gets the new value
- It stays the same
- It becomes a formula
- It is locked
> Note the old value first, or press Cancel.
Q medium: Goal Seek says 360.2 units for a profit of 0. How many units do you plan?
+ 361
- 360
- 360.2
- 300
> At 360 there is still a small loss, so round up.
Q hard: Three tests are 60, 70 and 80. What is needed in the fourth for an average of 75?
+ 90
- 75
- 85
- 100
> 4 × 75 = 300, and 300 − 210 = 90.
Q hard: Goal Seek finds no solution, and the result does not move at all. What is the most likely reason?
+ The result does not depend on the changing cell
- The goal is a round number
- The sheet has too many rows
- The goal is too small
> There must be a chain of formulas from the input to the result.
Q medium tf: The answer from Goal Seek updates when you change another input later.
+ False
> It works once. A formula would update.
=== 3.13 Scenario Manager
minutes: 40
obj: Save several sets of inputs under names
obj: Switch between a good, a normal and a bad case
obj: Make a summary report and present it clearly
## Three possible futures

A single plan is almost never right. Managers therefore ask for three: What if things go well? What if they go as expected? What if they go badly? With the **Scenario Manager** you save each set of inputs under a name and switch with two clicks.

**Before you start:** finish lesson 3.11. Open the sheet **3.13 Scenarios** in the [Unit 3 practice workbook](/course-files/excel/unit-3-practice.xlsx).

![Profit in the bad, normal and good scenario](/course-img/excel/3-13-scenarios.svg)

## Scenario, data table or Goal Seek?

| Question | Tool |
|---|---|
| What happens for **many values** of one or two inputs? | Data Table |
| What **input** do I need for a result? | Goal Seek |
| What happens if **several inputs** change together? | Scenario Manager |

In a bad month, the price, the number of customers and the cost of milk may all be worse at the same time. A data table can change only two of them.

## First, give names to the cells

The report shows cell addresses, unless the cells have names. Select `A1:B8` → Formulas → **Create from Selection** → tick only **Left column**. Now the report shows `Profit` and not `$B$8`.

## Step by step: three scenarios

1. Data → What-If Analysis → **Scenario Manager** → **Add**.
2. Name: `Normal`. Changing cells: `B1:B3`. → OK.
3. Keep the values 120, 500 and 70 → **Add**.
4. Name: `Good` → values 130, 600 and 68 → **Add**.
5. Name: `Bad` → values 115, 380 and 75 → **OK**.
6. Select a scenario and press **Show**. The inputs and the profit change.
7. Show **Normal** at the end, so that nobody works with the wrong numbers.

:::answer Check your work
| | Bad | Normal | Good |
|---|---|---|---|
| Price | 115 | 120 | 130 |
| Cups | 380 | 500 | 600 |
| Cost of one cup | 75 | 70 | 68 |
| **Profit** | **−2,800** | **7,000** | **19,200** |
:::

## The report

In the Scenario Manager press **Summary**, choose **Scenario summary** and type `B8` as the result cell. Excel makes a new sheet with all scenarios beside each other.

:::note The report does not update
It is a photo of this moment. If you change the model, delete the report and make a new one.
:::

## A table that updates

For a report that is always right, write the scenarios beside each other and calculate each column with the same formula, as in the solutions file: `=(B12-B14)*B13-B15`. For a drop-down, combine data validation with `INDEX` and `MATCH`: the model takes the inputs of the scenario you choose. Many companies work like this, because everybody can see the numbers.

## What makes a good scenario?

- **Possible, not extreme.** Bad means "one month in ten", not "the end of the world".
- **Inputs that fit together.** If the price goes up, the number of customers rarely goes up as well.
- **A reason for every number:** "380, as in the rainy July".
- **A consequence.** What will you do if the bad case comes?

## Where this is used

A small company plans the coming year with three scenarios. The bad one shows a loss from August. So it talks to the bank in February, while the numbers still look good.

## Guided practice

1. Add a scenario `New machine`: price 120, 500 cups, cost of one cup 62, fixed cost 21,000. You need `B4` as a changing cell too.
2. Is the machine a good idea in the normal case?

:::answer Check your work
1: Edit the scenarios so that the changing cells are `B1:B4`. 2: 500 × (120 − 62) − 21,000 = 8,000. That is 1,000 more than the 7,000 without the machine.
:::

## Independent practice

At how many cups are both ways, with and without the machine, equally good? Use algebra or Goal Seek.

:::answer Check your work
The machine saves 8 for each cup and costs 3,000 more each month: 3,000 ÷ 8 = 375 cups. With fewer cups, the old way is better. In the bad case with 380 cups, the machine hardly helps.
:::

## Common mistakes

- **Changing cells with formulas.** The scenario overwrites them with numbers.
- **Leaving the bad scenario on** and saving the file.
- **Only the best case** in the presentation.
- **Three scenarios without a reason** for the numbers.

## Key takeaways

- A scenario is a named set of inputs that fit together.
- Name the cells first; the report is then easy to read.
- The summary does not update. For a living report, use columns with formulas.

## Homework

Take the model of your lesson 3.11 homework and make three scenarios with a reason for every number. Make a summary report and write for each scenario what you would do.
--- quiz
Q easy: What does a scenario store?
+ A set of input values under a name
- A copy of the workbook
- A chart
- A list of errors
> Show puts these values into the changing cells.
Q medium: Price, customers and cost change at the same time. Which tool fits?
+ Scenario Manager
- Data Table
- Goal Seek
- Text to Columns
> A data table can change at most two inputs.
Q medium: The summary shows `$B$8` in place of Profit. What did you forget?
+ To name the cells
- To save the file
- To sort the scenarios
- To format the cell
> With names, the report shows words.
Q easy tf: The scenario summary updates when you change the model.
+ False
> It is a copy of one moment. Make it again after a change.
Q hard: What is wrong with a scenario "Good" with a much higher price **and** many more customers, without any reason?
+ The inputs do not fit together
- It has too few inputs
- The profit is too high for Excel
- A good scenario needs a loss
> A higher price usually brings fewer customers, unless there is a reason such as a new location.
Q medium: What should you do after you have shown the bad scenario to somebody?
+ Show the normal scenario again
- Delete the bad scenario
- Protect the sheet
- Change the formulas
> Otherwise others may go on working with the bad numbers.
Q hard: A machine saves 8 for each cup and costs 3,000 more a month. From how many cups is it worth it?
+ More than 375
- More than 3,000
- More than 300
- More than 240
> 3,000 ÷ 8 = 375.
Q medium: Which question belongs to Goal Seek and not to the Scenario Manager?
+ How many cups do I need for a profit of 15,000?
- What happens in a bad month?
- How do three plans compare?
- What if price and cost change together?
> Goal Seek looks for one input that leads to a wanted result.
=== 3.14 Unit 3 Exam and Practical Assignment
minutes: 130
obj: Show what you have learned in lessons 3.1 to 3.13
obj: Clean a real-looking customer list and answer a business question with a model
## How this works

1. **Practical assignment** (about 100 minutes): two parts in Excel. Your teacher marks them with the points below.
2. **Unit exam** (about 30 minutes): 24 questions with automatic marking, at the end of this page. You need **80%** to finish the unit, and you can try again.

**Before you start:** finish lessons 3.1 to 3.13.

## Part 1: the customer database

:::note The situation
Three branches have typed their customers into one list. The sales manager wants to send an invitation to every customer, exactly once, and wants to know how many customers live in each city.
:::

Download the [customer database](/course-files/excel/customer-database.xlsx).

**Tasks**

1. Save the file as `Unit3-Customers-YourName.xlsx`. Keep the sheet `Data` as it is, and work on a copy named `Clean`.
2. Write a quality report on a sheet named `Log`: each problem, the number of rows and your decision.
3. Clean the names.
4. Correct the cities with a mapping table: Hyderabad, Chennai, Mumbai, Pune, Delhi and Kolkata.
5. Remove repeated customers by Customer ID.
6. Mark customers without an email.
7. On a sheet named `Summary`, show the customers for each city and for each type.
8. Put a drop-down list with the six cities on the City column, so that no new spelling can appear.

**Check your numbers**

| What | Result |
|---|---|
| Rows in the raw list | {{cust.raw}} |
| Customers after cleaning | {{cust.n}} |
| Repeated rows | {{cust.dup}} |
| Raw rows with wrong spaces or capitals in the name | {{cust.names}} |
| Customers without an email | {{cust.noemail}} |
| Customers in Hyderabad | {{cust.hyd}} |
| Customers in Mumbai | {{cust.mum}} |
| Online customers | {{cust.online}} |

## Part 2: a lunch service

:::note The situation
A lunch service sells 600 meals a month at 250. Each meal costs 160 to make, and the fixed cost is 45,000 a month.
:::

9. Build a model with inputs, calculation and result on a sheet named `Model`.
10. Make a data table for prices of 230 to 280 in steps of 10, and for 500, 600 and 700 meals.
11. Find with Goal Seek the break-even point, and the price for a profit of 18,000 with 600 meals. Write both answers beside the model.
12. Make the scenarios Normal, Bad (240, 520 meals, cost 165) and Good (260, 700 meals, cost 155), with a summary.
13. Write three sentences for the owner: result, risk, recommendation.

**Check your numbers:** profit 9,000; break-even 500 meals; price 265; Bad −6,000; Good 28,500.

## How it is marked (60 points)

| What | Points |
|---|---|
| Quality report and log with decisions | 10 |
| Names, cities and repeats are right | 16 |
| Mapping table and drop-down list work | 8 |
| Summary by city and type | 6 |
| Model without typed numbers in the formulas | 6 |
| Data table, Goal Seek and scenarios are right | 10 |
| Three clear sentences for the owner | 4 |

Try it on your own first, then compare part 1 with the [customer solution](/course-files/excel/customer-database-solution.xlsx).

## A quick check before the exam

Can you do these without looking them up?

- Say what `COUNT` and `COUNTA` tell you about a column.
- Explain why repeats are removed after cleaning.
- Write the rule that colours a whole row.
- Choose between a data table, Goal Seek and scenarios.

If one of them is difficult, go back to lessons 3.1, 3.10, 3.8 or 3.13 first.
--- quiz
Q easy: `COUNTA` gives 80 and `COUNT` gives 78 for a column of prices. What do you look for?
+ Two prices stored as text
- Two empty cells
- Two repeated prices
- Two negative prices
> Two cells are filled, but not with numbers.
Q easy: What is the quickest test for impossible values in a column of ages?
+ `MIN` and `MAX`
- `SUM`
- `LEN`
- `UPPER`
> Typing mistakes are usually the smallest or the largest value.
Q medium: You sort only the salary column and refuse to expand the selection. What happens?
+ The salaries no longer belong to the right people
- The list is sorted correctly
- Excel deletes the names
- The formulas are lost
> Always click one cell and let Excel move whole rows.
Q medium: A filter is on. Which formula gives the average of the visible rows?
+ `=SUBTOTAL(101,E2:E13)`
- `=AVERAGE(E2:E13)`
- `=SUBTOTAL(109,E2:E13)`
- `=AVERAGEIF(E2:E13,">0")`
> 101 means average and 109 means sum.
Q medium: You want to keep the newest order of each customer. What do you do before Remove Duplicates?
+ Sort by date, newest first
- Sort by date, oldest first
- Filter for the newest month
- Nothing
> Excel keeps the first row of each group.
Q medium: Which two rows does Remove Duplicates treat as the same?
+ `a@x.com` and `A@X.COM`
- `a@x.com` and `a@x.com ` with a space
- `Ravi` and `Ravi K`
- `Hyd` and `Hyderabad`
> Capitals make no difference, but a space does.
Q medium: A CSV file has the code `0071`. How does it stay complete in Text to Columns?
+ Set the column to Text in step 3
- Set the column to General in step 3
- Choose Fixed width
- Sort the column first
> General turns it into the number 71.
Q hard: Text to Columns shows 4 March for a date that means 3 April. What was wrong in step 3?
+ The order of day and month: DMY was needed
- The separator
- The destination
- The text qualifier
> MDY reads the first number as the month.
Q easy: What do you type before you press Ctrl + E?
+ One example of the result
- A formula
- The heading only
- The number of rows
> Flash Fill learns from the example.
Q medium: Which result updates by itself when the name in `A2` changes?
+ `=PROPER(TRIM(A2))`
- A name made by Flash Fill
- A name made by Text to Columns
- A name made by Find and Replace
> Only a formula stays connected to the data.
Q medium: You replace `Mum` by `Mumbai`, and some cells become `Mumbaibai`. Which option was missing?
+ Match entire cell contents
- Match case
- Look in: Formulas
- Within: Sheet
> Mum is also part of the word Mumbai.
Q medium: Which search finds a real question mark?
+ `~?`
- `?`
- `*?`
- `"?"`
> The sign `~` takes away the special meaning.
Q easy: Which rule gives a drop-down list in a cell?
+ Data Validation, List
- Conditional Formatting
- Goal Seek
- Text to Columns
> The source can be a range or typed words.
Q hard: Which entry can break a validation rule without a warning?
+ A pasted value
- A typed value
- A value chosen from the list
- A value typed after F2
> Validation does not check pasted data.
Q hard: Which formula colours the rows of `A2:F50` in which column F is "Late"?
+ `=$F2="Late"`
- `=F$2="Late"`
- `=$F$2="Late"`
- `=A2="Late"`
> The column is locked, and the row is free.
Q medium: Sales are 100, 200, empty and 0. What does `AVERAGE` give?
+ 100
- 150
- 75
- An error
> (100 + 200 + 0) ÷ 3 = 100. The empty cell is skipped, and the zero counts.
Q medium: Which statement about missing values is right?
+ Report how many are missing, and what you did with them
- Always replace them with 0
- Always delete the row
- Always use the average
> The right treatment depends on the question, but it must be visible.
Q medium: What does a mapping table do?
+ It gives the correct spelling for each known variant
- It shows cities on a map
- It counts repeats
- It stores old versions
> The clean value is found with a lookup.
Q hard: Raw sum 10,000, clean sum 9,200. One repeat of 1,300 was removed. What else must have happened?
+ Amounts of 500 in total were turned from text into numbers
- Another repeat of 800 was removed
- Nothing else
- An amount of 2,100 was deleted
> 10,000 − 1,300 = 8,700, and 9,200 − 8,700 = 500.
Q medium: A data table has prices in a column and quantities in a row. Which cell belongs in Row input cell?
+ The quantity cell of the model
- The price cell of the model
- The profit cell
- The first cell of the table
> The values in the row are quantities, so they replace the quantity cell.
Q medium: Which question is made for Goal Seek?
+ Which price gives a profit of 20,000?
- What is the profit at five different prices?
- How do three plans compare?
- Which rows are repeated?
> One wanted result, one input to change.
Q hard: A meal sells for 250 and costs 160, with a fixed cost of 45,000. Where is break-even?
+ 500 meals
- 180 meals
- 281 meals
- 450 meals
> 45,000 ÷ (250 − 160) = 500.
Q medium tf: The scenario summary must be made again after the model has changed.
+ True
> It is a fixed copy and does not update.
Q easy tf: You should clean the only copy of a list, so that there is no confusion.
+ False
> Always keep the original, so that you can go back and compare.
