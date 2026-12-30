=== 6.7 Copilot in Excel
minutes: 45
obj: Say what Copilot in Excel can do and what you need for it
obj: Write a clear request with goal, data, rules and format
obj: Check the answer before you use it
## An assistant that is quick and sometimes wrong

**Copilot** is Microsoft's AI assistant. You write in normal language what you want, and it suggests formulas, charts and summaries or changes the workbook. It saves time, if you can judge the result. That is why this lesson comes at the end of the course and not at the beginning.

**Before you start:** finish Units 2 and 4. If you have no Copilot, read the lesson all the same: the way to ask and to check is the same for every AI assistant.

![A request goes to Copilot, and you check the result](/course-img/excel/6-7-copilot.svg)

:::note What do you need?
Copilot is not part of every Excel. You need a suitable Microsoft 365 subscription, and at work the administrator must allow it. Microsoft keeps the current list on its page [Copilot in Excel: frequently asked questions](https://support.microsoft.com/en-us/excel/frequently-asked-questions-about-copilot-in-excel). Names, buttons and conditions change often. If your screen looks different from this lesson, believe your screen.

English works best. Hindi and Telugu were not in Microsoft's list of languages when this lesson was written (December 2026).
:::

## Three ways of working

| Mode | What happens | Good for |
|---|---|---|
| **Chat** | The answer stays in the chat | Questions, explanations |
| **Plan** | It shows a plan first, and you agree or change it | Bigger tasks |
| **Edit** | It changes the workbook directly | Small, clear tasks |

:::warning Work on a copy
In edit mode the changes are made without asking you again, and other people who have the file see them. Make a copy first. Then compare what has changed.
:::

## Prepare the data

Copilot reads your sheet like a new colleague. Help it:

- One table with one heading for each column, no merged cells, no empty rows.
- Headings that say what is inside: `Net sales` and not `Col7`.
- Calculation set to Automatic (Formulas → Calculation Options).

## A good request has four parts

| Part | Example |
|---|---|
| **Goal** | Show which region has the highest sales |
| **Data** | in the table Sales, with Units × Price |
| **Rules** | leave out orders below 1,000 |
| **Format** | as a table with two columns, sorted from high to low |

"Analyse my data" is not a request. You would not say it to a colleague either.

## Step by step

Use the table `Sales` on the sheet **6.2 Sales** in a copy of the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx).

1. **Ask for an explanation:** "Explain the formula in this cell in simple words." Try it with one of your formulas from Unit 2.
2. **Ask for a formula:** "Write a formula for the total amount (Units × Price) of the region South in the table Sales. Do not use a helper column."
3. **Check it.** You know the answer from lesson 6.2: South is 10,400.
4. **Ask for a summary:** "Show the total amount for each region, sorted from high to low."
5. **Ask for a chart:** "Make a bar chart from it, with the title: South brings in almost half."
6. Ask: "Which steps did you carry out?" and compare with what you see.

:::answer Check your work
The summary must be South 10,400, West 5,340, East 3,850 and North 2,775. Together {{u6.salestotal}}. A formula for step 2 can be `=SUMPRODUCT((Sales[Region]="South")*Sales[Units]*Sales[Price])`. Your answer may look different and still be right: compare the **result**.
:::

## Check in four steps

1. **Total:** does the sum agree with yours?
2. **Sample:** work out one row by hand.
3. **Formula:** do you understand it? If not, ask, or do not use it.
4. **Edge:** what happens with an empty cell, a new row, a text?

If you cannot check an answer, you cannot use it.

:::note An older function you may read about
In 2025 there was a test function `=COPILOT(…)` for cells. Microsoft [removed it](https://support.microsoft.com/en-us/excel/copilot-function) in September 2026. In old files it shows `#NAME?`. Use the Copilot pane.
:::

## Where this is used

A purchasing manager gets a file with a formula of 300 signs from a colleague who has left. She asks Copilot to explain it, step by step. Then she tests the explanation with two rows. In 15 minutes she finds the old GST rate that stood in the middle of it.

## Guided practice

Improve these requests:

1. "Make a nice table."
2. "Why are sales bad?"

:::answer A possible solution
1: "Format the range A1:F40 as a table with the name Orders, amounts without decimals, dates as day-month-year." 2: "Compare the net sales of the last three months with the three months before, for each region. Show the change in percent, and sort by the largest fall." The question **why** cannot be answered by the sheet alone: ask people.
:::

## Independent practice

Ask for the same result in two different ways, for example the average amount in the South. Are the answers the same? What do you do if they are not?

:::answer Check your work
The right answer is {{u6.southavg}}. If the answers differ, work it out yourself with a formula. A second opinion from the same AI proves nothing.
:::

## Common mistakes

- **Copying numbers from the chat into a report.** Ask for a formula, so that others can check it.
- **Personal data** typed into a request. Read the rules of your company first (lesson 6.8).
- **Too much at once.** Five small requests are better than one big one.
- **Believing it because it sounds confident.**

## Key takeaways

- Goal, data, rules, format.
- Edit mode changes the file: work on a copy.
- Total, sample, formula, edge: check before you use it.

## Homework

Write five requests for a table of your own, with all four parts. If you have an AI assistant, try them with **invented** data and note for each: right, partly right or wrong. If you have none, write the result you would expect and how you would check it.
--- quiz
Q easy: Which request will probably give the best result?
+ Show the net sales for each region in the table Sales, sorted from high to low
- Analyse this
- Make it better
- Do something with sales
> It names the goal, the data and the format.
Q easy: What do you do with a formula that Copilot suggests?
+ Test it with a result you already know
- Use it at once
- Delete the data
- Print it
> A suggestion is a start, not a proof.
Q medium: What is special about the edit mode?
+ It changes the workbook directly
- It only answers in the chat
- It works without data
- It checks everything for you
> That is why you work on a copy.
Q medium: Why is it better to ask for a formula than for a number?
+ Others can see and check how the result is made
- Formulas are always right
- Numbers are not allowed
- The file becomes smaller
> And the formula stays right when the data changes.
Q medium: Copilot says that South has 11,400, but your formula gives 10,400. What do you do?
+ Check both against the rows, and find the reason
- Take the higher number
- Take the average
- Believe the AI
> The rows are the truth, not the text.
Q hard: Which question can Copilot **not** answer from a sales table alone?
+ Why a customer has stopped buying
- Which month had the most sales
- Which region has grown
- How many orders there were
> The table shows what happened, and not the reasons.
Q hard: You ask the same AI twice and get the same number. What does this prove?
+ Nothing, because it can repeat the same mistake
- That the number is right
- That the data has no mistakes
- That you need no formula
> Check it in a different way, for example with a formula of your own.
Q medium tf: Copilot is included in every version of Excel.
+ False
> You need a suitable subscription, and at work the administrator must allow it.
=== 6.8 AI-Assisted Data Analysis
minutes: 50
obj: Decide which steps AI may help with, and which not
obj: Protect personal and secret data
obj: Measure how good an AI result is
## You stay the analyst

AI can read text, suggest ideas and write formulas. It does not know your business, it does not feel responsible, and it sometimes invents things. In this lesson you learn a way of working that uses the strengths and catches the mistakes.

**Before you start:** finish lesson 6.7. Open the sheet **6.8 Feedback** in the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx).

![Which steps belong to people and which can be supported by AI](/course-img/excel/6-8-steps.svg)

## Who does what?

| Step | AI can help | You decide |
|---|---|---|
| Question | Suggest questions | What matters to the business |
| Cleaning | Suggest rules, find spellings | What is a mistake and what is true |
| Calculation | Write formulas, queries, macros | Is the result right? |
| Text | Sort comments into topics, summarise | The list of topics, and a sample |
| Report | Suggest a first version | The message and the recommendation |

**Never** let AI decide alone about people: who gets a job, a loan or a place at a school.

## First: may this data go there?

What you type into an AI service leaves your computer. Ask three questions:

1. Are there names, phone numbers, emails, health or salary data in it?
2. Is it secret for my company or school?
3. Has my company allowed this service?

If in doubt: **do not send it.** Often this helps:

- Replace names by numbers: Customer 1, Customer 2. Keep the list with the names yourself.
- Send only the headings and three **invented** rows. For a formula, this is enough.
- Ask for the way and not for the result: "How do I…?"

## Step by step: sort feedback into topics

The sheet has 12 comments from students. You want to know what they are about.

1. **Fix the topics first:** Teaching, Technical, Fees, Material, Timing.
2. **Do it yourself** for all 12 comments, in column C. It takes three minutes, and now you have something to compare with.
3. **The request,** for any AI assistant:

```
Sort each comment into exactly one of these topics:
Teaching, Technical, Fees, Material, Timing.
Give a table with the number and the topic.
If you are not sure, write "unclear". Do not add topics.
```

4. Put the answers of the AI in column D.
5. **Compare:** in `E2` write `=C2=D2` and fill it down. The rate is `=COUNTIF(E2:E13,TRUE)/12`.
6. Look at each difference. Who is right? Sometimes both, and then the topic was not clear enough.

:::answer Check your work
One possible solution:

| Topic | Comments |
|---|---|
{{u6.topics}}

Comment 12 is the difficult one: "Wonderful, the page crashed again." It is not praise. AI often understands irony now, but not always.
:::

No AI at hand? Give the 12 comments to a classmate, and compare in the same way. You will be surprised how often two people do not agree.

## How good is good enough?

With 12 comments you check all of them. With 5,000 you check a **sample**: 100 rows chosen at random, with `=RAND()` in a column, sorted by it. If 94 of 100 are right, about 94% of all are probably right, give or take a few percent.

Is this enough? It depends on what happens with a mistake. For a list of ideas: yes. For complaints about safety: no, then a person reads all of them.

## Typical mistakes of AI

| Mistake | How you notice it |
|---|---|
| **Invented facts** or sources | Look for the source. If it does not exist, throw the sentence away |
| **Wrong totals** in the text | Work them out with a formula |
| **Rows left out** in long lists | Count: `=COUNTA()` before and after |
| **Agreeing with you** | Ask: "What speaks against it?" |
| **Cause and effect mixed up** | Two things rise together. That does not prove a reason |

## Write down what you did

A short note belongs in the report: *"The topics of the comments were suggested by an AI assistant (December 2026). A sample of 100 was checked by hand, and 94 were right."* Being open about it creates trust. At school and in exams, ask what is allowed.

## Where this is used

A hotel gets 900 reviews in a quarter. AI sorts them into topics, and a person checks 100. "Noise" appears twice as often as before. The manager reads these 60 reviews **herself** and finds that all of them are about rooms beside the new lift. AI has shown the place, and a person has found the reason.

## Guided practice

May this be sent to a free AI service on the internet?

1. A list of patients with their illnesses
2. "How do I work out the last working day of a month in Excel?"
3. The price list of your competitor from its website
4. Your company's sales with the names of customers

:::answer Check your work
1: Never. 2: Yes. 3: It is public, so it is usually no problem. 4: No, not without permission. Without names and with changed numbers, you can ask about the **method**.
:::

## Independent practice

Ask an AI assistant for "five facts about the sales of umbrellas in India, with sources". Check every source. How many exist, and how many say what the AI claims?

## Common mistakes

- **Sending first and thinking later.**
- **No comparison** made by hand.
- **Checking only what looks wrong.** Mistakes that look right are the dangerous ones.
- **A report without a word about AI.**

## Key takeaways

- AI suggests, you decide and answer for it.
- No personal or secret data without permission.
- Compare with a sample and write down the rate.

## Homework

Collect 20 short comments, for example from public reviews, without names. Set up four topics, sort them by hand and with an AI or a classmate, and work out the rate. Write three sentences about the differences.
--- quiz
Q easy: Who is responsible for a report that was written with the help of AI?
+ The person who hands it in
- The AI
- Microsoft
- Nobody
> A tool cannot take responsibility.
Q easy: Which data should you not type into a free AI service?
+ Names and salaries of employees
- An invented example
- A question about `XLOOKUP`
- The names of the months
> Personal data needs permission and a service that is allowed.
Q medium: You need help with a formula, but the data is secret. What do you do?
+ Send the headings and a few invented rows
- Send the whole file
- Send half of the file
- Send a photo of the screen
> The method does not depend on the real values.
Q medium: An AI has sorted 5,000 comments. How do you find out how good it is?
+ Check a random sample by hand
- Ask the AI whether it is right
- Look at the first five rows
- Count the letters
> A random sample gives a fair picture of the whole.
Q medium: In a sample of 200 comments, 184 are right. What is the rate?
+ 92%
- 84%
- 16%
- 98%
> 184 ÷ 200 = 0.92.
Q hard: Sales and temperature rise at the same time. An AI writes: "The heat causes the sales." What is wrong?
+ Rising together does not prove a cause
- Temperature is not a number
- Sales can never rise
- Nothing is wrong
> There may be another reason, for example the holidays.
Q hard: Why do you sort some comments yourself **before** you see the AI result?
+ So that the result does not influence you
- Because AI needs an example in every case
- To save time
- Because the sheet is then sorted
> Otherwise you easily agree with what is already there.
Q medium tf: If an AI names a source, the source certainly exists.
+ False
> AI can invent sources, so look each one up.
=== 6.9 Power Automate Integration
minutes: 55
obj: Explain trigger, action and condition
obj: Plan a flow that reads an Excel table and sends a message
obj: Know when an Office Script is needed
## Excel at three in the morning

A macro needs you: the file must be open, and somebody must press the button. **Power Automate** runs in Microsoft's cloud. It can start at a certain time, when an email arrives or when a form is filled in, even if your computer is switched off.

**Before you start:** open the sheet **6.9 Requests** in the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx).

![A flow with a trigger, an action, a condition and two ways](/course-img/excel/6-9-flow.svg)

:::note What do you need?
A Microsoft 365 account from work or school is best. The file must be in **OneDrive for Business or SharePoint**, and the data must be in a **table**. Office Scripts need [a business or education licence](https://learn.microsoft.com/en-us/office/dev/scripts/testing/platform-limits), and in Power Automate a business licence. If you do not have such an account, plan the flow on paper. Planning is the more difficult half.
:::

## The words

| Word | Meaning | Example |
|---|---|---|
| **Trigger** | What starts the flow | Every day at 8:00 |
| **Action** | One step | Read the rows of a table |
| **Condition** | If… then… else | Is there a row with Waiting? |
| **Connector** | The bridge to a program | Excel Online (Business), Outlook, Teams, Forms |

A flow has exactly one trigger, and then as many actions as you like.

## Step by step: a reminder for open requests

The table `Requests` has five requests. Each morning the manager should get an email, but only if something is waiting.

1. Save the workbook in OneDrive for Business. Close it.
2. Go to make.powerautomate.com → **Create** → **Scheduled cloud flow**. Name: `Open requests`. Every 1 day, at 8:00.
3. New step → Excel Online (Business) → **List rows present in a table**. Choose the file and the table `Requests`. In the advanced settings, Filter Query: `Status eq 'Waiting'`.
4. New step → **Condition**. Left: the expression `length(outputs('List_rows_present_in_a_table')?['body/value'])`. Then "is greater than" and `0`.
5. In the branch **True**: **Create HTML table** from the rows, then Outlook → **Send an email** to **yourself**. Put the table into the text.
6. The branch **False** stays empty.
7. Save → **Test** → Manually → Run.

:::answer Check your work
You get one email with {{u6.wait}} rows: Q002 (18,500) and Q004 (12,600), together {{u6.waitsum}}. Change both to Approved in the workbook, wait a minute and test again: no email arrives.
:::

:::warning Test with your own address
A flow can send hundreds of emails before you notice a mistake. As long as you are testing, only your own address stands in it.
:::

## Office Scripts: calculations inside the workbook

Power Automate can read and add rows, but it cannot format a sheet or refresh a pivot table by itself. For this it calls an **Office Script**. It does the same job as a macro, but in the language TypeScript, and it works in the browser too.

You can record one like a macro: tab **Automate** → **Record Actions**. Here is a small one, written by hand:

{{code.s69_waiting}}

In the flow you take the action **Run script** (Excel Online). The two values `count` and `total` are then available for the email: "2 requests with a total of 31,100 are waiting."

## Macro, Office Script or Power Query?

| | VBA macro | Office Script | Power Query |
|---|---|---|---|
| Runs in the browser | No | Yes | Partly |
| Without a person | No | Yes, with Power Automate | No, only while the file is open |
| Reacts to a change in a cell | Yes | No | No |
| Reaches everything on the computer | Yes | No | No |
| Licence | In every desktop Excel | Business or education | In Excel |

## Flows that many people need

- A form is filled in → a new row in the table → a message in Teams.
- An email with an attachment arrives → the file is saved in the folder that Power Query reads (lesson 5.7).
- On the first day of the month → a script updates the pivot table → the file is sent as a link.
- An amount above 10,000 → an approval is asked for → the answer is written in the table.

## Where this is used

In a college, students asked for certificates by email, and some emails were forgotten. Now there is a form. Each request is a row, the office sees the list, and after three days without an answer the flow sends a reminder. Nobody works more than before, but nothing is lost.

## Guided practice

Name the trigger, the actions and the condition: "If somebody fills in the form and asks for more than 10,000, the manager gets a message. All requests are written in the table."

:::answer Check your work
Trigger: a new form response. Actions: get the details of the response, add a row to the table. Condition: amount above 10,000. True: a message to the manager. False: nothing. The row is added **before** the condition, because it is for all requests.
:::

## Independent practice

Draw a flow for a reminder of unpaid course fees. Think of this: what happens if somebody pays on the same day? Who gets a copy? How often is a reminder sent?

:::answer A possible solution
Every Monday at 9:00 → list the rows with the status Open and a date before today → for each row: send a friendly email → write the date of the reminder in the table. Condition: fewer than three reminders so far, otherwise a message to the office. The text says: "If you have paid in the last two days, please ignore this email."
:::

## Common mistakes

- **No table,** only cells: the action does not find the data.
- **The key column is not unique** when rows are updated. The flow then changes the wrong row.
- **A flow in the account of one person** who leaves the company. Use a shared owner.
- **Nobody notices that it has stopped.** Look at the run history, and let it send you a message if it fails.

## Key takeaways

- Trigger, actions, condition.
- File in the cloud, data in a table.
- Office Script for work inside Excel, test with your own address first.

## Homework

Describe a process from your life with trigger, actions and conditions as a drawing. Mark the place where a person must decide. If you have the account for it, build it.
--- quiz
Q easy: What starts a flow?
+ The trigger
- The condition
- The connector
- The table
> For example a time, a new email or a form.
Q easy: How must the data in Excel be stored so that a flow can read the rows?
+ As a table
- As a chart
- In merged cells
- As a picture
> The action asks for the name of a table.
Q medium: A report must be made every night while all computers are off. What do you use?
+ Power Automate with an Office Script
- A VBA macro
- A recorded macro with a button
- Conditional formatting
> VBA needs an open Excel on a computer.
Q medium: A flow should send a message only if requests are waiting. What do you need?
+ A condition
- A second trigger
- A pivot table
- A password
> It checks whether there are more than 0 rows.
Q medium: Why do you test a flow with your own address?
+ A mistake could otherwise send many wrong emails
- Other addresses do not work
- It is faster
- The flow needs your password
> Change the address only when everything is right.
Q hard: Which task can a VBA event do, but not an Office Script?
+ React at once when a cell is changed
- Write a value in a cell
- Format a table
- Work through rows
> Office Scripts are started by a person or by a flow.
Q hard: The flow belongs to an employee who leaves. What is the risk?
+ It stops working when the account is closed
- It becomes faster
- The table is sorted
- Nothing, flows have no owner
> Important flows need a shared owner.
Q medium tf: Power Automate can run a flow while your computer is switched off.
+ True
> Cloud flows run on Microsoft's servers.
=== 6.10 Business Analytics Applications
minutes: 55
obj: Find the few products that matter with an ABC analysis
obj: Work out the break-even point
obj: Make a simple forecast and say how certain it is
## Three questions every business asks

What matters most? From when do we earn money? What comes next? For each there is a method that you can build in Excel in ten minutes.

**Before you start:** repeat lessons 2.4 and 3.12. Open the sheet **6.10 Analytics** in the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx).

![Sales by product with a cumulative line and the classes A, B and C](/course-img/excel/6-10-abc.svg)

## Step by step 1: what matters most?

The **ABC analysis** sorts products by sales and adds up their shares. Often a few products bring in most of the money.

1. Sort the products by sales, the largest first. (They are sorted already.)
2. Share in `C2`: `=B2/SUM($B$2:$B$11)`
3. Cumulative in `D2`: `=SUM($C$2:C2)`
4. Class in `E2`: `=IF(D2<=80%,"A",IF(D2<=95%,"B","C"))`
5. Fill all three down.

:::answer Check your work
| Product | Sales | Share | Cumulative | Class |
|---|---|---|---|---|
{{u6.abc}}
:::

Three of ten products bring in 77.5% of the sales. **What do you do with it?** A products must never be out of stock and get the best place. For C products you ask: do we need them all? But be careful: a cheap cable is perhaps the reason why somebody buys the laptop here.

## Step by step 2: when do we earn money?

- **Fixed costs** are there even without a sale: rent, salaries. Here 120,000 a month.
- **Variable costs** belong to each unit: material, packing. Here 100.
- The **margin** for each unit is the price minus the variable costs: 250 − 100 = 150.

Break-even units = fixed costs ÷ margin: `=ROUNDUP(H2/(H3-H4),0)`

:::answer Check your work
**{{u6.beu}}** units. For a profit of 60,000 you need {{u6.be60}} units: `=ROUNDUP((H2+60000)/(H3-H4),0)`. With 1,000 units, the profit is 30,000.
:::

**What if the price falls by 10%?** The price is 225, the margin 125, and you need 960 units. A discount of 10% needs **20% more units** only to reach zero. Many shop owners do not know this.

## Step by step 3: what comes next?

The columns J and K hold the sales of 12 months in thousands.

1. **Moving average** in `L4`: `=AVERAGE(K2:K4)`, filled down. It smooths small ups and downs.
2. **Forecast** for month 13: `=FORECAST.LINEAR(13,K2:K13,J2:J13)`
3. **Rise for each month:** `=SLOPE(K2:K13,J2:J13)`

:::answer Check your work
The last moving average is {{u6.ma}}. The forecast is **{{u6.fc}}**, and the rise is {{u6.slope}} a month.
:::

:::warning A forecast is not a promise
It continues the line of the past. It knows nothing about a new competitor, a festival or a strike. Always say: "If it goes on as before, about 1,060." The further away, the less certain.
:::

If your data has seasons, use Data → **Forecast Sheet**. It needs two or more complete seasons and shows a range in which the value will probably lie.

## More questions, more methods

| Question | Method | You know it from |
|---|---|---|
| Is this month good? | Compare with target and last year | 4.10 |
| Do two things go together? | Scatter chart, `CORREL` | 2.4, 4.7 |
| Which customers are leaving? | Days since the last order | 2.7 |
| What if…? | Scenarios, data table | 3.11 to 3.13 |

## Where this is used

A tiffin service had 24 dishes. The ABC analysis showed that 6 dishes brought in 80% of the sales. The owner looked at the other 18, dropped 10 of them, and kept 8 for regular customers. The kitchen threw away less, and the waiting time became shorter.

## Guided practice

1. The fixed costs rise to 150,000. What is the new break-even point?
2. Which product changes its class if the limit for A is 85%?

:::answer Check your work
1: 1,000 units. 2: The Printer, with 84.5%, moves from B to A.
:::

## Independent practice

Work out how good the forecast would have been: use only the months 1 to 9 and forecast the months 10 to 12. Compare with the real values.

:::answer Check your work
`=FORECAST.LINEAR(10,$K$2:$K$10,$J$2:$J$10)` gives {{u6.f10}}; for months 11 and 12 you get {{u6.f11}} and {{u6.f12}}. The real values are 1,010, 1,005 and 1,045. The largest difference is about {{u6.fmax}}%. This is how you find out how far you can trust a method.
:::

## Common mistakes

- **ABC without sorting:** the cumulative share makes no sense.
- **Fixed and variable costs mixed.** Ask: does it rise if we sell one more?
- **A forecast from four values.**
- **A method without a decision.** The question at the end is always: and what do we do now?

## Key takeaways

- ABC shows where to look first.
- Break-even = fixed costs ÷ margin for each unit.
- A forecast continues the past. Say how certain it is.

## Homework

Choose one of the three methods and use it for a small business that you know. Ask the owner for rough numbers or invent them. Write a recommendation in three sentences.
--- quiz
Q easy: What does an ABC analysis show?
+ Which few products bring in most of the sales
- The products in alphabetical order
- Which products are new
- The colour of each product
> Class A holds the products that matter most.
Q easy: Fixed costs are 50,000, and the margin for each unit is 100. How many units are needed to break even?
+ 500
- 5,000
- 50
- 150
> 50,000 ÷ 100 = 500.
Q medium: Which of these is a variable cost for a bakery?
+ Flour
- Rent of the shop
- Insurance
- Salary of the manager
> It rises with each loaf of bread.
Q medium: A shop sells at 500 with variable costs of 300. It gives a discount of 20%. What is the new margin?
+ 100
- 160
- 200
- 400
> The new price is 400, and 400 − 300 = 100. The margin is only half of what it was.
Q medium: What does a moving average do?
+ It smooths small ups and downs
- It shows only the highest value
- It sorts the months
- It removes the trend
> You see the general direction more clearly.
Q hard: Why can a linear forecast be wrong in the month of a festival?
+ It continues the past in a straight line and knows nothing about special events
- It works only with whole numbers
- Festivals have no sales
- It needs a macro
> Add your own knowledge, or use a method with seasons.
Q hard: How can you test a forecast method?
+ Leave out the last months, forecast them, and compare with the real values
- Ask for a second forecast with the same data
- Look at whether the line is beautiful
- Use more decimals
> Then you know how large its mistakes usually are.
Q medium tf: Products in class C should always be removed.
+ False
> Some of them are the reason why customers come at all.
=== 6.11 Excel Interview Preparation
minutes: 60
obj: Answer the usual questions with an example
obj: Solve a test task within a time limit
obj: Show your work in a portfolio
## Show, do not claim

"Very good Excel skills" stands in every CV. In the interview they want to see it: with a question, with a test at the computer, or with "Tell me about a file you have built".

**Before you start:** you need Units 1 to 5. Open the sheet **6.11 Test task** in the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx).

![An answer in four parts: situation, task, what you did, result](/course-img/excel/6-11-star.svg)

## Ten questions that are asked often

:::answer 1. What is the difference between relative and absolute references?
A relative reference moves when you copy the formula, and an absolute one with `$` stays. Example: a GST rate in `$B$1`. (Lessons 1.10 and 2.2)
:::

:::answer 2. VLOOKUP or XLOOKUP?
`VLOOKUP` looks only to the right and needs a column number, which breaks when a column is inserted. `XLOOKUP` looks in both directions, finds exact matches by default and has a text for "not found". In versions before 2021, I use `INDEX` and `MATCH`. (2.9 to 2.11)
:::

:::answer 3. How do you find duplicates?
First with conditional formatting or `COUNTIF`, to **look** at them. Then I decide with somebody which one stays, and only then do I remove them, on a copy. (3.3)
:::

:::answer 4. When do you use a pivot table and when SUMIFS?
A pivot table for exploring and for many questions. `SUMIFS` for a fixed layout such as a dashboard, that must update without a refresh. (2.3, 4.1)
:::

:::answer 5. How do you clean a list with 50,000 rows every month?
With Power Query: the steps are recorded, and next month I only refresh. (Unit 5)
:::

:::answer 6. What is wrong if SUM gives 0?
Usually the numbers are stored as text. I check with `ISNUMBER` and convert them. (3.1)
:::

:::answer 7. COUNT, COUNTA, COUNTIFS?
`COUNT` counts numbers, `COUNTA` all cells that are not empty, and `COUNTIFS` cells with conditions. (1.9, 2.4)
:::

:::answer 8. How do you make sure that your numbers are right?
I compare the total with the source, work out one value in a second way, and look at strange values. I put checks into the file that say OK. (6.1)
:::

:::answer 9. A file is very slow. What do you do?
I look for formulas over whole columns, thousands of lookups, `INDIRECT` and `TODAY` in many cells, and unused formatting. Large data goes to Power Query or the data model. (5.11)
:::

:::answer 10. Do you use macros or AI?
Yes, but only if Excel has nothing simpler. I test on a copy, and I check results from AI before I use them. (6.6, 6.8)
:::

If you do not know something, say so, and say how you would find out. This is a better answer than a wrong one.

## Tell a story in four parts

"Tell me about a file you have built." Answer in one minute:

1. **Situation:** "In our shop, stock was counted on paper."
2. **Task:** "I should show what has to be ordered each week."
3. **What I did:** "I built a table with a minimum for each item, with conditional formatting and a drop-down list."
4. **Result:** "The order takes 10 minutes and not two hours, and nothing was out of stock in December."

The result needs a **number**. Practise it aloud, twice.

## Step by step: a test task in 15 minutes

Set a timer. The sheet has eight orders.

1. Total sales
2. Sales of Asha
3. Sales in the South from February to March
4. The second highest amount
5. The seller of the highest amount
6. How many orders are above the average?

**How to work:** read all tasks first. Turn the data into a table or fix the ranges. Write a short label beside each result. Leave two minutes for checking.

:::answer Check your work
| Task | Result | One way |
|---|---|---|
| 1 | {{u6.t.Total}} | `=SUM(D2:D9)` |
| 2 | {{u6.t.Asha}} | `=SUMIFS(D2:D9,B2:B9,"Asha")` |
| 3 | {{u6.t.South}} | `SUMIFS` with the region, `">="&DATE(2026,2,1)` and `"<"&DATE(2026,4,1)` |
| 4 | {{u6.t.Second}} | `=LARGE(D2:D9,2)` |
| 5 | {{u6.t.Best}} | `=INDEX(B2:B9,MATCH(MAX(D2:D9),D2:D9,0))` |
| 6 | {{u6.t.Above}} | `=COUNTIF(D2:D9,">"&AVERAGE(D2:D9))` |

Did you need more than 15 minutes? Repeat it tomorrow with other numbers.
:::

## CV and portfolio

| Weak | Strong |
|---|---|
| Excel: advanced | Excel: XLOOKUP, pivot tables, dashboards, Power Query, simple macros |
| Responsible for reports | Built a monthly sales report. Time needed: from 1 day to 20 minutes |

**Be honest.** Write only what you can show at once. An interviewer needs one question to find out.

Your portfolio needs two or three projects, for example the capstones from lesson 6.12. For each: a picture, the question, the result in one sentence, and the file **with invented data**. Never show files from an employer.

## Certificates

The certificate of this course shows your teacher's assessment. If an employer asks for an official one, look at the Microsoft Office Specialist (MOS) exams for Excel. They cost money, so first check whether the job really asks for it.

## Where this is used

Two applicants have the same degree. The first says: "I know pivot tables." The second opens a dashboard on the laptop: "The manager wanted to know why the North is weak. Here you see that it is only one product." The second one gets the job, not because of the technique but because of the question.

## Guided practice

Answer aloud, in at most 30 seconds each: question 2, question 4 and question 8. Record yourself with your phone and listen to it.

## Independent practice

Write your story in four parts about a file from this course. Read it to somebody who does not know Excel. What did they understand?

## Common mistakes

- **Learning definitions by heart** without an example.
- **Starting to type at once** in the test, without reading all the tasks.
- **Silence.** Say what you are thinking: "First I check whether the dates are real dates."
- **Boasting.** "I know everything in Excel" invites the hardest question.

## Key takeaways

- Each skill needs an example with a number.
- Read all, plan, solve, check.
- Two good projects say more than ten certificates.

## Homework

Prepare for a real job advertisement: mark all Excel words in it, and write an example from this course beside each. Hand in the list and your story in four parts.
--- quiz
Q easy: What makes an answer in an interview convincing?
+ An example with a result
- A long definition
- Many foreign words
- A fast answer without thinking
> Show what you have done and what came out of it.
Q easy: What do you do first in a test task?
+ Read all the tasks
- Type the first formula
- Choose colours
- Make a chart
> You see what belongs together and plan your time.
Q medium: You do not know the answer to a question. What is best?
+ Say so, and explain how you would find out
- Invent something
- Change the subject
- Say nothing
> A wrong answer that sounds certain does more harm.
Q medium: Which sentence in a CV is strongest?
+ Built a monthly report that now takes 20 minutes and not a day
- Very good Excel skills
- Responsible for reports
- Interested in numbers
> It says what was done and what it brought.
Q medium: `SUM` gives 0, although the column is full of numbers. What do you say?
+ They are probably stored as text, and I check it with `ISNUMBER`
- Excel is damaged
- The column is too long
- `SUM` works only in tables
> This is one of the most frequent test questions.
Q hard: Why is `VLOOKUP` with a fixed column number risky?
+ If somebody inserts a column, it returns the wrong one
- It works only with text
- It changes the data
- It needs a macro
> `XLOOKUP` and `INDEX` with `MATCH` do not have this problem.
Q hard: Which file belongs in your portfolio?
+ A dashboard with invented data and a clear question
- The salary list of your last employer
- A file with a password
- An empty template
> Data of an employer never belongs in a portfolio.
Q medium tf: It is a good idea to say aloud what you are thinking during a test at the computer.
+ True
> The interviewer sees how you work, even if you do not finish.
=== 6.13 Unit 6 Exam and Practical Assignment
minutes: 150
obj: Show what you have learned in lessons 6.1 to 6.11
obj: Automate a complete task and check the result
## How this works

1. **Practical assignment** (about 120 minutes): you automate a monthly task. Your teacher marks it with the points below.
2. **Unit exam** (about 30 minutes): 24 questions with automatic marking, at the end of this page. You need **80%** to finish the unit, and you can try again.

**Before you start:** finish lessons 6.1 to 6.11. The capstone project in lesson 6.12 is separate and can be done before or after this exam.

## Practical assignment: the expense summary

:::note The situation
A company has a list of 40 expense requests from July to September. Each month somebody adds up the **approved** ones for each department by hand. You automate this.
:::

**File:** the sheet **6.13 Expenses** in the [Unit 6 practice workbook](/course-files/excel/unit-6-practice.xlsx). Save it as .xlsm first.

**Tasks**

1. Write a plan in plain words: what do you have, what do you want, which steps, what can go wrong?
2. Write a macro `ExpenseSummary`. It makes a sheet `Summary` with one row for each department, the sum of the approved amounts, and a total.
3. The macro can be run twice with the same result. It also works if rows are added.
4. Add a button and a message at the end.
5. **Check with a second way:** formulas with `SUMIFS`, and a cell that says OK if both agree.
6. Do an ABC analysis of the departments, or write why it makes no sense with four departments.
7. Describe a flow for Power Automate that sends a reminder for requests with the status Waiting: trigger, actions, condition.
8. If you used AI: write what for, and how you checked it.

:::answer Check your numbers
| Department | Approved |
|---|---|
{{u6.exp}}
| **Total** | **{{u6.exptotal}}** |

{{u6.expn}} of 40 requests are approved. All 40 together are {{u6.expall}}: if you get this number, you have forgotten the condition.
:::

:::warning How to hand it in
The site does not accept files with macros, for the safety of everybody. Hand in a **PDF** with your plan, the code and pictures of the result, and the **.xlsx** without the macro.
:::

:::tip No VBA on your computer?
Do the tasks 2 to 4 as an Office Script, or with Power Query and a pivot table. Your teacher then gives points for a solution that updates with one click.
:::

## How it is marked (60 points)

| What | Points |
|---|---|
| Plan in plain words | 8 |
| Macro gives the right result | 16 |
| Can be run twice, and works with more rows | 8 |
| Code is readable: names, comments, no useless selecting | 6 |
| Check with formulas | 8 |
| ABC analysis or a good reason against it | 4 |
| Flow described with trigger, actions and condition | 6 |
| Honest note about AI, or "no AI used" | 4 |

The [Unit 6 solutions workbook](/course-files/excel/unit-6-solutions.xlsx) holds the results and the code. Try it on your own first.

## You have reached the end

After this exam, only the capstone project is left (lesson 6.12). Look back at your first sheet from lesson 1.1. You have come a long way.
--- quiz
Q easy: What does `PMT` need for a loan at 9% a year with monthly payments?
+ The rate divided by 12
- The rate times 12
- The rate as text
- No rate
> Rate and period must fit together.
Q medium: A cell shows 1.2M, but in the formula bar you read 1234567. Why?
+ A custom number format changes only the look
- The number was rounded
- The cell is text
- The formula is wrong
> You can still calculate with the full value.
Q easy: What is a check cell good for?
+ It shows at once when something in the model is wrong
- It makes the sheet faster
- It protects the file
- It adds colour
> For example: is the last balance 0?
Q medium: `=LET(x,10,y,x*3,y+x)` gives what?
+ 40
- 30
- 13
- 60
> x = 10, y = 30, and y + x = 40.
Q medium: Where does a named `LAMBDA` live?
+ In the Name Manager of the workbook
- In a VBA module
- On the internet
- In the page header
> It works without macros.
Q easy: A workbook with a macro is saved as .xlsx. What happens?
+ The macro is lost
- The macro is protected
- The macro becomes a formula
- Nothing changes
> Only .xlsm keeps macros.
Q hard: Microsoft blocks the macros in a file from the internet. You know the sender and expect the file. What is the safe way?
+ Allow this one file in its Properties
- Enable all macros in the Trust Center
- Switch off the virus protection
- Send the file to all colleagues for a test
> Allow only this file, never everything.
Q easy: What does a line in VBA that begins with `'` do?
+ Nothing, it is a comment
- It writes text in a cell
- It stops the macro
- It is an error
> Comments explain the code to people.
Q medium: What does `Cells(5, 1).Value = 10` do?
+ It writes 10 in `A5`
- It writes 10 in `E1`
- It writes 5 in `A10`
- It multiplies `A5` by 10
> Row 5, column 1.
Q medium: Which loop fits: "for all rows from 2 to the last one"?
+ `For r = 2 To lastRow`
- `If r = lastRow`
- `Select Case r`
- `With lastRow`
> The number of repeats is known.
Q hard: `Dim ws As Worksheet`, then `ws = Worksheets("Data")`. Why does it stop?
+ `Set` is missing
- The sheet has no data
- `Dim` is not allowed
- The quotes are wrong
> `Set ws = Worksheets("Data")`.
Q hard: A loop deletes rows and skips some of them. What is the solution?
+ Work from the last row to the first
- Run the macro in the evening
- Use more variables
- Sort the columns
> Then the rows that move up have already been checked.
Q medium: How do you test whether a cell holds a number before you calculate with it?
+ `IsNumeric`
- `MsgBox`
- `AutoFit`
- `InputBox`
> Also think of empty cells, with `IsEmpty`.
Q medium: What is true for a good macro?
+ Running it twice gives the same result
- It has no comments
- It uses `Select` in every line
- It hides all errors
> For example, it clears the target sheet first.
Q easy: Which four parts belong in a good request to an AI assistant?
+ Goal, data, rules and format
- Name, date, place and time
- File, folder, page and line
- Please, thank you, hello and goodbye
> The clearer the request, the better the result.
Q hard: An AI gives you a formula you do not understand. What do you do?
+ Have it explained and test it, or do not use it
- Use it if the result looks good
- Copy it into all files
- Change some numbers in it
> You are responsible for the result.
Q medium: Which data may you use to ask a free AI service for help with a formula?
+ Invented rows with the same headings
- The real list of patients
- The salaries without the headings
- The customer list of your company
> The method works with invented values too.
Q medium: 47 of 50 checked comments were sorted correctly. What is the rate?
+ 94%
- 97%
- 47%
- 6%
> 47 ÷ 50 = 0.94.
Q easy: What is a trigger in Power Automate?
+ The event that starts the flow
- The last step
- An error message
- A type of table
> For example "every Monday at 9:00".
Q hard: Which tool works while your computer is switched off?
+ A cloud flow
- A VBA macro
- A slicer
- Goal Seek
> It runs on Microsoft's servers.
Q medium: Fixed costs are 90,000, the price is 400, and the variable costs are 250. What is the break-even point?
+ 600 units
- 225 units
- 360 units
- 900 units
> 90,000 ÷ (400 − 250) = 600.
Q medium: In an ABC analysis, what must you do before adding up the shares?
+ Sort by sales, the largest first
- Sort by name
- Delete small products
- Round all numbers
> Otherwise the cumulative share says nothing.
Q medium tf: A linear forecast knows that a festival is coming.
+ False
> It only continues the line of the past.
Q easy tf: Files of a former employer belong in a portfolio.
+ False
> Use invented data.
