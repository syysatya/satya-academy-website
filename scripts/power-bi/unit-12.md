=== 12.1 KPIs That Matter
## Forty numbers and no decision

A manager receives a page with 40 numbers each Monday. He looks at it for one minute and changes nothing. A **key performance indicator (KPI)** is different from a normal number: somebody is responsible for it, it has a target, and a bad value leads to an action.

**Before you start:** finish lessons 6.1 and 8.4. You need the measures `[Sales Target]` and `[Target Reached]`.

@pic flow | A KPI leads from a goal to an action | Goal: North must grow | KPI: target reached in percent | Limit: below 95% | *Action: the regional manager calls the two stores

## Number or KPI?

| | Number | KPI |
|---|---|---|
| Example | {{ord25}} orders in 2025 | Target reached in North: {{ach_north}} |
| Target | None | 100% |
| Owner | Nobody | Regional manager North |
| When it is bad | "Interesting" | A named person acts |

Test every candidate with one question: **"What will you do differently on Monday if this number falls?"** No answer means: no KPI. The number can still be on a detail page.

## Result and early sign

- A **result KPI** (lagging) tells what has happened: sales, profit, margin.
- An **early KPI** (leading) tells what will probably happen: new orders, open offers, customer visits.

A good set has both. Sales of last month cannot be changed any more; the number of open offers can.

One KPI alone can also be tricked. If a store is judged only by sales, it can give large discounts. So pair it with a partner:

| KPI | Partner that protects it |
|---|---|
| Sales | Profit margin |
| Speed of delivery | Share of wrong deliveries |
| Number of calls | Share of solved problems |

For Godavari Retail this pair tells a story. Sales grew by {{growth}} in 2025, but the margin fell from {{margin24}} to {{margin25}}.

```
Margin Last Year =
CALCULATE (
    DIVIDE ( [Total Profit], [Total Sales] ),
    SAMEPERIODLASTYEAR ( 'Date'[Date] )
)
```

```
Margin Change in Points =
100 * ( DIVIDE ( [Total Profit], [Total Sales] ) - [Margin Last Year] )
```

:::note Percent and percentage points
From {{margin24}} to {{margin25}} is a change of {{margin_gap}} **percentage points**, not {{margin_gap}} percent.
:::

## Step by step: a KPI definition sheet

1. Write the goal of the company in one sentence.
2. Write the KPI with its exact formula, including what is left out (returns, tax, open orders).
3. Name the source table and how often it is refreshed.
4. Write the target and the limit for action.
5. Name one owner. A department is not an owner.
6. Write the action for a bad value.
7. In Power BI Desktop select the measure in **Model view** and copy the definition into **Description**. Readers of the model see it when they point at the measure.
8. Show the KPI in a **Card** with the target beside it. A card without comparison says little.

## Where this is used

Sales meetings, hospital quality reports, production lines and the monthly report to a board. In many companies the definition sheet is the first thing a new analyst has to read.

## Guided practice

A college wants the KPI "number of visits to our website". The goal is to fill all seats in the evening course. Is it a good KPI?

:::solution
Not alone. Many visits do not fill seats, and nobody knows what to do when the number falls. Better: paid registrations compared with seats (result) and requests for information in this week (early sign). The owner is the head of the course. Action: if requests fall below the limit, phone the people who asked earlier.
:::

## Independent practice

Write definition sheets for two KPIs of a bus company: one result KPI and one early KPI. Add for each the partner that protects it.

## Common mistakes

- **Too many KPIs.** With 20 "key" numbers nothing is key. Start with three to five.
- **A name without a formula.** Two departments then show two different "margins".
- **A target that nobody agreed to.** People discuss the target and not the result.

## Key takeaways

- A KPI has a target, an owner and an action.
- Combine results with early signs.
- Protect each KPI with a partner.

## Homework

Solve the lab challenge **Profit margin** and write a definition sheet for it.
--- quiz
Q easy: What makes a number a KPI?
+ It has a target, an owner and an action
- It is shown in a large blue card
- It is calculated with a DAX measure
- It is refreshed at least once every hour
> Without somebody who acts, it is only a number.
Q easy tf: A KPI should have one named owner.
+ True
> If everybody is responsible, nobody acts.
Q medium: The goal is more sales next month. Which number is an early sign?
+ Offers that customers have not answered yet
- Sales of the last financial year
- Profit of the previous month
- Invoices that were paid last week
> Open offers can still become sales. The others describe the past.
Q medium: Stores are judged only by sales. Which second KPI protects best against large discounts?
+ Profit margin
- Number of stores
- Floor space
- Opening hours
> Discounts raise sales but lower the margin, so the margin shows the trick.
Q medium: A margin falls from 20% to 18%. How do you write this correctly?
+ It fell by 2 percentage points
- It fell by exactly 2 percent
- It fell by 18 percentage points
- It fell by 20 percent of sales
> The difference of two percentages is given in points. In percent it would be 10% less.
Q medium: Where can you store the definition of a measure so that model users see it?
+ In its Description property
- In the name of the PBIX file
- In a comment in Power Query
- In the title of a hidden page
> The description appears when a user points at the measure.
Q hard: Two departments report different margins for the same month. What do you check first?
+ Whether both use the same formula and the same exclusions
- Whether both use the same colours for the cards
- Whether one report has more pages than the other
- Whether both files were saved on the same day
> Most differences come from definitions, for example with or without returns.
Q hard: A KPI has been green for three years and never led to an action. What is the best step?
+ Ask for its purpose, then raise the target or move it to a detail page
- Show it in a larger card, so that more people notice it
- Change the limit until it becomes red at least once a month
- Keep it in the same place, because green numbers please readers
> A KPI without any effect takes space from one that could lead to a decision.
=== 12.2 Dashboard Layout and Design
## The first five seconds

A reader opens your page and decides in a few seconds where to look. If ten visuals have the same size and five colours, the eye finds no start. **Layout** decides what is read first. So the most important answer gets the best place.

**Before you start:** finish lessons 11.1 and 11.6. Keep your report with sales by region open.

@pic steps | The page from top to bottom, from the answer to the details | *Headline and KPIs: the answer in one sentence and three numbers | Main visual: the proof, the largest visual on the page | Reasons: two or three smaller visuals | Details: a table or a drill-through page

## Four rules of layout

1. **Order.** Many readers of English start at the top left. Put the answer there, filters at the edge.
2. **Size.** The main visual is clearly larger than the others.
3. **Nearness.** Things that belong together stand close together. White space separates groups better than lines and boxes.
4. **Alignment.** Edges stand on the same line. A page with crooked edges looks careless, even if the numbers are right.

## Colour with a purpose

Use grey for the normal case, one strong colour for the case that matters, and one warning colour. A colour keeps its meaning on **all** pages.

| Use | Good | Poor |
|---|---|---|
| Bars of eight stores | One navy, seven grey | Eight colours |
| Product category | The same colour on each page | A new colour on each page |
| Background | White or very light | A photo or a dark pattern |

This measure draws the chosen store in navy and the others in grey. In the course model it marks the store with the lowest growth:

```
Store Colour =
VAR Growth = DIVIDE ( [Total Sales] - [Sales Last Year], [Sales Last Year] )
VAR Lowest =
    MINX (
        ALLSELECTED ( Stores[Store] ),
        DIVIDE ( [Total Sales] - [Sales Last Year], [Sales Last Year] )
    )
RETURN
    IF ( Growth = Lowest, "#0C1D3A", "#9AA8BC" )
```

## A theme saves hours

A **theme** is a small JSON file with colours and fonts. All visuals use it, so you do not format each one by hand:

```
{
  "name": "Godavari",
  "dataColors": ["#0C1D3A", "#0F47A1", "#9AA8BC", "#53657F"],
  "background": "#FFFFFF",
  "foreground": "#0C1D3A",
  "tableAccent": "#0F47A1"
}
```

## Step by step

1. Draw the page on paper first: five boxes, each with the question that it answers.
2. In Power BI Desktop: tab **View** → switch on **Gridlines** and **Snap to grid**.
3. Save the JSON text above as `godavari.json`. **View** → arrow in **Themes** → **Browse for themes** → choose the file.
4. Put three cards at the top: `[Total Sales]`, `[Target Reached]` and the margin.
5. Place the main visual below: a bar chart with `Stores[Store]`, slicer on 2025.
6. Select it → **Format** → **Bars** → **Color** → **fx** → **Field value** → `Store Colour`.
7. Select several visuals with Ctrl → **Format** → **Align** → **Align top**, then **Distribute horizontally**.
8. Remove what nobody needs: borders, shadows, a legend with one entry, decimals.
9. Look at the page for five seconds, close your eyes and say what you remember. Is it the answer?

## Where this is used

Management pages, screens in a factory hall, reports for customers. Companies often have one theme file for all reports.

## Guided practice

A page has a logo of 300 pixels at the top left, six slicers below it, and the KPI cards at the bottom right. What do you change?

:::solution
The cards move to the top left, because they hold the answer. The logo becomes small and goes to the corner. Keep the one or two slicers that everybody uses; the others go to the filter pane. Then the main visual gets the free space.
:::

## Independent practice

Take a page that you built in unit 11. Remove five things without losing information. Write one sentence about each: what was it, and why did nobody need it?

## Common mistakes

- **Decoration.** 3-D effects, shadows and photos take attention away from the numbers.
- **Everything on one page.** Two calm pages are read faster than one full page.
- **Colour as decoration.** Then the reader looks for a meaning that is not there.

## Key takeaways

- The answer stands at the top left.
- One strong colour, much grey.
- A theme keeps all pages equal.

## Homework

Start **Assignment 12: Improve a bad dashboard**: choose the dashboard and list ten problems.
--- quiz
Q easy: Where should the main answer stand on a page for English readers?
+ At the top left
- At the bottom right
- Behind a bookmark
- In the last table
> Many readers start there, so the answer is seen first.
Q easy: What does a theme file contain?
+ Colours, fonts and default formats
- The data of the report
- The rules for row-level security
- The passwords of the data sources
> A theme changes only the look.
Q medium: One of eight bars matters. How do you colour them?
+ One bar strong, seven bars grey
- Eight different bright colours
- All eight bars in red
- All bars in a colour gradient
> The contrast leads the eye to the important bar.
Q medium: What separates two groups of visuals most quietly?
+ White space between them
- A thick black frame
- A photo in the background
- A different font in each group
> Space shows what belongs together without adding anything to look at.
Q medium tf: The same product category may have a different colour on each page.
+ False
> Readers remember the colour. A change makes them compare the wrong things.
Q medium: What is the aim of the five-second test?
+ To see whether the main message is noticed first
- To measure how fast the DAX queries run
- To find out how long the refresh takes
- To check whether all numbers are correct
> If you remember only the logo, the layout is wrong.
Q hard: Managers ask for 14 visuals on one page "to see everything". What is the best answer?
+ An overview with the answer, and details by drill-through
- A page with 14 small visuals and a tiny font
- 14 pages with one visual on each of them
- One table that holds all columns of the model
> The readers get everything, but in the order in which they need it.
Q hard: A page looks restless, although all numbers are right. Edges differ by a few pixels and each card has a border and a shadow. What helps most?
+ Align the visuals and remove borders and shadows
- Add a dark background behind all the cards
- Use a larger font in every visual of the page
- Give each card its own colour, so they differ
> Fewer lines and common edges make the page calm.
=== 12.3 Finding the Insight
## From "what" to "why"

"Sales rose by {{growth}}" is a fact, but not yet an insight. An **insight** explains something that the reader did not know and that can change a decision. You find it by searching in an order, not by clicking around until something looks interesting.

**Before you start:** finish lesson 9.2. You need `[Sales Last Year]` and `[Sales Target]`.

@pic flow | The search goes from the whole to the part and then to a test | Whole: the company grew by {{growth}} | Region: North only by {{gr_north}} | Store: Delhi Plaza {{gr_delhi}} | *Test: is it a trend or chance?

## Step down one level at a time

First split the change by region, 2025 against 2024:

| Region | 2024 | 2025 | Change |
|---|---|---|---|
| East | {{east24}} | {{east25}} | {{gr_east}} |
| North | {{north24}} | {{north25}} | {{gr_north}} |
| South | {{south24}} | {{south25}} | {{gr_south}} |
| West | {{west24}} | {{west25}} | {{gr_west}} |

North stands still. North has two stores: Lucknow Main changed by {{gr_lko}}, Delhi Plaza by {{gr_delhi}}. So look at Delhi.

## Split the number into its parts

Sales are **orders × average order value**. This split often shows the cause:

| Delhi Plaza | 2024 | 2025 | Change |
|---|---|---|---|
| Orders | {{dord24}} | {{dord25}} | {{gr_dord}} |
| Average order value | {{daov24}} | {{daov25}} | {{gr_daov}} |
| Sales | {{delhi24}} | {{delhi25}} | {{gr_delhi}} |

More orders, but smaller ones! "Delhi loses customers" would have been wrong.

```
Average Order Value =
DIVIDE ( [Total Sales], DISTINCTCOUNT ( Sales[OrderID] ) )
```

## Signal or chance?

Now the honest test. How many orders above ₹1,00,000 did Delhi have?

```
Large Order Sales =
SUMX (
    FILTER ( VALUES ( Sales[OrderID] ), [Total Sales] >= 100000 ),
    [Total Sales]
)
```

In 2024 there were {{bign24}} such orders with {{bigsum24}}, in 2025 only {{bign25}} with {{bigsum25}}. This difference is larger than the whole loss of {{delhi_drop}}. Two more large orders could have changed the picture, so this can be chance. And in only {{dmax}} of 12 months Delhi was below the year before.

| Question | Why |
|---|---|
| How many cases are behind the number? | Few cases jump a lot |
| Does it happen in most months? | One month is not a trend |
| Is it still there without the largest order? | One case can make a total |
| Did anything else change? | A new price, a closed road, a holiday |

:::warning Together is not because
Two lines that rise together do not prove that one causes the other. Write "at the same time as", and say what you would have to check.
:::

## Step by step

1. Matrix with `Stores[Region]` and `Stores[Store]` in the rows, `[Sales Last Year]`, `[Total Sales]` and the change as values. Slicer on 2025.
2. Sort by the change and open the region with the weakest growth.
3. Add a **Decomposition tree**: **Analyze** = `[Total Sales]`, **Explain by** = Region, Store, Category, Product. Click on **+** to go down. It shows sizes, not causes.
4. Build a second table with orders and `[Average Order Value]`, filtered on Delhi Plaza.
5. Add `Large Order Sales`. Read the number of cases before you believe the percentage.
6. Write down: finding, number of cases, what speaks against it.

## Where this is used

Falling sales, more returns, longer waiting times in a hospital, more failed examinations. The way is the same: split, compare, test.

## Guided practice

A small branch reports "+100% complaints": two instead of one. A large branch reports +15%: 460 instead of 400. Where do you look first?

:::solution
At the large branch. 60 more complaints are many cases, and chance alone seldom explains them. One more complaint in the small branch says nearly nothing. Always show the number of cases beside a percentage.
:::

## Independent practice

Find out with the same steps why profit grew by only {{profit_growth}}. Hint: in 2025 compare `Sales[UnitPrice]` with `Products[ListPrice]`, and `Sales[UnitCost]` with `Products[StandardCost]`. With the old prices and costs the margin would have been {{margin_old}}.

## Common mistakes

- **Stopping at the first explanation.** Look for a number that speaks against it.
- **Showing only what fits.** If you leave out the doubt, somebody else will find it in the meeting.
- **Percentages without cases.**

## Key takeaways

- Go down one level at a time.
- Split a total into its factors.
- Test for chance before you tell the story.

## Homework

Solve the lab challenge **Which part of the change comes from volume?**
--- quiz
Q easy: What is an insight?
+ An explanation that can change a decision
- The largest number on the page
- A chart with at least three colours
- A list of all available measures
> A fact says what happened. An insight says why it matters.
Q easy: Into which two factors can sales be split?
+ Orders and average order value
- Profit and cost
- Region and year
- Discount and margin
> Orders times the average value of an order gives sales.
Q medium: Orders rise by 20%, sales fall by 5%. What follows?
+ The average order has become smaller
- The store has lost most customers
- The number of stores has gone down
- The cost of each product has gone up
> If the count rises and the total falls, the value per order must have fallen.
Q medium: What does a decomposition tree show?
+ How a total is split into parts
- The proven cause of a change
- The order of the refresh steps
- The relationships of the model
> It is a tool for searching. The cause still needs a test.
Q medium: Which result is the strongest sign of a real change?
+ 11 of 12 months are lower than the year before
- One month is 40% lower than the year before
- The best day of the year was lower than usual
- One large customer ordered a week later
> A change that repeats in most months is seldom chance.
Q medium tf: If two numbers rise at the same time, one of them is the cause of the other.
+ False
> A third reason or chance can be behind both.
Q hard: A store lost 4 lakh. Orders above 1 lakh fell from 11 to 9 and explain the whole loss. What do you report?
+ The loss comes from few large orders and may be chance
- The store has a steady downward trend in all months
- Small orders are the reason and need a new campaign
- The store should be closed before the next year starts
> Few cases carry the result, so a careful sentence is the correct one.
Q hard: A new advert started in October, and sales rose. October is always the best season. What is the best comparison?
+ The change against last October, with and without the advert
- October against September of the same year
- October against the average of all months
- The sales on the day before the advert started
> The season must be taken out. Stores without the advert show what would have happened anyway.
=== 12.4 Building the Story
## Same numbers, different effect

Two analysts show the same result. One writes "Sales by region 2025", the other "North missed its target by {{north_lakh}}". After the second headline the reader knows what the talk is about. A **data story** is not decoration. It is the order in which a reader can follow your argument.

**Before you start:** finish lesson 12.3. You need its findings about North and Delhi Plaza.

@pic steps | Four parts of a story with the numbers of Godavari Retail | Situation: the company grew by {{growth}} in 2025 | *Problem: North reached only {{ach_north}} of its target | Reason: Delhi Plaza has more orders, but smaller ones | Proposal: test an offer for large orders for three months

## The headline states the finding

| Topic (weak) | Finding (strong) |
|---|---|
| Sales by region | North missed its target by {{north_lakh}} |
| Margin 2024 and 2025 | We sell more, but keep less of each rupee |
| Orders in Delhi | Delhi has {{gr_dord}} more orders, but the average order is smaller |

The test: **can somebody disagree with the sentence?** With "Sales by region" nobody can. With "North missed its target" one can ask for the proof, and your chart gives it.

A headline can follow the filters. Then it must be true for **every** choice:

```
Story Title =
VAR Gap = [Total Sales] - [Sales Target]
VAR RegionName = SELECTEDVALUE ( Stores[Region], "The company" )
RETURN
    IF (
        ISBLANK ( [Sales Target] ),
        "No target for this choice",
        RegionName
            & IF ( Gap < 0, " missed the target by ₹", " beat the target by ₹" )
            & FORMAT ( ABS ( Gap ) / 100000, "0.0" ) & " lakh"
    )
```

For North and 2025 it shows "North missed the target by {{north_lakh}}".

## Order the pages as an argument

1. Write each headline on a card of paper, one for each page.
2. Put the cards in order and read **only the headlines** aloud.
3. They must make a short text that is clear without any chart.
4. If a card is not needed for the text, its page goes to the appendix.

For managers, start with the result and the proposal. The way to the result comes later, if they ask.

:::example The story in five sentences
We grew by {{growth}} in 2025. North did not: it reached {{north25_lakh}} of {{aim_north_lakh}}. In Delhi the orders rose by {{gr_dord}}, but the average order fell from {{daov24}} to {{daov25}}. A few large orders make most of the difference, so it can be chance. We propose a small test before we change anything.
:::

## Step by step

1. Write the one sentence that the reader should remember.
2. Make a page **Overview** with cards and the visual `[Target Reached]` by region.
3. Turn off the automatic title. Add a **Text box**, or **Format** → **General** → **Title** → **fx** → `Story Title`.
4. Make a page **Reason** with orders and average order value for Delhi, two small column charts side by side.
5. Write a note directly in the chart area: "11 large orders in 2024, 9 in 2025".
6. Make a page **Proposal**: what, who, until when, how you will measure it.
7. Read only the headlines of the three pages. Do they make a text?

## Where this is used

Board papers, project proposals, reports of public offices. Many decisions are made by people who read only the headlines.

## Guided practice

A headline says "Waiting time by department and month". The chart shows: the eye department went from 25 to 48 minutes since June; all others are stable. Write a better headline.

:::solution
"Since June, patients in the eye department wait nearly twice as long." It names who, what and since when. The other departments stay in the chart in grey, as a comparison.
:::

## Independent practice

Write four headlines for the margin: situation, problem, reason, proposal. Use the result of the independent practice in lesson 12.3. Each headline has at most 14 words.

## Common mistakes

- **Telling the history of your work.** Readers want the result, not the hours.
- **A fixed headline over a chart with slicers.** One click, and it is false.
- **Stronger words than the data allow.** "Crash" for a change of 5% costs you trust.

## Key takeaways

- A headline is a finding, not a topic.
- The headlines alone tell the story.
- Say how sure you are.

## Homework

Write headlines for all pages of **Unit project 4: An executive story** before you build the first visual.
--- quiz
Q easy: Which headline states a finding?
+ West grew faster than all other regions
- Sales by region and year
- Overview of the sales data
- Regions: details and comparison
> It is a sentence that can be true or false.
Q easy tf: The headlines of all pages, read one after the other, should make a clear text.
+ True
> This is the quickest test of a story.
Q medium: What should come first in a report for busy managers?
+ The result and the proposal
- The list of data sources
- The steps of data cleaning
- The history of the project
> They can decide at once, and ask for the way if they want it.
Q medium: A page with a region slicer has the typed headline "North missed its target". What is the danger?
+ It becomes false when a reader chooses another region
- It makes the refresh of the page much slower
- It is hidden when the report is published
- It changes the target in the data model
> Use a measure for the title, or remove the slicer.
Q medium: A page does not support any sentence of your story. What do you do with it?
+ Move it to the appendix
- Put it at the beginning
- Show it in larger letters
- Repeat it on each page
> It may be useful for questions, but it interrupts the argument.
Q medium: Which proposal can be decided on?
+ Test a large-order offer in Delhi for three months, owner: store manager
- We should all think more about Delhi in the future
- Delhi needs improvement in many different areas
- Somebody ought to look at the Delhi numbers again soon
> It names what, where, how long and who.
Q hard: Sales fell by 4%, and normal months vary by 10%. Which headline is honest?
+ Sales are 4% lower, within the usual variation
- Sales crash: we must act before it is too late
- Sales fall because customers leave us for others
- Sales are perfect and nothing at all has changed
> The words must not say more than the data.
Q hard: In a dynamic title, `SELECTEDVALUE ( Stores[Region], "The company" )` is used. When does the reader see "The company"?
+ When no region or more than one region is chosen
- When exactly one region is chosen in the slicer
- When the chosen region has no sales in the year
- When the measure is used in a card instead of a title
> SELECTEDVALUE returns the second argument if there is not exactly one value.
=== 12.5 Presenting to Decision Makers
## Five minutes, one decision

You worked for three weeks, and the meeting gives you five minutes. That is normal. Decision makers do not want to see everything you found. They want to know what you recommend, why, and how sure you are.

**Before you start:** finish lesson 12.4. Keep your three headlines ready.

@pic cards | How to use five minutes | *Minute 1: the result and what you ask for | Minutes 2 to 3: the two strongest proofs | Minute 4: risk and what you do not know | Minute 5: decision and next step

## Say the end first

Weak start: "Good morning, I first loaded the data from Excel …"

Strong start: "North reached {{ach_north}} of its target. I ask you for a test of three months in Delhi. I have two reasons."

Then show one chart at a time. For each chart say three things:

1. **What you see:** "These are the average orders in Delhi, 2024 and 2025."
2. **What matters:** "They fell from {{daov24}} to {{daov25}}."
3. **What it means:** "We win orders, but small ones."

Round the numbers when you speak: "about 27 thousand rupees". The exact value is on the page.

## Live report or slides?

| | Live report | Slides or PDF |
|---|---|---|
| Strong | You can answer a question with one click | Nothing can go wrong with the network |
| Weak | Loading, wrong filters, small text | New questions need another meeting |
| Good for | Working meetings | Short talks to large groups |

Prepare both: a **bookmark** for each step in the report, and a PDF as a reserve.

## Difficult questions

| Question | Good answer |
|---|---|
| "My list shows another number." | "Let us compare the definition. Mine is without open orders. I will check it today." |
| "Are you sure?" | "The fall is real. The reason is not proven: it depends on few large orders." |
| "Why did nobody see this earlier?" | "I can show when it began. What can we do from now on?" |
| A question without an answer | "I do not know. You will have it by Thursday." |

Never invent a number in a meeting. One wrong number costs more trust than three honest "I do not know".

## Step by step

1. In the report set the filters for your first point. **View** → **Bookmarks** → **Add**. Name it `1 Result`.
2. Add `2 Orders`, `3 Order value` and `4 Proposal` in the same way.
3. In the **Bookmarks** pane choose **View** to run them as a slide show. Move on with the arrows at the bottom.
4. **File** → **Export** → **Export to PDF** for the reserve. The PDF shows the pages as they are filtered now.
5. Write your first and your last sentence word for word. For the middle use only key words.
6. Speak it aloud with a clock. Over five minutes? Remove a point; do not speak faster.
7. Ask a friend to put three hard questions to you.
8. After the meeting write on the same day: decision, owner, date.

## Where this is used

Monthly meetings, project decisions, interviews with a case study, and the viva at the end of this course.

## Guided practice

The finance head interrupts you in minute one: "Is this with GST or without?" You are not sure. What do you say?

:::solution
"I will check this and tell you today. Both years are calculated in the same way, so the comparison stays the same." Say the second sentence only if it is true. Then write the question down where everybody can see it, and go on.
:::

## Independent practice

Record yourself with a phone: five minutes about the margin of Godavari Retail. Listen once and count: How long did it take until you said the result? How many numbers did you say?

## Common mistakes

- **Reading the page aloud.** The listeners read faster than you speak.
- **Showing filters and menus.** Nobody came to see Power BI.
- **Ending with "That is all".** End with the decision that you need.

## Key takeaways

- The result comes in the first minute.
- One chart, one message.
- Admit what you do not know, and name a date.

## Homework

Prepare the talk for **Unit project 4: An executive story** and give it to one person who does not know the data.
--- quiz
Q easy: What belongs in the first minute of a talk to managers?
+ The result and what you ask for
- The list of all tables in the model
- The story of how you found the data
- A tour through the menus of Power BI
> If time runs out, the most important thing has been said.
Q easy tf: If you do not know an answer, it is better to guess a number than to say so.
+ False
> A wrong number destroys trust. Promise an answer with a date.
Q medium: The trial talk takes eight minutes instead of five. What do you do?
+ Remove a point
- Speak faster
- Use smaller letters
- Leave out the proposal
> Fewer points are understood better. The proposal must stay.
Q medium: How can bookmarks help in a live presentation?
+ They bring the page to a prepared state with one click
- They save the questions of the listeners in the model
- They make the DAX queries of the report run faster
- They send the page to all listeners by e-mail
> Filters are already set, so you do not search in front of the audience.
Q medium: Which order is best when you explain a chart?
+ What you see, what matters, what it means
- What it means, the data source, the colours
- The colours, the DAX code, the filters
- The exact values from left to right, then the title
> The listeners first need to know what they look at.
Q medium: What is a strong last sentence?
+ "Please decide today whether the test in Delhi starts in February."
- "That was all from my side, thank you for listening to me."
- "There are many more charts that I could show you later."
- "The data can be found in the folder on the shared drive."
> It tells the meeting what is needed from it.
Q hard: A manager says: "My Excel list shows other sales for March." What is the best reaction?
+ Compare the definitions and filters, and report back the same day
- Say that Power BI is always right and go on with the talk
- Change your number in front of everybody to the one in Excel
- Stop the meeting until each row of both lists was compared
> Different definitions are the usual reason. Neither side should be believed without a check.
Q hard: The reason for a fall is likely but not proven. How do you say it?
+ "The fall is certain. The reason is our best explanation, and a test will show it."
- "The reason is proven, because the two lines in the chart move together."
- "We cannot say anything about this, so please ignore the whole page."
- "The reason is this one, and I do not have time to talk about doubts."
> Separate what you know from what you suppose.
=== 12.6 Critique and Improve
## Why your own report looks perfect to you

You know your report, so you find everything in it. A new reader does not. A **review** with a checklist finds what you can no longer see. And those who review the work of others learn faster, because they see the same mistakes before they make them.

**Before you start:** finish lessons 12.1 to 12.5.

@pic star | Five views in a review of a report | *Report: is it ready for its readers? | Purpose: which decision does it help? | Numbers: are they right? | Message: is the finding clear? | Design: is the page calm? | Use: does it work on a phone?

## The checklist

Work from top to bottom. Design comes late: a beautiful page with a wrong number is worse than none.

| No. | Check | How |
|---|---|---|
| 1 | The reader and the decision are named | Ask the author |
| 2 | Three numbers agree with the source | Calculate them in a second way |
| 3 | Totals are right, not only the rows | Look at averages and distinct counts |
| 4 | Every KPI has a comparison | Target or last year |
| 5 | The headline states a finding | Can somebody disagree? |
| 6 | Each visual answers a question | Hide it: does anything get lost? |
| 7 | Axes are honest | Bars start at zero |
| 8 | Colours have one meaning | Compare all pages |
| 9 | Text can be read by everyone | Contrast at least 4.5, alt text, tab order |
| 10 | Filters are visible | Choose one: can you see it? |

## A check for numbers

In the DAX query view, this query compares a total with the sum of its parts:

```
EVALUATE
ROW (
    "Total", [Total Sales],
    "Sum of stores", SUMX ( VALUES ( Stores[Store] ), [Total Sales] ),
    "Lines without store",
        COUNTROWS ( FILTER ( Sales, ISBLANK ( RELATED ( Stores[Store] ) ) ) )
)
```

The first two must be equal. The third should be empty.

## How to give feedback

- **Describe, do not judge.** Not "This is ugly", but "I looked at the logo first and found the result after 20 seconds."
- **Name the effect and a way out.** "With eight colours I could not find Delhi. Grey for the others would help."
- **Order by weight.** First wrong numbers, then an unclear message, then the look.
- **Say what works.** The author should keep it.

## Step by step: repair a page

1. Take a picture of the page as it is now.
2. Go through the ten checks. Write every problem in a table: problem, effect, weight (high, medium, low).
3. Repair the high ones first, usually two or three.
4. Delete before you add. Most pages need fewer visuals.
5. Write the new headline.
6. Show both versions to a person who knows neither. Ask: "What does this page say?"
7. Put before and after side by side and write three sentences: what was changed and why.

:::tip Three kinds of problem
**Wrong** must be repaired before anybody sees the page. **Unclear** should be repaired soon. **Not pretty** can wait.
:::

## Where this is used

In good teams nobody publishes a report alone. A colleague checks it first, as in software development. Before-and-after pages are also strong pieces in a portfolio.

## Guided practice

A page shows a pie chart with 14 products, the title "Dashboard", a total of average prices that was simply added up, and a font in light grey. In which order do you repair it?

:::solution
First the total: adding averages gives a wrong number. Second the message: a bar chart with the five largest products and "others", with a headline that states the finding. Third the font, because some people cannot read light grey. The word "Dashboard" disappears when the new headline is there.
:::

## Independent practice

Exchange a report with another student. Write a review with the ten checks: at most one page, two things that work and three that should change.

## Common mistakes

- **Only talking about colours.** It is easy, but the numbers matter more.
- **Thirty remarks without an order.** The author does not know where to begin.
- **Defending your own page.** If a reader did not understand it, this is a fact.

## Key takeaways

- Check purpose and numbers before design.
- Describe the effect on the reader.
- Repair the worst first, and delete before you add.

## Homework

Finish **Assignment 12: Improve a bad dashboard** with the before-and-after page.
--- quiz
Q easy: What do you check before the design of a report?
+ The purpose and the numbers
- The size of the logo
- The name of the font
- The number of colours
> A good-looking page with wrong numbers does harm.
Q easy tf: The author of a report is the best person to test whether it is easy to understand.
+ False
> The author already knows the answer. Ask somebody who sees the page for the first time.
Q medium: Which feedback is most useful?
+ "I needed 20 seconds to find the result, because the logo is larger."
- "The page looks somehow wrong to me, please make it nicer."
- "I would have built this whole report in a different way."
- "Everything is fine, I have no remarks about this page."
> It describes the effect and names the reason.
Q medium: You find a wrong total, an unclear headline and a crooked edge. What do you repair first?
+ The wrong total
- The crooked edge
- The unclear headline
- All three in the order of the page
> Wrong comes before unclear, and unclear before not pretty.
Q medium: How do you test whether a visual is needed?
+ Hide it and ask what information is lost
- Make it larger and wait for a reaction
- Count how many fields it contains
- Change its colour and compare both versions
> If nobody misses it, the page is better without it.
Q medium: What is the best question to a test reader?
+ "What does this page say?"
- "Do you like the colours?"
- "It is clear now, isn't it?"
- "Which visual took me longest?"
> An open question shows what the reader really understood.
Q hard: The total of sales is right, but the sum over all regions in a table is smaller. What is a likely reason?
+ Some sales have no matching region in the dimension and are hidden by a filter
- The table uses a smaller font than the card with the total
- The bar chart beside the table does not start at zero
- The theme of the report was changed after the last refresh
> Rows without a partner land in a blank row. A filter on that row makes the sum smaller.
Q hard: A reviewer writes 35 remarks without any order. What makes the review useful?
+ Weight them, and name the two or three that must be repaired first
- Add more remarks, until every visual on the page has at least one
- Delete all remarks about numbers and keep those about design
- Send the same remarks to all colleagues, so that they can vote
> The author can act only if the important points are clear.
