=== 1.7 Basic Mathematical Operations
minutes: 40
obj: Use + − * / ^ and % in Excel
obj: Predict a result with the order of operations
obj: Use brackets to change the order
obj: Work out increases, discounts and shares with percentages
## Excel as a calculator

Every calculation in Excel starts with an equals sign. Type `=8+5` and press **Enter**: the cell shows 13. Without the `=`, Excel stores the text `8+5` and calculates nothing.

**Before you start:** finish lesson 1.5, and open the sheet **1.7 Maths** in the [Unit 1 practice workbook](/course-files/excel/unit-1-practice.xlsx).

## The operators

| Operation | Sign | Example | Result |
|---|---|---|---|
| Add | `+` | `=17+4` | 21 |
| Subtract | `-` | `=17-4` | 13 |
| Multiply | `*` | `=17*4` | 68 |
| Divide | `/` | `=17/4` | 4.25 |
| Power | `^` | `=2^3` | 8 |
| Percent | `%` | `=200*15%` | 30 |

Excel does not know `×`, `÷` or `2(5+3)`. Write `=2*(5+3)`, with the `*`.

## Which part comes first?

![Excel works out 10+5*2 in two steps](/course-img/excel/1-7-order.svg)

Excel follows the order you know from school:

1. Brackets `( )`
2. Percent `%`
3. Powers `^`
4. Multiply and divide, from left to right
5. Add and subtract, from left to right

So `=10+5*2` is 20, because 5 × 2 comes first. With brackets, `=(10+5)*2` is 30.

:::warning One surprise: the minus sign
In Excel, a minus sign **in front of a number** is applied before the power. So `=-3^2` gives **9**, not −9 as in your maths book. If you want −9, write `=-(3^2)`.
:::

## Percentages at work

These four patterns cover most business questions. The examples use a price of 2,500.

| Question | Formula | Result |
|---|---|---|
| What is 18% of 2,500? | `=2500*18%` | 450 |
| 2,500 plus 18% GST? | `=2500*(1+18%)` | 2,950 |
| 2,500 with 10% off? | `=2500*(1-10%)` | 2,250 |
| Rise from 2,500 to 3,000? | `=(3000-2500)/2500` | 0.2, shown as 20% |

:::key Percentage change
Change = (new − old) ÷ **old**. Always divide by the value you started from.
:::

A discount and a tax do not cancel each other. 10% off and then 18% GST gives `=2500*(1-10%)*(1+18%)` = 2,655, not 2,500 plus 8%.

## Step by step: test the order of operations

On the sheet **1.7 Maths**, column A shows ten calculations as text. Column B is empty.

1. Read `A2`: `10+5*2`. Write down your prediction.
2. In `B2` type `=10+5*2` and press **Enter**. Compare.
3. In `B3` type `=(10+5)*2`. Why is it different?
4. Go on to `B11`. Always predict first.

:::answer All ten results
| Calculation | Result |
|---|---|
| `10+5*2` | 20 |
| `(10+5)*2` | 30 |
| `100/5/2` | 10 |
| `100/(5*2)` | 10 |
| `2^3+1` | 9 |
| `2^(3+1)` | 16 |
| `-3^2` | 9 |
| `-(3^2)` | −9 |
| `50+10%` | 50.1 |
| `50*(1+10%)` | 55 |
:::

Look at the last two. `50+10%` adds 0.1, because 10% is only the number 0.10. To add ten per cent **of 50**, multiply.

## Where this is used

A mobile shop buys a phone for ₹12,000, wants a 25% margin on cost and must add 18% GST: `=12000*(1+25%)*(1+18%)` = ₹17,700. If the owner simply adds 25% and 18% to get 43%, he asks for ₹17,160 and loses ₹540 on every phone.

## Guided practice

1. The average of 72, 85 and 90, using only `+` and `/`.
2. Seats sold: 340 of 400. What percentage is that?
3. A price of 1,180 includes 18% GST. What was the price before tax?

:::answer Check your work
1: `=(72+85+90)/3` = 82.33. Without the brackets only 90 is divided. 2: `=340/400` = 0.85, shown as 85%. 3: `=1180/(1+18%)` = 1,000. Taking 18% away from 1,180 would give 967.60, which is wrong.
:::

## Independent practice

1. A salary rises from 32,000 to 35,200. What is the increase in per cent?
2. A shirt at 1,499 has 20% off, and then another 10% off at the till. What do you pay?
3. ₹50,000 grows by 7% a year for 3 years. What is it worth? (Use `^`.)

:::answer Check your work
1: `=(35200-32000)/32000` = 10%. 2: `=1499*(1-20%)*(1-10%)` = 1,079.28. 3: `=50000*(1+7%)^3` = 61,252.15.
:::

## Common mistakes

- **Forgetting the `=`.** Then the cell only shows the text.
- **Missing brackets in an average:** `=72+85+90/3` gives 187.
- **Dividing by the new value** in a percentage change.
- **Dividing by zero or by an empty cell.** Excel shows `#DIV/0!`. Lesson 2.14 shows how to deal with it.

## Key takeaways

- Every calculation starts with `=`. Use `*` and `/`, not × and ÷.
- Brackets first, then %, powers, × ÷, and + −.
- To add a percentage, multiply by (1 + rate). To take it off, multiply by (1 − rate).

## Homework

Collect five prices from shops or websites that show an old and a new price. Work out each discount in per cent with a formula, and compare it with the discount that is advertised.
--- quiz
Q easy: What does `=10+5*2` give?
+ 20
- 30
- 17
- 25
> Multiplication comes before addition: 5 × 2 = 10, then 10 + 10 = 20.
Q easy: Which sign does Excel use for multiplication?
+ `*`
- `x`
- `×`
- `^`
> `*` multiplies. `^` is used for powers.
Q medium: What does `=2^3+1` give?
+ 9
- 16
- 7
- 12
> The power comes first: 2³ = 8, then 8 + 1 = 9.
Q hard: What does Excel show for `=-3^2`?
+ 9
- −9
- −6
- 6
> Excel applies the minus sign in front of a number first: (−3)² = 9. Write `=-(3^2)` for −9.
Q medium: Which formula adds 18% GST to 2,500?
+ `=2500*(1+18%)`
- `=2500+18%`
- `=2500*18%`
- `=2500*1+18%`
> `=2500+18%` adds only 0.18, and `=2500*18%` gives the tax alone.
Q medium: A salary rises from 32,000 to 35,200. Which formula gives the increase as a percentage?
+ `=(35200-32000)/32000`
- `=(35200-32000)/35200`
- `=35200-32000/32000`
- `=35200/32000`
> Divide the change by the old value: 3,200 ÷ 32,000 = 10%.
Q medium: What is wrong with `=72+85+90/3` for the average of three marks?
+ Only 90 is divided by 3
- The equals sign is in the wrong place
- Excel cannot divide marks
- Nothing is wrong
> Division comes before addition. Use `=(72+85+90)/3`.
Q hard: A price of 1,180 includes 18% GST. Which formula gives the price before tax?
+ `=1180/(1+18%)`
- `=1180*(1-18%)`
- `=1180-18%`
- `=1180*18%`
> The price before tax × 1.18 = 1,180, so divide by 1.18 to get 1,000.
Q hard tf: A 10% discount followed by a 10% increase brings you back to the starting price.
+ False
> 100 becomes 90, and 10% of 90 is only 9, so you end at 99.
=== 1.8 Introduction to Excel Formulas
minutes: 45
obj: Write formulas with cell addresses instead of typed numbers
obj: Copy a formula down a column
obj: Build a small invoice with subtotal, discount and GST
obj: Read the most common error messages
## From calculator to model

In lesson 1.7 you typed numbers into formulas: `=12*45`. That gives one answer, once. If you write `=B2*C2` instead, Excel multiplies **whatever is in those cells**, today and tomorrow. This is what turns a list into a working tool.

**Before you start:** finish lesson 1.7, and open the sheet **1.8 Invoice** in the [Unit 1 practice workbook](/course-files/excel/unit-1-practice.xlsx).

## The parts of a formula

![The parts of the formula =B2*C2*(1-10%)](/course-img/excel/1-8-anatomy.svg)

| Part | Example | Meaning |
|---|---|---|
| Equals sign | `=` | "Calculate this" |
| Cell reference | `B2` | "Use the value in B2" |
| Operator | `*` | What to do with the values |
| Constant | `10%` | A value typed directly into the formula |

:::key Never type a number that is already in a cell
Point to the cell instead. And if a number may change one day, such as a tax rate, put it in **its own cell with a label**. Then everybody can see it, and you change it in one place.
:::

## Three ways to enter a reference

1. **Type it:** `=B2*C2`.
2. **Point with the mouse:** type `=`, click `B2`, type `*`, click `C2`, press **Enter**. Pointing avoids typing mistakes.
3. **Point with the arrow keys:** type `=`, then move with the arrows.

While you edit a formula, Excel gives each reference a colour and draws a box of the same colour around the cell. Use this to check your work.

## Copying a formula

Write the formula once, then **double-click the fill handle**. Excel fills the column and adjusts the row numbers: `=B2*C2` becomes `=B3*C3`, then `=B4*C4`. Lesson 1.10 explains why, and how to stop it when you need to.

## Step by step: an invoice that calculates itself

![The finished invoice with its formulas](/course-img/excel/1-8-invoice.svg)

The sheet has three items in rows 2 to 4, with Qty in column B and Rate in column C.

1. In `D2` type `=B2*C2` and press **Enter**. You get 9,000.
2. Select `D2` and double-click the fill handle. `D3` shows 7,200 and `D4` shows 3,250.
3. In `D6` (Subtotal) type `=D2+D3+D4`. You get 19,450.
4. `C7` holds the discount rate, 10%. In `D7` type `=D6*C7`. You get 1,945.
5. In `D8` (Taxable amount) type `=D6-D7`. You get 17,505.
6. `C9` holds the GST rate, 18%. In `D9` type `=D8*C9`. You get 3,150.90.
7. In `D10` (Total) type `=D8+D9`. You get **20,655.90**.

Now change the number of chairs in `B3` from 4 to 6. The total becomes 24,479.10 and you did not touch a single formula.

:::note GST rates
The 18% here is only an example. Real rates depend on the product and can change, so always check the current rate.
:::

## When something goes wrong

| You see | Usual reason | What to do |
|---|---|---|
| `#####` | Column too narrow | Make it wider |
| `#DIV/0!` | Dividing by zero or an empty cell | Check the cell you divide by |
| `#VALUE!` | Calculating with text, such as `450 rupees` | Correct the entry |
| `#NAME?` | A misspelt function, or text without quotes | Check the spelling |
| `#REF!` | A cell the formula used was deleted | Press Ctrl + Z, or repair the formula |
| Circular reference warning | The formula uses its own cell | Take that cell out of the formula |

To see all formulas on the sheet at once, press **Ctrl + `** (the key above Tab). Press it again to go back.

## Where this is used

A freelancer sends 15 invoices a month. With this sheet as a template, she types only the items, quantities and rates. Before she had it, the tax on discounted invoices was sometimes worked out on the full amount, and clients sent the invoices back.

## Guided practice

1. Set the discount in `C7` to 0%. What is the total?
2. Add a line for delivery in row 11, `500` in `D11`, and a **Grand total** in `D12`.
3. Look at your formulas with **Ctrl + `**. Is there any typed number that should be a cell?

:::answer Check your work
With 4 chairs and no discount the total is 22,951.00. The grand total is `=D10+D11`.
:::

## Independent practice

Go back to your workbook from the lesson 1.1 homework, or make a list of five things you buy each month with quantity and price. Add:

1. an amount column with one formula, filled down;
2. a total;
3. a cell labelled `Price rise` with 5% in it, and a new total that uses this cell.

:::hint Help with step 3
If the total is in `D7` and the 5% is in `D8`, the new total is `=D7*(1+D8)`.
:::

## Common mistakes

- **Typed numbers inside formulas:** `=D8*18%` hides the rate. Put it in a cell.
- **Adding the total row to itself.** If `D6` contains `=D2+D3+D4+D6`, Excel warns of a circular reference.
- **Tax before discount.** Decide the order first. Here GST is worked out on the amount after the discount.
- **Spaces or letters in number cells.** They cause `#VALUE!`.

## Key takeaways

- Use cell addresses, so that the formula follows the data.
- Put rates and other assumptions in cells of their own, with labels.
- Write one formula and fill it down. Do not write it again for every row.

## Homework

Make a quotation for a family function: at least six items with quantity and rate, a subtotal, a discount rate and GST in their own cells, and a total. Then find out by trying: what discount brings the total below a round amount of your choice?
--- quiz
Q easy: What must every formula start with?
+ `=`
- `(`
- A cell address
- A function name
> Without `=`, Excel stores your typing as text or a number.
Q easy: `B2` holds 12 and `C2` holds 45. What does `=B2*C2` show?
+ 540
- 57
- `B2*C2`
- 1245
> Excel multiplies the values in the two cells: 12 × 45 = 540.
Q medium: Why is `=B2*C2` better than `=12*45`?
+ It gives the right answer again when the cells change
- It is calculated faster
- It takes less space
- It never shows an error
> A reference follows the data. Typed numbers stay the same.
Q medium: `D2` holds `=B2*C2`. You fill it down to `D3`. What is in `D3`?
+ `=B3*C3`
- `=B2*C2`
- The number from `D2`
- `=C3*D3`
> Excel adjusts the row numbers when you copy a formula down.
Q medium: A formula shows `#VALUE!`. What is the most likely reason?
+ One of the cells holds text where a number is needed
- The column is too narrow
- You divided by zero
- The file is not saved
> `450 rupees` is text, so calculating with it gives `#VALUE!`.
Q medium: Where should the GST rate of an invoice be?
+ In its own cell with a label, used by the formula
- Typed inside every formula
- In the file name
- In a comment only
> One labelled cell can be seen by everybody and changed in one place.
Q hard: `D6` holds the subtotal, `C7` the discount rate. Which formula gives the amount after the discount?
+ `=D6*(1-C7)`
- `=D6-C7`
- `=D6*C7`
- `=D6*1-C7`
> `=D6*C7` is the discount itself, and `=D6-C7` takes away only 0.1.
Q medium tf: If you type a formula in `D6` that also uses `D6`, Excel warns about a circular reference.
+ True
> A cell cannot depend on its own result, so Excel gives a warning.
Q hard: You delete column B, and a formula that used it now shows an error. Which one?
+ `#REF!`
- `#NAME?`
- `#DIV/0!`
- `#####`
> `#REF!` means that the formula refers to a cell that no longer exists.
=== 1.9 Basic Functions
minutes: 50
obj: Explain what a function and an argument are
obj: Use SUM, AVERAGE, MIN, MAX, COUNT, COUNTA and ROUND
obj: Enter functions with AutoSum and with the keyboard
obj: Predict how functions treat text, zeros and empty cells
## Why functions?

To add ten cells, you could write `=B2+B3+B4+B5+B6+B7+B8+B9+B10+B11`. For 5,000 cells you could not. A **function** is a ready-made calculation with a name:

`=SUM(B2:B11)`

- `SUM` is the **name**: what to do.
- The brackets hold the **arguments**: what to do it with.
- `B2:B11` is one argument, a range. Several arguments are separated by commas: `=SUM(B2:B11,D2:D11)`.

**Before you start:** finish lessons 1.4 and 1.8, and open the sheet **1.9 Functions** in the [Unit 1 practice workbook](/course-files/excel/unit-1-practice.xlsx).

:::note Comma or semicolon?
Computers with an Indian, UK or US region setting separate arguments with a comma. With many European settings Excel uses a semicolon. If a correct formula is refused, look at which sign Excel shows in the help text below the cell.
:::

## Eight functions to start with

The sheet lists ten students in rows 2 to 11, with marks in column B. One student was absent, so `B6` holds the text `AB`.

![A mark list with six functions](/course-img/excel/1-9-functions.svg)

| Function | Question it answers | Result here |
|---|---|---|
| `=SUM(B2:B11)` | What is the total? | 685 |
| `=AVERAGE(B2:B11)` | What is the average? | 76.11 |
| `=MAX(B2:B11)` | What is the highest mark? | 95 |
| `=MIN(B2:B11)` | What is the lowest mark? | 47 |
| `=COUNT(B2:B11)` | How many **numbers** are there? | 9 |
| `=COUNTA(B2:B11)` | How many cells are **not empty**? | 10 |
| `=COUNTBLANK(B2:B11)` | How many cells are empty? | 0 |
| `=ROUND(76.111,1)` | What is it with one decimal? | 76.1 |

:::key Text, empty cells and zero
`SUM`, `AVERAGE`, `MIN`, `MAX` and `COUNT` **skip text and empty cells** in a range. They do **not** skip zero. So an absent student should be `AB` or empty, never `0`, unless you want the zero to pull the average down.
:::

Here the average is 685 ÷ **9** = 76.11. If you type 0 instead of AB, it becomes 685 ÷ **10** = 68.5. Same students, same marks, different story.

## Quick ways to enter functions

- **AutoSum:** select the cell below the numbers and press **Alt + =**. Check the range Excel suggests, then press **Enter**.
- **Type and choose:** type `=AV`, move to `AVERAGE` in the list with the arrow keys, and press **Tab**.
- **Insert Function:** click **fx** beside the formula bar for a form with an explanation of each argument.

## ROUND is not the same as fewer decimals

In lesson 1.6 you saw that a format hides decimals but keeps them. `ROUND(value, digits)` really changes the result:

| Formula | Result |
|---|---|
| `=ROUND(76.111,1)` | 76.1 |
| `=ROUND(76.111,0)` | 76 |
| `=ROUND(1945.678,2)` | 1945.68 |
| `=ROUND(48760,-3)` | 49000 |

Use it for money that must be exact to the paisa, such as tax on an invoice.

## Step by step: a result summary

1. In `E2` type `=SUM(B2:B11)`.
2. In `E3` type `=AVERAGE(B2:B11)`, and in `E4` and `E5` the highest and lowest mark.
3. In `E6` type `=COUNT(B2:B11)` for "Students present", and in `E7` type `=COUNTA(B2:B11)` for "Students in class".
4. In `E8` work out the number absent from two cells you already have: `=E7-E6`.
5. In `E9` round the average to one decimal: `=ROUND(E3,1)`.
6. Type `0` in place of `AB` and watch the average and the count. Then undo.

:::answer Check your work
685, 76.11, 95, 47, 9, 10, 1 and 76.1. With 0 instead of AB: average 68.5, lowest 0, present 10, absent 0.
:::

## Where this is used

A shop owner has 30 days of sales in one column. `SUM` is the month's sales, `AVERAGE` is a normal day, `MAX` and `MIN` show the best and the weakest day, and `COUNT` shows how many days the shop was open. Five short formulas make a monthly report.

## Guided practice

1. Add five **bonus marks** to everyone in column C with one formula, filled down. What happens in row 6?
2. Find the difference between the highest and the lowest mark with one formula.

:::answer Check your work
1: `=B2+5`. Row 6 shows `#VALUE!`, because you cannot add 5 to the text AB. `=SUM(B6,5)` would show 5, because `SUM` skips text. 2: `=MAX(B2:B11)-MIN(B2:B11)` = 48.
:::

## Independent practice

Use your expense list from the lesson 1.5 homework.

1. What did you spend in total, and on average for each entry?
2. What was your biggest expense?
3. How many entries have an amount, and how many have a category? Should the two numbers be the same?

## Common mistakes

- **The total row is inside the range.** `=SUM(B2:B12)` in cell `B12` is a circular reference.
- **AutoSum chose too few cells**, because there is an empty cell in the column. Always check the marked range.
- **0 for "no data".** Leave the cell empty or write AB.
- **Numbers stored as text.** `SUM` skips them without a warning. Look for numbers on the left side of the cell.

## Key takeaways

- A function has a name and arguments in brackets.
- Alt + = adds a SUM quickly, but check the range.
- COUNT counts numbers; COUNTA counts everything that is not empty.
- Averages skip text and empty cells, but they include zeros.

## Homework

Ask ten people for one number, such as minutes of exercise yesterday. If somebody does not want to answer, write `NA`. Make a summary with all eight functions, and write one sentence that explains the difference between your COUNT and your COUNTA.
--- quiz
Q easy: What is `B2:B11` called in `=SUM(B2:B11)`?
+ An argument
- An operator
- A function
- A worksheet
> The arguments in the brackets tell the function which values to use.
Q easy: Which function gives the highest value in a range?
+ `MAX`
- `COUNT`
- `SUM`
- `HIGH`
> `MAX` gives the largest number and `MIN` the smallest.
Q medium: Five cells hold 10, 20, `AB`, 30 and an empty cell. What does `COUNT` give?
+ 3
- 4
- 5
- 60
> `COUNT` counts only numbers. `COUNTA` would give 4.
Q medium: Four cells hold 40, 60, 80 and `AB`. What does `AVERAGE` give?
+ 60
- 45
- 180
- An error
> `AVERAGE` skips text in a range: (40 + 60 + 80) ÷ 3 = 60.
Q hard: An absent student gets 0 instead of AB. What happens to the class average?
+ It goes down
- It stays the same
- It goes up
- It shows an error
> Zero is a number, so the total is divided by one more student.
Q medium: Which keys enter an AutoSum?
+ Alt + =
- Ctrl + S
- Ctrl + 1
- F4
> Alt + = writes a SUM formula. Check the suggested range before you press Enter.
Q medium: What does `=ROUND(1945.678,2)` give?
+ 1945.68
- 1945.67
- 1946
- 1945.7
> The second argument is the number of decimals. The third decimal is 8, so it rounds up.
Q hard: Column B looks like numbers, but `=SUM(B2:B6)` shows 0. What is the most likely reason?
+ The numbers are stored as text
- `SUM` works only with whole numbers
- The column is too narrow
- The numbers are too small
> `SUM` skips text in a range. Numbers on the left side of a cell are a warning sign.
Q easy tf: `COUNTA` counts cells that contain text as well as cells that contain numbers.
+ True
> `COUNTA` counts every cell that is not empty.
=== 1.10 Cell References
minutes: 50
obj: Explain what happens to a relative reference when it is copied
obj: Lock a reference with $ and with the F4 key
obj: Choose between relative, absolute and mixed references
obj: Build a two-way table with one formula
## The most useful `$` in Excel

You have copied formulas down a column, and the row numbers changed by themselves. Usually that is what you want. Sometimes it is not: a tax rate sits in **one** cell, and every row must use that same cell. The dollar sign locks it. It has nothing to do with money.

**Before you start:** finish lessons 1.8 and 1.9, and open the sheet **1.10 References** in the [Unit 1 practice workbook](/course-files/excel/unit-1-practice.xlsx).

## Relative: "the cell two to my left"

In `D2`, the formula `=B2*C2` really means "multiply the two cells to my left". Copied to `D3`, it still means that, so it becomes `=B3*C3`. This is a **relative reference**, the normal kind.

## See it go wrong, then lock it

![A copied formula without and with the dollar signs](/course-img/excel/1-10-absolute.svg)

On the sheet, `B1` holds the GST rate, 18%. The prices are in `B4:B7`.

1. In `C4` type `=B4*B1`. You get 216, which is right.
2. Fill it down to `C7`. You get 0, `#VALUE!` and 768,000.

Look at why:

| Cell | Formula after copying | What it used as the rate |
|---|---|---|
| `C5` | `=B5*B2` | An empty cell: 0 |
| `C6` | `=B6*B3` | The heading "Price": `#VALUE!` |
| `C7` | `=B7*B4` | Another price: 768,000 |

The price should move down, but the rate should not. So lock the rate:

3. Go back to `C4` and press **F2**. Click on `B1` in the formula and press **F4**. It becomes `$B$1`.
4. Press **Enter** and fill down again: 216, 153, 432 and 115.20. All are right.

:::key Four kinds of reference
| Reference | Locked | Copied down | Copied right |
|---|---|---|---|
| `B1` | nothing | row changes | column changes |
| `$B$1` | both | stays | stays |
| `B$1` | the row | stays | column changes |
| `$B1` | the column | row changes | stays |

The `$` locks what stands **directly after it**.
:::

**F4** goes through the four kinds in this order: `B1` → `$B$1` → `B$1` → `$B1`. On some laptops press **Fn + F4**; on a Mac press **Command + T**. See also Microsoft's page on [relative, absolute and mixed references](https://support.microsoft.com/en-us/excel/switch-between-relative-absolute-and-mixed-references).

## Mixed references: one formula for a whole table

A company pays commission. The sales amounts are in `A11:A14`, and three possible rates are in `B10:D10`. You need 12 results.

![A commission table filled with one formula](/course-img/excel/1-10-mixed.svg)

- The amount is always in **column A**, but the row changes: `$A11`.
- The rate is always in **row 10**, but the column changes: `B$10`.

So `B11` gets `=$A11*B$10`. Fill it right to `D11`, then fill the three cells down to `D14`. One formula, 12 correct results. The last one, `D14`, is `=$A14*D$10` = 6,000.

:::tip How to decide
Ask two questions about each reference: "When I copy **down**, should the row change?" and "When I copy **right**, should the column change?" For every "no", put a `$` in front of that part.
:::

## Step by step: share of the total

1. In `B8` type `=SUM(B4:B7)`. You get 5,090.
2. In `E4` type `=B4/B8` and fill down. `E5` shows `#DIV/0!`, because `B9` is empty, and the rows below divide by other wrong cells.
3. Correct `E4` to `=B4/$B$8` and fill down again.
4. Format as a percentage. The four shares add up to 100%.

:::answer Check your work
23.6%, 16.7%, 47.2% and 12.6% (with one decimal). The rounded numbers add up to 100.1, but the real values add up to exactly 100%.
:::

## Where this is used

An HR team plans salary increases for 300 people. The rate sits in one cell, and every row uses it with `$`. In the meeting somebody asks, "What if it is 8% and not 7%?" One cell is changed and the new cost is on the screen.

## Guided practice

Say what each formula becomes when you copy it from `C4` to `D6` (one column right, two rows down).

1. `=A1`
2. `=$A$1`
3. `=A$1`
4. `=$A1`

:::answer Check your work
1: `=B3`. 2: `=$A$1`. 3: `=B$1`. 4: `=$A3`.
:::

## Independent practice

1. Build a multiplication table from 1 to 10 on a new sheet: numbers in `A2:A11` and in `B1:K1`, and **one** formula for the 100 cells in the middle.
2. Add a **Total** column on **1.10 References**: price plus GST. Which references need a `$`?

:::answer Check your work
1: `=$A2*B$1` in `B2`, filled right and down. `K11` must show 100. 2: in `D4`, `=B4+C4`, with no `$`, because both cells are in the same row as the result.
:::

## Common mistakes

- **Locking everything.** `=$B$4*$B$1` gives the same answer in every row.
- **Locking nothing** when there is one rate or one total for all rows.
- **Typing the rate into the formula** to avoid the `$`. It works until the rate changes.
- **Testing only the first cell.** The first cell is always right. Check the last one as well.

## Key takeaways

- References move when you copy a formula. A `$` stops the part behind it.
- `$B$1` is for one fixed cell. `$A11` and `B$10` are for two-way tables.
- F4 goes through the four kinds. After filling, check the last cell.

## Homework

Make a table for a shop: ten products with their prices down the side, discounts of 5%, 10%, 15% and 20% across the top, and the price after the discount in the middle, all with one formula. Write the formula below the table and explain in your own words what each `$` does.
--- quiz
Q easy: Which reference never changes when you copy the formula?
+ `$B$1`
- `B1`
- `B$1`
- `$B1`
> `$` in front of the letter and the number locks both the column and the row.
Q medium: `C4` holds `=B4*$B$1`. You copy it to `C7`. What is in `C7`?
+ `=B7*$B$1`
- `=B4*$B$1`
- `=B7*$B$4`
- `=B7*B4`
> `B4` is relative and moves down three rows. `$B$1` stays.
Q easy: Which key adds the `$` signs while you edit a reference?
+ F4
- F2
- F9
- F12
> F4 goes through `B1`, `$B$1`, `B$1` and `$B1`.
Q hard: `C4` holds `=A$1`. You copy it to `D6`. What is in `D6`?
+ `=B$1`
- `=A$1`
- `=B$3`
- `=A$3`
> The row is locked and stays 1. The column is free and moves one to the right.
Q hard: Amounts are in `A11:A14` and rates in `B10:D10`. Which formula in `B11` can be filled over the whole table?
+ `=$A11*B$10`
- `=A$11*$B10`
- `=$A$11*$B$10`
- `=A11*B10`
> Lock column A for the amounts and row 10 for the rates.
Q medium: A share of the total is worked out with `=B4/B8` and filled down. What goes wrong?
+ The total moves too, so other rows divide by the wrong cell
- `B4` should be locked
- Shares cannot be filled down
- The result is always 100%
> `B8` becomes `B9`, `B10` and so on. Use `=B4/$B$8`.
Q easy tf: The `$` in `$B$1` shows that the cell contains money.
+ False
> It only locks the column or row that stands after it.
Q medium: You want price plus GST in `D4`, with the price in `B4` and the GST in `C4`. Which formula do you fill down?
+ `=B4+C4`
- `=$B$4+$C$4`
- `=B$4+C$4`
- `=$B$4+C4`
> Both values are in the same row as the result, so both must move.
Q hard: Every row of a filled column shows the same result, although the prices are different. What is the most likely reason?
+ The price reference is locked with `$`
- The rate reference is locked with `$`
- The column is too narrow
- The prices are stored as text
> `=$B$4*$B$1` uses the first price everywhere. The price must be relative: `B4`.
=== 1.11 Worksheet Management
minutes: 45
obj: Keep headings visible with Freeze Panes, and compare parts with Split
obj: Write formulas that use other worksheets
obj: Add the same cell across many sheets with a 3D reference
obj: Group, protect and print worksheets
## Working with several sheets at once

In lesson 1.3 you learned to add, name and move sheets. Now the sheets start to **work together**: three monthly sheets feed one summary, headings stay visible, and the result prints on one page.

**Before you start:** finish lessons 1.3 and 1.10. In the [Unit 1 practice workbook](/course-files/excel/unit-1-practice.xlsx) you need the sheets **Jan**, **Feb**, **Mar** and **1.11 Quarter**.

## Keep the headings in view

Scroll down in a long list and the headings disappear. **View → Freeze Panes** stops that:

| Choose | What stays |
|---|---|
| Freeze Top Row | Row 1 |
| Freeze First Column | Column A |
| Freeze Panes | Everything **above** and **to the left** of the selected cell |

To keep row 1 and column A, click `B2` first, then choose Freeze Panes. **Split** (View → Split) divides the window instead, so that you can compare row 5 with row 900.

## Formulas that use other sheets

The address of a cell on another sheet is the sheet name, an exclamation mark and the cell:

- `=Jan!B6`
- `='1.11 Quarter'!B2`: names with spaces, or names that begin with a digit, need single quotes.

You need not type this. Type `=`, click the other sheet's tab, click the cell and press **Enter**.

## 3D references: one cell through many sheets

![The same cell added through three monthly sheets](/course-img/excel/1-11-3d-sum.svg)

Jan, Feb and Mar have the **same layout**: branches in `A2:A5`, sales in `B2:B5`, total in `B6`. Then this formula adds `B6` on all three sheets:

`=SUM(Jan:Mar!B6)`

`Jan:Mar` means every sheet from the tab Jan to the tab Mar, **including any sheet between them**. If you add a new sheet between Jan and Mar, it is counted too. This is useful, but be careful when you move tabs.

## Step by step: a quarterly summary

1. Look at Jan, Feb and Mar. Their totals are 445,000, 455,000 and 486,000.
2. Open **1.11 Quarter**. In `B2` (Vijayawada) type `=SUM(`.
3. Click the tab **Jan**, hold **Shift** and click the tab **Mar**. Then click cell `B2`, type `)` and press **Enter**.
4. The formula bar shows `=SUM(Jan:Mar!B2)`, and the cell shows 365,000.
5. Fill down to `B5`, and add the total in `B6` with `=SUM(B2:B5)`.
6. **Check** in `B7` in another way: `=SUM(Jan:Mar!B6)`. Both must show 1,386,000.

:::tip Always check a summary in two ways
Add up by branch, then add up by month. If the two totals are the same, you can trust the sheet.
:::

## Group sheets: change many at once

Click the tab **Jan**, hold **Shift** and click **Mar**. The title bar shows **Group**. Everything you type or format now goes to **all three sheets**.

:::warning Ungroup before you go on
If you forget that sheets are grouped, you overwrite cells on sheets that you cannot see. Right-click a tab → **Ungroup Sheets**, or click a tab outside the group.
:::

## Protect what should not change

1. Select the cells that people may fill in. Press **Ctrl + 1** → Protection and untick **Locked**.
2. Choose **Review → Protect Sheet**, and set a password if you want one.

Now only the unlocked cells can be changed. This prevents accidents. It is **not** strong security: for private files use File → Info → Protect Workbook → **Encrypt with Password**, and keep the password safe, because Microsoft cannot recover it.

## Print without surprises

- **Ctrl + P** shows the preview. Always look at it first.
- **Page Layout → Orientation → Landscape** suits wide tables.
- **Scaling → Fit All Columns on One Page** stops one column from landing on a page of its own.
- **Page Layout → Print Titles** repeats the heading row on every page.
- **Page Layout → Print Area** prints only the selected part.

## Where this is used

A firm with five branches sends the same form to each branch every month. The head office puts the five sheets into one workbook, and a summary sheet with 3D references is ready at once, because every branch used the same layout.

## Guided practice

1. On **1.2 Navigate**, freeze the heading row and scroll to the end.
2. Group Jan to Mar and make the headings bold on all three. Then ungroup.
3. Add up only January and March, without February.

:::answer Check your work
For step 3 a 3D reference would include February. Use `=Jan!B6+Mar!B6` = 931,000.
:::

## Independent practice

1. In `C2` on **1.11 Quarter**, work out the monthly average for each branch with a 3D reference.
2. Work out the growth from January to March for each branch as a percentage.

:::answer Check your work
1: `=AVERAGE(Jan:Mar!B2)`. For Vijayawada it is 121,666.67. 2: `=(Mar!B2-Jan!B2)/Jan!B2`. For Vijayawada it is 12.5%.
:::

## Common mistakes

- **Different layouts on the sheets.** A 3D reference adds the same **cell**, not the same branch name. If one sheet has an extra row, the result is wrong without any warning.
- **Leaving the sheets grouped.** Check the title bar for the word Group.
- **Freezing while scrolled down.** The rows above cannot be reached any more. Unfreeze, press Ctrl + Home and freeze again.

## Key takeaways

- `=Sheet!Cell` reads from another sheet, and `=SUM(Jan:Mar!B6)` adds one cell through many sheets.
- The same layout on every sheet is what makes summaries simple.
- Freeze Panes for reading, Print Titles for printing, Protect Sheet against accidents.

## Homework

Make a workbook with three week sheets of your study hours: subjects down the side, the same layout on each. Add a `Summary` sheet that uses 3D references for the total and the average of each subject. Set it up to print on one page.
--- quiz
Q easy: What does `=Jan!B6` do?
+ It shows the value of `B6` on the sheet Jan
- It multiplies Jan by `B6`
- It moves `B6` to the sheet Jan
- It renames the sheet
> The part before `!` is the sheet and the part after it is the cell.
Q medium: What does `=SUM(Jan:Mar!B6)` add?
+ `B6` on every sheet from the tab Jan to the tab Mar
- Only `B6` on Jan and on Mar
- All cells on three sheets
- The cells `B1` to `B6` on Jan
> A 3D reference includes all sheets between the two tabs.
Q medium: You want to keep row 1 and column A in view. Which cell do you select before Freeze Panes?
+ `B2`
- `A1`
- `B1`
- `A2`
> Everything above and to the left of the selected cell is frozen.
Q hard: Three sheets are grouped and you type 500 in `C3`. What happens?
+ 500 is written in `C3` on all three sheets
- 500 is written only on the sheet you see
- Each sheet gets one third of 500
- Excel shows an error
> Typing goes to every sheet in the group, so ungroup when you have finished.
Q medium: When does a 3D reference give the wrong branch totals?
+ When the sheets do not have the same layout
- When the sheets have different tab colours
- When the workbook has a summary sheet
- When the cells use a currency format
> It adds the same cell address on each sheet and does not look at the names in column A.
Q medium: A long list prints on six pages. How do you show the heading row on every page?
+ Page Layout → Print Titles
- View → Freeze Top Row
- Copy the headings to every page by hand
- Review → Protect Sheet
> Freeze Panes works only on the screen. Print Titles works on paper.
Q hard tf: Protect Sheet is the right way to keep salary data secret from other people.
+ False
> It only prevents accidental changes. Encrypt the file with a password, or do not share the data.
Q hard: Which reference to the sheet `Sales 2026` is written correctly?
+ `='Sales 2026'!B2`
- `=Sales 2026!B2`
- `="Sales 2026"!B2`
- `=Sales_2026:B2`
> Sheet names with spaces need single quotes.
Q medium: You add a sheet named Extra between Jan and Mar. What happens to `=SUM(Jan:Mar!B6)`?
+ It also adds `B6` from Extra
- Nothing changes
- It shows `#REF!`
- It adds only Extra
> Every sheet between the first and the last tab is included.
=== 1.12 Introduction to Excel Tables
minutes: 50
obj: Turn a range into an Excel Table and name it
obj: Sort and filter with the table buttons
obj: Use a calculated column and structured references
obj: Add a Total Row and new records
## A range that knows it is a table

Until now your data was only a block of cells. If you added a row at the end, your formulas and formats did not include it, and you had to repair them. An **Excel Table** knows where it starts and ends. It grows with your data, and everything connected to it grows too.

**Before you start:** finish lesson 1.10, and open the sheet **1.12 Table** in the [Unit 1 practice workbook](/course-files/excel/unit-1-practice.xlsx).

![A range turned into an Excel Table, with its parts labelled](/course-img/excel/1-12-table.svg)

## What you get

| In a normal range | In an Excel Table |
|---|---|
| New rows need new formatting | New rows are formatted by themselves |
| Formulas must be filled down | One formula fills the whole column |
| `=SUM(F2:F13)` misses row 14 | `=SUM(Sales[Amount])` includes new rows |
| Headings scroll away | Headings replace the letters A, B, C while you scroll |
| Filter must be switched on | Filter buttons are there at once |

## Before you make a table

- One heading for each column, in **one** row, and no two headings the same.
- One record in each row, and no empty rows or columns inside.
- No totals inside the data and no merged cells.

## Step by step: from range to table

The sheet has 12 sales in rows 2 to 13: Date, Product, Region, Units and Price.

1. Click any cell in the data and press **Ctrl + T**.
2. Check the range `A1:E13`, keep **My table has headers** ticked, and choose **OK**.
3. On the **Table Design** tab, change the Table Name at the left from `Table1` to `Sales` and press **Enter**.
4. In `F1` type `Amount` and press **Enter**. The table grows by one column.
5. In `F2` type `=`, click `D2`, type `*`, click `E2` and press **Enter**.

The formula reads `=[@Units]*[@Price]`, and all 12 rows are filled at once.

:::key Structured references
| Reference | Means |
|---|---|
| `Sales[Amount]` | The whole Amount column, without the heading |
| `[@Units]` | The value of Units **in this row** |
| `Sales` | All the data of the table |
| `Sales[#Headers]` | The heading row |

You can read such a formula like a sentence, and it needs no `$`.
:::

6. In `H2` type `=SUM(Sales[Amount])`. You get 22,365.
7. Now test it. In `A14` type a new sale: `9-Apr-2026`, Calculator, North, 3, 550. The table grows, the Amount appears by itself, and `H2` shows **24,015**.

## Sort and filter

Click the arrow in a heading:

- **Sort Largest to Smallest** on Amount puts the best sales on top. Whole rows move together, so nothing gets mixed up.
- **Filter:** untick everything except South in Region. The other rows are hidden, not deleted, and the row numbers turn blue.
- To show everything again, choose **Clear Filter**.

:::warning SUM includes hidden rows
When you filter for South, `=SUM(Sales[Amount])` still shows the total of **all** regions. The **Total Row** adds only the rows you can see.
:::

## The Total Row

Press **Ctrl + Shift + T**, or tick Table Design → **Total Row**. Click the cell below Units and choose Sum, Average, Count or another function from the list. Behind it is the function `SUBTOTAL`, which skips rows hidden by a filter. That is why the result changes when you filter.

## Where this is used

A clinic keeps its appointments in a table named `Visits`. The receptionist adds a line for each patient. The doctor's report uses `Visits[Fee]` and `Visits[Date]`, and it is right every evening, because nobody has to extend a range. Pivot tables (Unit 4) and Power Query (Unit 5) also work best with tables.

## Guided practice

Delete the test sale in row 14 first (right-click → Delete → Table Rows).

1. Filter for Region = South. What does the Total Row show for Amount?
2. Clear the filter and choose only the product Notebook.
3. Sort by Amount, largest first. Which sale is on top?

:::answer Check your work
South: 10,400. Notebook: 6,075. The largest sale is 3,300: six calculators in the South on 2 April.
:::

## Independent practice

1. Turn your expense list from lesson 1.5 into a table named `Expenses`.
2. Work out the total and the average with structured references.
3. Add three new entries and check that both results change.
4. Change the style to a light one with banded rows on the Table Design tab.

## Common mistakes

- **Leaving the name Table1.** With five tables nobody knows which one is which.
- **An empty row in the middle.** Ctrl + T then finds only the first part of the data.
- **Typing totals below the data by hand.** Use the Total Row.
- **Trusting SUM on a filtered list.** Look at the Total Row.

To go back to a normal range, choose Table Design → **Convert to Range**. The colours stay, and structured references turn into normal ones.

## Key takeaways

- Ctrl + T makes a table. Give it a name straight away.
- A table grows by itself, and so does every formula that uses its name.
- One formula fills the whole column, and the Total Row follows the filter.

## Homework

Make a table named `Books` or `Movies` with at least ten records and five columns, one of them a number and one of them a calculated column. Add a Total Row. Write down three questions somebody could ask about your list, and answer each one with a filter or a sort.
--- quiz
Q easy: Which keys turn a range into an Excel Table?
+ Ctrl + T
- Ctrl + F
- Alt + =
- F4
> Click inside the data and press Ctrl + T. Check the range before you choose OK.
Q easy: What should you do first after you make a table?
+ Give it a clear name
- Save it as CSV
- Hide the headings
- Merge the first row
> A name such as `Sales` makes formulas easy to read.
Q medium: What does `Sales[Amount]` mean?
+ All values in the Amount column of the table Sales
- The amount in the current row
- The heading Amount
- The sheet called Sales
> `[@Amount]` would be the value in the current row.
Q medium: You add a row directly below a table. What happens to `=SUM(Sales[Amount])`?
+ It includes the new row
- It stays the same until you edit it
- It shows `#REF!`
- It counts the heading too
> The table grows, and a structured reference always means the whole column.
Q hard: A table is filtered to show only South. `=SUM(Sales[Amount])` is in cell `H2`. What does it show?
+ The total of all regions
- The total of South only
- 0
- An error
> `SUM` includes hidden rows. The Total Row uses `SUBTOTAL` and follows the filter.
Q medium: You type `=[@Units]*[@Price]` in the first row of an empty table column. What happens?
+ Excel fills the formula in every row of the column
- Only the first row is calculated
- You must fill it down yourself
- Excel asks for the `$` signs
> This is called a calculated column.
Q medium: Which data is ready to become a table?
+ One heading row, one record in each row, no empty rows
- Two heading rows with merged cells
- Monthly blocks with an empty row between them
- A list with totals after every ten rows
> A table needs clear headings and unbroken data.
Q easy tf: Filtering a table deletes the rows that do not match.
+ False
> They are only hidden. Clear the filter and they come back.
Q hard: Ctrl + T suggests `A1:E40`, but your data goes to row 90. What is the most likely reason?
+ Row 41 is empty
- A table can have only 40 rows
- The data has numbers and text
- The headings are bold
> Excel stops at the first empty row. Remove it, or correct the range by hand.
=== 1.13 Unit 1 Exam and Practical Assignment
minutes: 90
obj: Show what you have learned in lessons 1.1 to 1.12
obj: Build a complete marksheet with formulas, formats and a table
## How this works

This lesson has two parts:

1. **Practical assignment** (about 60 minutes): you build a marksheet in Excel. Your teacher marks it with the points below.
2. **Unit exam** (about 30 minutes): 24 questions with automatic marking, at the end of this page. You need **80%** to finish the unit. You can try again as often as you like, and your best score counts.

**Before you start:** finish lessons 1.1 to 1.12.

## Practical assignment: the school marksheet

:::note The situation
You work in the office of a school. The marks of 60 students in five subjects have been typed in, but nothing has been calculated. The head teacher needs a result sheet that she can read in one minute.
:::

Download the [student marksheet](/course-files/excel/student-marksheet.xlsx). The sheet `Data` holds roll number, name, section, five subjects with 100 marks each, and attendance.

**Tasks**

1. Save the file as `Unit1-Marksheet-YourName.xlsx`.
2. Turn the data into a table named `Marks`.
3. Add a calculated column `Total` for the five subjects.
4. On a new sheet named `Summary`, put the maximum total, 500, in a cell with a label.
5. Go back to the table and add a column `Percent`: the total divided by that cell, locked with `$`. Show one decimal.
6. On `Summary`, make a small table for the five subjects with the average, the highest and the lowest mark of each.
7. Below it, show the number of students, the average percentage and the highest total.
8. Format both sheets with the five rules from lesson 1.6, and freeze the heading row of the data.
9. Set up `Summary` to print on one page, with a title.

**How it is marked (40 points)**

| What | Points |
|---|---|
| The file and sheet names are right, and the table is named `Marks` | 4 |
| `Total` and `Percent` are formulas and right in every row | 8 |
| The maximum total is in one labelled cell and used with `$` | 6 |
| The subject table uses the right functions and structured references | 8 |
| Number of students, average percentage and highest total are right | 6 |
| Clear formatting: headings, alignment, decimals, widths, little colour | 5 |
| Heading row frozen, and `Summary` prints on one page | 3 |

Hand in the file as homework when your teacher gives you this assignment, or show it in class. Try it on your own first, then compare it with the [marksheet solution](/course-files/excel/student-marksheet-solution.xlsx).

## A quick check before the exam

Can you do these without looking them up?

- Jump to the last row, and select a column of numbers with the keyboard.
- Explain why `=B4*B1` goes wrong when you fill it down.
- Say what `COUNT` and `COUNTA` give for a column with one `AB` in it.
- Turn a list into a table and name it.

If one of them is difficult, go back to lessons 1.2, 1.10, 1.9 or 1.12 first.
--- quiz
Q easy: What is the difference between a workbook and a worksheet?
+ A workbook is the file, and a worksheet is one page in it
- A worksheet is the file, and a workbook is one page in it
- They are the same thing
- A workbook has formulas and a worksheet does not
> One workbook can hold many worksheets, each with its own tab.
Q easy: Which part of the window tells you whether a cell holds a formula or a typed number?
+ The formula bar
- The status bar
- The sheet tab
- The ribbon
> The cell shows the result, and the formula bar shows what is stored.
Q easy: Which keys jump to the last filled cell in the column below the active cell?
+ Ctrl + ↓
- Shift + ↓
- Page Down
- Alt + ↓
> Ctrl with an arrow key goes to the edge of the data.
Q medium: A report must be read but not changed by the customer. Which file type fits best?
+ PDF
- XLSX
- CSV
- XLSM
> A PDF shows the report as it is, without the workbook behind it.
Q medium: How many cells are in the range `B3:E12`?
+ 40
- 36
- 27
- 30
> Columns B to E are 4, and rows 3 to 12 are 10. So 4 × 10 = 40.
Q medium: You select a filled cell with a yellow background and press the Delete key. What is left?
+ An empty yellow cell
- An empty white cell
- Nothing, because the row is removed
- The value without the colour
> The Delete key removes the content but keeps the format.
Q medium: A roll number `007` must keep its zeros. What do you do before typing?
+ Format the cells as Text
- Format the cells as Currency
- Make the column wider
- Type a comma after it
> Text keeps every character. As a number it would become 7.
Q medium: `Jan` is in `A1`. You drag the fill handle to `A4`. What is in `A4`?
+ Apr
- Jan
- Mar
- May
> AutoFill goes on with Feb in `A2`, Mar in `A3` and Apr in `A4`.
Q hard: `A1` holds 2.4 and `A2` holds 2.4. Both are formatted with no decimals, and so is `A3` with `=A1+A2`. What do you see?
+ 2, 2 and 5
- 2, 2 and 4
- 2.4, 2.4 and 4.8
- 3, 3 and 5
> The sum uses the stored values: 4.8, which is shown as 5.
Q medium: What does `=(8+4)/2^2` give?
+ 3
- 36
- 9
- 6
> Brackets: 12. Power: 2² = 4. Then 12 ÷ 4 = 3.
Q medium: A price falls from 800 to 680. Which formula gives the change in per cent?
+ `=(680-800)/800`
- `=(680-800)/680`
- `=680-800/800`
- `=800/680`
> Divide the change by the old value: −120 ÷ 800 = −15%.
Q easy: Which formula multiplies the quantity in `B2` by the price in `C2`?
+ `=B2*C2`
- `B2*C2`
- `=B2xC2`
- `=B2:C2`
> It needs the equals sign, the `*` operator and two cell references.
Q medium: Which formula adds the numbers in `B2` to `B11` and in `D2` to `D11`?
+ `=SUM(B2:B11,D2:D11)`
- `=SUM(B2:D11)`
- `=SUM(B2,D11)`
- `=SUM(B2:B11:D2:D11)`
> A comma separates two arguments. `B2:D11` would include column C.
Q medium: A range holds 50, 70, `AB`, 0 and 80. What does `=AVERAGE` of this range give?
+ 50
- 66.67
- 40
- 200
> The text is skipped, but the zero counts: 200 ÷ 4 = 50.
Q medium: The same range holds 50, 70, `AB`, 0 and 80. What do `COUNT` and `COUNTA` give?
+ 4 and 5
- 5 and 4
- 3 and 5
- 5 and 5
> `COUNT` counts the four numbers, and `COUNTA` counts all five filled cells.
Q hard: `D4` holds `=B4*$C$1`. You copy it to `D9`. What does it become?
+ `=B9*$C$1`
- `=B9*$C$6`
- `=B4*$C$1`
- `=C9*$C$1`
> The relative reference moves five rows down, and the absolute one stays.
Q hard: Which formula fills a multiplication table with numbers in `A2:A11` and `B1:K1`, starting in `B2`?
+ `=$A2*B$1`
- `=A$2*$B1`
- `=$A$2*$B$1`
- `=A2*B1`
> Lock the column of the numbers at the side and the row of the numbers at the top.
Q medium: What does `=SUM(Jan:Dec!C5)` add?
+ Cell `C5` on every sheet from Jan to Dec
- Cells `C1` to `C5` on the sheet Jan
- All cells on 12 sheets
- Only Jan and Dec
> A 3D reference goes through all sheets between the two tabs.
Q hard: A table named `Orders` is filtered by city. Which total shows only the visible rows?
+ The Total Row of the table
- `=SUM(Orders[Amount])`
- `=COUNT(Orders[Amount])`
- `=Orders[Amount]`
> The Total Row uses `SUBTOTAL`, which skips rows hidden by a filter.
Q medium tf: A structured reference such as `Orders[Amount]` includes rows that you add to the table later.
+ True
> The table grows, and the reference always means the whole column.
Q easy tf: `#####` in a cell means that the number has been lost.
+ False
> The column is only too narrow. Make it wider.
Q medium tf: Ctrl + Z brings back a worksheet that you have deleted.
+ False
> Deleting a sheet cannot be undone.
Q medium: A formula shows `#DIV/0!`. What should you check first?
+ Whether the cell you divide by is empty or zero
- Whether the column is wide enough
- Whether the sheet is protected
- Whether the function name is spelled correctly
> Excel cannot divide by zero, and an empty cell counts as zero.
Q hard: One sheet has the GST rate typed inside 200 formulas. The rate changes. What would have been the better design?
+ One labelled cell for the rate, used in all formulas with `$`
- A new workbook for each rate
- A larger font for the rate
- The rate in the heading of the column as text
> With one input cell you change one value, and all 200 formulas follow.
