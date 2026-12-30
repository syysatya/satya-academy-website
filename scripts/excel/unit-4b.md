=== 4.7 Chart Types
minutes: 45
obj: Choose a chart type from the question
obj: Build line, column, bar, scatter and pie charts
obj: Know when no chart is needed
## The question chooses the chart

Excel offers more than fifty charts. You need five for almost everything. Do not ask "Which chart looks nice?", but "**What do I want to show?**"

**Before you start:** open the sheet **4.7 Charts** in the [Unit 4 practice workbook](/course-files/excel/unit-4-practice.xlsx). It has four small sets of data.

![Four questions and four charts](/course-img/excel/4-7-types.svg)

## From the question to the chart

| You want to show | Chart | Example |
|---|---|---|
| A course over **time** | Line | Sales by month |
| A **comparison** of a few things | Column | Four regions |
| A comparison of **many** things or long names | Bar | Eight expenses |
| A **relation** between two numbers | Scatter | Study hours and marks |
| **Parts** of a whole, 2 to 4 parts | Pie, or stacked bar | Online or shop |
| How values are **spread** | Histogram | Sizes of orders |
| Steps from one number to another | Waterfall | From revenue to profit |
| One number | No chart | 14.1 million |

Histogram and waterfall need Excel 2016 or later.

## Five charts in detail

**Line.** Time goes from left to right. The axis need not start at 0, but say so if it does not. More than four lines become a tangle: draw the important one in colour and the others in grey.

**Column and bar.** The eye compares lengths. So the axis **must** start at 0. Sort by size, unless there is a natural order such as months or age groups.

**Scatter.** Each point is one case. Do the points rise together? Then the two numbers go together. Add a trendline to show the direction. It is not a proof of a reason.

**Pie.** Only for parts of a whole, with few slices. People are bad at comparing angles: is 24% larger than 21%? With bars you see it at once.

**Combo.** Columns and a line in one chart, for example sales and target. Be careful with a second axis: it can make two things look connected that are not.

## Step by step: four charts

1. **Months:** select `A1:B13` → Insert → Line.
2. **Regions:** select `D1:E5` → Insert → Column. Add data labels.
3. **Hours and marks:** select `G1:H11` → Insert → **Scatter**. Right-click a point → Add Trendline.
4. **Expenses:** sort `J1:K9` by amount → Insert → **Bar**. Reverse the axis, so that the largest is on top.
5. Write a message as the title of each chart.

:::answer Check your work
Compare with the sheet **4.7 Charts** in the [Unit 4 solutions workbook](/course-files/excel/unit-4-solutions.xlsx). Possible titles: "Sales peak in October", "South sells the most", "More study hours, better marks" and "Salaries are the largest expense".
:::

:::tip Fast and with help
**Alt + F1** puts a chart of the selected data on the sheet. Insert → **Recommended Charts** shows suggestions. Take them as an idea and check them against the table above.
:::

## Where this is used

A newspaper wants to show how many people use the train instead of the car. The first draft is a pie for each of ten years. The editor changes it to one line chart with two lines. The crossing point in 2019 is the story, and in ten pies nobody would have seen it.

## Guided practice

Which chart fits?

1. The temperature of each day in April.
2. The price of 25 phones and their battery life.
3. The results of 14 parties in an election.
4. The number of students today compared with yesterday.

:::answer Check your work
1: Line. 2: Scatter. 3: Bar, sorted. 4: No chart. Write: "312 students, 8 more than yesterday."
:::

## Independent practice

Make a pie chart and a sorted bar chart from the expenses in `J1:K9`. Ask somebody: "Which is larger, Marketing or Electricity? By how much?" Which chart gives the faster answer?

## Common mistakes

- **Pie with eight slices.** Use a sorted bar chart.
- **3D charts.** The front columns hide the back ones, and lengths are distorted.
- **A line between things that have no order.**
- **Scatter confused with line.** With a line chart, the hours would be treated as names and not as numbers.

## Key takeaways

- Time: line. Comparison: column or bar. Relation: scatter. Parts: pie, if few.
- Column and bar axes start at 0.
- One number needs no chart.

## Homework

Collect five charts from newspapers or websites. For each: what question does it answer? Is the type right? Draw one of them again in Excel with a better type.
--- quiz
Q easy: Which chart shows sales over 12 months best?
+ Line
- Pie
- Scatter
- Doughnut
> A line shows a course over time.
Q easy: You want to compare 15 products with long names. Which chart fits?
+ Bar
- Pie
- Line
- Column
> Bars have room for long names on the left.
Q medium: You want to know whether people who sleep more get better marks. Which chart?
+ Scatter
- Pie
- Bar
- Stacked column
> A scatter chart shows the relation between two numbers.
Q medium: Why must the axis of a column chart start at 0?
+ The eye compares the lengths of the columns
- Excel cannot start elsewhere
- The numbers would be wrong
- The columns would be too wide
> With a cut axis, a small difference looks huge.
Q medium: When is a pie chart acceptable?
+ For two to four parts of a whole
- For eight categories
- For values over time
- For comparing two years
> With more slices, angles are hard to compare.
Q medium: Which data needs no chart?
+ One total for the whole year
- Sales of 12 months
- Marks of 60 students
- Prices of 9 products
> A single number is best written large, as text.
Q hard: A line and columns with two axes seem to rise together. What should you be careful about?
+ The scales can make unconnected things look connected
- Excel allows only one axis
- The line is always wrong
- Columns must be sorted
> By changing one axis, you can make almost any two lines meet.
Q hard tf: If the points of a scatter chart rise together, one number must be the reason for the other.
+ False
> A third thing can be the reason for both.
=== 4.8 Data Visualization Principles
minutes: 45
obj: Remove everything that does not help the reader
obj: Lead the eye with colour, order and a clear title
obj: Recognise and repair misleading charts
## Five seconds

A reader gives your chart about five seconds. If the message is not clear by then, it is lost. Good design is not decoration. It is removing what stands between the reader and the message.

**Before you start:** finish lesson 4.7. Open the sheet **4.8 Repair** in the [Unit 4 practice workbook](/course-files/excel/unit-4-practice.xlsx). It holds two charts that need help.

![A misleading chart and an honest one with the same data](/course-img/excel/4-8-honest.svg)

## Both charts show the same data

On the left the axis starts at 2.8 million. The South looks more than fifteen times as large as the North. On the right the axis starts at 0, and the truth is visible: the South has about one and a half times as much (4.45 against 2.89 million).

## Six principles

1. **One message for each chart.** Write it in the title: "South and West bring in 59% of net sales".
2. **Take away.** No 3D, no shadows, no background, light gridlines or none. If the bars have labels, the axis can go.
3. **Colour has a job.** Grey for everything, one strong colour for what matters. Never one colour for each bar.
4. **Order helps.** Sort by size. Keep natural orders, such as months.
5. **Label directly.** Write the name at the end of the line and not in a legend far away.
6. **Be honest.** Bars from 0, the whole period, the source and the date.

## Colour for everybody

- About one man in twelve cannot tell red from green easily. Blue and orange are safe.
- The text needs a strong contrast with the background. Light grey on white is hard to read.
- Test: print it in black and white. Is the message still there?
- Use your brand colours: at Satya Academy, navy with one bright blue.

## Step by step: repair two charts

**Chart 1** (red columns, axis cut):

1. Right-click the axis → Format Axis → Minimum `0`.
2. Delete the gridlines and add data labels in millions.
3. Make all columns grey and South and West blue. Click one column **twice** to select only this one.
4. Write the message as the title.

**Chart 2** (pie with eight slices):

1. Sort the data by amount.
2. Change Chart Type → Bar. Reverse the axis.
3. Delete the legend, and add labels.
4. Colour only the largest bar. Write a title.

:::answer Check your work
Compare with the sheet **4.8 Repair** in the [Unit 4 solutions workbook](/course-files/excel/unit-4-solutions.xlsx). The second title there is "Salaries cost more than rent and marketing together": 98 against 45 + 22 = 67 thousand.
:::

## How charts lie

| Trick | How you notice it |
|---|---|
| Cut axis for columns | The axis does not start at 0 |
| Only the best months | Ask for the whole year |
| Two axes | Two scales, left and right |
| A picture that grows in width **and** height | Twice the value looks four times as large |
| Totals and not shares | A large region is always "first" |

Knowing the tricks protects you as a reader, and it is a duty for you as an author.

## Where this is used

A health office shows how many people are vaccinated in each district. The first map shows numbers, so the largest city is always dark. The second shows the share of the people. Now one sees that a small district in the north needs help.

## Guided practice

Improve these titles:

1. "Units by product"
2. "Net sales 2025 by quarter"

:::answer Possible answers
1: "Mouse is our best seller by units, with 1,243 sold". 2: "Net sales rose in every quarter of 2025".
:::

## Independent practice

Take a chart you made in lesson 4.5. Print it, and cross out everything the reader does not need. Then change the chart. How many elements have you removed?

## Common mistakes

- **Rainbow colours.** The eye does not know where to look.
- **Long titles with everything except the message.**
- **Vertical text** at the axis. Use a bar chart.
- **Decimals nobody needs:** 4.5M says more than 4,453,995.00.

## Key takeaways

- One message, and it is in the title.
- Remove first, then highlight one thing with colour.
- Bars start at 0. An honest chart also convinces the second time.

## Homework

Find a misleading chart on the internet. Write down the trick, and build an honest version with the same numbers. If you cannot find the numbers, estimate them from the picture and say so.
--- quiz
Q easy: What belongs in the title of a chart?
+ The message
- The chart type
- The name of the file
- The number of rows
> The reader should know what to see.
Q easy: How should you use colour in a chart with ten bars?
+ Grey for all, and one colour for the important bar
- A different colour for each bar
- Red for all
- The darkest colour for the smallest bar
> Colour leads the eye, so it should be used once.
Q medium: A column chart starts at 2,800,000 and not at 0. What is the effect?
+ Differences look much larger than they are
- The columns are sorted
- The chart is easier to read
- The values are rounded
> The visible lengths no longer match the values.
Q medium: When is a legend unnecessary?
+ When there is only one series, or lines are labelled directly
- When the chart has a title
- When the chart is large
- Never
> Direct labels save the reader from looking back and forth.
Q medium: Which pair of colours is safest for people who cannot tell red from green?
+ Blue and orange
- Red and green
- Brown and green
- Light green and yellow
> Blue and orange differ clearly for almost everybody.
Q hard: A map shows the **number** of sick people in each district. The largest city is always the darkest. What would be better?
+ The share for each 1,000 people
- A brighter colour for the city
- A 3D map
- Only the small districts
> Shares make districts of different size comparable.
Q hard: A coin is drawn twice as high and twice as wide to show a doubled value. What is the problem?
+ The area is four times as large
- The coin is too small
- Coins cannot show money
- The value should be tripled
> The eye sees the area and not the height.
Q medium tf: If each bar has a value label, you can often leave out the axis.
+ True
> The same information twice does not help.
=== 4.9 Interactive Dashboards
minutes: 60
obj: Plan a dashboard with questions before building it
obj: Build a dashboard with pivot charts, KPI cards and slicers
obj: Test a dashboard and prepare it for others
## One page, many answers

A **dashboard** shows the most important numbers on one screen, and the reader can ask questions by clicking. The word comes from the car: speed, fuel, warnings, all at one glance. Nobody wants to read a 20-page report while driving.

**Before you start:** finish lessons 4.5 and 4.6. To see the goal, open the sheet **Dashboard** in the [Unit 4 solutions workbook](/course-files/excel/unit-4-solutions.xlsx) and change the region in `C3`.

![A sales dashboard with five KPI cards and three charts](/course-img/excel/4-9-dashboard.svg)

:::note Two ways to build it
The example in the solutions file works with formulas (`SUMIFS`) and a drop-down list. It updates at once, also in versions without slicers. In this lesson you build it with **pivot tables and slicers**, which is faster and more flexible. Both show the same numbers.
:::

## Plan first

Write down on paper:

1. **Who** reads it? The sales director.
2. **Which decision** does it help with? Where the budget goes next quarter.
3. **Which three to five questions** must it answer?
   - Are we on target?
   - How do sales develop over the year?
   - Which regions and products bring in the money?
4. **What can be filtered?** Region, category, period.

If a chart answers none of these questions, it does not belong on the page.

## The structure of the workbook

| Sheet | Content |
|---|---|
| `Sales` | The data, as an Excel Table |
| `Analysis` | All pivot tables, each with a name |
| `Dashboard` | Only cards, charts and slicers |

## Step by step

1. **Pivot tables.** On `Analysis`, make four: `pvKPI` (no rows; Net Sales sum, Order ID count, Net Sales average), `pvMonth`, `pvRegion` and `pvProduct`. Copy the first one for the others, and leave empty columns between them.
2. **Charts.** A line for the months, columns for the regions, bars for the products. Tidy them up as in lesson 4.5.
3. **A new sheet** named `Dashboard`. View → untick Gridlines. Move the three charts there with **Ctrl + X** and **Ctrl + V**.
4. **KPI cards** at the top. In a cell type `=` and click the value in `pvKPI`. Lesson 4.10 shows how to make them look good.
5. **Slicers** for Region and Category, and a timeline for the date. Report Connections: connect them to all four pivot tables, but the region slicer **not** to `pvRegion`.
6. **Align.** Select several objects with Ctrl → Shape Format → Align → Align Left, Distribute Horizontally. With the **Alt** key, objects snap to the cells while you drag.
7. **Title and date:** "Sales 2025", and below it the source and the last update.

:::answer Check your work
| Region | Net sales | Orders | Average order | Target reached | Best month |
|---|---|---|---|---|---|
| All | 14,096,788 | 500 | 28,194 | 100.7% | Oct |
| East | 2,903,693 | 72 | 40,329 | 103.7% | Jun |
| North | 2,887,993 | 107 | 26,991 | 90.2% | Apr |
| South | 4,453,995 | 181 | 24,608 | 101.2% | Aug |
| West | 3,851,108 | 140 | 27,508 | 107.0% | Oct |
:::

## Test before you share

- Click every button of every slicer. Do all charts move that should move?
- Compare the grand totals (lesson 4.6).
- What does it look like with **no** data, for example a month without orders?
- Data → Refresh All. Does the layout stay?
- Ask somebody for the answer to your three questions. If this takes longer than ten seconds, simplify.

## Prepare it for others

1. Clear all filters, and select cell `A1`.
2. Hide the sheet `Analysis`.
3. Page Layout → Landscape, and Fit to 1 page wide and 1 page tall.
4. Review → **Protect Sheet**, with "Use PivotTable & PivotChart" ticked. Unlock the slicers first: Size and Properties → Properties → untick Locked.

## Where this is used

A chain of tuition centres looks at one dashboard every Monday: new students, students who left, income, free places. Since then the meeting takes 20 minutes and not an hour. They talk about what to do, not about whose number is right.

## Guided practice

Answer with your dashboard, and count the clicks:

1. Which product brings in the most in the North?
2. Is the East dependent on one product?

:::answer Check your work
1: Laptop, with 767,000. 2: Yes. Laptops bring in 1,599,000, which is 55% of the East's sales, with only 10 of 72 orders. If one large customer leaves, the target is missed.
:::

## Independent practice

Add one element that you think is missing, such as the salespeople or the discount. Remove another one, so that the page does not become fuller. Give a reason for your choice in two sentences.

## Common mistakes

- **Building first and thinking later.** Then the page shows what was easy, not what matters.
- **Everything on one page.** Ten charts are not a dashboard.
- **Forgotten connections.**
- **Pivot tables under the charts.** As soon as they grow, they appear at the edges.

## Key takeaways

- Reader, decision, questions: then the charts.
- Data, analysis and dashboard on separate sheets.
- Test every slicer, and let a stranger answer your questions.

## Homework

Plan a dashboard for something you know: a sports team, a library, your expenses. Hand in only the plan: reader, decision, questions, a sketch with a pencil. You will build it in lesson 4.12.
--- quiz
Q easy: What comes first when you make a dashboard?
+ The questions it must answer
- The colours
- The slicers
- The chart types
> Without questions, the page shows only what was easy to build.
Q easy: Where do the pivot tables belong?
+ On a sheet of their own, which you can hide
- Under the charts
- In the title
- In a second file
> The reader needs only cards, charts and slicers.
Q medium: You cut a pivot chart and paste it on another sheet. What happens?
+ It stays connected to its pivot table
- It becomes a picture
- It loses its data
- The pivot table moves with it
> This is how charts reach the dashboard.
Q medium: What do you test after connecting the slicers?
+ Whether all grand totals are the same after a click
- Whether the file is small
- Whether the colours match
- Whether the sheet has gridlines
> A chart that is not connected shows wrong numbers without any warning.
Q medium: 55% of the sales in one region come from 10 orders of one product. What does this mean?
+ The region depends on very few orders
- The region is the best one
- The other products should be dropped
- The data is wrong
> A dashboard should also show risks.
Q hard: Why should the region slicer **not** be connected to the chart that compares the regions?
+ The comparison would disappear with one click
- The chart would be slower
- It would change the source data
- Excel does not allow it
> Decide for each chart what the filter should do.
Q medium: How many charts does a good dashboard page usually have?
+ About three to five
- One for each column of the data
- At least ten
- Exactly one
> Every chart should answer one of your questions.
Q easy tf: Before sending a dashboard, you should clear all filters.
+ True
> Otherwise the reader sees only a part, without knowing it.
=== 4.10 KPI Cards
minutes: 40
obj: Choose useful KPIs and compare them with a target
obj: Build KPI cards from cells and shapes
obj: Show the status with formats, arrows and small charts
## A number needs a friend

"Net sales: 14.10M." Good or bad? You cannot say. "14.10M, **100.7% of the target**" is information. A **KPI** (key performance indicator) is a number that shows whether you are reaching a goal. A **KPI card** shows it large, with something to compare it with.

**Before you start:** finish lesson 4.4. Open the sheets **Sales** and **Targets** in the [Unit 4 practice workbook](/course-files/excel/unit-4-practice.xlsx).

![The parts of a KPI card](/course-img/excel/4-10-card.svg)

## What makes a good KPI?

| Question | Example |
|---|---|
| Does it belong to a **goal**? | More sales in the North |
| Can somebody **influence** it? | Yes: visits, offers |
| Is there a **target** or a comparison? | 3,200,000 |
| Is it easy to **understand**? | "90% of the target" |
| Does it lead to an **action**? | Below 95%: talk to the team |

"Visitors on our website" sounds good, but what do you do if it changes? "Share of visitors who ask for a trial lesson" is better.

Four or five cards are enough. If everything is a key figure, nothing is.

## The numbers behind the cards

Make a sheet `KPI` with name, value, target and result:

| KPI | Formula | Result |
|---|---|---|
| Net sales | `=SUM(Sales[Net Sales])` | 14,096,788 |
| Orders | `=ROWS(Sales[Order ID])` | 500 |
| Average order | net sales ÷ orders | 28,194 |
| Target reached | `=SUM(Sales[Net Sales])/SUM(Targets!B2:B5)` | 100.7% |
| Growth Q4 against Q3 | (4,313,593 − 3,683,488) ÷ 3,683,488 | 17.1% |

If the cards should follow the slicers, take the values from a pivot table: type `=` and click the value. Excel writes `GETPIVOTDATA(…)`, which finds the value even if the pivot table grows.

## Large numbers, short

Use a number format (Ctrl + 1 → Custom), and leave the value as it is:

| Format | 14,096,788 is shown as |
|---|---|
| `0.00,,"M"` | 14.10M |
| `#,##0,"K"` | 14,097K |
| `▲ 0.0%;▼ 0.0%;0.0%` | 17.1% as ▲ 17.1% |

Each comma at the end divides by 1,000. In the last format, the semicolons separate positive, negative and zero.

:::note Lakhs and crores
For 14.10 million you can also write 1.41 crore. There is no simple format for it, so calculate in a helper cell: `=B2/10000000`, with the format `0.00" Cr"`.
:::

## Step by step: a card from cells

1. Name in `B2` (small, grey), value in `B3` (18 to 24 points, bold), comparison in `B4` (small).
2. Give the three cells a light background and a coloured line at the top.
3. In `B4` type: `=TEXT(KPI!C5,"0.0%")&" of target"`.
4. Conditional formatting on `B3`: orange if the target is not reached.

**With a shape:** Insert → Shapes → rectangle. Click the shape, click in the **formula bar**, type `=KPI!B2` and press Enter. The shape now shows the value of the cell. A shape can be moved freely, but it takes only **one** cell, and the format of the cell.

## Small charts in a cell

Insert → **Sparklines** → Line. Choose the 12 months as data and one cell as the place. A sparkline has no axis and no numbers. It shows only the direction, and this is enough for a card.

## The targets of the regions

:::answer Check your work
| Region | Net sales | Target | Reached |
|---|---|---|---|
| East | 2,903,693 | 2,800,000 | 103.7% |
| North | 2,887,993 | 3,200,000 | 90.2% |
| South | 4,453,995 | 4,400,000 | 101.2% |
| West | 3,851,108 | 3,600,000 | 107.0% |
| Total | 14,096,788 | 14,000,000 | 100.7% |

The company has reached its target, and still one region is almost 10% below. A total can hide a problem.
:::

## Where this is used

A restaurant looks at three cards every evening: guests, average bill, waiting time for the food. When the average bill falls, the staff recommend a dessert. When the waiting time rises, the cook simplifies the menu for the next day.

## Guided practice

1. Write a formula that shows "On target", "Close" (95% or more) or "Below" for each region.
2. How much is missing in the North?

:::answer Check your work
1: `=IF(D2>=1,"On target",IF(D2>=95%,"Close","Below"))`. North: Below. All others: On target. 2: 3,200,000 − 2,887,993 = 312,008.
:::

## Independent practice

Build four cards for the South: net sales, orders, average order, target reached. Add a sparkline with the 12 months.

:::answer Check your work
4.45M, 181, 24,608 and 101.2%. The line has its peak in August.
:::

## Common mistakes

- **Numbers without a comparison.**
- **Red and green as the only signal.** Add an arrow or a word.
- **Too exact:** 14,096,787.50 on a card. 14.10M is enough.
- **KPIs that nobody can influence.**

## Key takeaways

- A KPI needs a goal, a comparison and a possible action.
- Large number, small name, short comparison.
- Shorten with a format, not by changing the value.
- Look behind the total.

## Homework

Define five KPIs for your studies or your work. For each: goal, formula, target, and what you do if it is missed. Build cards for them and fill in real numbers for a week.
--- quiz
Q easy: What turns a number into a useful KPI?
+ A goal or a comparison
- Many decimals
- A large font
- A pie chart
> Without a comparison nobody can say whether it is good.
Q medium: Which format shows 4,453,995 as 4.45M?
+ `0.00,,"M"`
- `0.00"M"`
- `#,##0"M"`
- `0.00,"M"`
> Each comma at the end divides by 1,000, so two commas give millions.
Q medium: Does the format `0.0,,"M"` change the stored value?
+ No, only the look
- Yes, it is divided by a million
- Yes, it is rounded
- Only in pivot tables
> Formulas still use the full number.
Q medium: How does a shape show the value of a cell?
+ Select the shape, and type `=KPI!B2` in the formula bar
- Type the number into the shape
- Drag the cell into the shape
- With a slicer
> The shape then follows the cell.
Q medium: The total is at 100.7% of the target. One region is at 90.2%. What do you report?
+ The target is reached, but one region needs attention
- Everything is fine
- The target is missed
- Only the best region
> Totals can hide problems.
Q hard: Which of these is the best KPI for a tuition centre?
+ Share of trial lessons that lead to an enrolment
- Number of chairs
- Number of files on the server
- Colour of the website
> It belongs to a goal, can be influenced and leads to an action.
Q easy: What is a sparkline?
+ A very small chart in one cell
- A coloured border
- A kind of slicer
- A trend formula
> It shows the direction without an axis.
Q medium tf: Ten to fifteen KPI cards on one page are better than four or five.
+ False
> If everything is important, nothing stands out.
=== 4.11 Dashboard Design
minutes: 45
obj: Arrange a page so that the eye finds the answer
obj: Use a grid, white space, few colours and few fonts
obj: Improve a dashboard with a checklist
## Order is kindness

Two dashboards can hold the same numbers. One is read every Monday, the other never. The difference is order: what is important, what belongs together, where the eye goes first.

**Before you start:** finish lessons 4.8 and 4.9. You need the dashboard you built there.

![A layout plan: title, cards, main chart, details](/course-img/excel/4-11-layout.svg)

## The path of the eye

Most people who read from left to right begin at the **top left**, go to the right, and then down. So:

| Place | Content |
|---|---|
| Top | Title with the message, period, filters |
| Second row | KPI cards: the short answer |
| Middle, wide | The main chart: the development |
| Bottom | Two or three details: where, what, who |

From the general to the detail. Whoever stops after the cards has still got the main point.

## A grid makes calm

1. Select all columns and give them the same narrow width, for example 2. Now the sheet is a fine grid.
2. Put every object on grid lines (hold **Alt** while dragging).
3. Leave the **same** gap everywhere, for example one column.
4. Same height for things in one row.

Empty space is not wasted. It shows which things belong together.

## Few colours, few fonts

| Element | Recommendation |
|---|---|
| Background | White or a very light grey |
| Text | Dark blue or almost black |
| Data | One main colour and grey |
| Alarm | One colour, used only for problems |
| Fonts | One font in three sizes: title, card, label |

Set the colours once: Page Layout → **Colors → Customize Colors**. Then all charts and tables use them by themselves.

## Slicers and texts

- All slicers in one place: at the top or at the left, not spread over the page.
- Short words: "Region" and not "Please choose a region here".
- A small line at the bottom: source, date of the data, contact person.
- If something needs an explanation, write it there and not in an email.

## Step by step: from good to very good

Take your dashboard and go through this list:

1. **Five-second test:** show it to somebody for five seconds. What did the person see?
2. **Take away:** which element would nobody miss? Delete it.
3. **Align:** are all left edges in line? Are all gaps equal?
4. **Titles:** does each chart title say a message?
5. **Colour:** does the strong colour mark only what matters?
6. **Numbers:** the same unit and the same decimals everywhere?
7. **Paper test:** print one page in black and white.
8. **Small screen:** View → Zoom to Selection. Is everything visible without scrolling?

:::answer An example of changes
Before: eight colours, a pie chart, three fonts, legend at the right, title "Dashboard". After: navy and grey, a sorted bar chart, one font, direct labels, title "2025 target reached, North needs attention". The data did not change at all.
:::

## Text on a page is allowed

One sentence below the title helps more than another chart: "Net sales are 0.7% above the target. North is 312,000 short. October was the strongest month." You can even let Excel write it: `="Net sales are "&TEXT(KPI!C5-1,"0.0%")&" above the target."` But then use `IF`, so that it does not say "above" when it is below.

## Where this is used

A hospital had a screen with 24 charts for the emergency room. Nobody looked at it. The new one shows three numbers in large type: patients waiting, longest waiting time, free beds. The staff look at it 50 times a day.

## Guided practice

Put these in the right order from top to bottom: sales by product, title, target reached, source, sales by month.

:::answer Check your work
Title, target reached (card), sales by month (main chart), sales by product (detail), source.
:::

## Independent practice

Write the formula for the sentence so that it says "above" or "below", as needed. `C5` holds the share of the target.

:::answer Check your work
`="Net sales are "&TEXT(ABS(C5-1),"0.0%")&IF(C5>=1," above"," below")&" the target."` For the North: Net sales are 9.8% below the target.
:::

## Common mistakes

- **Every space must be filled.** No. Let it breathe.
- **Logos and pictures** larger than the numbers.
- **Different scales** for charts that stand side by side and are compared.
- **Designing alone.** You know the data too well to see what is unclear.

## Key takeaways

- From the top left to the bottom right, from general to detail.
- A grid, equal gaps, one main colour.
- Test with a person, not with your own eyes.

## Homework

Go through the eight steps with your dashboard from lesson 4.9. Take a picture before and after. Write down for each change which principle you followed.
--- quiz
Q easy: Where does the most important information belong?
+ At the top, starting on the left
- At the bottom right
- On a second page
- In the middle of the page only
> Most readers start at the top left.
Q easy: How many main colours should a dashboard have?
+ One, with grey
- One for each chart
- At least five
- As many as there are regions
> Then a second colour can mark a problem.
Q medium: What is empty space good for?
+ It shows what belongs together
- It saves memory
- It is reserved for later charts
- Nothing, it should be filled
> Equal gaps make a page calm.
Q medium: What does the five-second test show?
+ Whether the message is clear at once
- Whether the file opens fast enough
- Whether the formulas are right
- Whether the slicers are connected
> Ask what the person remembers.
Q medium: Two charts side by side compare East and West. What must be the same?
+ The scale of the axis
- The chart title
- The number of orders
- The best month
> With different scales, equal bars mean different values.
Q hard: Which formula writes "above" or "below" the target correctly for a share in `C5`?
+ `=TEXT(ABS(C5-1),"0.0%")&IF(C5>=1," above"," below")`
- `=TEXT(C5-1,"0.0%")&" above"`
- `=IF(C5>1,"above")&C5`
- `=C5&" above or below"`
> `ABS` removes the minus sign, and `IF` chooses the word.
Q medium: Where do source and date of the data belong?
+ In a small line on the page
- In the file name only
- In an email
- Nowhere
> Readers must know how current the numbers are.
Q easy tf: A sentence with the main result is allowed on a dashboard.
+ True
> One clear sentence often helps more than another chart.
=== 4.12 Business Reporting Project
minutes: 150
obj: Go through a complete reporting project from the question to the presentation
obj: Combine pivot tables, charts, KPI cards and slicers in one report
obj: Explain a result and a recommendation to a manager
## Your first complete report

In this project you work like an analyst: a manager has a question, you have data, and in the end there is a decision. It prepares you for the four capstone projects in lesson 6.12.

**Before you start:** finish lessons 4.1 to 4.11.

![Five steps of a reporting project](/course-img/excel/4-12-steps.svg)

:::note The situation
You work for a company that sells computers and accessories in four regions. The sales director writes: "Next year I can pay for **one** extra salesperson **and** one advertising campaign. In which region should the person work, and for which category should we advertise? Please show me one page and tell me in three minutes."
:::

**Data:** the sheets **Sales** and **Targets** in the [Unit 4 practice workbook](/course-files/excel/unit-4-practice.xlsx).

## Step by step

### 1. Understand the question (15 minutes)

Write down: Who decides? What exactly? What would make you say "North" or "West"? Collect at least four questions for the data, for example:

- How far is each region from its target?
- How many salespeople and orders are there in each region?
- How do the categories grow over the quarters?
- Where does a large part depend on a few orders?

### 2. Check the data (15 minutes)

Compare `COUNT` and `COUNTA`, look at `MIN` and `MAX`, and check the spellings with the filter. Note the result in a small log. This data is clean, but you know that only after you have looked.

### 3. Analyse (45 minutes)

Build your pivot tables on a sheet `Analysis`. You need at least:

1. Region with net sales, orders, average order and share.
2. Region against target.
3. Category by quarter, with growth.
4. Region and category, as % of Row Total.
5. One table of your own choice.

:::answer Numbers for checking
| | East | North | South | West |
|---|---|---|---|---|
| Net sales | 2,903,693 | 2,887,993 | 4,453,995 | 3,851,108 |
| Target reached | 103.7% | 90.2% | 101.2% | 107.0% |
| Orders | 72 | 107 | 181 | 140 |
| Share of Computers | 65.8% | 30.5% | 35.9% | 37.4% |

| Category | Q1 | Q4 | Growth Q1 to Q4 |
|---|---|---|---|
| Accessories | 536,155 | 1,028,013 | 91.7% |
| Computers | 978,700 | 1,614,400 | 65.0% |
| Network | 875,440 | 981,535 | 12.1% |
| Office | 314,355 | 689,645 | 119.4% |
:::

### 4. Build the page (45 minutes)

One page in landscape: title with your message, four KPI cards, two or three charts, two slicers. Follow the checklist from lesson 4.11.

### 5. Recommend (30 minutes)

Write five sentences:

1. **Recommendation:** what should the director do?
2. **Reason 1**, with a number.
3. **Reason 2**, with a number.
4. **Risk:** what speaks against it, or what do you not know?
5. **Next step:** what would you check first?

## There is more than one good answer

:::answer Two possible recommendations
**North.** It is the only region below its target (90.2%), and 312,000 are missing. Risk: we do not know why. If the market is weak, one more person will not help.

**East.** It has only 72 orders, but the highest average order (40,329). Each new customer could be worth more here. Risk: 55% of its sales come from ten laptop orders, so the average is not very reliable.

For advertising, **Accessories** and **Office** both grow strongly. Office starts from a small base: 38 orders in a whole year. A growth of 119% sounds large, but it comes from a few orders.
:::

A good analyst does not hide the weak points. The director will decide better if she knows them, and she will trust you next time too.

## Where this is used

This is the daily work of business analysts, controllers and assistants to the management. In job interviews you often get exactly such a task: a file, one hour, one page.

## Guided practice

Before you write your recommendation, answer: how many salespeople work in each region, and what does each of them sell on average?

:::answer Check your work
Two in each region. On average: South 2,226,998, West 1,925,554, East 1,451,846 and North 1,443,996. So the North and the East have about the same result for each person.
:::

## Independent practice

Present your page to somebody in three minutes. Use this order: recommendation, two reasons, risk. Do **not** explain how you built the pivot tables. Then ask: "What would you decide?"

## How it is marked (40 points)

| What | Points |
|---|---|
| Questions and data check are written down | 5 |
| Pivot tables are right and answer the questions | 12 |
| Page: message, cards, fitting charts, working slicers | 13 |
| Recommendation with numbers and a risk | 10 |

## Common mistakes

- **A report without an answer.** The director asked "where?", not "how much?".
- **Percentages without the number behind them:** 119% growth of 314,355.
- **Everything you found.** Show only what helps the decision.
- **No risk mentioned.** It looks as if you had not seen it.

## Key takeaways

- Question, check, analyse, build, recommend.
- A recommendation needs numbers, and it needs an honest limit.
- One page and three minutes are enough.

## Homework

Hand in the workbook and your five sentences. Then write a short note to yourself: what took longest, and what would you do differently next time?
--- quiz
Q easy: What did the sales director ask for?
+ A decision about a region and a category
- A list of all orders
- A pie chart for each region
- An explanation of pivot tables
> The report must answer the question that was asked.
Q medium: Office grows by 119% from the first to the last quarter. What else do you need to know?
+ How many orders are behind it
- The colour of the chart
- The name of the best customer
- The number of slicers
> A large percentage of a small number can be only a few orders.
Q medium: What comes first in a three-minute presentation?
+ The recommendation
- How you built the pivot tables
- The history of the company
- All your numbers
> Then the reasons, then the risk.
Q medium: Why should you mention what speaks against your recommendation?
+ The director can decide better and will trust you
- It makes the report longer
- It is required by Excel
- It hides mistakes
> Honest limits are part of a good analysis.
Q medium: A region has reached 90.2% of its target. Which statement goes too far?
+ The salespeople there do bad work
- The region is below its target
- We should look for the reason
- About 10% is missing
> The number shows a result and not its reason.
Q hard: One region has a high average order, but 55% of its sales come from ten orders. How reliable is the average?
+ Not very, because a few orders change it strongly
- Very, because it is high
- Completely, because Excel calculated it
- It is always wrong
> Here the median would tell you more about a normal order.
Q easy tf: A clean dataset does not need to be checked.
+ False
> You know that it is clean only after you have checked it.
Q medium: What belongs on the one page?
+ Only what helps the decision
- Everything you have found
- All pivot tables
- The complete list of orders
> The rest can stay on the Analysis sheet, for questions.
=== 4.13 Unit 4 Exam and Practical Assignment
minutes: 120
obj: Show what you have learned in lessons 4.1 to 4.12
obj: Build a dashboard from new data without step-by-step help
## How this works

1. **Practical assignment** (about 90 minutes): you build a dashboard from data you have not used before. Your teacher marks it with the points below.
2. **Unit exam** (about 30 minutes): 24 questions with automatic marking, at the end of this page. You need **80%** to finish the unit, and you can try again.

**Before you start:** finish lessons 4.1 to 4.12.

## Practical assignment: the marketing dashboard

:::note The situation
A company advertises on six channels. The marketing manager must cut one channel and give the money to another. She wants one page that helps her decide.
:::

Download the [marketing campaign data](/course-files/excel/marketing-campaigns.xlsx): 12 months and six channels with impressions, clicks, leads, customers, spend and revenue.

**Tasks**

1. Save the file as `Unit4-Marketing-YourName.xlsx`, and turn the data into a table named `Campaigns`.
2. Build pivot tables: channel with spend, revenue and customers; month with spend and revenue; one of your own choice.
3. Add two calculated fields: `ROAS` = revenue ÷ spend, and `Cost per Customer` = spend ÷ customers.
4. Make a dashboard: four KPI cards, three charts, one slicer for the channel and a timeline for the month.
5. Decide for each chart whether it should follow the channel slicer, and write down why.
6. Write a recommendation of five sentences: which channel gets less, which gets more, two reasons with numbers, and one risk.

**Check your numbers**

| Channel | Spend | Revenue | Customers | ROAS |
|---|---|---|---|---|
{{mkt.rows}}

:::tip Why the calculated fields work here
ROAS is a ratio of two sums: all revenue ÷ all spend. This is exactly what a calculated field does. The average of the 12 monthly values would be a different number, and not the right one.
:::

## How it is marked (50 points)

| What | Points |
|---|---|
| Pivot tables and both calculated fields are right | 14 |
| Chart types fit the questions, and the titles carry a message | 10 |
| KPI cards with a comparison | 6 |
| Slicer and timeline are connected as described | 8 |
| Layout: order, alignment, few colours, one page | 6 |
| Recommendation with numbers and a risk | 6 |

Try it on your own first, then compare the numbers with the [marketing solution](/course-files/excel/marketing-campaigns-solution.xlsx).

## A quick check before the exam

Can you do these without looking them up?

- Name the four areas of a pivot table.
- Explain the difference between % of Row Total and % of Column Total.
- Say when a line chart is wrong.
- Connect one slicer to three pivot tables.

If one of them is difficult, go back to lessons 4.1, 4.4, 4.7 or 4.6 first.
--- quiz
Q easy: "Average marks for each class and subject." What goes to Values?
+ Marks
- Class
- Subject
- Both class and subject
> Numbers go to Values, and the words after "each" go to Rows and Columns.
Q easy: What must you do after new rows were added to the source table?
+ Refresh the pivot table
- Build the pivot table again
- Nothing
- Sort the source
> A normal pivot table does not update by itself.
Q medium: The heading of one column in the source is empty. What happens when you insert a pivot table?
+ Excel shows an error
- The column is called Blank
- The column is deleted
- Nothing special
> Every column needs a heading.
Q medium: How do you see the rows behind a value in a pivot table?
+ Double-click the value
- Press F2
- Right-click → Group
- Use a sparkline
> Excel lists them on a new sheet.
Q medium: Your data covers three years. How do you group the dates for a monthly course?
+ By Months and Years
- By Months only
- By Days
- By Quarters only
> Months alone would join the same month of all three years.
Q medium: Which setting shows how much each quarter grew against the one before?
+ % Difference From (previous)
- % of Grand Total
- Running Total In
- Rank
> The base item is (previous).
Q hard: Region is in Rows and Product in Columns. "Which share of all laptops is sold in the West?" Which setting?
+ % of Column Total
- % of Row Total
- % of Grand Total
- Running Total In
> Laptop is a column, and the whole column is 100%.
Q hard: Why is the calculated field `=Hours*Rate` wrong for wages?
+ It multiplies the sum of the hours by the sum of the rates
- Calculated fields cannot multiply
- Rate must be in Rows
- It rounds the hours
> Calculate the wage in each row of the source.
Q medium: Which calculated field is right?
+ `=Revenue/Spend` for the revenue of each rupee spent
- `=Units*Price` for the sales
- `=Weight*Cost` for the freight
- `=Hours*Rate` for the wages
> A ratio of two sums is what a calculated field works out.
Q easy: Which chart fits the number of visitors for each day of a month?
+ Line
- Pie
- Scatter
- Doughnut
> It is a course over time.
Q medium: Which chart shows the relation between price and number of buyers?
+ Scatter
- Pie
- Line
- Stacked column
> Each point is one product with two numbers.
Q medium: What do you do with a pie chart that has nine slices?
+ Change it to a sorted bar chart
- Make it 3D
- Add a legend
- Use nine bright colours
> Lengths are easier to compare than angles.
Q medium: A column chart has an axis from 95 to 100. What is the effect?
+ Small differences look very large
- The columns are easier to compare
- The values are changed
- The chart shows percentages
> Column charts should start at 0.
Q easy: Which title tells the reader the most?
+ Sales fell in three of four regions
- Sales by region
- Chart of sales
- Region / Sales / 2025
> It says the message, not only the topic.
Q medium: How do you connect a slicer to a second pivot table?
+ Slicer → Report Connections
- Copy the slicer
- Right-click → Group
- Insert → Timeline
> Both pivot tables must use the same data.
Q hard: After a click on a slicer, one chart does not change. What is most likely?
+ Its pivot table is not connected to the slicer
- The chart is too small
- The slicer has too many buttons
- The data is too old
> Look at Report Connections.
Q medium: Which field can be used for a timeline?
+ A field with real dates
- A field with the names of the months
- A field with whole numbers
- Any field in Values
> Text such as "March" is not enough.
Q medium: Which KPI card is the most useful?
+ Net sales 4.45M, 101% of target
- Net sales 4,453,995.00
- Net sales
- 4.45M
> It has a name, a short number and a comparison.
Q medium: Which format shows 1,900,988 as 1.9M?
+ `0.0,,"M"`
- `0.0"M"`
- `0.0,"M"`
- `#,##0"M"`
> Two commas divide by a million.
Q easy: What belongs at the top of a dashboard?
+ Title, filters and the main numbers
- The source of the data
- The most detailed chart
- The pivot tables
> From the general to the detail.
Q medium: What is the use of grey in a chart?
+ It lets one coloured element stand out
- It saves ink
- It shows missing values
- It marks the best value
> Colour then has a clear job.
Q hard: Total sales are at 101% of the target. Which question do you ask next?
+ Are all regions on target?
- Which colour should the card have?
- Can we stop measuring?
- Which font is best?
> A good total can hide a weak part.
Q medium tf: Scatter charts can be made directly as pivot charts.
+ False
> Point to the pivot table with formulas, and make a normal chart.
Q medium tf: In a pivot table, a Top 5 filter also changes the grand total.
+ True
> Items hidden by the filter are not included.
