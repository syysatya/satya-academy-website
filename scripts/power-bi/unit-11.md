=== 11.1 Choosing the Right Visual
## The question comes before the chart

A reader looks at a chart for a few seconds. If the chart fits the question, this is enough. If not, the reader studies colours and legends and then asks for the numbers in Excel. So do not start with "Which chart looks good?" Start with the question, written as a full sentence.

**Before you start:** finish unit 6. You need measures for sales and profit.

@pic star | The question decides which visual fits | *Your question: one full sentence | Compare: bar chart | Change over time: line chart | Parts of a whole: stacked bar | Relation: scatter chart | Exact values: table or matrix

## From question to visual

| Question | Visual | Avoid |
|---|---|---|
| Which category sells most? | Bar chart, sorted by value | Pie with many slices |
| How did sales develop? | Line chart | Bars for 24 months |
| What part comes from each region? | Stacked bar with 100%, few parts | Two pies side by side |
| Do products with more pieces also bring more profit? | Scatter chart | Two axes in one chart |
| What changed between two years? | Waterfall chart | Two long tables |
| What is the exact value for each store? | Table or matrix | A chart with 50 labels |
| Are we on target? | Card with target and difference | A gauge that fills half the page |

Length is easy to compare, angles and areas are hard. So a bar chart is nearly always the safe choice.

## How a chart can mislead

Sales were {{sales24}} in 2024 and {{sales25}} in 2025. The second bar should be {{axis_true}} times as long as the first. If the axis starts at ₹40,000,000, the second bar looks **{{axis_false}} times** as long. All numbers are right, and the picture is still wrong.

Look out for these points:

1. **Bars start at zero.** Always. A line chart may start higher, but the axis must be visible.
2. **Two value axes** suggest a relation that you created yourself by choosing the scales.
3. **3D and shadows** change lengths.
4. **Part of the time.** A chart that starts at the lowest month shows growth every time.
5. **Unequal groups.** Region totals compare three stores with one. Use sales per store also.

:::warning Honest charts protect you
Readers notice a cut axis sooner or later. After that, they doubt every chart you make.
:::

## Step by step: a clear bar chart

1. **Clustered bar chart**: `Products[Category]` on the Y-axis, `[Total Sales]` on the X-axis.
2. **More options** (three dots) → **Sort axis** → `Total Sales`, descending.
3. **Format** → **X-axis** → **Range** → **Minimum** `0`.
4. Switch on **Data labels**. Switch off the axis values and the gridlines, because the labels already say it.
5. Use one colour for all bars. Give a second colour only to the bar you speak about.
6. Title: write the message, for example "Electronics brings more than half of all sales".

Your bars show {{sales_elec}}, {{sales_furn}}, {{sales_app}} and {{sales_stat}}.

## Where this is used

Every report. Newspapers, annual reports and election maps follow the same rules, or break them.

## Guided practice

A school shows its pass rates of 91%, 92% and 94% in columns with an axis from 90% to 95%. The last column is four times as high as the first. What do you change?

:::solution
Start the axis at 0%. The columns then look nearly equal, and this is the truth: the rate rose by three points. If the small change matters, show it as a line with visible values, or as a card "+3 points in two years". Do not draw it as a huge difference.
:::

## Independent practice

Take a chart from a newspaper or a company report. Write down its question, check the five points above, and sketch a better version.

## Common mistakes

- **Pie charts with more than three or four slices.**
- **Alphabetical order.** Sort by value, except when the order has a meaning, such as months.
- **Each bar in another colour.** Colour then says nothing.

## Key takeaways

- Write the question first, then choose the visual.
- Bars start at zero.
- Sort, label, and colour only what matters.

## Homework

Write five business questions for the course data and name the visual for each. Keep the list: you can use it in **Assignment 11**.
--- quiz
Q easy: Which visual fits "How did sales develop over 24 months?"
+ Line chart
- Pie chart
- Gauge
- Treemap
> A line shows the course over time, also with many points.
Q easy tf: The value axis of a bar chart should start at zero.
+ True
> The reader compares lengths. A cut axis makes small differences look large.
Q medium: You want to see whether products with many pieces also bring much profit. Which visual fits?
+ Scatter chart
- Stacked bar chart
- Line chart
- Card
> A scatter chart shows two measures for each product and makes the relation visible.
Q medium: Why are bars easier to compare than the slices of a pie?
+ People judge lengths better than angles
- Bars always have more colours
- Pies cannot show percentages
- Bars need fewer measures
> Lengths from a common line can be compared exactly. Angles can only be guessed.
Q medium: A chart with two value axes shows sales and temperature crossing in May. What is the problem?
+ The crossing depends only on the chosen scales
- Two measures can never be in one chart
- Temperature is not a business number
- The lines need the same colour
> With another scale the lines would cross somewhere else or not at all.
Q medium: A manager needs the exact sales of 40 stores for a meeting. What do you build?
+ A table that can be sorted
- A pie chart with 40 slices
- A scatter chart with labels
- A line chart through all stores
> For exact values a table is the best visual.
Q hard: Values are 50 and 60, and the axis starts at 40. How many times as long does the second bar look?
+ 2 times
- 1.2 times
- 1.5 times
- 10 times
> The visible lengths are 10 and 20. The true relation is 60 ÷ 50 = 1.2.
Q hard: South has three stores and sells more in total than West with two. What is the fairest next view?
+ Sales per store in each region
- The same totals in a pie chart
- Only the best store of each region
- The totals with a cut axis
> The groups have different sizes. A value per store makes them comparable.
=== 11.2 Conditional Formatting and Visual Calculations
## Colour that means something

In a table with 50 numbers, the reader looks for the one that needs attention. **Conditional formatting** marks it. And **visual calculations** answer questions such as "difference to the row above" directly in the visual, without a new measure in the model.

**Before you start:** finish lessons 8.4 and 10.2. You need the measure `[Target Reached]`.

@pic flow | How a rule becomes a colour in the table | Number: 89% of the target | *Rule: a measure checks the limits | Colour code: the measure returns a text | Cell: shows colour and number

## Three ways to set a colour

| Way | How | Good for |
|---|---|---|
| Gradient | From light to dark by value | Matrix with many cells |
| Rules | If value is between … then … | Fixed limits, quickly done |
| Field value | A measure returns the colour | Rules that depend on other numbers |

A measure keeps the rule in one place, for all visuals:

```
Target Colour =
SWITCH (
    TRUE (),
    ISBLANK ( [Target Reached] ), BLANK (),
    [Target Reached] >= 1, "#0F47A1",
    [Target Reached] >= 0.9, "#53657F",
    "#B3261E"
)
```

| Region, 2025 | Target reached | Colour |
|---|---|---|
| East | {{ach_east}} | Blue |
| North | {{ach_north}} | Red |
| South | {{ach_south}} | Grey |
| West | {{ach_west}} | Blue |

:::note Never colour alone
Many people cannot tell red from green. Add a word, a sign or an icon: ▲ ▼. In a grey printout, the three colours above look nearly the same.
:::

## Visual calculations

A visual calculation is DAX that belongs to **one visual**. It sees only the numbers in this visual, and it knows rows and columns. This makes it short:

```
Running Total = RUNNINGSUM ( [Total Sales] )
```

```
Average of Three = MOVINGAVERAGE ( [Total Sales], 3 )
```

```
Difference = [Total Sales] - PREVIOUS ( [Total Sales] )
```

With the year 2025 chosen and months in the rows:

| Month | Total Sales | Running Total | Average of Three | Difference |
|---|---|---|---|---|
| Jan | {{m25_1}} | {{m25_1}} | {{m25_1}} | {{m25_1}} |
| Feb | {{m25_2}} | {{ytd_2}} | {{ma_feb}} | {{feb_diff}} |
| Mar | {{m25_3}} | {{ytd_3}} | {{ma_mar}} | {{mar_diff}} |

January has no row before it, so the difference is the whole month. Write `IF ( ISBLANK ( PREVIOUS ( [Total Sales] ) ), BLANK (), … )` to hide it.

With years and months in the rows, `RUNNINGSUM ( [Total Sales], HIGHESTPARENT )` starts again each year.

## Measure or visual calculation?

| | Measure | Visual calculation |
|---|---|---|
| Lives in | The model | One visual |
| Used again elsewhere | Yes | No |
| Sees | The whole model | Only what is in the visual |
| Best for | Official numbers | Differences, running totals, ranks in this table |

## Step by step

1. Table with `Stores[Region]`, `[Total Sales]` and `[Target Reached]`, slicer on 2025.
2. Write the measure `Target Colour`.
3. Select the table → **Format** → **Cell elements** → series `Target Reached` → switch on **Font color** → **fx**.
4. **Format style: Field value** → choose `Target Colour` → **OK**. Compare with the list above.
5. Add **Icons** for the same column with rules, so that colour is not the only signal.
6. Build a second table with months and `[Total Sales]`. In the ribbon choose **New visual calculation**.
7. Type `Running Total`. Add the other two in the same way.
8. Hide a helper column with the eye symbol. It stays available for the calculation.

Visual calculations still change from version to version. Check your version.

## Where this is used

Target lists, open invoices by age, heat maps by weekday and hour, month tables with differences.

## Guided practice

A warehouse marks each stock value below 100 pieces in red. For screws, 100 is very little; for cupboards it is a lot. How do you improve the rule?

:::solution
The limit must belong to the product. Put a minimum stock in the product table, and let a measure compare stock and minimum: below the minimum "order now", otherwise no colour. Most cells then stay white, and red really means something.
:::

## Independent practice

Write a measure `Target Sign` that returns "▲ on target", "● close" or "▼ below". Use the same limits as `Target Colour` and show it beside the percentage.

## Common mistakes

- **Colouring everything.** If every cell shines, nobody sees the important one.
- **Limits in ten visuals.** If a limit changes, one of them is forgotten. Use a measure.
- **Official numbers as visual calculations.** Nobody can use them on the next page.

## Key takeaways

- Colour marks exceptions.
- A measure can return a colour code.
- Visual calculations are short, but belong to one visual.

## Homework

Solve the lab challenge **Did the regions reach their targets?** and format the result with a colour measure.
--- quiz
Q easy: What must a measure return to set a colour?
+ A text with a colour, such as "#0F47A1"
- The number of the row
- The name of the visual
- A table with all colours
> Field value formatting reads the text as a colour.
Q easy: Where does a visual calculation live?
+ In one visual
- In the data source
- In the date table
- In all reports of the workspace
> It is stored with the visual and cannot be used in another one.
Q medium: What does `MOVINGAVERAGE ( [Total Sales], 3 )` show in the March row?
+ The average of January, February and March
- The average of March, April and May
- The average of all months of the year
- The sales of March divided by three
> The window holds the current row and the two rows before it.
Q medium: The same colour rule is used in eight visuals. What is the best way?
+ One measure that returns the colour
- Eight sets of rules, one in each visual
- A theme with a red background
- A screenshot of the coloured table
> If a limit changes, you change one formula.
Q medium: Which calculation should be a measure and not a visual calculation?
+ The profit margin that appears on five pages
- The difference to the row above in one table
- A running total in one chart
- A rank that is needed in one matrix
> Official numbers that are used again belong in the model.
Q medium tf: Red and green alone are a good way to show bad and good values.
+ False
> Many readers cannot tell them apart. Add a sign or a word.
Q hard: `SWITCH ( TRUE (), x >= 0.9, "grey", x >= 1, "blue", "red" )` is used. What is shown for 1.2?
+ Grey, because the first true condition wins
- Blue, because the value is above 1
- Red, because both limits are passed
- No colour, because two conditions are true
> SWITCH stops at the first true condition. Put the highest limit first.
Q hard: A visual calculation must use the cost, but the cost is not in the table. What do you do?
+ Add the cost to the visual and hide it there
- Write the name of the cost column of the model
- Move the calculation into Power Query
- Connect the visual with a second table
> A visual calculation sees only the fields of its visual. A hidden field still counts.
=== 11.3 Drill-Through, Tooltips and Bookmarks
## Three levels, one click each

A manager sees that North is below target. The next question is always "Why?" A good report has the answer one click away: first the overview, then the detail, and a small hint on the way. The overview stays clean, because the details have their own place.

**Before you start:** finish lesson 11.1. Build a page `Overview` with sales by region and by month.

@pic flow | The way of the reader from summary to detail | Overview: North is below target | Tooltip: a small chart when the mouse rests | *Drill-through: a full page about North | Back: one click to the overview

## Three tools

| Tool | What the reader does | Good for |
|---|---|---|
| **Report page tooltip** | Rests the mouse on a bar | A quick hint: trend, top three |
| **Drill-through** | Right-click → Drill through | A full page about one region, product or customer |
| **Bookmark** | Clicks a button | Saved views: chart or table, reset of filters |

There is also **drill down** inside a visual: from year to quarter to month. It stays in the same chart.

## Step by step: drill-through

1. Create a page `Region Detail`. Add a card with `[Total Sales]`, sales by month, and a table of products.
2. Open the page settings in the **Format** pane → **Page information** → **Page type** → **Drillthrough**.
3. Put `Stores[Region]` into **Drill through from**.
4. Leave **Keep all filters** on. The chosen year then travels with the reader.
5. Power BI adds a **Back** button. Leave it at the top left.
6. Add a title with a measure:

```
Detail Title =
"Region " & SELECTEDVALUE ( Stores[Region], "– all regions" )
```

7. Go to `Overview`, right-click the bar North → **Drill through** → **Region Detail**. With 2025 chosen, the card shows {{north25}}.
8. Hide the page `Region Detail`. Readers should come through the overview only.

:::tip A button is easier to find
Few readers know the right-click. Add a button with the action **Drill through** and the text "Show details". It becomes active when a region is selected.
:::

## Step by step: report page tooltip

1. New page `Tip`. **Page information** → **Page type** → **Tooltip**. The page becomes small.
2. Add a line chart with sales by month and one card with `[Target Reached]`. Nothing else fits.
3. Hide the page.
4. On `Overview`, select the bar chart → **Format** → **General** → **Tooltips** → **Type: Report page** → **Page: Tip**.
5. Rest the mouse on North. The chart in the tooltip shows only North.

## Step by step: bookmarks

1. Put a chart and a table with the same data in the same place.
2. **View** → **Selection** and **Bookmarks**. Hide the table → **Add** a bookmark `Chart`. Show the table, hide the chart → **Add** `Table`.
3. Open the three dots of each bookmark and switch off **Data**. The bookmark then changes only what is visible and keeps the filters of the reader.
4. Add two buttons with the action **Bookmark**.

## Where this is used

Sales reports with customer pages, service centres with one page for each ticket, hospitals with one page for each ward.

## Guided practice

A reader chose 2025 and South, clicked the button "Table", and now the report shows all years again. What happened, and what do you change?

:::solution
The bookmark was saved with the option **Data**. It brought back the filters of the moment when it was made. Switch **Data** off for this bookmark and update it. Only a bookmark for "Reset filters" should have Data switched on.
:::

## Independent practice

Build a second drill-through page for a product: price, cost, monthly sales and the best store. Test it from two different visuals.

## Common mistakes

- **A drill-through page without a title.** The reader does not know which region this is.
- **Important facts only in a tooltip.** On a phone or on paper nobody sees them.
- **Too many bookmarks.** Each one must be updated when the page changes.

## Key takeaways

- Overview first, details one click away.
- Tooltips give a hint, drill-through gives a page.
- Switch off **Data** in bookmarks that change only the view.

## Homework

Start **Assignment 11**: build the overview, the drill-through page and the tooltip page.
--- quiz
Q easy: What does drill-through do?
+ It opens a detail page for the chosen item
- It deletes the details from the overview
- It sorts the chart by value
- It sends the page to the phone
> The chosen item, for example a region, becomes the filter of the detail page.
Q easy: When does a report page tooltip appear?
+ When the mouse rests on a data point
- When the report is opened
- When the refresh has ended
- When a page is printed
> It is a small page that is filtered to the point below the mouse.
Q medium: A bookmark should only switch between chart and table. Which option do you switch off?
+ Data
- Display
- Current page
- All visuals
> Otherwise the bookmark also brings back old filters and slicer values.
Q medium: The chosen year should also count on the drill-through page. What do you need?
+ Keep all filters must be switched on
- The year must be written in the page name
- The detail page needs its own date table
- The overview must be hidden
> With this option all filters of the source travel with the reader.
Q medium: Why should the detail page have a title made by a measure?
+ The reader sees at once which item is shown
- The page loads faster with a measure
- Drill-through works only with a title
- The title hides the filter pane
> The same page serves all regions, so its title must follow the choice.
Q medium tf: Facts that readers must not miss belong only in the tooltip.
+ False
> Tooltips are not seen on paper and are easy to miss on a phone.
Q hard: Readers never use the drill-through, although it works. What is the best first step?
+ Add a visible button with the drill-through action
- Show all details on the overview page
- Remove the detail page from the report
- Send the readers a longer manual
> Many people do not know the right-click. A button makes the way visible.
Q hard: A "Reset filters" button should bring back the start values. How do you save its bookmark?
+ With the start values chosen and Data switched on
- With any values chosen and Data switched off
- With all visuals hidden and Data switched off
- With a drill-through filter and Display switched off
> Here the filters are the purpose, so the bookmark must store them.
=== 11.4 Slicers, Filters and Navigation
## Where am I, and what is filtered?

A reader calls: "Your report is wrong, sales are far too low." You look together and find a slicer on page 3 that was set to one region last week. The numbers were right, but the reader could not see the filter. Good navigation prevents such calls.

**Before you start:** finish lesson 11.3. You need a report with at least three pages.

@pic cards | Three places for a filter and who uses them | *Slicer: for the two or three choices that everybody needs | Filter pane: for rare choices and fixed page filters | Visual filter: for one chart, such as the top ten

## Slicer or filter pane?

| | Slicer | Filter pane |
|---|---|---|
| Seen at once | Yes | Only when open |
| Takes space | Yes | No |
| Can be locked or hidden | No | Yes, for each filter |
| Levels | Page, or several pages with sync | Visual, page, all pages |

A simple rule: at most three or four slicers on a page. Put them in the same place on each page, at the top or on the left.

## Which slicer style?

- **Few values** (regions, years): buttons or tiles. One click is enough.
- **Many values** (customers, products): a dropdown with **Search** switched on.
- **Dates**: a range with **Between**, or a **relative date** such as "last 3 months".

:::warning Relative dates and old data
"Last 3 months" counts from today. The course data ends on {{lastday}}, so such a slicer shows nothing. Use it only with data that is refreshed regularly.
:::

## Step by step: synchronise slicers

1. Put a slicer with `'Date'[Year]` on the page `Overview`.
2. **View** → **Sync slicers**. Select the slicer.
3. The pane shows two columns for each page: **sync** (the choice counts here) and **visible** (the slicer is seen here).
4. Tick both for `Overview`, `Region Detail` and `Products`.
5. Choose 2025 on one page and check the others.
6. Be careful with "sync, but not visible": the page is filtered, and the reader cannot see why. If you need it, show the choice as a text.

## Show what is chosen

```
Filter Text =
"Year: "
    & IF ( ISFILTERED ( 'Date'[Year] ), CONCATENATEX ( VALUES ( 'Date'[Year] ), 'Date'[Year], ", " ), "all" )
    & " | Region: "
    & IF ( ISFILTERED ( Stores[Region] ), CONCATENATEX ( VALUES ( Stores[Region] ), Stores[Region], ", " ), "all" )
```

Put it in a card below the title. With 2025 and North it says "Year: 2025 | Region: North". This line is also on every printout and screenshot.

## Step by step: navigation

1. **Insert** → **Buttons** → **Navigator** → **Page navigator**. Power BI creates one button for each visible page.
2. Put it at the same place on all pages. Copy and paste keeps the position.
3. Give the pages clear names: "Sales by region", not "Page 2".
4. Add a button **Reset**: **Insert** → **Buttons** → **Clear all slicers**.
5. For slow models: **Apply all slicers** lets the reader choose everything first and ask only once.
6. **Format** → **Edit interactions**: decide for each visual whether a click filters, highlights or does nothing.

## Where this is used

Every report with more than one page; above all, reports for people who open them once a month.

## Guided practice

A report has nine slicers on each page: year, quarter, month, region, city, store, category, product, segment. What do you suggest?

:::solution
Year, region and category stay visible. Month can be chosen in the chart itself. City and store become one slicer with levels: region → city → store. Product and segment go into the filter pane. Before you decide, ask three readers which slicers they used last month.
:::

## Independent practice

Ask a friend to find "sales of Furniture in the South in 2024" in your report. Do not help. Write down each wrong click and change one thing.

## Common mistakes

- **Hidden filters** on a page. Always show what is chosen.
- **Slicers in different places** on each page.
- **Saved with a choice.** The report opens with the filters of the moment when you published it. Clear them first.

## Key takeaways

- Few slicers, always in the same place.
- Sync choices, and show them as text.
- Test with a person who does not know the report.

## Homework

Add the navigator, synchronised slicers and the filter text to your report for **Assignment 11**.
--- quiz
Q easy: What does "Sync slicers" do?
+ One choice counts on several pages
- The slicer is sorted like the chart
- The data is refreshed on all pages
- The slicer gets the colours of the theme
> You decide for each page whether the choice counts and whether the slicer is visible.
Q easy: Which slicer style fits a list of 150 customers?
+ A dropdown with search
- One tile for each customer
- A slider between two names
- A relative date slicer
> Nobody wants to scroll through 150 tiles. Search finds a name quickly.
Q medium: A page is filtered by a synchronised slicer that is not visible there. What is the risk?
+ Readers do not see why the numbers are smaller
- The model loses the filtered rows
- The slicer stops working on all pages
- The visuals of the page lose their titles
> Show the choice as text if you use hidden slicers.
Q medium: Old data ends in 2025. Why does a slicer "last 3 months" show nothing in 2027?
+ It counts back from today
- It counts back from the last order
- It works only with fiscal years
- It needs at least four months
> Relative dates use the current day, and there is no data near it.
Q medium: What is the use of "Apply all slicers"?
+ Visuals ask for data once, after all choices are made
- All slicers are set to the same value
- All pages get the same slicers
- The choices are saved in the source
> This saves many queries when a model or its source is slow.
Q medium tf: A report opens with the slicer values that were chosen when it was published.
+ True
> New readers see this state first, so clear or set the slicers before you publish.
Q hard: Ten slicers fill half of a page. Which question helps most to reduce them?
+ Which slicers do readers really use?
- Which slicers have the longest lists?
- Which slicers were created first?
- Which slicers use text columns?
> The use decides. Rare choices can move to the filter pane.
Q hard: Why does the filter text use `ISFILTERED` before it lists the values?
+ To write "all" in place of a long list
- To remove the filter from the page
- To sort the values of the slicer
- To translate the numbers into text
> Without a choice, VALUES would return every region and every year.
=== 11.5 Custom, Python and R Visuals
## When the built-in visuals are not enough

Power BI brings about forty visuals. Sometimes you need something else, such as a Gantt chart or a distribution. Then you can install a **custom visual** or write code in Python or R. Each way has a price: safety, care and lifetime. This lesson helps you to judge it.

**Before you start:** finish lesson 10.1.

:::warning R and Python visuals are ending
Microsoft has announced that R and Python visuals will be retired in **May 2027**. After that they stop working in published reports. Learn what they do, because you will meet them in old reports, but do not build new reports on them. Read the current notice on Microsoft Learn.
:::

@pic steps | Ask these questions in this order before you leave the built-in visuals | *Built-in: can a normal visual answer the question? | Certified: is there a certified visual in the store? | Other custom visual: who made it, and who will care for it? | Code: is the chart needed only once? Then make it in a notebook

## Judge a custom visual

| Question | Why it matters |
|---|---|
| Is it **certified**? | Microsoft has checked its code; it does not call outside services |
| Who is the publisher? | You need help when something breaks |
| When was the last update? | An old visual can fail after a Power BI update |
| What does it cost? | Some show a watermark without a licence |
| Does it work with keyboard, phone and export? | Many do not |

Your company can block visuals that are not certified, or offer its own list. Ask the administrator before you build on one.

## A statistical chart without code

How large is a typical order? The average hides a lot. A **histogram** shows how the values are spread. You can build it with a calculated table:

```
Order Values =
ADDCOLUMNS ( VALUES ( Sales[OrderID] ), "Order Value", [Total Sales] )
```

And two measures give the middle and the average:

```
Median Order = MEDIANX ( VALUES ( Sales[OrderID] ), [Total Sales] )
```

```
Average Order = AVERAGEX ( VALUES ( Sales[OrderID] ), [Total Sales] )
```

| Region | Orders | Median order | Average order |
|---|---|---|---|
| East | {{ordn_east}} | {{med_east}} | {{mean_east}} |
| North | {{ordn_north}} | {{med_north}} | {{mean_north}} |
| South | {{ordn_south}} | {{med_south}} | {{mean_south}} |
| West | {{ordn_west}} | {{med_west}} | {{mean_west}} |

The average is much higher than the median in every region. A few large orders pull it up. "A typical order" is the median.

## Step by step: histogram

1. **Modeling** → **New table** → write `Order Values`.
2. In the **Data** pane, right-click `Order Value` → **New group**. Type **Bin**, bin size `10000`.
3. Column chart: the new group on the X-axis, the **count** of `OrderID` on the Y-axis.
4. Read the shape: many small orders on the left, a long tail on the right.
5. Add the median and the average as two cards above the chart.

A calculated table is worked out at refresh. A slicer for the year does not change it. If you need this, add a column with the order date and connect it to the date table.

## What a Python visual looks like

In an old report you may find code like this. The chosen fields arrive as a table with the name `dataset`:

```
import matplotlib.pyplot as plt

groups = dataset.groupby("Region")["Order Value"]
plt.boxplot([values for _, values in groups])
plt.xticks(range(1, len(groups) + 1), [name for name, _ in groups])
plt.ylabel("Order value in rupees")
plt.show()
```

Know the limits: the result is a picture, so a click on it filters nothing. At most 150,000 rows are used. Equal rows are sent only once, so an ID column must be included. R visuals work in the same way.

:::note What to do with old code visuals
List them now. Replace each one by a built-in visual, by a custom visual, or by a chart from a notebook outside the report. Test the new numbers against the old ones while both still run.
:::

## Where this is used

Project plans, quality control, research, medical studies with distributions.

## Guided practice

A colleague wants to use a free visual for a report to the board. It is not certified, and the last update was four years ago. What do you answer?

:::solution
Not for the board. Nobody has checked the code, it could send data to other servers, and it may fail after an update. First show a built-in version. If the special chart is really needed, look for a certified one and ask the administrator.
:::

## Independent practice

Write a test note for one visual from the store: certified or not, publisher, last update, cost, keyboard, phone. End with a clear yes or no.

## Common mistakes

- **Choosing a visual because it moves or shines.**
- **Forgetting equal rows in code visuals.** Without an ID, two orders of the same value count once.
- **No plan for the end.** Each special visual needs a name of a person who cares for it.

## Key takeaways

- Built-in first, certified second, everything else with a reason.
- R and Python visuals have an end date; do not start new ones.
- Median and histogram say more than an average.

## Homework

Add `Median Order` and the histogram to your practice file. Write two sentences: what does the average hide?
--- quiz
Q easy: What should you try first when you need a chart?
+ A built-in visual
- A custom visual without certificate
- A Python visual
- An R visual
> Built-in visuals are cared for by Microsoft and work with all functions of the report.
Q easy: What does "certified" mean for a custom visual?
+ Microsoft has checked its code against set rules
- The publisher offers it free of charge
- It was made by the own company
- It works without any data
> Certified visuals have passed extra checks, for example that they do not call outside services.
Q medium: The average order is much higher than the median. What is the likely reason?
+ A few very large orders
- A few very small orders
- Too many regions in the table
- Orders without a customer
> Large values pull the average up, but they hardly change the median.
Q medium: What does a histogram show?
+ How many values fall into each range
- How sales develop from month to month
- How two measures depend on each other
- How a total is split into regions
> The values are put into bins, and the height shows the number in each bin.
Q medium tf: A click on a bar inside a Python visual filters the other visuals of the page.
+ False
> The result is a picture. It can react to filters, but it cannot send any.
Q medium: A new report is planned for the next three years. Why not build it on Python visuals?
+ Microsoft has announced their end
- They cannot show any numbers
- They work only with Excel files
- They need a fiscal calendar
> A retired visual stops working in published reports, so a new report needs another solution.
Q hard: A Python visual gets only the column "Order Value". It shows fewer orders than expected. Why?
+ Equal rows are sent only once, and the ID is missing
- Python ignores values above the average
- The visual shows only the first region
- The median removes half of the orders
> Add the order number, so that each row is different.
Q hard: The histogram from a calculated table does not react to the year slicer. What is the reason?
+ The table has no connection to the date table
- Histograms can show only whole years
- The bin size is larger than one year
- The slicer works only with measures
> The table stands alone in the model. It needs a date column and a relationship.
=== 11.6 Accessibility and Mobile Layout
## A report for every reader

About one in twelve men has difficulty with some colours. Others use a keyboard, a screen reader or a small phone. And everybody reads a report in bright sunlight now and then. What helps some readers helps all: strong contrast, clear order, large enough text.

**Before you start:** finish lesson 11.4. Use your report from Assignment 11.

@pic bars | Contrast of four text colours on a white background, 4.5 is the lowest good value | *Navy: {{con_navy}} | Blue: {{con_blue}} | Middle grey: {{con_mid}} | Light grey: {{con_grey}}

## Five points for accessibility

| Point | What you do | Where |
|---|---|---|
| **Contrast** | At least 4.5 to 1 for normal text | Theme, text colours |
| **Not colour alone** | Add a sign, a label or a pattern | Visuals, tables |
| **Alt text** | One or two sentences about the message | Format → General → Alt text |
| **Tab order** | Title, slicers, main chart, details | View → Selection → Tab order |
| **Size** | Text of 12 points or more, large buttons | Format |

The bars above show why light grey text is a problem: its contrast of {{con_grey}} is far below 4.5. The limit comes from the international guidelines WCAG.

## Good alt text

A screen reader reads the alt text aloud. Write the message, not the look:

- Weak: "Bar chart with four blue bars."
- Good: "Sales 2025 by region. South leads, East is the smallest."

If the numbers change with a slicer, let a measure write the text:

```
Alt Text Region =
VAR Best =
    TOPN ( 1, ALL ( Stores[Region] ), [Total Sales] )
RETURN
    "Sales by region. " & CONCATENATEX ( Best, Stores[Region] )
        & " leads with " & FORMAT ( CALCULATE ( [Total Sales], Best ), "#,##0" ) & " rupees."
```

Use it with the **fx** button beside the alt text. With 2025 chosen, it speaks of South and {{south25}}.

## Step by step: check the page

1. Open **View** → **Selection** → **Tab order**. Move the items into the order of reading. Remove decoration such as lines from the order.
2. Write alt text for each visual that carries a message.
3. Publish the report and use only the keyboard: **Tab** moves, **Enter** goes into a visual, **Esc** leaves it. Can you reach everything?
4. Take a screenshot and turn it into grey tones. Can you still tell good from bad?
5. Press **Shift + ?** to see the list of keyboard shortcuts.

## Step by step: phone layout

1. Click **Mobile layout** in the **View** ribbon, or the phone symbol below the page.
2. The page is empty. Drag visuals from the list on the right into the phone.
3. Put the most important card at the top, then one chart, then the slicer.
4. Leave out what does not fit. A wide matrix is not readable on a phone.
5. Change text sizes here. The changes count only for the phone.
6. Publish and open the report in the Power BI app. Hold the phone in one hand and try it.

:::tip The same page, two layouts
The phone layout uses the same visuals as the page. A new measure or filter works in both. Only place, size and some formats are different.
:::

## Where this is used

Public offices and universities, where accessibility is often required by law; sales staff who look at their numbers before a visit.

## Guided practice

A page for sales staff has a map, a matrix with 12 months, three cards, a bar chart and five slicers. What goes on the phone?

:::solution
On top the card "Target reached", then the card with sales, then the bar chart with the top customers. One slicer for the region. Map, matrix and the other slicers stay on the large page. Before a visit, a salesperson needs one number and one list, nothing else.
:::

## Independent practice

Use your report for five minutes without a mouse. Write down three places where you got stuck, and repair them.

## Common mistakes

- **Alt text such as "chart1".** It is worse than none.
- **Everything on the phone.** The reader scrolls and gives up.
- **Checking only on your own screen.** Use a phone, a projector and a grey picture.

## Key takeaways

- Contrast, alt text, tab order, size, and never colour alone.
- The phone shows the most important things only.
- Test with keyboard and phone, not only with your eyes.

## Homework

Finish **Assignment 11**: phone layout, alt text for all visuals, and the tab order. Write down what you changed after the keyboard test.
--- quiz
Q easy: What is alt text for?
+ Screen readers read it aloud to describe the visual
- It is the second title below the chart
- It names the data source of the visual
- It translates the report into another language
> It gives the message of the visual to people who cannot see it.
Q easy tf: The phone layout must contain every visual of the page.
+ False
> You choose the few visuals that are useful on a small screen.
Q medium: Which alt text is best?
+ "Sales 2025 by region: South leads, East is smallest"
- "Bar chart with four bars in blue colour"
- "Chart 1 on the first page of the report"
- "Please see the table below for the values"
> It says what a reader would learn from the picture.
Q medium: What contrast do the WCAG guidelines (level AA) ask for with normal text?
+ At least 4.5 to 1
- At least 1.5 to 1
- At least 2.0 to 1
- At least 20 to 1
> Below this value many people have difficulty reading the text.
Q medium: What does the tab order decide?
+ In which order the keyboard moves through the items
- In which order the pages are printed
- In which order the tables are refreshed
- In which order the measures are calculated
> It should follow the order of reading: title, slicers, main message, details.
Q medium: You make a card larger in the mobile layout. What happens on the normal page?
+ Nothing changes there
- The card becomes larger there too
- The card disappears there
- The whole page becomes larger
> Place and size in the mobile layout count only for the phone.
Q hard: A table shows good values in green and bad ones in red, both equally bright. What is the best repair?
+ Add signs such as ▲ and ▼ beside the numbers
- Make the green and the red stronger
- Explain the colours in a tooltip
- Use the two colours as backgrounds
> The sign carries the meaning for readers who cannot tell the colours apart.
Q hard: The alt text says "South leads", but the reader has chosen another year. How do you keep it true?
+ Let a measure write the alt text
- Write alt text without any region
- Remove the year slicer from the page
- Save one report for each year
> A measure follows the filters, so the spoken text and the picture agree.
