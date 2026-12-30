=== 6.12 Capstone Project
minutes: 600
obj: Turn a business problem into a working Excel solution
obj: Clean, calculate, analyse and present real-looking data
obj: Explain your findings to somebody who does not use Excel
## Four projects, one goal

A capstone shows an employer what you can do. Choose **one** project for your certificate, or do all four to build a portfolio. Each one starts with a problem, not with a formula. You decide which tools from Units 1 to 6 solve it.

**Before you start:** you need Units 1 to 4 for every project. Unit 5 (Power Query) and Unit 6 (macros, Copilot) let you go further.

**How to work on any project**

1. Read the business problem twice. Write down the questions that must be answered.
2. Save a copy of the dataset and never change the original.
3. Check the data first: types, empty cells, duplicates, strange values.
4. Keep **data**, **calculations** and **dashboard** on separate sheets.
5. Check every total in a second way.
6. Finish with three sentences: what you found, why it matters, and what you recommend.

All names, companies and numbers in the datasets are invented.

## Project 1: Student Performance Dashboard

**Business problem.** The head teacher has marks for {{marks.n}} students in three sections. She wants to know which students need help, which subject is weakest, and whether attendance and marks go together. She has ten minutes before a meeting with parents.

**Dataset.** [Student marksheet](/course-files/excel/student-marksheet.xlsx): roll number, name, section, five subjects and attendance.

**Requirements**

- Total, percentage, grade and pass or fail for each student. A pass needs 35 or more in **every** subject.
- Grade limits in a small lookup table that can be changed.
- A dashboard on one screen with a slicer for the section.

**Steps**

1. Make the table `Marks`, and add Total and Percent.
2. Add a grade table (90 A+, 75 A, 60 B, 45 C, 35 D, 0 E) and look up the grade with an approximate match.
3. Work out the result with `IF` and `COUNTIF`: fail if any subject is below 35.
4. Build pivot tables: average by subject and section, number of students in each grade, pass rate by section.
5. Make a scatter chart of attendance against percentage.
6. List the students below 45% with `FILTER` (Excel 365 or 2021; in older versions use a filtered table).
7. Put four KPI cards, three charts and the slicer on the dashboard.

**Expected output.** A dashboard sheet that prints on one page, and a list of students who need help. To check your work: the average percentage is **{{marks.avgpct}}%**, **{{marks.fail}}** students fail at least one subject, and the subject with the lowest average is **{{marks.weak}}**.

| Evaluation | Points |
|---|---|
| Correct totals, grades and results | 30 |
| Lookup table and rules that are easy to change | 15 |
| Pivot tables and charts that fit the questions | 25 |
| Clear dashboard with a working slicer | 20 |
| Three sentences with a recommendation | 10 |

## Project 2: Employee Payroll Management

**Business problem.** A company with {{pay.n}} employees works out its payroll by hand every month. It takes two days, and in some months an employee is paid the wrong amount. The owner wants a workbook where the office types only attendance and overtime.

**Dataset.** [Employee payroll](/course-files/excel/employee-payroll.xlsx): the sheets `Data` (employees) and `Rates` (allowances and deductions). The rates are examples for practice and not legal advice.

**Requirements**

- All rates come from the `Rates` sheet. No rate is typed inside a formula.
- Data validation for days worked (0 to 30) and overtime hours.
- A payslip for one employee, chosen from a drop-down list.
- A cost summary by department, and protected formulas.

**Steps**

1. Add columns for earned basic pay, HRA, DA, overtime, gross pay, PF, professional tax and net pay.
2. Add data validation to the two input columns.
3. Build the `Payslip` sheet: a drop-down list of employee IDs and `XLOOKUP` for each line (or `INDEX` and `MATCH` in versions before 2021).
4. Make a department summary with `SUMIFS` or a pivot table.
5. Unlock only the input cells and protect the sheets.
6. Going further: record a macro that saves the payslip as a PDF.

**Expected output.** A payroll sheet, a payslip that changes with the drop-down list, and a department summary. To check your work: total gross pay is **₹{{pay.gross}}** and total net pay is **₹{{pay.net}}**, with nothing rounded in between.

| Evaluation | Points |
|---|---|
| Correct pay for every employee | 35 |
| All rates in one place, no typed rates | 15 |
| Validation and protection | 15 |
| Working payslip | 20 |
| Department summary and layout | 15 |

## Project 3: Sales Analysis Dashboard

**Business problem.** An electronics company sells in four regions. Sales look good, but the sales director does not know which regions, products and people bring in the money, or whether discounts help. Next week she decides where to spend the budget.

**Dataset.** [Sales transactions](/course-files/excel/sales-transactions.xlsx): {{sales.n}} orders from one year with date, region, city, salesperson, category, product, units, price and discount.

**Requirements**

- Net sales for each order, after the discount.
- Monthly trend, region, category, top products and salespeople.
- Slicers for region and category and a timeline for the date, connected to all pivot tables.

**Steps**

1. Make the table `Sales` and add `Net Sales` = units × price × (1 − discount).
2. Build five pivot tables on a sheet named `Analysis`.
3. Make charts: a line for months, bars for regions and products.
4. Compare orders with a discount of 10% or more with the others: average units and average net sales.
5. Add KPI cards: net sales, orders, average order, best month.
6. Connect the slicers and the timeline with Report Connections.
7. Going further: load the data with Power Query, so that next month's file needs only Refresh.

**Expected output.** One interactive dashboard and a half-page summary for the director. To check your work: total net sales are **₹{{sales.net}}**, the best region is **{{sales.region}}** and the best month is **{{sales.month}}**.

| Evaluation | Points |
|---|---|
| Correct net sales and totals | 25 |
| Pivot tables that answer the questions | 25 |
| Chart types that fit and are easy to read | 20 |
| Slicers and timeline work everywhere | 15 |
| Summary with evidence for each recommendation | 15 |

## Project 4: Business Performance Dashboard

**Business problem.** A group has four business units. Revenue is growing, but the managing director is worried about profit. The board wants one page: are we on target, who earns the profit, and what will happen if costs rise?

**Datasets.** [Business revenue](/course-files/excel/business-revenue.xlsx): 24 months for four units with revenue, cost of sales, operating cost and target. [Marketing campaigns](/course-files/excel/marketing-campaigns.xlsx): 12 months for six channels, for the second part.

**Requirements**

- Gross profit, net profit, margin and difference from target.
- Comparison of year 2 with year 1.
- A what-if section with at least three scenarios.
- Conditional formatting that marks missed targets.

**Steps**

1. Make the table `Revenue`, and add the profit columns and the year.
2. Build pivot tables by unit, by quarter and by year, with growth in per cent.
3. Put two input cells on a `What-if` sheet: change in operating cost and change in revenue. Show the new net profit.
4. Use Scenario Manager for a good, a normal and a bad case. Use Goal Seek to find the rise in cost that brings the profit of year 2 to zero.
5. From the marketing file, work out revenue for each rupee spent (ROAS) and the cost of each new customer for every channel.
6. Bring it together on one page: KPI cards, target against actual, profit by unit, best and worst channel.

**Expected output.** A one-page board report and a what-if sheet. To check your work: net profit for the 24 months is **₹{{rev.net}}**, revenue grew by **{{rev.growth}}%** from year 1 to year 2, and the channel with the highest ROAS is **{{mkt.best}}**.

| Evaluation | Points |
|---|---|
| Correct profit, margin and growth | 25 |
| What-if model with separate input cells | 25 |
| Marketing measures and a clear comparison | 15 |
| One-page dashboard for a board | 20 |
| Recommendation with numbers | 15 |

## Handing in your project

Send your teacher two files: the workbook (`.xlsx`) and a one-page summary as a PDF. In class you present it in five minutes: the problem, one chart, one surprise and one recommendation. **60 points** or more is a pass, and **85** or more is excellent.

:::tip Use it in your job search
Put a picture of the dashboard and your three sentences in your portfolio. In an interview, talk about the decision your work supports, not about the functions you used.
:::
--- quiz
Q medium: What should you do first in a capstone project?
+ Write down the questions the business needs answered
- Choose the chart colours
- Record a macro
- Delete the columns you do not know
> The questions decide which data, calculations and charts you need.
Q medium: Why do data, calculations and dashboard belong on separate sheets?
+ Each part can be checked and changed without damaging the others
- Excel can show only one chart on a sheet
- Pivot tables cannot use data from the same sheet
- It makes the file smaller
> Separate layers make a workbook easier to check, explain and update.
Q hard: A student has 92, 88, 31, 75 and 80. A pass needs at least 35 in every subject. What is the result?
+ Fail, because one subject is below 35
- Pass, because the average is above 35
- Pass, because four subjects are above 35
- It cannot be decided
> The rule is about every subject, so one mark below 35 is a fail.
Q hard: An order has 4 units at 2,500 and a 10% discount. What are the net sales?
+ 9,000
- 10,000
- 9,990
- 1,000
> 4 × 2,500 × (1 − 10%) = 9,000.
Q medium: A channel cost 50,000 and brought in revenue of 200,000. What is its ROAS?
+ 4
- 0.25
- 150,000
- 3
> ROAS = revenue ÷ spend = 200,000 ÷ 50,000 = 4 rupees for each rupee spent.
Q medium tf: It is good practice to check an important total with a second, different calculation.
+ True
> If two different ways give the same total, a mistake is much less likely.
Q hard: Goal Seek is used to find the cost rise that brings profit to zero. What must the profit cell contain?
+ A formula that depends on the cost cell
- A typed number
- Text
- A pivot table total
> Goal Seek changes one input until a formula reaches the target, so the target cell needs a formula.
Q medium: Which sentence is the best ending for a report to a director?
+ South brings 40% of sales, so I suggest that we move part of the budget there
- I used XLOOKUP and three pivot tables
- The dashboard has six charts
- Sales are shown in column J
> A finding with a number and a suggestion helps the director decide.
