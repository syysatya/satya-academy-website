=== 1.1 The Power BI Platform and Its Parts
obj: Name the parts of Power BI and what each one does
obj: Follow a number from the source to the reader
obj: Choose between Power BI Desktop, the Service and Mobile for a task
## One number, five stations

A manager opens her phone and reads: "Sales yesterday: ₹1.2 lakh." Where does this number come from? It passed five stations:

![From the source to the reader: sources, Power Query, semantic model, report, readers](/course-img/power-bi/1-1-flow.svg)

If the number is wrong, the mistake is at one of these stations. A professional knows them all and checks them in this order.

**Before you start:** you should know Excel tables and pivot tables, and the idea of a formula. You need a Windows computer with Power BI Desktop (free). On a Mac you need a Windows virtual machine or a remote Windows computer.

## The parts

| Part | What you do there | Who uses it |
|---|---|---|
| **Power Query** | Connect to data, clean and reshape it | Developer |
| **Semantic model** | Tables, relationships and measures in DAX | Developer |
| **Report** | Pages with visuals | Developer, reader |
| **Power BI Service** (app.powerbi.com) | Publish, refresh, share, secure | Developer, administrator, reader |
| **Power BI Mobile** | Read reports, receive alerts | Reader |
| **Gateway** | A bridge between the cloud and data inside a company network | Administrator |

:::note Old and new names
A **semantic model** was called a **dataset** until 2023. Many books, videos and job offers still use the old word. It is the same thing.
:::

Power Query, the model and the report are all built in **Power BI Desktop** and saved in one `.pbix` file. Publishing copies the model and the report to the Service.

## Step by step: look inside a finished file

1. Download the course dataset [Godavari Retail](/course-files/power-bi/godavari-retail.xlsx). All names and numbers in it are invented.
2. Open Power BI Desktop → **Get data** → **Excel workbook** → choose the file. Tick `Sales` and `Products` → **Load**.
3. On the left edge, open the views one after the other: **Report**, **Table**, **Model**.
4. In the Model view you see two boxes with a line between them: a relationship.
5. Click **Transform data**. A second window opens: the Power Query Editor. Close it again.
6. In the Report view, drag `Category` and then `Quantity` onto the page. You have a table.

You have now visited stations 2, 3 and 4.

## Where this is used

In a small company one person does everything. In a large one, a data engineer prepares the source, a BI developer builds the model, and analysts build reports on it. Job titles differ, the stations stay the same.

## Guided practice

At which station is the mistake?

1. The city "Vijayawada" appears twice in a slicer, once with a space at the end.
2. The total of a margin is 312%.
3. Everything was right yesterday; today the numbers are one day old.

:::solution
1. Power Query: the text was not cleaned.
2. The model: the measure adds percentages instead of dividing totals.
3. The Service: the scheduled refresh did not run.
:::

## Independent practice

Choose an app you use every day (food delivery, bank, train tickets). Draw the five stations for one number it shows you.

## Common mistakes

- **Correcting numbers in the report.** Repair the mistake at the station where it began, otherwise the next report has it again.
- **Building everything in the Service.** The Service can edit, but most development tools are in Desktop.
- **Sending `.pbix` files by e-mail.** The file contains the data. Whoever has the file can read all of it.

## Key takeaways

- Source → Power Query → model → report → reader.
- Desktop is for building, the Service for sharing, Mobile for reading.
- Look for a mistake from the left to the right.

## Homework

Write down for three jobs (data engineer, BI developer, business analyst) at which stations they work. Look at two real job offers and mark the words you know from this lesson.
--- quiz
Q easy: Where do you usually build the relationships between tables?
+ In the semantic model, in Power BI Desktop
- In the mobile app
- In the gateway
- In a dashboard tile
> Relationships and measures belong to the semantic model, which is built in Desktop.
Q easy: What was the earlier name of a semantic model?
+ Dataset
- Dataflow
- Workspace
- Data mart
> Microsoft changed the name from dataset to semantic model in 2023.
Q medium: A company database is reachable only inside the office network. What does the Power BI Service need to refresh from it?
+ A gateway
- A mobile licence
- A second semantic model
- A bookmark
> The gateway is the bridge between the cloud and data inside a private network.
Q medium: A product name is spelled in two ways and appears twice in every report. Where should you repair it?
+ In Power Query, or even better in the source
- In each visual
- In the title of the report
- In the settings of the app
> Repairing it as early as possible corrects all reports at once.
Q medium tf: A .pbix file with imported data contains the data itself.
+ True
> In import mode a copy of the data is stored in the file. Treat the file like the data.
Q hard: Three teams need the same sales figures in different reports. What is the best design?
+ One shared semantic model, with three reports built on it
- Three files, each with its own import and measures
- One report page with all visuals of all teams
- An Excel export for each team
> One shared model gives all teams the same definitions. Separate copies drift apart.
Q medium: Which task belongs to the Power BI Service and not to Desktop?
+ Refreshing a published model every morning at 6
- Writing a new measure
- Unpivoting columns
- Marking a date table
> Scheduled refresh runs in the Service. The other tasks are part of development.
Q hard: All numbers of a report are correct, but one day old. What do you check first?
+ The refresh history of the semantic model
- The DAX of every measure
- The colours of the visuals
- The cardinality of the relationships
> Correct but old numbers point to a refresh that failed or did not run.
=== 1.2 The Engines Behind a Report
obj: Explain what the mashup, storage and formula engines do
obj: Tell which engine works during refresh and which during a click
obj: Find the slow part of a report with Performance Analyzer
## Why a report can be slow in two ways

"The report is slow" can mean two different things: the **refresh** takes an hour, or every **click** takes ten seconds. Different engines do this work, so the cures are different too.

**Before you start:** finish lesson 1.1 and keep the file with `Sales` and `Products` open.

## Three engines

| Engine | Works | Its job |
|---|---|---|
| **Mashup engine** | during refresh | Runs your Power Query steps (M) |
| **Storage engine** | at a click | Reads and adds up columns. For imported data this is **VertiPaq** |
| **Formula engine** | at a click | Runs the logic of DAX and asks the storage engine for data |

VertiPaq stores each **column** separately and compresses it. It keeps every different value once in a list and then only stores short numbers. So the size of a column depends mostly on **how many different values** it has, not on the number of rows.

:::example Which column is large?
A sales table has 10 million rows. `Region` has 4 different values and needs very little space. `OrderDateTime` with seconds has millions of different values and can be larger than all other columns together. Split it into a date and, only if you need it, a time.
:::

## What happens at a click

1. You click on "South" in a slicer. Each visual on the page sends one DAX query.
2. The formula engine reads the query and asks for data.
3. The storage engine scans the columns, very fast and with several processor cores.
4. The formula engine finishes the calculation, with **one** core.
5. The visual is drawn.

Good DAX gives most of the work to the storage engine. You will practise this in unit 15.

## Step by step: measure instead of guessing

1. Put a table with `Category` and the sum of `Quantity` on the page, and add a slicer with `Product`.
2. Open **Performance Analyzer** (tab **Optimize**, in older versions **View**) → **Start recording**.
3. Click **Refresh visuals**, then change the slicer.
4. Open one entry. You see three times: **DAX query**, **Visual display**, **Other**.
5. **Copy query** gives you the DAX query of the visual. Paste it into the **DAX query view** and run it.

| Large number | Meaning | What helps |
|---|---|---|
| DAX query | Model or measure is slow | Better model, better DAX |
| Visual display | Drawing takes long | Fewer points, simpler visual |
| Other | The visual waited for others | Fewer visuals on the page |

The query that a visual sends looks like this:

```
EVALUATE
SUMMARIZECOLUMNS (
    Products[Category],
    "Units", SUM ( Sales[Quantity] )
)
```

## Where this is used

In interviews for BI developers, "Your report is slow, what do you do?" is a standard question. The expected answer starts with "I measure which part is slow", not with a list of tricks.

## Guided practice

A page has 25 visuals. Performance Analyzer shows for most of them: DAX query 40 ms, Visual display 60 ms, Other 2,900 ms. What is the problem?

:::solution
The queries are fast. The visuals wait for each other, because there are too many on one page. Remove or combine visuals, or move details to a drill-through page. Rewriting DAX would not help.
:::

## Independent practice

Record your page with 3 visuals and again with 15. Write both times in a small table and explain the difference in two sentences.

## Common mistakes

- **Optimising DAX before measuring.** Often the measure is not the problem.
- **Keeping columns "just in case".** An ID or a time stamp that nobody uses can be the largest part of the model.
- **Testing only on a small sample.** Always test with the real number of rows.

## Key takeaways

- Refresh = mashup engine. Click = formula engine and storage engine.
- The number of different values decides the size of a column.
- Measure first, then change one thing, then measure again.

## Homework

Look at the columns of `Sales`. Put them in order: which one has the most different values, which one the fewest? Check with the column statistics in the Table view.
--- quiz
Q easy: Which engine runs your Power Query steps?
+ The mashup engine
- The storage engine
- The formula engine
- The gateway engine
> M code runs in the mashup engine during a refresh.
Q medium: What mostly decides how much space an imported column needs?
+ The number of different values
- The length of the column name
- The number of visuals that use it
- The order of the columns
> VertiPaq stores each different value once, so many different values need much space.
Q medium: Which column is probably the largest in a table with 10 million orders?
+ A time stamp with seconds
- Region with 4 values
- A yes/no column
- Year
> Nearly every row has another time stamp, so it cannot be compressed well.
Q medium: Performance Analyzer shows DAX query 8,000 ms, Visual display 50 ms, Other 20 ms. Where do you look first?
+ At the measure and the model
- At the number of visuals
- At the colours
- At the internet connection of the reader
> Nearly all the time is spent in the query, so the measure or the model is the cause.
Q easy tf: The storage engine can use several processor cores.
+ True
> The storage engine works in parallel. The formula engine uses one core.
Q medium tf: A slow refresh is always caused by slow measures.
+ False
> Measures are worked out when somebody uses the report. A refresh runs Power Query and loads data.
Q hard: "Other" is very high for all visuals, the other two times are low. What is the best step?
+ Reduce the number of visuals on the page
- Rewrite all measures with variables
- Add a calculated column
- Change the storage mode to DirectQuery
> "Other" is mostly waiting time. Fewer visuals means less waiting.
Q hard: Which change makes a large model smaller without losing information that the reports use?
+ Splitting a date-time column into date and hour
- Renaming the columns
- Sorting the visuals
- Adding a second date table
> Date has few different values and hour has 24, much fewer than all combinations with seconds.
=== 1.3 Import, DirectQuery, Direct Lake and Composite
obj: Compare the storage modes
obj: Choose a mode from size, freshness and speed
obj: Give reasons for the choice in writing
## A photo or a window?

**Import** is a photo of the data: quick to look at, but it shows the moment when it was taken. **DirectQuery** is a window: always up to date, but each look takes as long as the source needs.

**Before you start:** finish lesson 1.2. You should know what the storage engine does.

## The modes

| Mode | Where the data is | Strong | Weak |
|---|---|---|---|
| **Import** | A compressed copy in the model | Fastest clicks, all features | As old as the last refresh, limited by memory |
| **DirectQuery** | Stays in the source | Always current, very large tables | Slower clicks, load on the source, some limits in Power Query and DAX |
| **Direct Lake** | Delta tables in OneLake (Microsoft Fabric) | Close to import speed without a copy | Needs Fabric and well-prepared tables |
| **Dual** | Both: copy and source | Makes composite models faster | More to understand |

A **composite model** mixes the modes in one model: for example a very large fact table in DirectQuery, and small dimensions in Dual.

:::warning One rule saves most projects
Start with **Import**. Choose something else only when you can name the reason: the data does not fit, or it must be fresher than the refresh allows.
:::

## Three questions for the choice

1. **How fresh?** "Real time" often means "from this morning". Ask: which decision changes when the number is one hour older?
2. **How large?** Think of rows and of columns with many different values. A few million rows are normally no problem for import.
3. **What can the source do?** With DirectQuery every click becomes a query. 50 readers with 10 visuals each can send hundreds of queries in a minute.

## Step by step: see the mode of a table

1. Open your file → **Model view** → click on the title of `Sales`.
2. In the **Properties** pane open **Advanced** → **Storage mode**. It shows **Import**. For an Excel file there is no other choice, because a file cannot answer queries.
3. If you have access to a SQL Server: **Get data** → **SQL Server**. The window asks you for **Import** or **DirectQuery**.
4. Read the message carefully if you ever change a table **to** Import: this step cannot be undone.

## Where this is used

| Case | Choice | Reason |
|---|---|---|
| Monthly sales report, 3 million rows | Import | Small, once a day is enough |
| Machine monitoring, values every minute | DirectQuery or a real-time solution | Freshness decides |
| 5 billion rows in Fabric | Direct Lake | Too large for a copy |
| 2 billion rows in SQL, 90% of questions by month | Composite with an aggregation table | Summary fast, details on demand |

## Guided practice

A bank wants a report on account balances. Staff look at it all day. The balances are booked once every night. The IT manager says: "It must be DirectQuery, the data must be live." What do you answer?

:::solution
The data changes only once a night, so a live connection shows the same numbers as an import after the nightly booking. Import with a refresh after the booking gives faster clicks and no load on the banking system. DirectQuery would bring costs and no benefit.
:::

## Independent practice

Write a decision note of five sentences for a railway company: punctuality of trains, 400 million rows of history, today's trains must be current. Use the word "because" at least twice.

## Common mistakes

- **Choosing DirectQuery because "live" sounds better.**
- **Forgetting the source.** A database that is already busy becomes slower for everybody.
- **Mixing modes without a plan.** Relationships between different sources are limited and can be slow.

## Key takeaways

- Import is the standard; everything else needs a reason.
- Freshness, size and the strength of the source decide.
- Write the reason down. In a year somebody will ask.

## Homework

Find out for two apps or websites how old their numbers are. Would a reader notice if they were one hour older?
--- quiz
Q easy: Which mode stores a compressed copy of the data in the model?
+ Import
- DirectQuery
- Live connection
- Direct Lake
> Import copies the data into the model. The other modes leave it where it is.
Q easy: What should you normally start with?
+ Import
- DirectQuery
- Composite
- Dual for all tables
> Import is the fastest and has all features. Leave it only for a named reason.
Q medium: Data is booked once every night. Readers want fast clicks. What do you choose?
+ Import with a refresh after the nightly booking
- DirectQuery, because it is live
- Direct Lake without Fabric
- A manual export each morning
> The data does not change during the day, so import is just as current and much faster.
Q medium: What happens in DirectQuery when a reader clicks on a slicer?
+ Queries are sent to the source
- The whole table is imported again
- Nothing, the values are already stored
- The gateway copies the file
> Each visual sends its question to the source, so the source decides the speed.
Q medium tf: Changing a table from DirectQuery to Import can be undone at any time.
+ False
> Power BI warns you: the change to Import cannot be reversed for that table.
Q hard: 2 billion rows are in a SQL database. Nearly all questions are about months, a few about single orders. What fits best?
+ A composite model with an imported summary table and details in DirectQuery
- Import of all rows and all columns
- DirectQuery without any summary
- An Excel file for each month
> The summary answers most questions quickly. Details come from the source only when needed.
Q hard: What does Direct Lake need?
+ Delta tables in OneLake, so Microsoft Fabric
- An Excel file on SharePoint
- A gateway in the office
- A Python visual
> Direct Lake reads Delta tables directly from OneLake.
Q medium: 50 readers open a DirectQuery page with 10 visuals at 9 o'clock. What is the risk?
+ The source receives hundreds of queries in a short time
- The report deletes old data
- The visuals lose their colours
- The model becomes larger than the memory
> Every visual of every reader asks the source. A busy database slows down for everybody.
=== 1.4 Setting Up Power BI Desktop for Professional Work
obj: Change the settings that prevent hidden errors
obj: Mark a date table and keep base measures together
obj: Load the course dataset and build its model
## Ten minutes that save days

Power BI has comfortable defaults for a first try. In a real project some of them cause hidden tables, wrong relationships and models that are too large. Set them once, at the start.

**Before you start:** install the current version of Power BI Desktop. You will need the finished file of this lesson for the whole course and for both practice labs.

## Settings to change

**File → Options and settings → Options**

| Setting | Where | Choose | Why |
|---|---|---|---|
| Auto date/time | Data Load | Off | It makes a hidden date table for every date column |
| Autodetect new relationships | Current File → Data Load | Off | It guesses by column names, and guesses wrong |
| Detect column types for unstructured sources | Data Load | Never, or check each step | Automatic types can turn `007` into 7 |
| Locale for import | Current File → Regional Settings | English (India) | Dates are read as day/month/year |

## Step by step: build the course model

1. New file. Change the four settings.
2. **Get data** → Excel workbook → [godavari-retail.xlsx](/course-files/power-bi/godavari-retail.xlsx). Tick the blue table icons `Sales`, `Products`, `Stores`, `Customers`, `Date`, `Targets`, `Metric`, `Increase` and `TopChoice` → **Transform Data**.
3. Check the types: `OrderDate`, `ShipDate`, `Date` and `MonthStart` are dates, `Discount` is a decimal number. **Close & Apply**.
4. In the Model view draw these relationships (always from the one side to the many side, single direction):

![The star schema of the course: Sales in the middle, with Products, Stores, Customers and Date around it](/course-img/power-bi/1-4-star.svg)

| From (one) | To (many) | Active |
|---|---|---|
| `Products[ProductID]` | `Sales[ProductID]` | yes |
| `Stores[StoreID]` | `Sales[StoreID]` | yes |
| `Customers[CustomerID]` | `Sales[CustomerID]` | yes |
| `'Date'[Date]` | `Sales[OrderDate]` | yes |
| `'Date'[Date]` | `Sales[ShipDate]` | **no** (dashed line) |
| `'Date'[Date]` | `Targets[MonthStart]` | yes |

`Metric`, `Increase` and `TopChoice` stay without a relationship. That is on purpose.

5. Click on the table `Date` → **Table tools** → **Mark as date table** → column `Date`.
6. Click on `Date[Month]` → **Sort by column** → `MonthNo`. Otherwise April comes before January.
7. Create the three **base measures** in the table `Sales`:

```
Total Sales =
SUMX ( Sales, Sales[Quantity] * Sales[UnitPrice] * ( 1 - Sales[Discount] ) )
```

```
Total Cost =
SUMX ( Sales, Sales[Quantity] * Sales[UnitCost] )
```

```
Total Profit =
[Total Sales] - [Total Cost]
```

8. Put the three measures in cards and compare: Total Sales must be **{{sales}}**, Total Cost **{{cost}}**, Total Profit **{{profit}}** (rounded to whole rupees). If your numbers differ, check the types and the relationships.
9. Save the file as `godavari-model.pbix`.

:::tip Keep it as a template
Every lab challenge starts from this file. Save a clean copy and never work in the original.
:::

## Where this is used

Companies keep a template file with settings, theme, date table and base measures. Every new report starts from it, so all reports look and calculate the same.

## Guided practice

After loading, a slicer with `Month` shows Apr, Aug, Dec, Feb … What is wrong, and what do you do?

:::solution
Text is sorted from A to Z. Set **Sort by column** for `Month` to `MonthNo`. Do not write "01 Jan" into the data: sorting belongs to the model.
:::

## Independent practice

Hide the key columns (`ProductID`, `StoreID`, `CustomerID`) in `Sales` from the report view. Explain in one sentence why readers should use the columns of the dimension tables.

## Common mistakes

- **Leaving Auto date/time on.** Ten date columns make ten hidden tables.
- **Relationships in both directions "so that everything works".** They can make results ambiguous. Unit 4 explains why.
- **Making the ShipDate relationship active.** Then all measures count by shipping date.

## Key takeaways

- Change the settings before you load data.
- One marked date table, relationships from one to many, single direction.
- Base measures are written once and used everywhere.

## Homework

Solve challenges **D-001** and **D-002** in the DAX Practice Lab with your new file.
--- quiz
Q easy: Why do professionals switch off Auto date/time?
+ It creates a hidden date table for every date column
- It deletes old dates
- It changes the time zone of the computer
- It prevents the use of slicers
> The hidden tables make the model larger and lead to several different date tables.
Q easy: The months appear in the order Apr, Aug, Dec. What do you set?
+ Sort by column: MonthNo
- A filter on the year
- A second date table
- The data type of Month to number
> Text is sorted by letters. Sort by column gives the correct order.
Q medium: Why does the course model have a second, inactive relationship to Date?
+ To calculate by shipping date when a measure asks for it
- Because each table needs two relationships
- To make the refresh faster
- Because ShipDate has empty values
> Only one relationship can be active. A measure can switch to the other with USERELATIONSHIP.
Q medium: Which direction should the filter normally have?
+ From the dimension table (one) to the fact table (many)
- From the fact table to all dimensions
- Always in both directions
- It does not matter
> Single direction from one to many is clear and fast.
Q medium tf: The table Metric needs a relationship to Sales, otherwise it is useless.
+ False
> It only offers a choice in a slicer. A measure reads the choice with SELECTEDVALUE.
Q hard: Your file shows a Total Sales that is far too high, and Discount looks like 5, 10, 15 instead of 5%, 10%, 15%. What is the most likely reason?
+ The values of Discount were changed to whole numbers, so 1 - Discount is wrong
- The date table is not marked
- The months are not sorted
- The store relationship is inactive
> The measure expects 0.05 for 5%. With 5 it would work with 1 - 5 = -4 and give nonsense.
Q medium: What is a base measure?
+ A simple tested measure that other measures build on
- A measure in the first table of the model
- A measure without a name
- A calculated column with numbers
> Total Sales is written once. Growth, share and rank all use it.
Q hard: What happens to `[Total Sales]` by month if you make ShipDate the active relationship and OrderDate the inactive one?
+ It shows sales by shipping date, and unshipped lines have no month
- Nothing changes
- All months show the same number
- The measure returns an error
> The active relationship decides which date is filtered. Lines without a ship date appear under a blank month.
=== 1.5 From Business Question to Report Plan
obj: Turn a vague request into measurable questions
obj: Write a one-page requirement sheet
obj: Define each KPI so that two people get the same number
## "I need a dashboard for my sales"

This is how most projects begin, and it is not yet a task. If you start building now, you will build three versions that nobody wants. One hour of questions saves a week of work.

**Before you start:** have the course model from lesson 1.4 ready.

## From wish to question

| Wish | Question behind it | Measurable |
|---|---|---|
| "Show my sales" | Are we on the way to our target? | Sales against target, by region and month |
| "I want to see customers" | Do we lose customers? | Customers of last year who bought again |
| "Everything about products" | Which products should we stop selling? | Profit and units by product, lowest first |

Ask these five questions in every first meeting:

1. Who reads it, how often, on which device?
2. **Which decision** will you make with it?
3. What do you do today without the report?
4. How old may the numbers be?
5. How will we know that the report is a success?

## Define the KPI exactly

"Sales" can mean at least four different numbers: with or without GST, before or after discount, by order date or shipping date, with or without returns. Write a KPI card:

:::example KPI card
**Name:** Net Sales
**Meaning:** what customers pay for goods, without GST
**Formula:** quantity × unit price × (1 − discount)
**Date:** order date
**Not included:** GST, delivery charges
**Source:** table Sales
**Owner:** head of sales
**Target:** table Targets, by region and month
:::

Now two people will calculate the same number.

## Step by step: the requirement sheet

Make one page with these parts:

1. **Purpose** in one sentence: "The regional managers decide each Monday where to send more staff."
2. **Readers** and device.
3. **Questions**, three to five, in order of importance.
4. **KPIs** with cards.
5. **Data**: sources, owner, how fresh, how long the history.
6. **Security**: who may see what.
7. **Sketch**: boxes on paper are enough.
8. **Not included**: what this version will not do.

Let the customer confirm the page before you build. Part 8 prevents most arguments.

## Where this is used

Consultants call this a requirement document, agile teams write user stories: "**As a** regional manager **I want** to see sales against target **so that** I can move staff." The content is the same.

## Guided practice

A college principal says: "I want a report about attendance." Write two measurable questions and one KPI card.

:::solution
Possible questions: Which classes had less than 75% attendance this month? Which students have missed three days in a row?

KPI card: **Attendance rate** = days present ÷ school days, for each student and month. Medical leave counts as absent but is shown separately. Source: attendance register, updated daily. Owner: vice-principal.
:::

## Independent practice

Interview somebody (family, shop owner, teacher) for ten minutes with the five questions. Write the sheet. Were you surprised by an answer?

## Common mistakes

- **Asking "What visuals do you want?"** People will say "a pie chart". Ask about decisions.
- **Twenty KPIs.** When everything is important, nothing is.
- **No owner.** Without an owner nobody decides when two numbers differ.

## Key takeaways

- A report supports a decision. Find the decision first.
- A KPI needs a formula, a date, a list of what is not included, and an owner.
- Get one page confirmed before you build.

## Homework

Start assignment 1: the requirement sheet for Godavari Retail.
--- quiz
Q easy: What is the most important question in the first meeting?
+ Which decision will you make with the report?
- Which colours do you like?
- Do you prefer a pie chart?
- How many pages do you want?
> The decision tells you which numbers are needed. Design comes later.
Q medium: Which of these is a measurable question?
+ Which regions were below 90% of their target last month?
- Is business good?
- Can we see everything about products?
- Are customers happy with us in general?
> It names a number, a limit, a level and a period.
Q medium: Two departments report different sales for the same month. What is the most likely reason?
+ They use different definitions, for example with and without GST
- Power BI makes random mistakes
- One of them uses a bar chart
- The month has 31 days
> Different definitions are the usual cause. A KPI card settles it.
Q easy: What belongs on a KPI card?
+ Formula, date, what is not included, source and owner
- Only the name
- The colour and the font
- The password of the source
> With these details two people get the same number.
Q medium tf: A list of what the report will not do is useful.
+ True
> It makes the limits clear and prevents arguments later.
Q hard: A manager asks for "real-time sales" but decides about staff once a week. What do you propose?
+ A daily refresh, with the reason that the decision is weekly
- DirectQuery on the live system
- A new screen that refreshes every second
- No report at all
> The rhythm of the decision sets the freshness. Daily is more than enough for a weekly decision.
Q medium: How many KPIs should an overview page have?
+ A few, each connected to a decision
- As many as fit on the page
- Exactly twelve
- One for each column of the data
> Few KPIs keep the attention on what matters.
Q hard: Which user story is complete?
+ As a store manager I want to see items below minimum stock so that I can order in time
- I want a stock report
- As a store manager I want a table
- Show all items with stock and price
> It names the reader, the need and the reason.
=== 1.6 Development Workflow, Files and Version Control
obj: Separate development, test and production
obj: Explain what a PBIP project adds to a PBIX file
obj: Name and document versions
## Sales_final_v3_NEW_really_final.pbix

Everybody has seen such a file name. It does not say what changed, who changed it, or which version the managers are looking at. Professionals solve this with a workflow, not with longer names.

**Before you start:** finish lesson 1.4. For the last part, a free GitHub account is helpful but not necessary.

## Three environments

| Environment | Who | Purpose |
|---|---|---|
| **Development** | Developers | Build and break things |
| **Test** | Developer and one reader | Check numbers with real data |
| **Production** | Readers | Only tested versions |

In the Service these are three workspaces. **Deployment pipelines** can move the content from one to the next (unit 13). Even if you work alone, use at least two: a file you work on, and a published report others can trust.

## PBIX and PBIP

| | `.pbix` | `.pbip` (Power BI Project) |
|---|---|---|
| Form | One file | A folder with many text files |
| Data inside | Yes | Kept in a separate cache file that you do not share |
| See what changed | No | Yes, line by line in Git |
| Two people at once | Difficult | Possible with care |
| Good for | Handing in, small projects | Teams and long projects |

In a project folder a measure is readable text (the format is called TMDL):

```
measure 'Total Profit' = [Total Sales] - [Total Cost]
    formatString: #,0
    displayFolder: Base
```

:::note Options change
Microsoft adds to the project format regularly, and some parts may be marked as preview in your version. Look under **File → Options → Preview features** and in **File → Save as**.
:::

## Step by step: save a project and see a change

1. Open `godavari-model.pbix` → **File → Save as** → choose the type **Power BI project files (.pbip)**, in a new folder.
2. Look at the folder. You will find one folder for the report and one for the semantic model.
3. In the model folder open the definition of the table `Sales` with a text editor. Find your measure Total Profit.
4. In Power BI add a description to Total Profit and save.
5. Open the text file again: the description is there. Git would show you exactly this line.

## Version numbers and a change log

Give each published version a number and one line:

| Version | Date | Change | Checked by |
|---|---|---|---|
| 1.0 | 5 Jan 2026 | First version | A. Rao |
| 1.1 | 19 Jan 2026 | Target by region added | A. Rao |
| 1.2 | 2 Feb 2026 | Correction: discount was counted twice in West | S. Iyer |

Put the version number in small letters on the information page of the report. When somebody calls with a question, ask for this number first.

## Checklist before publishing

- Three numbers compared with a second source
- Total rows checked, not only the details
- All slicers cleared or set to a sensible start
- No test pages, no hidden visuals with wrong numbers
- Version and change log updated

## Where this is used

Teams connect a workspace with Git, review each other's changes in a pull request and publish automatically. Employers like to see that you know the words **commit**, **branch** and **pull request**, even as an analyst.

## Guided practice

On Monday the managers see a wrong number. The developer had published a new version on Friday. What would have helped, before and after?

:::solution
Before: a test workspace, and the checklist with a comparison against a second source. After: the change log shows what changed on Friday, and the earlier version can be published again at once, while the mistake is searched for in peace.
:::

## Independent practice

Write a change log with three invented entries for Godavari Retail, and an information page with purpose, source, last refresh, version and contact.

## Common mistakes

- **Working directly in production.** Every experiment is visible to all readers.
- **Committing data to Git.** Files with customer data do not belong in a repository. The cache file must stay out.
- **Changing five things at once.** If the number is wrong afterwards, you do not know which change was the cause.

## Key takeaways

- Build, test and publish in separate places.
- PBIP turns a report into text, so changes become visible.
- A version number, a change log and a checklist cost five minutes.

## Homework

Hand in assignment 1. Then take the quizzes of unit 1 again until each one is at 80% or more.
--- quiz
Q easy: What is the test environment for?
+ Checking a version with real data before readers see it
- Storing old files
- Teaching new employees Excel
- Saving licence costs
> Only tested versions go to production.
Q easy: What does PBIP offer that PBIX does not?
+ Text files, so changes can be seen line by line
- Faster visuals
- More colours
- Free licences
> A project is a folder with text files that work well with Git.
Q medium: What must not be committed to Git?
+ The local data cache and files with customer data
- The definition of measures
- The change log
- The description of the tables
> A repository keeps everything for ever and is often read by many people.
Q medium: Which entry is best for a change log?
+ 1.2, 2 Feb: discount was counted twice in West, corrected, checked by S. Iyer
- New version
- Some improvements
- final_v3
> It says what changed, when, and who checked it.
Q medium tf: If you work alone, separate development and production are useless.
+ False
> Your readers should still see only tested versions.
Q hard: A number is wrong after publishing. What is the best first reaction?
+ Publish the last correct version again, then look for the cause
- Change the measure directly in production
- Delete the report
- Wait until somebody else notices
> Readers get correct numbers at once, and you can search without pressure.
Q hard: Why should you change only one thing at a time when you search for a mistake?
+ So that you know which change had the effect
- Because Power BI allows only one change
- To keep the file small
- Because Git accepts only one line
> With several changes at once you cannot tell which one helped or did harm.
Q medium: Where do readers find out which version they see?
+ On an information page with version, last refresh and contact
- In the file name on your computer
- In the DAX code
- In the settings of their browser
> Readers cannot see your file name. Put the version into the report.
