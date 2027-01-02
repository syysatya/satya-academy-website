=== 9.1 Year, Quarter and Month to Date
## How much so far?

In the middle of the year nobody asks only for June. Managers ask: "How much have we sold **since January**?" This is a year-to-date value, short **YTD**. DAX has ready-made functions for it. They are easy to write, but they work only when the date table meets some conditions.

**Before you start:** finish lesson 4.4 (date table) and lesson 7.3 (`CALCULATE`).

@pic flow | How sales add up in 2025 | January: {{m25_1}} | February adds {{m25_2}}: {{ytd_2}} so far | *March adds {{m25_3}}: {{ytd_3}} so far

## The short form

```
Sales YTD = TOTALYTD ( [Total Sales], 'Date'[Date] )
```

`TOTALQTD` and `TOTALMTD` do the same for the quarter and the month.

## The long form

```
Sales QTD =
CALCULATE ( [Total Sales], DATESQTD ( 'Date'[Date] ) )
```

`DATESQTD` returns a **table of dates**: from the first day of the quarter to the last visible day. `CALCULATE` uses it as a filter. So time intelligence is not magic. It is a filter on dates, and everything from unit 7 is still true. The long form has one advantage: you can add more filters.

| Month in 2025 | Sales | QTD | YTD |
|---|---|---|---|
| April | {{m25_4}} | {{m25_4}} | |
| May | {{m25_5}} | {{qtd_5}} | |
| June | {{m25_6}} | {{qtd_6}} | {{ytd_6}} |

## The conditions

1. There is a separate **date table** with one row for each day.
2. It has **no gaps**, and it covers full years, also when nothing was sold.
3. It is **marked as a date table** (lesson 1.4).
4. The visual uses year and month **from the date table**, not `Sales[OrderDate]`.

:::warning The hidden date tables
If **Auto date/time** is switched on, Power BI makes a hidden date table for each date column. Switch it off for this course. With one visible date table you always know which dates are used.
:::

## Stop the line in the future

In June, a real YTD line goes on flat until December, because "since January" has a value in December too. Stop it after the last day with data:

```
Sales YTD to Today =
VAR LastOrder = CALCULATE ( MAX ( Sales[OrderDate] ), REMOVEFILTERS () )
RETURN
    IF ( MIN ( 'Date'[Date] ) <= LastOrder, [Sales YTD] )
```

A month that begins after the last order stays empty. Our dataset ends on 31 December 2025, so here you see no difference. In a live report you do.

## Step by step

1. Check the date table: **Table view** → select `Date` → **Table tools** → **Mark as date table** is on.
2. Write `Sales YTD` and `Sales QTD`.
3. Make a matrix: `'Date'[Year]` and `'Date'[Month]` in the rows, then `[Total Sales]`, `[Sales QTD]`, `[Sales YTD]`.
4. June 2025 must show {{ytd_6}} in the YTD column. Add January to June with a calculator once.
5. Look at January 2025: the value starts again with {{m25_1}}.
6. Look at the total: YTD shows {{sales25}}. The last visible date is 31 December 2025, so you see only the year 2025.

## Where this is used

Budget used since January, rainfall since 1 June, patients since the start of the quarter, kilometres of a car fleet since the last service year.

## Guided practice

A student uses `TOTALYTD ( [Total Sales], Sales[OrderDate] )`. Some months look right, others do not. The next shop has no sales on Sundays. What do you tell the student?

:::solution
`Sales[OrderDate]` is not a date table. It has gaps (Sundays) and repeated days, and the filters of the visual stand on other columns. Use `'Date'[Date]` from a marked date table with every day of the year, and take year and month for the visual from the same table.
:::

## Independent practice

Write `Profit YTD` and `Orders YTD`. Show the profit margin for the year to date. Is it right to use `TOTALYTD` on the margin measure? Test it in two months by hand.

## Common mistakes

- **A date table that ends today.** Full-year functions need the full year.
- **Sorting months by name.** April then comes first, and the YTD line jumps.
- **Adding YTD values.** January YTD plus February YTD counts January twice.

## Key takeaways

- YTD means: from 1 January to the last visible day.
- The functions return dates, and `CALCULATE` filters by them.
- A complete, marked date table is the base of everything.

## Homework

Solve the lab challenge **Sales since 1 January**.
--- quiz
Q easy: What does a year-to-date value contain?
+ Everything from the start of the year to the last visible day
- Everything from today back to the same day last year
- The value of the last month of the year
- The average of all months of the year
> The period begins on the first day of the year and ends with the current cell.
Q easy tf: A date table may leave out days on which the shop was closed.
+ False
> Time intelligence needs every day. Missing days give wrong or empty results.
Q medium: January has sales of 40, February 30 and March 50. What is the YTD value of March?
+ 120
- 50
- 80
- 40
> All three months are added: 40 + 30 + 50.
Q medium: What does `DATESYTD ( 'Date'[Date] )` return?
+ A table with dates
- The sales since January
- The number of days of the year
- The first date as a text
> CALCULATE uses this table as a filter.
Q medium: The YTD line goes on flat after the last day with data. What is the reason?
+ The date table contains future days, and "since January" has a value there
- The sales table contains wrong orders in the future
- The line chart cannot show empty months
- The date table is not marked as a date table
> This is correct behaviour. Hide future months with a condition.
Q medium: Which column belongs on the axis of a YTD chart?
+ The month from the date table
- The order date from the sales table
- The shipping date from the sales table
- The month as a text from the source file
> The function and the axis must use the same date table.
Q hard: A table shows two years. What does the total row of a YTD measure show?
+ The YTD value of the last day, so only the last year
- The sum of both years
- The average of both years
- An empty cell in all cases
> The function looks at the last visible date of the total.
Q hard: QTD in May is 70, and the sales of May are 30. What were the sales of April?
+ 40
- 100
- 30
- 70
> The quarter starts in April: April + May = 70.
=== 9.2 Comparing Periods
## Better than last year?

"November is 48% below last year!" The team is in shock. Then somebody asks: "What is the date today?" It is 15 November. Half a month was compared with a full month. The comparison of periods is the most used calculation in business, and one of the most frequent sources of false alarms.

**Before you start:** finish lesson 9.1.

@pic cards | The same day, two comparisons: 1 to 15 November 2025 | Unfair, with the full November 2024: {{unfair}} | *Fair, with 1 to 15 November 2024: {{fair}}

## Move the dates

| Function | Moves | Result |
|---|---|---|
| `SAMEPERIODLASTYEAR` | One year back | March 2025 → March 2024 |
| `DATEADD ( …, -1, MONTH )` | Any number of days, months, quarters or years | March → February |
| `PARALLELPERIOD ( …, -1, MONTH )` | Like `DATEADD`, but always **full** periods | 10 March → all of February |

```
Sales Last Year =
CALCULATE ( [Total Sales], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )
```

```
Sales Previous Month =
CALCULATE ( [Total Sales], DATEADD ( 'Date'[Date], -1, MONTH ) )
```

The change in percent:

```
Change to Last Year =
VAR Before = [Sales Last Year]
RETURN
    DIVIDE ( [Total Sales] - Before, Before )
```

| Month | 2024 | 2025 | Change |
|---|---|---|---|
| March | {{m24_3}} | {{m25_3}} | {{mar_yoy}} |
| October | {{m24_10}} | {{m25_10}} | {{oct_yoy}} |
| November | {{m24_11}} | {{m25_11}} | {{nov_yoy}} |

## Last month or last year?

November 2025 is {{nov_mom}} compared with October, but {{nov_yoy}} compared with November 2024. Both are true. October is the festival month in our data, so the month after it is always weaker. When a business has **seasons**, compare with last year. Use the previous month for numbers without seasons, such as the error rate of a machine.

## Compare unfinished periods fairly

Take only the days that are already over, and move **these** days one year back:

```
Last Year So Far =
VAR LastOrder = DATE ( 2025, 11, 15 )
VAR DaysOver =
    FILTER ( VALUES ( 'Date'[Date] ), 'Date'[Date] <= LastOrder )
RETURN
    CALCULATE ( [Total Sales], SAMEPERIODLASTYEAR ( DaysOver ) )
```

Here the day is typed in, because our dataset is complete and we only play "today is 15 November". In a live report write:

```
VAR LastOrder = CALCULATE ( MAX ( Sales[OrderDate] ), REMOVEFILTERS () )
```

For November 2025 the sales of the first 15 days are {{half}}, and `Last Year So Far` is {{half24}}. December stays empty, because none of its days is over.

:::tip Use the last order, not TODAY()
`TODAY ()` can be in front of the data, for example when the refresh failed at night. The last date in the data is always honest.
:::

## Step by step

1. Write the three measures `Sales Last Year`, `Sales Previous Month` and `Change to Last Year`.
2. Show them by year and month. For 2024 the last year is empty, because the data begins there.
3. Write `Last Year So Far` with the fixed date. Write `Sales So Far` in the same way, without `SAMEPERIODLASTYEAR`.
4. Look at November 2025: {{half}} against {{half24}} gives {{fair}}.
5. Look at the row 2025: both measures now stop at 15 November in both years.

## Where this is used

Sales against last year, patients against last month, electricity use against last summer, website visitors against last week.

## Guided practice

A café wants to compare **today** with the same day last year. Last year it was a Sunday, now it is a Monday. What is a better comparison?

:::solution
Compare with the day 364 days ago: 364 is 52 full weeks, so the weekday is the same. `DATEADD ( 'Date'[Date], -364, DAY )` does this. Or compare full weeks. For a café the weekday is more important than the date.
:::

## Independent practice

Write `Sales Previous Quarter` with `DATEADD`. Which quarter of 2025 grew most against the quarter before? Would you report this growth to a manager? Think of the season.

## Common mistakes

- **A part against a full period.** Always look at the last day with data.
- **Showing growth without the base.** Plus 200% of ₹500 is still small.
- **Festivals that move.** Diwali can be in October or in November. Compare October and November together.

## Key takeaways

- Time functions move the dates, and the measure stays the same.
- Business with seasons: compare with last year.
- Compare the same number of days.

## Homework

Solve the lab challenge **Growth against last year**, and begin the table for Assignment 9.
--- quiz
Q easy: Which function moves the dates exactly one year back?
+ SAMEPERIODLASTYEAR
- DATESYTD
- LASTDATE
- TOTALQTD
> DATEADD with -1 and YEAR gives the same result.
Q easy: Sales rise from 200 to 250. What is the growth?
+ 25%
- 20%
- 50%
- 80%
> The difference of 50 is divided by the old value, 200.
Q medium: It is 10 June. June shows minus 65% against last June. What do you check first?
+ Whether full June is compared with ten days
- Whether the date table has enough columns
- Whether the measure is a whole number
- Whether the chart is sorted by sales
> Ten of thirty days explain a fall of this size.
Q medium: A shop sells most in the festival month. Which comparison is best for the month after it?
+ The same month of the last year
- The festival month just before it
- The average of the last two weeks
- The best month of the year
> Last year has the same season, so the comparison is fair.
Q medium tf: For a visible period of 10 to 20 March, PARALLELPERIOD with -1 and MONTH returns the whole of February.
+ True
> DATEADD would return only 10 to 20 February.
Q medium: Why is the last order date often better than TODAY () in a measure?
+ The data can be older than today
- TODAY () cannot be used in measures
- TODAY () always returns the first day of the month
- The last order date is always in the future
> If a refresh is missing, TODAY () would count days without data.
Q hard: Why does a comparison with the day 364 days ago make sense?
+ It is the same weekday
- It is the same date in leap years
- It is always in the same month
- It is the last day with data
> 364 days are exactly 52 weeks.
Q hard: Growth in October is plus 30%, in November minus 20%. Diwali was in November last year and is in October this year. What do you do?
+ Compare October and November together with last year
- Report the fall of November as a serious problem
- Remove both months from the report
- Compare November with October of this year
> The festival moved. Two months together show the real change.
=== 9.3 Rolling Periods and Moving Averages
## Calm the line

A chart by day jumps up and down. A chart by month is calmer, but each festival still makes a peak. Is the business really growing? A **rolling** value looks at the last months together and moves on step by step. The line becomes smooth, and the direction becomes visible.

**Before you start:** finish lesson 9.2.

@pic bars | Average of the last three months, in rupees, 2025 | July to September: {{avg_sep}} | August to October: {{avg_oct}} | September to November: {{avg_nov}} | *October to December: {{avg_dec}}

## The window of dates

```
Sales Last 3 Months =
CALCULATE (
    [Total Sales],
    DATESINPERIOD ( 'Date'[Date], MAX ( 'Date'[Date] ), -3, MONTH )
)
```

`DATESINPERIOD` needs four things: the date column, a start day, a number and a unit. Here: "From the last visible day, go **back** three months." In the row October 2025 the window is 1 August to 31 October.

| Month 2025 | Sales | Last 3 months | Average |
|---|---|---|---|
| September | {{m25_9}} | {{roll_sep}} | {{avg_sep}} |
| October | {{m25_10}} | {{roll_oct}} | {{avg_oct}} |
| November | {{m25_11}} | {{roll_nov}} | {{avg_nov}} |
| December | {{m25_12}} | {{roll_dec}} | {{avg_dec}} |

Sales fell from October to November, but the average still rose. August left the window, and November, which is stronger than August, came in.

## The moving average

Divide by the number of months, but only when the window is full:

```
Sales Average 3 Months =
VAR LastThree =
    DATESINPERIOD ( 'Date'[Date], MAX ( 'Date'[Date] ), -3, MONTH )
VAR MonthsFound =
    CALCULATE ( COUNTROWS ( VALUES ( 'Date'[YearMonth] ) ), LastThree )
RETURN
    IF (
        MonthsFound = 3,
        DIVIDE ( CALCULATE ( [Total Sales], LastThree ), 3 )
    )
```

In February 2024 the window holds only two months, {{roll_feb24}} together. Without the test the average would be far too low, and the line would seem to grow at the start.

## How long should the window be?

| Window | Good for | Weak point |
|---|---|---|
| 7 days | Daily data: each weekday is in it once | Still moves with festivals |
| 3 months | A quick view of the direction | Keeps the seasons |
| 12 months | The long direction: all seasons are in it once | Reacts slowly to a change |

Choose a window that contains **one full cycle**. A window of 5 or 10 days is a bad idea for a shop, because some weekdays are then counted more often than others.

:::note Smooth means late
A moving average looks back. It shows a turn later than the single values. Show both: the single values as light columns, the average as a strong line.
:::

## Step by step

1. Write `Sales Last 3 Months` and compare December 2025 with the table: {{roll_dec}}.
2. Write `Sales Average 3 Months`. January and February 2024 stay empty.
3. Copy the first measure to `Sales Last 12 Months` and change `-3` to `-12`. June 2025 shows {{roll12_jun}}, December 2025 shows {{roll12_dec}}.
4. Insert a **Line and clustered column chart**: month on the x-axis, `[Total Sales]` as columns, the 3-month average as line.
5. Ask somebody who does not know the data: "Are sales growing?" The answer should come in five seconds.

## Where this is used

Number of sick people in the last 7 days, average temperature of 30 years, fuel use of the last 10 trips, average of share prices over 50 days.

## Guided practice

A hospital shows new patients by day. On Sundays there are nearly none. The team uses a moving average of 5 days and the line still jumps. Explain and repair it.

:::solution
Some windows of 5 days contain the Sunday and some do not. So the average falls and rises every week. With 7 days each window has exactly one Sunday, and the jump disappears. Change `-5` to `-7` and divide by 7.
:::

## Independent practice

Write a moving average of 7 days for `[Total Sales]` and show it for November 2025 by day. Then find the day with the highest average. What can you say about this week, and what not?

## Common mistakes

- **`MIN` instead of `MAX` as the start day.** The window then ends at the beginning of the month.
- **Incomplete windows at the start.** Hide them.
- **Adding rolling values.** Each month is in three windows, so the sum counts it three times.

## Key takeaways

- `DATESINPERIOD` builds a window that ends on the last visible day.
- The window should hold one full cycle.
- A moving average shows the direction, but it shows it late.

## Homework

Solve the lab challenges **Rolling three months** and **The last 30 days of data**.
--- quiz
Q easy: What is a moving average for?
+ To make the direction of a jumping line visible
- To show the highest value of each month
- To tell exactly what will happen next month
- To replace the date table in a model
> It calms short jumps, so that the long movement can be seen.
Q easy tf: A moving average shows a turn later than the single values.
+ True
> The window still contains older values, so it reacts slowly.
Q medium: `DATESINPERIOD ( 'Date'[Date], MAX ( 'Date'[Date] ), -3, MONTH )` stands in the row May 2025. Which days does it return?
+ 1 March to 31 May
- 1 February to 30 April
- 1 May to 31 July
- 1 January to 31 May
> It starts on 31 May and goes back three months, including May.
Q medium: A shop is closed on Sundays. Which window is best for daily values?
+ 7 days
- 5 days
- 10 days
- 3 days
> Seven days always contain each weekday exactly once.
Q medium: Why do you hide the first two months of a 3-month average?
+ Their window is not full
- They contain the highest values
- They belong to another financial year
- The function returns an error there
> Dividing one or two months by three would give values that are too low.
Q medium: The months show 30, 60, 90 and 30. What is the 3-month average of the fourth month?
+ 60
- 30
- 52.5
- 90
> (60 + 90 + 30) / 3 = 60.
Q hard: The last 12 months are rising, although the last month is lower than the month before. How is this possible?
+ The last month is higher than the same month a year ago
- The window contains thirteen months by mistake
- The last month is not part of the window
- The rolling value always rises with time
> In each step one new month comes in, and the same month of last year goes out.
Q hard: A student adds the "last 3 months" values of all 12 months of a year. What is wrong?
+ Most months are counted three times
- The values are texts and cannot be added
- The result is too small by the factor three
- Only the first quarter is counted
> Each month is part of three windows.
=== 9.4 Fiscal Calendars
## The year that starts in April

In India the financial year runs from **1 April to 31 March**. For the finance team "this year" is not the calendar year. A report that mixes the two gives a wrong answer to a simple question. This lesson adds the financial year to the date table and uses it in measures.

**Before you start:** finish lesson 9.1. In lesson 4.4 you saw the same columns in Power Query.

@pic steps | The financial year 2025-26 in quarters | Q1: April, May, June 2025 | Q2: July, August, September 2025 | Q3: October, November, December 2025 | *Q4: January, February, March 2026, the next calendar year but the same financial year

## Columns in the date table

Add calculated columns to `Date`, if you did not make them in Power Query:

```
FiscalMonthNo = MOD ( 'Date'[MonthNo] + 8, 12 ) + 1
```

```
FiscalStartYear =
IF ( 'Date'[MonthNo] >= 4, 'Date'[Year], 'Date'[Year] - 1 )
```

```
FiscalYear =
"FY " & 'Date'[FiscalStartYear] & "-" & RIGHT ( 'Date'[FiscalStartYear] + 1, 2 )
```

```
FiscalQuarter = "Q" & ROUNDUP ( 'Date'[FiscalMonthNo] / 3, 0 )
```

```
FiscalMonth = 'Date'[Month]
```

Test the formulas with four months:

| Month | MonthNo | FiscalMonthNo | FiscalYear | FiscalQuarter |
|---|---|---|---|---|
| April 2024 | 4 | 1 | FY 2024-25 | Q1 |
| December 2024 | 12 | 9 | FY 2024-25 | Q3 |
| January 2025 | 1 | 10 | FY 2024-25 | Q4 |
| March 2025 | 3 | 12 | FY 2024-25 | Q4 |

## Sort the months

`FiscalMonth` is a copy of the month name. Why a copy? One column can have only **one** sort column. `Month` is sorted by `MonthNo` (January first). `FiscalMonth` is sorted by `FiscalMonthNo` (April first). Each chart takes the column that it needs.

## Financial year to date

The time functions take the **last day** of the year as an extra argument:

```
Sales Fiscal YTD =
TOTALYTD ( [Total Sales], 'Date'[Date], "3-31" )
```

For June 2025 the value is {{fytd_jun}}: April, May and June. The normal YTD is {{ytd_6}}, because it begins in January.

## Compare financial years

| Financial year | In our data | Sales |
|---|---|---|
| FY 2023-24 | Only January to March 2024 | {{fy2324}} |
| FY 2024-25 | All 12 months | {{fy2425}} |
| FY 2025-26 | April to December 2025 | {{fy2526}} |

Is the last year worse? No, it has only nine months. April to December 2024 had {{fy2425_9}}. So the fair growth is {{fy_growth}}.

`[Sales Last Year]` works with these columns too: it moves the visible **dates**, and it does not matter how you call the years.

:::warning Full financial years in the date table
Our date table ends on 31 December 2025. For a real financial report it must go to 31 March 2026 and begin on 1 April. Otherwise the first and the last year are not complete.
:::

## Step by step

1. Add the five columns to `Date`.
2. Select `FiscalMonth` → **Column tools** → **Sort by column** → `FiscalMonthNo`.
3. Make a matrix: `FiscalYear` in the rows, `FiscalMonth` in the columns, `[Total Sales]` as value. April must stand on the left.
4. Compare the row totals with the table above.
5. Write `Sales Fiscal YTD` and show it by `FiscalYear` and `FiscalMonth`. It starts again in April.
6. Make a hierarchy `FiscalYear` → `FiscalQuarter` → `FiscalMonth`, so that readers can drill down.

## Where this is used

Accounts and tax, government budgets, school years from June or July, harvest years, contracts that begin in any month.

## Guided practice

A college year runs from 1 July to 30 June. Write the month number (July = 1) and the last argument for `TOTALYTD`.

:::solution
```
CollegeMonthNo = MOD ( 'Date'[MonthNo] + 5, 12 ) + 1
```
Test: July 7 + 5 = 12, MOD is 0, plus 1 is 1. June 6 + 5 = 11, plus 1 is 12. The last day of the year is `"6-30"`.
:::

## Independent practice

Show sales by `FiscalQuarter` for FY 2024-25 and FY 2025-26 next to each other. Which quarter cannot be compared, and why? Write a note for the reader below the chart.

## Common mistakes

- **"Q1" without a name.** Is it January or April? Write "FY Q1" when both exist in a report.
- **Year and fiscal month in one visual.** January 2025 then stands in the wrong line.
- **Comparing nine months with twelve.**

## Key takeaways

- Fiscal years are columns in the date table.
- `"3-31"` tells the functions where the year ends.
- Sort a copy of the month name by the fiscal month number.

## Homework

Solve the lab challenge **The Indian financial year**. Add the financial year to date to Assignment 9.
--- quiz
Q easy: To which Indian financial year does February 2026 belong?
+ FY 2025-26
- FY 2026-27
- FY 2024-25
- FY 2023-24
> The financial year 2025-26 ends on 31 March 2026.
Q easy tf: In the Indian financial year, April is the first month.
+ True
> The year runs from 1 April to 31 March.
Q medium: What does "3-31" mean in `TOTALYTD ( …, "3-31" )`?
+ The last day of the year is 31 March
- The first day of the year is 3 January
- The year has 331 days with data
- Only the days from 3 to 31 are used
> The function begins again on the next day, 1 April.
Q medium: Why do you make a second column with the month name?
+ A column can be sorted by only one other column
- A column can be used in only one visual
- The first column cannot be used with measures
- The model needs two columns for each relationship
> One copy starts with January, the other with April.
Q medium: What is `MOD ( 1 + 8, 12 ) + 1`, the fiscal month of January?
+ 10
- 9
- 1
- 12
> 9 divided by 12 leaves 9, plus 1 is 10.
Q medium: In which fiscal quarter is November?
+ Q3
- Q4
- Q2
- Q1
> October, November and December are the months 7 to 9 of the financial year.
Q hard: FY 2025-26 shows lower sales than FY 2024-25, but the data ends in December 2025. What do you do?
+ Compare April to December of both years
- Multiply the new year by 12 and divide by 9 without a note
- Report a fall of the sales to the managers
- Remove FY 2024-25 from the report
> The same nine months give a fair comparison.
Q hard: A date table runs from 1 January 2024 to 31 December 2025. How many complete Indian financial years does it contain?
+ One
- Two
- Three
- None
> Only April 2024 to March 2025 is complete. At both ends a part is missing.
=== 9.5 Weeks and Custom Calendars
## Weeks do not fit into months

Shops, factories and newspapers think in weeks. A week has seven days and always the same weekdays, so weeks are easy to compare. But a week can begin in one month and end in the next one, or even in the next year. The classic time functions of DAX know days, months, quarters and years, but no weeks. So you learn how to write time intelligence yourself.

**Before you start:** finish lessons 9.2 and 7.5.

@pic cards | Christmas week 2025 compared with two other weeks | Week before, 15 to 21 December 2025: {{w51}} | *This week, 22 to 28 December 2025: {{w52}} | One year before, 23 to 29 December 2024: {{w52_24}}

## Week columns

```
WeekStart = 'Date'[Date] - WEEKDAY ( 'Date'[Date], 2 ) + 1
```

`WEEKDAY ( …, 2 )` counts Monday as 1 and Sunday as 7. So every day gets the date of its Monday. Set the data type to **Date**. This one column is the most useful one: it is clear, it sorts itself, and it has no problem at the end of the year.

For week numbers many companies use the rule **ISO 8601**: the week starts on Monday, and it belongs to the year in which its **Thursday** lies.

```
IsoWeek = WEEKNUM ( 'Date'[Date], 21 )
```

```
IsoYear = YEAR ( 'Date'[Date] - WEEKDAY ( 'Date'[Date], 2 ) + 4 )
```

| Date | Year | IsoWeek | IsoYear |
|---|---|---|---|
| Sunday, 28 December 2025 | 2025 | 52 | 2025 |
| Monday, 29 December 2025 | 2025 | 1 | 2026 |
| Wednesday, 31 December 2025 | 2025 | 1 | 2026 |

:::warning Never mix Year and IsoWeek
"2025, week 1" would contain days from January **and** from the end of December 2025. Use `IsoYear` together with `IsoWeek`.
:::

## Compare weeks

Seven days back is the week before. 364 days back are 52 weeks, so the same weekdays one year earlier:

```
Sales Previous Week =
CALCULATE ( [Total Sales], DATEADD ( 'Date'[Date], -7, DAY ) )
```

```
Sales 52 Weeks Ago =
CALCULATE ( [Total Sales], DATEADD ( 'Date'[Date], -364, DAY ) )
```

## Time intelligence without ready-made functions

The pattern has always three steps: find the last visible day, work out the first day, filter between them.

```
Sales Week to Date =
VAR LastDay = MAX ( 'Date'[Date] )
VAR Monday = LastDay - WEEKDAY ( LastDay, 2 ) + 1
RETURN
    CALCULATE (
        [Total Sales],
        'Date'[Date] >= Monday && 'Date'[Date] <= LastDay
    )
```

The same pattern for the ISO year:

```
Sales ISO Year to Date =
VAR LastDay = MAX ( 'Date'[Date] )
VAR ThisYear = MAX ( 'Date'[IsoYear] )
RETURN
    CALCULATE (
        [Total Sales],
        FILTER (
            ALL ( 'Date' ),
            'Date'[IsoYear] = ThisYear && 'Date'[Date] <= LastDay
        )
    )
```

With this pattern you can build every calendar: seasons, school terms, or the retail calendar with months of 4, 4 and 5 weeks. You only need a column that says to which period a day belongs.

:::note New: calendars in the model
Microsoft is adding calendars that you define in the model, and with them time functions for weeks. Check your version and the documentation before you use them in a real project. The pattern above works in every version.
:::

## Step by step

1. Add `WeekStart`, `IsoWeek` and `IsoYear` to `Date`. Format `WeekStart` as a date.
2. Make a table with `WeekStart` and `[Total Sales]`. The week of 22 December 2025 shows {{w52}}.
3. Add `[Sales Previous Week]` and `[Sales 52 Weeks Ago]`: {{w51}} and {{w52_24}}.
4. Look at the last week, 29 December: {{w1}}. Only three days are in the data, so do not compare it.
5. Show `[Sales Week to Date]` by day. On Wednesday, 24 December 2025 it is {{w_wed}}.

## Where this is used

Shift plans, newspapers, supermarkets with weekly offers, weekly reports of infections, project sprints of two weeks.

## Guided practice

A factory week begins on **Saturday**. Write the column with the first day of the week.

:::solution
```
FactoryWeekStart = 'Date'[Date] - MOD ( WEEKDAY ( 'Date'[Date], 2 ) + 1, 7 )
```
Test it. Saturday is 6: 6 + 1 = 7, MOD is 0, so Saturday stays. Sunday is 7: 8, MOD is 1, one day back. Friday is 5: 6 days back. All three are right.
:::

## Independent practice

Make a column `WeekComplete` that is TRUE when all seven days of the week are in the date table. Use it to hide incomplete weeks in a line chart. Hint: count the rows with the same `WeekStart`.

## Common mistakes

- **Comparing week numbers of two years without `IsoYear`.**
- **Adding weeks to get months.** Use days as the base and build each period from the days.
- **Week starts on Sunday in one file and on Monday in another.** Agree on one rule.

## Key takeaways

- `WeekStart` is the safest week column.
- 7 and 364 days keep the weekday.
- Last day, first day, filter: with this pattern you can write any time calculation.

## Homework

Draw the weeks of this month on paper. Mark the days that belong to another month. Then check `WeekStart` for three of these days.
--- quiz
Q easy: Which date does the column WeekStart contain for a Thursday?
+ The Monday of the same week
- The Thursday of the week before
- The first day of the month
- The Sunday after this Thursday
> The formula goes back to day 1 of the week, and day 1 is Monday.
Q easy tf: Every week lies completely inside one month.
+ False
> Many weeks begin in one month and end in the next one.
Q medium: `WEEKDAY ( d, 2 )` returns 7. Which day is it?
+ Sunday
- Saturday
- Monday
- Friday
> With the type 2, Monday is 1 and Sunday is 7.
Q medium: Why do you go back 364 days and not 365?
+ To compare the same weekdays
- To leave out the last day of the year
- To be right in leap years only
- To stay in the same month
> 364 can be divided by 7.
Q medium: By ISO 8601, which day decides to which year a week belongs?
+ Thursday
- Monday
- Sunday
- 1 January
> Thursday is the middle of the week, so most days lie in this year.
Q medium: What are the steps of a time calculation without ready-made functions?
+ Find the last day, work out the first day, filter between them
- Delete the date table, sort the sales, add a column
- Mark the date table, write SUM, hide the total
- Find the average day, multiply it, round the result
> This pattern works for weeks, seasons and every other calendar.
Q hard: A chart with Year and ISO week shows a strange peak in week 1 of 2025. What is the reason?
+ Days from the end of December 2025 also have week number 1
- Week 1 always has more days than the other weeks
- The year 2025 has 54 weeks in the ISO calendar
- The measure adds the sales of 2024 and 2025
> 29 to 31 December 2025 belong to week 1 of 2026. Use the ISO year.
Q hard: Why does the ISO year-to-date measure use `ALL ( 'Date' )`?
+ To see days outside the visible week or month
- To remove the filter on products and stores
- To sort the weeks in the right order
- To make the measure work without a date table
> The filter of the cell would hide the earlier weeks. The new condition then keeps the right days.
=== 9.6 Calculation Groups for Time
## Five measures times six calculations

You have sales, cost, profit, orders and pieces. For each of them the manager wants the current value, year to date, last year and growth. That is a long list of nearly equal measures. If one rule changes, you must change them all. A **calculation group** writes each time calculation once and uses it for every measure.

**Before you start:** finish lessons 9.1 to 9.3.

@pic star | One calculation item works for every measure | *Time View: one rule for each calculation | Total Sales | Total Cost | Total Profit | Orders | Pieces

## The idea

A calculation group is a small table in the model with one column. Each row, called a **calculation item**, holds a DAX formula. In the formula, `SELECTEDMEASURE ()` stands for "the measure that is in the visual".

| Item | Formula |
|---|---|
| Current | `SELECTEDMEASURE ()` |
| YTD | `CALCULATE ( SELECTEDMEASURE (), DATESYTD ( 'Date'[Date] ) )` |
| Last Year | `CALCULATE ( SELECTEDMEASURE (), SAMEPERIODLASTYEAR ( 'Date'[Date] ) )` |

The growth needs two steps:

```
YoY % =
VAR Now = SELECTEDMEASURE ()
VAR Before =
    CALCULATE ( SELECTEDMEASURE (), SAMEPERIODLASTYEAR ( 'Date'[Date] ) )
RETURN
    DIVIDE ( Now - Before, Before )
```

Put the column of the group into the columns of a matrix and any measure into the values. Row June 2025 with `[Total Sales]`:

| Current | YTD | Last Year | YoY % |
|---|---|---|---|
| {{m25_6}} | {{ytd_6}} | {{m24_6}} | {{jun_yoy}} |

## Keep the formats right

Sales have the format of rupees. The item `YoY %` would show -0.1 or -0 in this format. Give the item its own **dynamic format string**:

```
"0.0%"
```

The other items have no format string, so they keep the format of the measure: rupees for sales, whole numbers for orders.

## Step by step

1. Save a copy of your file. Creating a calculation group changes a setting of the model.
2. Open **Model view** → **Calculation group** in the ribbon.
3. Power BI says that implicit measures will be discouraged. Accept it. From now on, columns cannot simply be dragged into a visual to be summed. You need a measure, and this is better anyway.
4. Rename the group to `Time View` and its column to `View`.
5. Rename the first item to `Current`. It already contains `SELECTEDMEASURE()`.
6. Right-click **Calculation items** → **New calculation item**. Add `YTD`, `Last Year` and `YoY %`.
7. Select `YoY %` → **Properties** → switch on **Dynamic format string** → enter `"0.0%"`.
8. Put the items in the right order: select **Calculation items** and change the order in the properties.
9. **Report view** → matrix: year and month in the rows, `View` in the columns, `[Total Sales]` in the values. Compare June 2025 with the table above.
10. Replace `[Total Sales]` by `[Total Profit]`. Everything still works, and you wrote no new measure.

The names of menus can differ a little. Check your version.

## When an item does not fit

Growth in percent of a **margin** is confusing. The margin was {{margin24}} in 2024 and {{margin25}} in 2025. Readers want to hear "{{margin_gap}} percentage points", not a percentage of a percentage. You can test the measure inside the item:

```
IF ( ISSELECTEDMEASURE ( [Overall Margin] ), Now - Before, DIVIDE ( Now - Before, Before ) )
```

:::note One item at a time
If no item is chosen, the measure shows its normal value. A slicer with `View` lets the reader choose. Set it to **Single select**, so that the result is always clear.
:::

## Where this is used

Finance reports with many measures, currency conversion, a switch between "per month" and "since April", company templates for all departments.

## Guided practice

A hospital has the measures Patients, Operations and Average Stay. It wants "Current", "Last Year" and "Difference". How many measures are needed without and with a calculation group? Write the item "Difference".

:::solution
Without: 3 measures × 3 views = 9. With: 3 measures and 3 items, and each new measure gets all views at once.
```
Difference =
VAR Before =
    CALCULATE ( SELECTEDMEASURE (), SAMEPERIODLASTYEAR ( 'Date'[Date] ) )
RETURN
    SELECTEDMEASURE () - Before
```
It needs no format string: a difference has the same unit as the measure.
:::

## Independent practice

Add two items: `Fiscal YTD` with `DATESYTD ( 'Date'[Date], "3-31" )`, and `Last 3 Months` with the pattern of lesson 9.3. Test both with `[Total Sales]` against your normal measures. They must be equal in every month.

## Common mistakes

- **Forgetting the format.** 0.12 as rupees looks like ₹0.
- **Ready measures with time inside.** `[Sales YTD]` together with the item `Last Year` can be right, but it confuses readers. Use base measures.
- **Two items chosen in one slicer.** The result is then not what the reader expects.

## Key takeaways

- One item holds one rule for all measures.
- `SELECTEDMEASURE ()` stands for the measure in the visual.
- Percent items need their own format string.

## Homework

Hand in Assignment 9. Then start **Unit project 3: Sales performance in DAX**: make the list of your measures first. Unit 10 goes deeper into calculation groups.
--- quiz
Q easy: What does `SELECTEDMEASURE ()` stand for?
+ The measure that is used in the visual
- The first measure of the model
- The measure with the highest value
- The last measure that you have written
> The item works with each measure that the reader or author puts into the visual.
Q easy: What is the main advantage of a calculation group?
+ One rule works for many measures
- The model needs no date table
- The report needs no measures at all
- The refresh takes no time
> You write and repair each time calculation only once.
Q medium: The item "YoY %" shows 0 instead of 12%. What is missing?
+ A format string for this item
- A relationship to the date table
- A second calculation group
- A total row in the matrix
> The item took the format of the measure. Give it its own format with a percent sign.
Q medium: A model has 6 measures and needs 5 time views. How many items does the calculation group need?
+ 5
- 30
- 11
- 6
> Each view is one item. It works for all six measures.
Q medium tf: After you create a calculation group, you should use explicit measures instead of dragging number columns into visuals.
+ True
> Calculation items work on measures. Power BI discourages implicit measures in such a model.
Q medium: What does an item with the formula `SELECTEDMEASURE ()` show?
+ The normal value of the measure
- The value of the last year
- The name of the measure
- The sum of all measures
> It changes nothing. It is used as "Current".
Q hard: A margin rises from 20% to 22%. How do you report this clearly?
+ Plus 2 percentage points
- Plus 2%
- Plus 110%
- Plus 0.2%
> The growth of the value itself is 10%. For shares the difference in points is the clear form.
Q hard: Only the margin measure needs another formula inside an item. Which function do you use?
+ ISSELECTEDMEASURE
- SELECTEDVALUE
- ISINSCOPE
- HASONEVALUE
> It tests which measure is in the visual, so the item can choose another formula.
