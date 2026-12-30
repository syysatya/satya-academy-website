=== 2.8 Lookup Functions
minutes: 40
obj: Explain what a lookup does and prepare a good lookup table
obj: Choose between an exact and an approximate match
obj: Use MATCH and LOOKUP, and choose the right lookup function for a task
## One fact, stored once

A shop has 5,000 orders and 8 products. If somebody types the price in every order, there will be mistakes, and a new price means thousands of changes. With a **lookup**, each order holds only the product code. Excel fetches the name and the price from one product list.

**Before you start:** finish lessons 2.2 and 2.5, and open the sheet **2.8 Lookup** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx).

![A lookup finds the code and brings back the price](/course-img/excel/2-8-lookup.svg)

## Three questions for every lookup

1. **What** do I look for? The lookup value, such as `P104`.
2. **Where** do I look for it? One column or row, such as the codes.
3. **What do I want back?** A value from the same row, such as the price.

The column you search is the **key**. A good key has no empty cells, no double entries and the same spelling everywhere. Codes make better keys than names: there may be two Ravi Kumars, but only one `S-1042`.

## Exact or approximate?

| | Exact match | Approximate match |
|---|---|---|
| Finds | The same value, or nothing | The largest value that is not above yours |
| Use for | Codes, names, IDs | Ranges: grades, tax bands, discounts |
| The list must be | In any order | **Sorted from small to large** |
| If nothing fits | `#N/A` | A wrong answer, if the list is not sorted |

For the grade table, 82 marks are not in the list 0, 35, 45, 60, 75, 90. An approximate match goes to 75, the last limit you have reached, and returns A.

:::warning The most expensive mistake in Excel
An approximate match used for codes returns **some** value without any error. For codes and names, always ask for an exact match.
:::

## MATCH: where is it?

`MATCH(value, range, type)` returns a **position**, not the value:

- `=MATCH("P104",A2:A9,0)` gives 4: the fourth code. `0` means exact.
- `=MATCH(82,G2:G7,1)` gives 5: the fifth limit, 75. `1` means approximate.

## Which function when?

| Function | Strong point | Limit |
|---|---|---|
| `XLOOKUP` (2.10) | Exact by default, any direction, own message | Excel 365 or 2021 |
| `INDEX` + `MATCH` (2.11) | Works everywhere, rows and columns | Two functions |
| `VLOOKUP` (2.9) | Very common in existing files | Only to the right, column number |
| `LOOKUP` | Short, for sorted ranges | Always approximate |

Learn all of them. You will **write** the first two, and you will **read** the third in almost every office.

## Step by step: grades from a table

1. Look at `G2:H7`: each limit with its grade.
2. In a free cell type `=LOOKUP(82,G2:G7,H2:H7)`. You get A.
3. Try 35, 34 and 100. You get D, E and A+.
4. Change the limit for A from 75 to 80, and try 78. It is now a B. You changed a rule without touching a formula.

:::answer Compare with nested IF
In lesson 2.5 the limits were inside the formula. Six grades need five nested `IF`s and a new formula for every change. The table needs one short formula.
:::

## Where this is used

Customs, taxes, courier charges, commissions: all of them are tables with limits. An accountant keeps the tax bands on one sheet. When the rates change, he updates six cells and every salary is right.

## Guided practice

1. How many times does the code P110 appear in the list?
2. Which position has the product Headset in `B2:B9`?
3. What grade do 59.5 marks get?

:::answer Check your work
1: `=COUNTIF(A2:A9,"P110")` = 0. This is a good test before a lookup. 2: `=MATCH("Headset",B2:B9,0)` = 7. 3: C, because 60 has not been reached.
:::

## Independent practice

A shop gives 0% discount below 1,000, 5% from 1,000, 8% from 5,000 and 12% from 20,000. Build the table and a formula for the amount after the discount. Test 999, 1,000 and 25,000.

:::answer Check your work
With the limits in `A2:A5`, the rates in `B2:B5` and the amount in `D2`: `=D2*(1-LOOKUP(D2,A2:A5,B2:B5))`. The results are 999, 950 and 22,000.
:::

## Common mistakes

- **The limits are not sorted** in an approximate match.
- **The first limit is not 0.** Then small values give `#N/A`.
- **Numbers as text:** the code 101 in one list is a number and in the other a text. They look the same but do not match.
- **Double keys.** A lookup returns only the first one it finds.

## Key takeaways

- Store each fact once, and look it up by its key.
- Exact match for codes and names; approximate match for sorted ranges.
- `MATCH` gives a position; `COUNTIF` tells you whether a key exists.

## Homework

Design a lookup table for something you know: bus fares by distance, phone plans by data, or parcel charges by weight. Use at least five limits, and test values below, on and above a limit.
--- quiz
Q easy: What is the key in a lookup table?
+ The column that is searched
- The column with the result
- The heading row
- The password of the sheet
> The key identifies each row, so it should have no double entries.
Q medium: Which match do you need for a product code?
+ Exact
- Approximate
- Either one
- None, codes cannot be looked up
> With an approximate match you could get the price of another product without any error.
Q medium: The limits are 0, 35, 45, 60, 75, 90. Which row does an approximate match find for 74?
+ 60
- 75
- 45
- None
> It takes the largest limit that is not above 74.
Q easy: What does `=MATCH("P104",A2:A9,0)` return?
+ The position of P104 in the range
- The price of P104
- The number of times P104 appears
- TRUE
> `MATCH` returns a position. `COUNTIF` counts.
Q medium: What must be true for an approximate match to work?
+ The search column is sorted from small to large
- The list has fewer than 100 rows
- The search column holds text
- The result is a number
> In an unsorted list Excel may return a wrong value without a warning.
Q hard: Both lists show 101, but the exact match gives `#N/A`. What is the most likely reason?
+ One is a number and the other is text
- The list is too short
- The match type should be 1
- The column is hidden
> 101 as a number and 101 as text are different values for Excel.
Q hard: The key P104 is in the list twice, with different prices. What does an exact lookup return?
+ The first one it finds
- The average of both
- The higher price
- `#N/A`
> Remove double keys before you use a list for lookups.
Q medium tf: Grade limits in a table are easier to change than limits inside nested `IF`s.
+ True
> You change one cell, and no formula has to be edited.
=== 2.9 VLOOKUP and HLOOKUP
minutes: 45
obj: Use VLOOKUP with an exact match
obj: Use VLOOKUP with an approximate match for ranges
obj: Know the limits of VLOOKUP and use HLOOKUP for horizontal tables
## The function every office uses

`VLOOKUP` is more than thirty years old, and it is in millions of workbooks. You will meet it in your first week at work and in most Excel interviews.

**Before you start:** finish lesson 2.8, and open the sheet **2.9 VLOOKUP** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx).

![The four arguments of VLOOKUP](/course-img/excel/2-9-vlookup.svg)

## The four arguments

`=VLOOKUP(J2,$A$2:$E$9,4,FALSE)`

| Argument | Here | Meaning |
|---|---|---|
| Lookup value | `J2` | The code P104 |
| Table | `$A$2:$E$9` | The key must be in its **first** column. Lock it with `$` |
| Column number | `4` | Counted from the first column of the **table**, not of the sheet |
| Range lookup | `FALSE` | `FALSE` = exact, `TRUE` = approximate |

:::warning Always type FALSE for codes
If you leave out the fourth argument, Excel uses `TRUE`, the approximate match. The formula then gives wrong prices without an error.
:::

## Approximate: for ranges

`=VLOOKUP(J9,$G$2:$H$7,2,TRUE)` finds the grade for the marks in `J9`. The first column must be sorted from small to large. For 82, the result is A.

## HLOOKUP: a table that lies on its side

If the keys are in the first **row**, use `HLOOKUP`. It counts rows instead of columns:

`=HLOOKUP(G13,$A$12:$E$14,2,FALSE)` finds Mumbai in the row of cities and returns the charge from the second row: 80.

## Step by step: price the orders

The codes and quantities are in `J2:K5`.

1. `L2`, product: `=VLOOKUP(J2,$A$2:$E$9,2,FALSE)`. You get Calculator.
2. `M2`, price: `=VLOOKUP(J2,$A$2:$E$9,4,FALSE)`. You get 550.
3. `N2`, amount: `=K2*M2`. You get 1,100.
4. Fill down to row 5.

:::answer Check your work
Row 3: Notebook, 45, 1,350. Row 4: Headset, 1,800, 1,800. Row 5: `#N/A` in all three cells, because P110 is not in the list. This is useful: somebody has typed a wrong code.
:::

## The four limits of VLOOKUP

1. It looks only **to the right** of the key. It cannot find the code of "Bag".
2. The column number is **typed**. If somebody inserts a column in the table, `4` means another column and all results are wrong.
3. It returns only the **first** match.
4. The default is approximate.

`XLOOKUP` and `INDEX` with `MATCH` have none of the first two problems. Until then, `MATCH` can count the column for you: `=VLOOKUP(J2,$A$2:$E$9,MATCH("Price",$A$1:$E$1,0),FALSE)`.

## Where this is used

HR gets an attendance file with employee numbers only. `VLOOKUP` brings in name and department from the staff list, and the report is ready for the managers in two minutes.

## Guided practice

1. Show the **stock** of the product in `J2`.
2. How many days does delivery to Delhi take?
3. Correct the code in `J5` to `P108`. What is the amount?

:::answer Check your work
1: `=VLOOKUP(J2,$A$2:$E$9,5,FALSE)` = 28. 2: `=HLOOKUP("Delhi",$A$12:$E$14,3,FALSE)` = 4. 3: 5 × 999 = 4,995.
:::

## Independent practice

1. Leave out `FALSE` in `L2` and type the code `P1035`, which does not exist. What do you get?
2. Insert a column between B and C. Which results change, and which do not?

:::answer Check your work
1: Geometry box, the product P103. It looks right and is wrong. 2: Column 4 is now the category, so the price is wrong. The product name, column 2, is still right. Undo the change.
:::

## Common mistakes

- **No `$` around the table:** the first rows work, and the lower ones show `#N/A`.
- **Counting the column from A** when the table begins in another column.
- **Extra spaces in the key.** Use `TRIM` on both sides.
- **Hiding every error.** `#N/A` tells you that a key is missing. Lesson 2.14 shows how to deal with it well.

## Key takeaways

- `VLOOKUP(what, locked table, column number, FALSE)`.
- The key must be in the first column of the table.
- `TRUE` only for sorted ranges.
- Inserted columns break it, so be careful with tables that change.

## Homework

Make a price list with ten items from your home and an order form with five lines. The form should fill in name and price from the code and work out a total. Ask somebody to type a code that does not exist, and see what happens.
--- quiz
Q easy: What does the third argument of `VLOOKUP` mean?
+ The number of the column in the table
- The number of rows to search
- The column letter in the sheet
- The number of results
> It is counted from the first column of the table.
Q easy: Which value makes `VLOOKUP` look for an exact match?
+ `FALSE`
- `TRUE`
- `EXACT`
- `1`
> `FALSE` or 0 means exact.
Q medium: What happens if you leave out the fourth argument?
+ Excel uses an approximate match
- Excel uses an exact match
- Excel shows an error
- Excel returns all matches
> The default is `TRUE`, which can give wrong results for codes.
Q medium: The table is `C1:F20` and you want the value from column E. Which column number do you type?
+ 3
- 5
- 4
- 2
> C is 1, D is 2 and E is 3.
Q medium: A `VLOOKUP` works in the first rows, but lower down it shows `#N/A` for codes that exist. Why?
+ The table is not locked with `$`
- The codes are too long
- The fourth argument is `FALSE`
- The list is not sorted
> Without `$` the table moves down with the formula and loses its first rows.
Q hard: Names are in column B and codes in column A. Can `VLOOKUP` find the code for a name?
+ No, because the result is to the left of the key
- Yes, with the column number −1
- Yes, with the column number 1
- Yes, with `TRUE`
> `VLOOKUP` looks only to the right. Use `XLOOKUP` or `INDEX` with `MATCH`.
Q hard: Somebody inserts a new column in the middle of the table. What happens to `=VLOOKUP(J2,$A$2:$E$9,4,FALSE)`?
+ It may return a value from the wrong column
- Nothing, because the table is locked
- It shows `#REF!`
- The 4 changes to 5 by itself
> The table grows, but the typed column number stays 4.
Q medium: When do you use `HLOOKUP`?
+ When the keys are in the first row
- When the table has more than 1,000 rows
- When the keys are hidden
- When you need an approximate match
> H stands for horizontal. It counts rows and not columns.
=== 2.10 XLOOKUP
minutes: 45
obj: Replace VLOOKUP and HLOOKUP with XLOOKUP
obj: Give your own message when nothing is found
obj: Return several columns, and search from the end
## The modern lookup

`XLOOKUP` was made to remove the weak points of `VLOOKUP`. It is exact by default, looks in any direction, does not count columns and can say "Not found" politely.

**Before you start:** finish lesson 2.9, and open the sheet **2.10 XLOOKUP** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx).

:::note Which versions have it?
`XLOOKUP` works in Excel 365, Excel for the web, and Excel 2021 and later. In Excel 2019 and 2016 a file with `XLOOKUP` shows `#NAME?` as soon as it is recalculated. For colleagues with those versions, use `INDEX` and `MATCH` (lesson 2.11).
:::

![XLOOKUP uses separate ranges for searching and returning](/course-img/excel/2-10-xlookup.svg)

## The arguments

`=XLOOKUP(what, where to look, what to return, [if not found], [match mode], [search mode])`

Only the first three are needed:

| Task | Formula | Result |
|---|---|---|
| Price of P104 | `=XLOOKUP("P104",A2:A9,D2:D9)` | 550 |
| Code of the Headset | `=XLOOKUP("Headset",B2:B9,A2:A9)` | P107 |
| With a message | `=XLOOKUP("P110",A2:A9,B2:B9,"Not found")` | Not found |

The second formula looks to the **left**, which `VLOOKUP` cannot do.

## Match mode and search mode

| Match mode | Meaning |
|---|---|
| `0` (default) | Exact |
| `-1` | Exact, or the next **smaller** one: grades, tax bands |
| `1` | Exact, or the next **larger** one: the next box size |
| `2` | With wildcards such as `"Note*"` |

The list need not be sorted for `-1` and `1`.

`=XLOOKUP(100,D2:D9,B2:B9,"None",1)` finds the cheapest product that costs at least 100: Geometry box, at 120.

With search mode `-1`, Excel searches from the **end**. This gives the latest entry in a list that grows: `=XLOOKUP("Electronics",C2:C9,B2:B9,"None",0,-1)` gives Headset, the last product in this category.

## One formula, several results

`=XLOOKUP("P104",A2:A9,B2:E9)` returns the whole row: Calculator, Electronics, 550, 28. The results **spill** into the cells to the right. If something is in the way, you see `#SPILL!`.

## Step by step: a search form

1. In `G9` type `P107`.
2. In `H9` type `=XLOOKUP(G9,A2:A9,B2:E9,"Not found")`. Four cells are filled.
3. Type `P110` in `G9`. You see one message and no error.
4. Now search by name. In `G10` type `Bag`, and in `H10` type `=XLOOKUP(G10,B2:B9,A2:A9,"Not found")`. You get P108.

## Two-way lookup

Put one `XLOOKUP` inside another: the inner one chooses the column, the outer one the row.

`=XLOOKUP("P104",A2:A9,XLOOKUP("Price",A1:E1,A2:E9))` gives 550. If somebody moves the column Price, the formula still works.

## Where this is used

A service desk types a customer number. One formula shows name, city, contract and the date of the last call, with search mode `-1` for the last call. The person on the phone sees everything while the customer is still speaking.

## Guided practice

1. What is the stock of "Pen"?
2. Which product costs at most 500, and as close to 500 as possible?

:::answer Check your work
1: `=XLOOKUP("Pen",B2:B9,E2:E9)` = 900. 2: `=XLOOKUP(500,D2:D9,B2:B9,"None",-1)` = Geometry box. The next smaller price is 120.
:::

## Independent practice

1. Change the order form of lesson 2.9 to `XLOOKUP`, with the message "Check code". What happens to the amount in the row with the wrong code?
2. Make a grade formula with match mode `-1` for the table in **2.9 VLOOKUP**.

:::answer Check your work
1: The price shows "Check code", and the amount shows `#VALUE!`, because text cannot be multiplied. Use `0` as the message for the price, or an `IF` for the amount. 2: `=XLOOKUP(J9,$G$2:$G$7,$H$2:$H$7,"",-1)`.
:::

## Common mistakes

- **Ranges of different length:** `A2:A9` with `D2:D8` gives `#VALUE!`.
- **No `$`** when the formula is filled down.
- **A message that hides a problem.** "Not found" is good; an empty text `""` lets the mistake disappear.
- **Sending the file to an older version** without checking.

## Key takeaways

- `XLOOKUP(what, where, return)` is exact by default.
- The fourth argument replaces `#N/A` by your own words.
- `-1` and `1` find the next smaller or larger value; search mode `-1` finds the last entry.

## Homework

Make a list of at least 15 expenses with date, shop, category and amount. Build a form that shows, for a shop you type in, the **latest** visit: date, category and amount. Add a clear message for shops that are not in the list.
--- quiz
Q easy: How many arguments does `XLOOKUP` need at least?
+ 3
- 4
- 2
- 6
> What to look for, where to look, and what to return.
Q easy: What kind of match does `XLOOKUP` use if you say nothing?
+ Exact
- Approximate
- With wildcards
- The next larger value
> This is one of its advantages over `VLOOKUP`.
Q medium: What does the fourth argument do?
+ It sets what is shown when nothing is found
- It sets the column number
- It sorts the list
- It limits the number of results
> For example `"Not found"` in place of `#N/A`.
Q medium: Which formula finds the code in column A for a name in column B?
+ `=XLOOKUP("Bag",B2:B9,A2:A9)`
- `=XLOOKUP("Bag",A2:A9,B2:B9)`
- `=VLOOKUP("Bag",A2:B9,1,FALSE)`
- `=XLOOKUP(B2:B9,"Bag",A2:A9)`
> First where to look, then what to return. The direction does not matter.
Q medium: Which match mode suits a table of grade limits?
+ `-1`
- `1`
- `2`
- `0`
> It takes the exact limit or the next smaller one.
Q hard: A list of visits grows at the bottom. How do you find a customer's latest visit?
+ With search mode `-1`, which starts at the end
- With match mode `1`
- With search mode `1`
- With `MAX` on the names
> Searching from the last row finds the newest entry first.
Q hard: `=XLOOKUP("P104",A2:A9,B2:E9)` shows `#SPILL!`. Why?
+ One of the cells it needs for the results is not empty
- P104 is not in the list
- The ranges have different lengths
- The formula needs `$`
> The result fills four cells. Clear the cells to the right.
Q medium tf: `XLOOKUP` works in Excel 2016.
+ False
> You need Excel 365, Excel for the web, or Excel 2021 and later.
=== 2.11 INDEX and MATCH
minutes: 45
obj: Return a value from a position with INDEX
obj: Combine INDEX and MATCH for a lookup in any direction
obj: Build a two-way lookup with rows and columns
## Two small functions, one strong team

`MATCH` finds the **position**. `INDEX` returns what is **at** that position. Together they do everything `VLOOKUP` cannot, and they work in every version of Excel. This pair also shows how experienced users think: solve a problem in two simple steps.

**Before you start:** finish lesson 2.8, and open the sheet **2.11 INDEX MATCH** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx).

![MATCH finds position 7 and INDEX returns the 7th price](/course-img/excel/2-11-index.svg)

## Step one and step two

- `=MATCH("P107",A2:A9,0)` gives 7: P107 is the 7th code.
- `=INDEX(D2:D9,7)` gives 1,800: the 7th price.

Put the first into the second:

`=INDEX(D2:D9,MATCH("P107",A2:A9,0))` gives 1,800.

:::key The pattern to remember
`=INDEX(` what I want back `, MATCH(` what I look for `,` where I look `,0))`
:::

Both ranges must start in the same row and have the same length.

## Why not simply VLOOKUP?

| | `VLOOKUP` | `INDEX` + `MATCH` |
|---|---|---|
| Looks to the left | No | Yes |
| After inserting a column | May be wrong | Still right |
| Exact match | You must ask for it | You must ask for it (`0`) |
| Works in all versions | Yes | Yes |

Looking to the left: `=INDEX(A2:A9,MATCH("Bag",B2:B9,0))` gives P108.

## Two-way lookup

`INDEX` can take a whole block with a row number **and** a column number:

`=INDEX(block, row, column)`

The sheet has the sales of three branches in `H2:K4`, with the branches in `G2:G4` and the quarters in `H1:K1`:

`=INDEX(H2:K4,MATCH("Guntur",G2:G4,0),MATCH("Q3",H1:K1,0))` gives **310**.

The first `MATCH` finds row 2, the second finds column 3.

## Step by step: a branch finder

1. In `G7` type `Rajahmundry`, and in `H7` type `Q4`.
2. In `I7` type `=MATCH(G7,G2:G4,0)`. You get 3.
3. In `J7` type `=MATCH(H7,H1:K1,0)`. You get 4.
4. In `K7` type `=INDEX(H2:K4,I7,J7)`. You get 290.
5. Now write everything in one cell, and delete the helper cells: `=INDEX(H2:K4,MATCH(G7,G2:G4,0),MATCH(H7,H1:K1,0))`.

Building in small steps and joining them at the end is the safest way to long formulas.

## Who is the best?

`MATCH` can also look for a calculated value:

`=INDEX(B2:B9,MATCH(MAX(D2:D9),D2:D9,0))` gives Headset, the product with the highest price.

## Where this is used

A travel agency has a table with 40 cities down the side and 12 months across the top. An employee chooses city and month from two lists, and one formula shows the price. With 480 prices, nobody searches by eye any more.

## Guided practice

1. Which category has the product with the code P106?
2. Which product has the smallest stock?
3. What did Vijayawada sell in Q2?

:::answer Check your work
1: `=INDEX(C2:C9,MATCH("P106",A2:A9,0))` = Electronics. 2: `=INDEX(B2:B9,MATCH(MIN(E2:E9),E2:E9,0))` = Desk lamp, with 0. 3: `=INDEX(H2:K4,1,2)` = 365, or with two `MATCH` functions.
:::

## Independent practice

1. Insert a column between B and C. Compare the results of `INDEX` with `MATCH` with a `VLOOKUP` that uses column 4. Then undo.
2. Find the branch with the highest sales in Q4.

:::answer Check your work
1: `INDEX` with `MATCH` still shows 1,800. The `VLOOKUP` now shows the category. 2: `=INDEX(G2:G4,MATCH(MAX(K2:K4),K2:K4,0))` = Vijayawada.
:::

## Common mistakes

- **Forgetting the `0`** in `MATCH`. Without it, Excel uses an approximate match.
- **Ranges that start in different rows:** `INDEX(D1:D9,MATCH(…,A2:A9,0))` returns the value one row too high.
- **Row and column in the wrong order.** It is always row first, then column.
- **Two best values.** `MATCH` returns only the first one.

## Key takeaways

- `MATCH` gives the position, `INDEX` gives the value.
- The pair looks in any direction and survives inserted columns.
- With two `MATCH` functions you look up a row and a column at once.

## Homework

Build a distance or price table for five cities by five cities. Add two cells to choose from and one formula that shows the result. Write down in your own words what each of the two `MATCH` functions does.
--- quiz
Q easy: What does `MATCH` return?
+ A position
- A price
- TRUE or FALSE
- A cell address
> `INDEX` turns the position into a value.
Q easy: `D2:D9` holds prices. What does `=INDEX(D2:D9,3)` return?
+ The third price, from `D4`
- The price in `D3`
- The three highest prices
- The number of prices
> The position is counted inside the range: `D2` is 1, `D3` is 2, `D4` is 3.
Q medium: Which formula returns the price (column D) for a code (column A)?
+ `=INDEX(D2:D9,MATCH("P107",A2:A9,0))`
- `=INDEX(A2:A9,MATCH("P107",D2:D9,0))`
- `=MATCH(D2:D9,INDEX("P107",A2:A9))`
- `=INDEX(D2:D9,"P107")`
> `INDEX` gets the column you want back, `MATCH` the column you search.
Q medium: What does the `0` at the end of `MATCH` mean?
+ Exact match
- Approximate match
- Start at row 0
- No result
> Without it Excel uses 1, the approximate match.
Q medium: What comes first in `=INDEX(H2:K4,2,3)` after the block?
+ The row
- The column
- The sheet
- The match type
> Row 2, then column 3.
Q hard: Why does `=INDEX(D1:D9,MATCH("P107",A2:A9,0))` give a wrong price?
+ The two ranges start in different rows
- `MATCH` needs a 1
- `INDEX` needs a column number
- P107 is not in the list
> Position 7 in `A2:A9` is row 8, but position 7 in `D1:D9` is row 7.
Q hard: Which formula finds the name of the student with the highest mark? Names are in A, marks in B.
+ `=INDEX(A2:A7,MATCH(MAX(B2:B7),B2:B7,0))`
- `=MAX(A2:A7,B2:B7)`
- `=INDEX(B2:B7,MATCH(MAX(A2:A7),A2:A7,0))`
- `=MATCH(MAX(B2:B7),A2:A7,0)`
> `MAX` finds the mark, `MATCH` its position, and `INDEX` the name.
Q medium tf: `INDEX` with `MATCH` still works after somebody inserts a column in the table.
+ True
> The references move with the columns, because no column number is typed.
=== 2.12 Dynamic Array Functions
minutes: 50
obj: Explain spilling and refer to a spilled range with #
obj: Use UNIQUE, SORT, FILTER and SEQUENCE
obj: Build a small report that updates by itself
## One formula, many results

Until now, one formula filled one cell. In modern Excel, a formula can return a whole list. You type it once, and the results **spill** into the cells below and to the right.

**Before you start:** open the sheet **2.12 Arrays** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx). It holds the 12 sales.

:::note Which versions have it?
You need Excel 365, Excel for the web, or Excel 2021 and later. In older versions, use filters and pivot tables for the same tasks.
:::

![FILTER returns the rows of the region South](/course-img/excel/2-12-spill.svg)

## Four functions

| Function | What it does | Example |
|---|---|---|
| `UNIQUE` | Each value once | `=UNIQUE(B2:B13)` |
| `SORT` | Sorts | `=SORT(A2:F13,6,-1)`: by column 6, largest first |
| `FILTER` | Rows that meet a condition | `=FILTER(A2:F13,C2:C13="South","None")` |
| `SEQUENCE` | Numbers in a row | `=SEQUENCE(5,1,10,10)`: 10, 20, 30, 40, 50 |

They fit into each other: `=SORT(UNIQUE(B2:B13))` gives a sorted list without repeats: Calculator, Geometry box, Marker, Notebook, Pen.

## The rules of spilling

- The formula is only in the **first** cell. The other cells show it in grey and cannot be edited.
- If a cell is in the way, you see `#SPILL!`. Clear it.
- `Q2#` means "the whole list that starts in `Q2`". It grows and shrinks with the list.
- Inside an Excel Table, formulas cannot spill. Put them beside or below the table.
- Dates may appear as numbers. Give the column a date format.

## FILTER with several conditions

Put each condition in brackets:

- **Both** must be true: multiply. `=FILTER(A2:F13,(C2:C13="South")*(F2:F13>1500),"None")`
- **One** is enough: add. `=FILTER(A2:F13,(C2:C13="South")+(C2:C13="West"),"None")`

The last argument is shown if no row fits. Without it you get `#CALC!`.

## Step by step: a report that builds itself

1. In `H2` type `=SORT(UNIQUE(B2:B13))`. Five products appear.
2. In `J2` type `=SORT(FILTER(A2:F13,C2:C13="South","None"),6,-1)`. The five sales of the South appear, with 3,300 on top. Format column J as dates.
3. In `Q2` type `=SORT(UNIQUE(B2:B13))` again, and in `R2` type `=SUMIF(B2:B13,Q2#,F2:F13)`. One formula works out all five totals.
4. Change the product in `B2` to `Bag`. A sixth line appears by itself. Undo.

:::answer Check your work
| Product | Total |
|---|---|
| Calculator | 5,500 |
| Geometry box | 4,440 |
| Marker | 2,250 |
| Notebook | 6,075 |
| Pen | 4,100 |

Together 22,365. The South: 3,300, 2,000, 1,800, 1,800 and 1,500.
:::

## Where this is used

A warehouse has a list of 2,000 items. One `FILTER` formula shows only those below the reorder level. When the stock changes, the order list changes too. Nobody has to filter, copy and paste every morning.

## Guided practice

1. How many **different** products were sold?
2. Show the three largest sales with all columns.
3. Make the numbers 1 to 12 in one column with one formula.

:::answer Check your work
1: `=COUNTA(UNIQUE(B2:B13))` = 5. 2: in Excel 365 and 2024, `=TAKE(SORT(A2:F13,6,-1),3)`: the amounts are 3,300, 2,700 and 2,640. In Excel 2021, use `=INDEX(SORT(A2:F13,6,-1),SEQUENCE(3),SEQUENCE(1,6))`. 3: `=SEQUENCE(12)`.
:::

## Independent practice

1. Put a region in `T1` and make the filter use this cell. What do you see if you type `Centre`?
2. Show all sales of more than 2,000, sorted by date.

:::answer Check your work
1: `=FILTER(A2:F13,C2:C13=T1,"None")`. For Centre you see None. 2: `=SORT(FILTER(A2:F13,F2:F13>2000,"None"),1,1)`. Four rows appear.
:::

## Common mistakes

- **Typing into the spill area.** The whole result turns into `#SPILL!`.
- **Different lengths:** data `A2:F13` with a condition `C2:C12` gives `#VALUE!`.
- **Forgetting the third argument** of `FILTER`.
- **A fixed range for data that grows.** Use a table: `=UNIQUE(Sales[Product])`.

## Key takeaways

- One formula can fill many cells, and `#` refers to all of them.
- `FILTER`, `SORT` and `UNIQUE` replace much copying and pasting.
- Multiply conditions for "and", add them for "or".

## Homework

Use your expense table from lesson 1.12. Build a sheet named `Report` with a sorted list of categories, the total of each, and all entries of one category you type in a cell. Add three new expenses and check that everything updates.
--- quiz
Q easy: What does "spill" mean in Excel?
+ One formula fills several cells
- A cell is too narrow
- Data is lost
- A sheet is copied
> The results flow into the neighbouring cells.
Q easy: Which function gives each value only once?
+ `UNIQUE`
- `SORT`
- `SEQUENCE`
- `COUNT`
> `=UNIQUE(B2:B13)` lists every product once.
Q medium: A formula shows `#SPILL!`. What do you do first?
+ Clear the cells the result needs
- Make the column wider
- Add `$` signs
- Sort the data
> Something is in the way of the results.
Q medium: What does `Q2#` mean?
+ The whole spilled list that starts in `Q2`
- The number of cells in `Q2`
- A locked reference to `Q2`
- An error in `Q2`
> It grows and shrinks with the list.
Q medium: What does `=SEQUENCE(4,1,5,5)` give?
+ 5, 10, 15, 20
- 1, 2, 3, 4
- 4, 9, 14, 19
- 5, 5, 5, 5
> Four rows, one column, start at 5, step 5.
Q hard: Which formula shows sales in the South that are above 1,500?
+ `=FILTER(A2:F13,(C2:C13="South")*(F2:F13>1500),"None")`
- `=FILTER(A2:F13,(C2:C13="South")+(F2:F13>1500),"None")`
- `=FILTER(A2:F13,"South",1500)`
- `=FILTER(A2:F13,C2:C13="South",F2:F13>1500)`
> Multiplying means that both conditions must be true. Adding means that one is enough.
Q hard: `FILTER` finds no row and has no third argument. What do you see?
+ `#CALC!`
- An empty cell
- 0
- `#N/A`
> Give a third argument such as `"None"` to avoid this.
Q medium tf: You can delete one single value from the middle of a spilled list.
+ False
> Only the first cell holds the formula. Change the formula or the data instead.
=== 2.13 Nested Functions
minutes: 45
obj: Read a nested formula from the inside out
obj: Build long formulas in small, tested steps
obj: Use LET and Evaluate Formula to keep formulas understandable
## Functions inside functions

You have already done it: `PROPER(TRIM(A2))` puts one function into another. Long formulas are not difficult because they are clever. They are difficult because somebody wrote them in one go. This lesson shows how to build them so that you can still read them next month.

**Before you start:** finish lessons 2.5, 2.6 and 2.11. Open the sheet **2.13 Nested** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx).

![A nested formula is worked out from the inside](/course-img/excel/2-13-nested.svg)

## Read from the inside out

`=INDEX(A2:A7,MATCH(MAX(B2:B7),B2:B7,0))`

1. `MAX(B2:B7)`: the best mark is 91.
2. `MATCH(91,B2:B7,0)`: it is the 4th mark.
3. `INDEX(A2:A7,4)`: the 4th name is Divya.

Excel works in the same order. The result of the inner function is an **argument** of the outer one. So its type must fit: `MATCH` returns a number, and that is what `INDEX` needs.

## Build in steps

Task: the first name from `  ravi   kumar `, clean.

| Step | Cell | Formula | Result |
|---|---|---|---|
| 1 | `K2` | `=TRIM(E2)` | `ravi kumar` |
| 2 | `L2` | `=FIND(" ",K2)` | 5 |
| 3 | `M2` | `=LEFT(K2,L2-1)` | `ravi` |
| 4 | `N2` | `=PROPER(M2)` | `Ravi` |

Then replace each cell address by its formula, starting at the end:

`=PROPER(LEFT(TRIM(E2),FIND(" ",TRIM(E2))-1))`

:::tip Helper columns are not a weakness
If four short columns are easier to check than one long formula, keep them. You can hide them. A formula that nobody understands is a risk for the whole team.
:::

## LET: give names to the steps

`TRIM(E2)` appears twice above. In Excel 365, and Excel 2021 and later, `LET` stores it under a name:

`=LET(n,TRIM(E2),PROPER(LEFT(n,FIND(" ",n)-1)))`

Read it as: "Let n be the trimmed text; then work out this." The formula is shorter, faster and easier to change. Names must not look like cell addresses.

## Limits with MIN and MAX

A small and very useful pattern: a bonus of 10% of the marks above 75, never below 0 and never above 1.5.

`=MIN(1.5,MAX(0,B3-75)*10%)`

- `MAX(0,…)` stops at 0 from below.
- `MIN(1.5,…)` stops at 1.5 from above.

Bhavesh, with 85, gets 1.0. Divya, with 91, gets 1.5 and not 1.6.

## When a formula is wrong

- Click into it and press **F9** on a selected part to see its value. Leave with **Esc**, never with Enter, or the value replaces the formula.
- **Formulas → Evaluate Formula** shows the calculation step by step.
- **Alt + Enter** starts a new line inside the formula bar, so that each part has its own line.

## Step by step: a status column

Rule: attendance below 75% gives "Low attendance". Otherwise 35 marks or more is "Pass", and less is "Fail".

1. In `D2` type the inner part: `=IF(B2>=35,"Pass","Fail")`. Check it.
2. Put the outer part around it: `=IF(C2<75%,"Low attendance",IF(B2>=35,"Pass","Fail"))`.
3. Fill down to `D7`.

:::answer Check your work
Pass, Low attendance, Fail, Pass, Pass, Pass.
:::

## Where this is used

An energy company works out a bill in three steps: units used, price band, minimum charge. The first version was one formula with 400 characters, and nobody dared to touch it. With `LET` and names such as `units` and `rate`, a new employee can check it in two minutes.

## Guided practice

1. Average mark, rounded to one decimal, with the text "Average: " in front.
2. The name of the student with the **lowest** mark, in capitals.

:::answer Check your work
1: `="Average: "&ROUND(AVERAGE(B2:B7),1)` gives `Average: 65.5`. 2: `=UPPER(INDEX(A2:A7,MATCH(MIN(B2:B7),B2:B7,0)))` gives `CHARAN`.
:::

## Independent practice

A taxi costs 50 for the first 3 km and 18 for each further km, and at most 400. Write one formula for the distance in `A2`. Test 2, 10 and 30 km.

:::answer Check your work
`=MIN(400,50+MAX(0,A2-3)*18)` gives 50, 176 and 400.
:::

## Common mistakes

- **Writing everything at once.** You then have to look for a mistake in all parts at the same time.
- **Closing brackets in the wrong place.** Watch the colours, and count.
- **Pressing Enter after F9.** The number stays, and the formula is lost. Use Ctrl + Z.
- **Repeating the same part** three or four times. Use `LET` or a helper column.

## Key takeaways

- Read and build from the inside out, and test every step.
- `MIN` and `MAX` together keep a value inside limits.
- `LET` names the steps; helper columns do the same in every version.

## Homework

Find the longest formula in one of your own files or in this course. Take it apart into helper columns, write a short note above each, and put it together again with `LET` or nesting. Which version would you give to a colleague?
--- quiz
Q easy: Which part of `=ROUND(AVERAGE(B2:B7),1)` is worked out first?
+ `AVERAGE(B2:B7)`
- `ROUND`
- The number 1
- Both at the same time
> Excel works from the inside to the outside.
Q medium: What does `=MAX(0,B2-75)` do?
+ It never gives less than 0
- It never gives more than 75
- It adds 75
- It always gives 0
> For marks below 75 the difference is negative, and `MAX` takes 0.
Q medium: What is the main benefit of `LET`?
+ A step gets a name and is written only once
- It lets other people edit the sheet
- It hides the formula
- It works in every version
> The formula becomes shorter and easier to read.
Q medium: You select a part of a formula and press F9. How do you leave without changing the formula?
+ With Esc
- With Enter
- With F9 again
- With Tab
> Enter would replace the selected part by its value.
Q hard: What does `=MIN(400,50+MAX(0,A2-3)*18)` give for 10 km?
+ 176
- 180
- 400
- 230
> 50 + 7 × 18 = 176, which is below the limit of 400.
Q medium: What is the safest way to build a long formula?
+ In small steps that you test one by one
- In one go, and then test it
- By copying it from a website
- Without any brackets
> A mistake is easy to find when only one small part is new.
Q hard: What does `=INDEX(A2:A7,MATCH(MIN(B2:B7),B2:B7,0))` return?
+ The name with the lowest mark
- The lowest mark
- The position of the lowest mark
- The first name in the list
> `MIN` finds the mark, `MATCH` the position, `INDEX` the name.
Q easy tf: Helper columns are always a sign of bad work.
+ False
> They often make a sheet easier to check, and they can be hidden.
=== 2.14 Error Handling
minutes: 45
obj: Name the reasons for the common error values
obj: Use IFERROR and IFNA without hiding real mistakes
obj: Prevent errors by checking the input first
## An error is a message

`#N/A` looks like a failure, but it is Excel telling you exactly what is wrong. Beginners make errors disappear. Professionals read them, correct what is wrong, and explain what is left.

**Before you start:** repeat the error table in lesson 1.8. Open the sheet **2.14 Errors** in the [Unit 2 practice workbook](/course-files/excel/unit-2-practice.xlsx).

![Three ways to treat an error](/course-img/excel/2-14-errors.svg)

## What each error says

| Error | Meaning | Usual reason |
|---|---|---|
| `#DIV/0!` | Division by zero | The target is empty or 0 |
| `#N/A` | Not available | A lookup did not find the key |
| `#VALUE!` | Wrong kind of value | Text where a number is needed |
| `#NAME?` | Unknown name | A misspelt function, or missing quotes |
| `#REF!` | Lost reference | A cell or sheet was deleted |
| `#NUM!` | Impossible number | `=SQRT(-1)`, or dates in the wrong order |
| `#SPILL!` | No room | Something is in the way of the results |
| `#CALC!` | Empty result | `FILTER` found nothing |

An error travels. If one cell in `B2:B100` shows `#N/A`, then `=SUM(B2:B100)` shows `#N/A` too. Look for the **first** cell that has it.

## IFERROR and IFNA

- `=IFERROR(formula, value)` replaces **every** error.
- `=IFNA(formula, value)` replaces only `#N/A`.

For lookups, use `IFNA`:

`=IFNA(VLOOKUP(K3,$G$2:$I$9,2,FALSE),"Not in list")`

:::warning Do not put IFERROR around everything
Suppose somebody deletes the price column. With `IFERROR(…,0)` every price is 0, and the total looks fine. Without it, you see `#REF!` and know at once. Hide only the error you **expect**.
:::

## Better: check first

An `IF` in front of the calculation says **why** there is no result:

`=IF(N(C2)=0,"No target",B2/C2)`

`N(C2)` gives the number in the cell, and 0 for text or an empty cell. So 0, an empty cell and "not set" are all caught.

More checks: `ISNUMBER(C2)`, `ISTEXT(C2)`, `ISBLANK(C2)`, `ISERROR(D2)`, and `C2=""`.

## Step by step: target reached?

1. In `D2` type `=B2/C2`, format it as a percentage and fill down. You see 108.3%, `#DIV/0!`, `#VALUE!` and 90.0%.
2. Say in one sentence why rows 3 and 4 show an error.
3. In `E2` type `=IF(N(C2)=0,"No target",B2/C2)` and fill down.
4. In `L2` type `=VLOOKUP(K2,$G$2:$I$9,2,FALSE)`, and in `M2` the version with `IFNA`. Fill both down.

:::answer Check your work
Column E: 108.3%, No target, No target, 90.0%. Column L: Calculator, `#N/A`. Column M: Calculator, Not in list.
:::

## Adding up in spite of errors

`=AGGREGATE(9,6,D2:D5)` adds and skips errors: `9` means sum, and `6` means "ignore errors". Use it only when you know why the errors are there.

## Tools for finding mistakes

On the **Formulas** tab:

- **Trace Precedents** draws arrows from the cells a formula uses.
- **Trace Dependents** shows which formulas use this cell. Look here before you delete something.
- **Error Checking** jumps from error to error.
- **Home → Find & Select → Go To Special → Formulas → Errors** selects all of them at once.

## Where this is used

A controller finds a monthly report in which `IFERROR(…,0)` has hidden missing exchange rates for three months. All sales in dollars were counted as 0. Since then, her team writes "Rate missing" in place of 0, and a cell at the top counts these messages.

## Guided practice

1. Write a formula at the top that counts how many branches have no target.
2. `=A2/B2` gives `#VALUE!`. `A2` shows `1 200`. What is wrong?

:::answer Check your work
1: `=COUNTIF(E2:E5,"No target")` = 2. 2: The space makes it a text. Remove it with `=VALUE(SUBSTITUTE(A2," ",""))`, or correct the entry.
:::

## Independent practice

Improve the order form of lesson 2.9: the product shows "Check code" for an unknown code, and the amount stays empty in that case. The total at the bottom must still work.

:::answer Check your work
Product: `=IFNA(VLOOKUP(J2,$A$2:$E$9,2,FALSE),"Check code")`. Amount: `=IF(L2="Check code","",K2*VLOOKUP(J2,$A$2:$E$9,4,FALSE))`. The total is `=SUM(N2:N5)` = 4,250. `SUM` skips the empty text.
:::

## Common mistakes

- **`IFERROR(…,0)` as a habit.** A 0 looks like a real result.
- **`IFERROR(…,"")` in numbers** that are used later with `+`: text gives `#VALUE!`.
- **Correcting the message and not the cause.**
- **Deleting rows or sheets** without looking at the dependents.

## Key takeaways

- Every error has a meaning. Read it before you remove it.
- `IFNA` for lookups, `IF` with a check for expected gaps, `IFERROR` only when any error may be treated the same.
- Say what is missing, and count how often it happens.

## Homework

Make a sheet that shows each of these errors on purpose: `#DIV/0!`, `#N/A`, `#VALUE!`, `#NAME?`, `#REF!` and `#NUM!`. Next to each, write the cause and a corrected formula. Keep it as your own reference.
--- quiz
Q easy: A lookup does not find the code. Which error do you see?
+ `#N/A`
- `#REF!`
- `#DIV/0!`
- `#NAME?`
> `#N/A` means that the value is not available.
Q easy: Which error comes from a misspelt function name?
+ `#NAME?`
- `#VALUE!`
- `#NUM!`
- `#N/A`
> Excel does not know the name.
Q medium: Why is `IFNA` better than `IFERROR` for a lookup?
+ It hides only "not found" and still shows other problems
- It is faster to type
- It corrects the key
- It works only with numbers
> `IFERROR` would also hide `#REF!` or `#NAME?`.
Q medium: `=SUM(B2:B100)` shows `#N/A`. What does this tell you?
+ At least one cell in the range has this error
- The sum is too large
- The range is empty
- `SUM` is misspelt
> Errors travel into every formula that uses the cell.
Q hard: What is the danger of `=IFERROR(B2*C2,0)` in a price list?
+ A real mistake looks like a valid 0
- The formula becomes too long
- 0 cannot be added up
- It works only once
> The total is wrong, and nobody notices.
Q medium: What does `=IF(N(C2)=0,"No target",B2/C2)` show if `C2` holds the text "not set"?
+ No target
- `#VALUE!`
- 0
- not set
> `N` gives 0 for text, so the test is true.
Q hard: Which tool shows which formulas use a cell, before you delete it?
+ Trace Dependents
- Trace Precedents
- Freeze Panes
- Format Painter
> Precedents feed a formula. Dependents use the cell.
Q medium tf: `#REF!` often appears after a row, column or sheet has been deleted.
+ True
> The formula points to a cell that no longer exists.
=== 2.15 Unit 2 Exam and Practical Assignment
minutes: 120
obj: Show what you have learned in lessons 2.1 to 2.14
obj: Build a payroll that takes every rate from one place
## How this works

1. **Practical assignment** (about 90 minutes): you build a payroll in Excel. Your teacher marks it with the points below.
2. **Unit exam** (about 30 minutes): 24 questions with automatic marking, at the end of this page. You need **80%** to finish the unit, and you can try again.

**Before you start:** finish lessons 2.1 to 2.14.

## Practical assignment: the monthly payroll

:::note The situation
A company with {{pay.n}} employees works out its payroll by hand. You get the staff list with basic pay, days worked and overtime hours, and a sheet with the rates. The owner wants net pay for everybody, the cost of each department, and a small form where he types an employee ID and sees the result.
:::

Download the [employee payroll](/course-files/excel/employee-payroll.xlsx). The rates are examples for practice and not legal advice.

**Tasks**

1. Save the file as `Unit2-Payroll-YourName.xlsx`, and turn the data into a table named `Payroll`.
2. Add these columns. Take every rate from the sheet `Rates`, with `$` or names:
   - Earned Basic = basic pay ÷ days in the month × days worked
   - HRA and DA = earned basic × rate
   - Overtime = basic pay ÷ days ÷ hours × overtime factor × overtime hours
   - Gross = the four together
   - PF = earned basic × rate, and Professional Tax
   - Net Pay = gross − PF − professional tax
3. Add a column `Group`: "Long service" if the person joined before 1 January 2020, otherwise "Regular".
4. On a sheet named `Summary`, show for each department the number of employees, gross pay, net pay and average net pay.
5. On a sheet named `Finder`, show name, department and net pay for the ID in cell `B1`. Show "Unknown ID" if it does not exist.
6. Check that the net pay of all departments adds up to the total of the table.

**Check your numbers**

| What | Result |
|---|---|
| Total gross pay | {{pay.gross}} |
| Total net pay | {{pay.net}} |
| Department with the highest net pay in total | {{pay.top}} |
| Employees with long service | {{pay.long}} |
| Net pay of E1010 | {{pay.e1010}} |

**How it is marked (50 points)**

| What | Points |
|---|---|
| All pay columns are right in every row | 16 |
| No rate is typed inside a formula | 8 |
| `Group` uses the date correctly | 5 |
| Department summary is right and checked | 9 |
| `Finder` works, also with a wrong ID | 8 |
| Clear names, formats and layout | 4 |

Try it on your own first, then compare it with the [payroll solution](/course-files/excel/employee-payroll-solution.xlsx). It holds the pay columns and the summary, but not the tasks 3 and 5.

## A quick check before the exam

Can you do these without looking them up?

- Write `SUMIFS` with two conditions.
- Say when a lookup must be exact and when it may be approximate.
- Take the year out of `HYD-2026-014` as a number.
- Explain why `IFERROR(…,0)` can be dangerous.

If one of them is difficult, go back to lessons 2.3, 2.8, 2.6 or 2.14 first.
--- quiz
Q easy: Which formula is written correctly?
+ `=IF(A2>=60,"Yes","No")`
- `=IF(A2>=60,Yes,No)`
- `=IF(A2=>60,"Yes","No")`
- `=IF A2>=60,"Yes","No"`
> Text needs quotes, the sign is `>=`, and the function needs brackets.
Q medium: `C2` holds `=SUM($B$2:B2)`. What does `C6` add up after filling down?
+ `B2` to `B6`
- `B6` only
- `B2` to `B13`
- `B2` and `B6` only
> The start is locked and the end moves.
Q medium: Which formula adds amounts (F) for the product Pen (B) in the region East (C)?
+ `=SUMIFS(F2:F13,B2:B13,"Pen",C2:C13,"East")`
- `=SUMIF(F2:F13,"Pen","East")`
- `=SUMIFS(B2:B13,"Pen",C2:C13,"East",F2:F13)`
- `=SUM(F2:F13,"Pen","East")`
> First the range to add, then pairs of range and condition.
Q medium: 125 people travel in vans with 12 seats. Which formula gives the number of vans needed?
+ `=ROUNDUP(125/12,0)`
- `=INT(125/12)`
- `=MOD(125,12)`
- `=ROUND(125/12,0)`
> 125 ÷ 12 = 10.42. Ten vans are not enough, so 11 are needed. `INT` and `ROUND` both give 10.
Q easy: Which function counts the cells that meet a condition?
+ `COUNTIF`
- `COUNTA`
- `COUNT`
- `SUMIF`
> `COUNTIF` takes a range and a condition.
Q medium: House prices are 30, 32, 35, 36 and 180 lakh. Which measure describes a normal price best?
+ The median
- The average
- The maximum
- The sum
> One very high price pulls the average up to 62.6. The median is 35.
Q medium: A discount is given if the amount is above 5,000 **or** the customer is a member. Which test is right?
+ `=OR(A2>5000,B2="Yes")`
- `=AND(A2>5000,B2="Yes")`
- `=A2>5000,B2="Yes"`
- `=NOT(A2>5000,B2="Yes")`
> `OR` is true if at least one condition is true.
Q hard: What does `=IF(B2>=90,"A",IF(B2>=75,"B",IF(B2>=60,"C","D")))` show for 75?
+ B
- A
- C
- D
> 75 is not at least 90, but it is at least 75.
Q easy: Which formula cleans `  anil  RAO ` to `Anil Rao`?
+ `=PROPER(TRIM(A2))`
- `=TRIM(UPPER(A2))`
- `=PROPER(LEN(A2))`
- `=LOWER(TRIM(A2))`
> `TRIM` removes the extra spaces, and `PROPER` sets the capitals.
Q medium: `A2` holds `INV-2026-0451`. Which formula gives 2026 as a number?
+ `=VALUE(MID(A2,5,4))`
- `=MID(A2,5,4)`
- `=LEFT(A2,4)`
- `=VALUE(RIGHT(A2,4))`
> `MID` gives a text. `VALUE` turns it into a number.
Q medium: Which formula gives the date three months after `A2`?
+ `=EDATE(A2,3)`
- `=A2+3`
- `=EOMONTH(A2,3)`
- `=MONTH(A2)+3`
> `A2+3` adds three days, and `EOMONTH` goes to the end of the month.
Q medium: How do you turn a time difference in `C2` into hours for a wage?
+ `=C2*24`
- `=C2/24`
- `=C2*60`
- `=HOUR(24)`
> One day is 1, so multiply by 24.
Q easy: Which match do you need for tax bands in a sorted table?
+ Approximate
- Exact
- With wildcards
- None
> The income is usually between two limits.
Q medium: What does `=VLOOKUP("P104",A2:E9,4,FALSE)` return?
+ The value in the 4th column of the table in the row of P104
- The 4th row of the table
- The first four letters of P104
- The value in column 4 of the sheet for every row
> `FALSE` asks for an exact match.
Q hard: Which formula finds a value to the left of the search column in **every** Excel version?
+ `=INDEX(A2:A9,MATCH(G2,B2:B9,0))`
- `=VLOOKUP(G2,A2:B9,1,FALSE)`
- `=XLOOKUP(G2,B2:B9,A2:A9)`
- `=HLOOKUP(G2,A2:B9,1,FALSE)`
> `XLOOKUP` also does it, but not in Excel 2019 and earlier.
Q medium: What is the fourth argument in `=XLOOKUP(G2,A2:A9,B2:B9,"New")` for?
+ It is shown when `G2` is not found
- It is the column name
- It sorts the result
- It replaces empty cells in the list
> It takes the place of `#N/A`.
Q hard: What does `=INDEX(H2:K4,2,3)` return?
+ The cell in the 2nd row and 3rd column of the block, `J3`
- The cell in the 3rd row and 2nd column, `I4`
- The sum of two rows and three columns
- The cell `C2`
> Row first, then column: row 3 of the sheet, column J.
Q medium: What does `=SORT(UNIQUE(A2:A50))` give?
+ A sorted list with each value once
- The number of different values
- The list with all repeats, sorted
- Only values that appear exactly once
> `UNIQUE` keeps one of each value, and `SORT` puts them in order.
Q medium: What happens if a cell in the spill area is not empty?
+ The formula shows `#SPILL!`
- The cell is overwritten
- The result skips the cell
- Excel makes a new sheet
> Clear the cell and the results appear.
Q hard: What does `=MIN(100,MAX(0,A2))` do?
+ It keeps the value between 0 and 100
- It always gives 100
- It gives the smaller of 0 and `A2`
- It adds 100
> `MAX` stops below 0, and `MIN` stops above 100.
Q medium: In which order does Excel work out `=ROUND(SUM(A2:A5)/COUNT(A2:A5),1)`?
+ `SUM` and `COUNT`, then the division, then `ROUND`
- `ROUND`, then `SUM`, then `COUNT`
- The division, then `SUM` and `COUNT`
- From right to left
> Inner functions come first, and the outer one last.
Q hard: Which formula treats a missing key, but still shows a `#REF!` error?
+ `=IFNA(VLOOKUP(G2,A2:E9,2,FALSE),"Missing")`
- `=IFERROR(VLOOKUP(G2,A2:E9,2,FALSE),"Missing")`
- `=VLOOKUP(G2,A2:E9,2,TRUE)`
- `=IF(G2="","Missing",A2)`
> `IFNA` catches only `#N/A`.
Q medium tf: `=AVERAGEIF(B2:B13,"A",C2:C13)` averages the values in column C where column B holds A.
+ True
> First where to look, then the condition, then what to average.
Q medium tf: If you leave out the fourth argument, `VLOOKUP` uses an exact match.
+ False
> It uses an approximate match. Type `FALSE` for codes and names.
