=== 2.1 Choosing the Right Connector
## Two doors to the same data

The sales of a shop chain can often be reached in several ways: as an Excel export, as a CSV file, or directly in the database. All three show the same rows today. In six months only one of them may still refresh without help.

**Before you start:** finish Unit 1. You need Power BI Desktop and [godavari-retail.xlsx](/course-files/power-bi/godavari-retail.xlsx).

@pic cards | Three connectors for the same sales data | Excel export: Quick to start, but somebody must save it again | CSV file: Simple and fast, but without data types | *Database: Always the same place, types included, can filter for you

## What a connector decides

A **connector** is the part of Power Query that speaks the language of one source. It decides four things:

| Question | Excel | CSV | SQL database |
|---|---|---|---|
| Are data types included? | Partly | No, all is text | Yes |
| Can the source filter for you? | No | No | Yes |
| Can readers get live data? | No | No | Yes, with DirectQuery |
| What breaks it? | Renamed sheets, moved files | New separator, new columns | Changed names or rights |

**Rule:** go as close to the original as you may. Every export by hand is a step that somebody forgets.

## Credentials and privacy levels

These two are often mixed up.

- **Credentials** answer: *who are you?* Examples are Anonymous, Windows, Database, Organizational account and API key. They are saved on your computer, not in the PBIX file. A colleague who opens your file must sign in again.
- **Privacy levels** answer: *may data from this source be sent to another source?* This can happen when Power Query combines sources, for example when it sends a list of customer numbers to a second database as a filter.

| Level | Meaning |
|---|---|
| Public | Everybody may see it, for example a public web page |
| Organizational | May be combined with other sources of your organisation, not with public ones |
| Private | Never sent to another source |

:::warning A tempting shortcut
The option **Ignore the Privacy Levels** makes an error message go away. It also allows Power Query to send private values to another source. Use it only for practice data.
:::

## Step by step: check your sources

1. Open your course file. Choose **File** → **Options and settings** → **Data source settings**.
2. Select the Excel file and choose **Edit Permissions**.
3. Read the type of credentials. Set the privacy level to **Organizational**.
4. Choose **Change Source** to see where the path is stored. This is the place to repair a moved file.
5. Open **Transform data** → **Advanced Editor**. The first lines show the connector:

```
let
    Source = Excel.Workbook(File.Contents("C:\Data\godavari-retail.xlsx"), null, true),
    Sales = Source{[Item = "Sales", Kind = "Table"]}[Data]
in
    Sales
```

`Kind = "Table"` reads the Excel table, not the whole sheet. Notes beside the table are then ignored.

## Where this is used

A bank connects to views in its database, never to exports. A small shop starts with a CSV file from its billing software. A college reads fees from Excel on SharePoint, because the office works there.

## Guided practice

The marketing team gets a CSV file by e-mail each Monday. The same data is in the company database. The team asks you to load the CSV file. What do you say?

:::solution
Ask for read access to a view in the database. Then nobody has to save a file, the types are correct, and old weeks cannot get lost. Use the CSV file only as a start while you wait for access, and write down that it is temporary.
:::

## Independent practice

Choose three sources that you know, for example a bank statement, a school register and a weather page. For each one write the connector, the credentials and the privacy level, with one reason.

## Common mistakes

- **Selecting the sheet instead of the table** in Excel. Empty rows and notes come with it.
- **Using your own password for a company report.** The refresh stops when you leave or change it.
- **Setting everything to Public** to be left in peace.

## Key takeaways

- Go as close to the original source as you may.
- Credentials say who you are; privacy levels say where data may go.
- Credentials are not stored in the PBIX file.

## Homework

Read **Assignment 2: Import from three sources**. Choose your three sources now and note the connector for each.
--- quiz
Q easy: What do credentials tell a data source?
+ Who is asking for the data
- How often the data is refreshed
- Which visuals use the data
- How large the table may become
> Credentials identify you. The source then decides what you may read.
Q easy tf: A CSV file stores the data type of every column.
+ False
> A CSV file contains only text. Power Query guesses the types, and you must check them.
Q medium: A colleague opens your PBIX file and is asked to sign in to the database. Why?
+ Credentials are saved on your computer, not in the file
- The file was damaged when it was sent
- The privacy level was set to Organizational
- The database has deleted your account
> Each user needs a sign-in of their own. The file holds only the address of the source.
Q medium: Which privacy level never allows values to be sent to another source?
+ Private
- Public
- Organizational
- Anonymous
> Private data stays isolated. Anonymous is a kind of credentials, not a privacy level.
Q medium: The same table exists as an Excel export and in a database that you may read. Which one do you normally choose?
+ The database, because no export by hand is needed
- The Excel export, because it has more rows
- The Excel export, because it can filter for you
- Both, so that the values can be added together
> An export must be repeated by a person. The database is always in the same place.
Q medium: You load the item with `Kind = "Table"` from an Excel file. What is the advantage?
+ Notes and empty rows outside the table are ignored
- The file no longer has to be refreshed
- The table is sent to the database
- The columns are translated to English
> The Excel table has exact borders. A whole sheet can contain anything.
Q hard: Power Query joins private customer numbers with a public web source, and the privacy check is ignored. What can happen?
+ Customer numbers can be sent to the web source as part of a request
- The web source can delete rows in your customer table
- The customer numbers change their data type to text
- The report can no longer be saved as a PBIX file
> When sources are combined, values of one may be used as a filter in a request to the other.
Q hard: A report was built with the developer's own Windows account. The developer leaves the company. What is the likely result?
+ The refresh fails until other credentials are entered
- The report deletes itself from the workspace
- The refresh continues with an anonymous account
- The model changes from Import to DirectQuery
> The account no longer has access. A service account or shared ownership prevents this.
=== 2.2 Files, Folders and SharePoint
## Twelve files, one query

A branch office saves one file each month. Many people build twelve queries and join them. In January they start again. With the **Folder** connector you build one query, and the thirteenth file loads by itself.

**Before you start:** finish lesson 2.1. You need a text editor such as Notepad.

@pic flow | How Power Query combines the files of a folder | Folder: list of files | *Filter: only the files you want | Sample file: shows the steps | Function: same steps for each file | One table: all rows

## What Combine Files builds

When you choose **Combine & Transform Data**, Power Query creates several helpers:

| Helper | Purpose |
|---|---|
| **Sample File** | One file that serves as an example |
| **Transform Sample File** | The query in which you clean the example |
| **Transform File** | A function made from this query |
| Your main query | Calls the function for every file and puts the rows together |

**Remember:** clean one file in **Transform Sample File**. Clean the combined result in the main query. Header rows belong in the first one, because each file has its own.

## Step by step: a folder with three months

1. Create the folder `C:\Data\Branch`. Save these three files there with Notepad:

```
branch-2025-01.csv          branch-2025-02.csv          branch-2025-03.csv
OrderNo,City,Amount         OrderNo,City,Amount         OrderNo,City,Amount
1,Chennai,4200              3,Delhi,1500                5,Pune,2600
2,Pune,3100                 4,Chennai,900               6,Delhi,700
```

2. **Get data** → **Folder** → choose the folder → **Transform Data** (not Combine yet).
3. You see one row for each file. Now protect the import. Add this filter in the formula bar or in the **Advanced Editor**:

```
let
    Source = Folder.Files("C:\Data\Branch"),
    Wanted = Table.SelectRows(Source, each
        Text.Lower([Extension]) = ".csv"
        and Text.StartsWith([Name], "branch-")
        and [Attributes]?[Hidden]? <> true)
in
    Wanted
```

4. Click the double arrow in the header of the column **Content**, then **OK**.
5. Keep the column **Source.Name**. It tells you from which file a row came.
6. Check the sum of `Amount`. It must be 13,000.
7. Put a text file `notes.txt` into the folder and refresh. The sum must stay the same.

:::tip Take the month from the file name
Choose **Add Column** → **Extract** → **Text Between Delimiters** with `branch-` and `.csv`. You get `2025-01`, even if the file has no date column.
:::

## SharePoint and OneDrive

A path such as `C:\Data` exists only on your computer. The Service cannot open it without a gateway. Files on SharePoint can be reached from the cloud.

- Use **Get data** → **SharePoint folder** and enter only the address of the **site**, for example `https://company.sharepoint.com/sites/Sales`, not the address of a folder.
- Then filter the column **Folder Path**. `SharePoint.Files` lists all files of the site. On a large site this is slow; `SharePoint.Contents` goes from folder to folder and is often faster.

## Where this is used

Monthly bank statements, daily files from machines, attendance lists from ten colleges: whenever the same form arrives again and again.

## Guided practice

In April the branch renames the column `Amount` to `Sales Amount`. The refresh gives no error, but the total of April is empty. Why, and what do you do?

:::solution
The columns are matched by name. The combined table has a column `Amount`, and for April there is no such column, so the value is null. Ask the branch to use the old name. Also add a check: count the rows with an empty `Amount` and show the number on a control page.
:::

## Independent practice

Add a fourth file with one more column, `Discount`, and refresh. Does the new column appear? Find the step in the main query that lists the column names, and write down what you must change.

## Common mistakes

- **No filter on the file type.** One forgotten document stops the whole refresh.
- **Open Excel files.** While a file is open, Excel keeps a hidden helper file beside it. Its name starts with a tilde (~). The filter on `branch-` keeps it out.
- **Cleaning in the wrong query.** Steps for each file belong in **Transform Sample File**.
- **Removing Source.Name.** You then cannot find the file with the wrong row.

## Key takeaways

- One folder, one query: new files load at the next refresh.
- Filter by extension and name before you combine.
- For the Service, SharePoint is better than a path on your computer.

## Homework

Build the folder part of **Assignment 2**: three monthly files and one file of another type that must be ignored.
--- quiz
Q easy: What does the Folder connector show first?
+ One row for each file
- One row for each sales line
- Only the newest file
- The sum of all files
> You first get a list of files with name, extension and content. Combining comes later.
Q easy: Why do you keep the column Source.Name?
+ To see from which file each row came
- To make the refresh faster
- To protect the file with a password
- To sort the visuals by size
> When a value is wrong, the file name leads you to the source of the error.
Q medium: Each monthly file has two title lines above the header. Where do you remove them?
+ In the query Transform Sample File
- In the main query after combining
- In the report with a visual filter
- In the settings of the data source
> The steps in Transform Sample File are applied to each file. After combining, the title lines would be spread over the table.
Q medium: Which filter protects a folder query best against a forgotten Word document?
+ Keep only files with the extension .csv and the expected name
- Remove the last file in the list of files
- Keep only the files that are larger than one megabyte
- Remove all rows with an empty amount after combining
> The filter works before the file is opened, so the document cannot cause an error.
Q medium tf: For the SharePoint folder connector you enter the address of the site, not of the folder.
+ True
> The connector starts at the site. You choose the folder afterwards with a filter on Folder Path.
Q medium: Which address can the Power BI Service normally reach without a gateway?
+ A file on SharePoint Online
- A file on the drive C of your laptop
- A folder on the office server
- A USB stick in your computer
> SharePoint Online is in the cloud. The other places are inside a computer or a local network.
Q hard: One file in a folder has the column `Total` instead of `Amount`. What do you normally see after combining?
+ Empty values in Amount for the rows of this file
- The values of Total added to the next file
- A new query for this file with its own name
- The file is renamed so that the names match
> Columns are matched by name. A missing column gives null, often without any error message.
Q hard: A SharePoint site holds 80,000 files, and your query needs ten of them. The preview is very slow. What helps most?
+ Go to the folder with SharePoint.Contents instead of listing all files
- Save the PBIX file again under a shorter name
- Set the privacy level of the site to Public
- Load all files and hide the unwanted rows in the report
> SharePoint.Files lists the whole site first. SharePoint.Contents opens only the folders on the way.
=== 2.3 Relational Databases and SQL
## Let the strong one do the work

A database server can filter millions of rows in seconds. Your laptop needs much longer, and all rows must first travel through the network. A good import therefore asks a precise question.

**Before you start:** finish lesson 2.1. A little SQL helps. If you have no database, you can install SQL Server Express or Developer edition, which are free of charge, or read along.

@pic steps | Four places where work can be done, best first | *View in the database: tested once, used by many reports | Steps in Power Query that become SQL: easy to read and change | SQL statement in Power BI: possible, but hidden inside one file | Steps on your computer: only for what the database cannot do

## Three ways to connect

| Way | Strong | Weak |
|---|---|---|
| **Table** | Simple | You get all columns, also the unneeded ones |
| **View** | Clear names, one place for the rules, changes do not touch the report | Somebody must create it |
| **Own SQL statement** | Full control | Later steps often run on your computer; hard to find for others |

**Rule:** views first. Ask the database team for one view for each table of your model.

## A view for the sales table

```sql
CREATE VIEW rpt.Sales AS
SELECT  s.LineID,
        s.OrderID,
        CAST(s.OrderDate AS date) AS OrderDate,
        s.CustomerID,
        s.ProductID,
        s.StoreID,
        s.Quantity,
        s.UnitPrice,
        s.Discount,
        s.UnitCost
FROM    dbo.SalesLines AS s
WHERE   s.IsCancelled = 0;
```

The view names every column. If the table gets twenty new columns, your model does not change. The rule "without cancelled orders" stands in one place and is the same for all reports.

## Step by step: connect to SQL Server

1. **Get data** → **SQL Server**.
2. Enter the server and also the **database**. Choose **Import**.
3. Leave **SQL statement** empty for now. Click **OK** and sign in.
4. In the Navigator select the view `rpt.Sales` → **Transform Data**.
5. Filter `OrderDate`: **Date Filters** → **After or Equal** → 1 January 2024.
6. Remove the columns that no visual needs.
7. Right-click on the last step. If **View Native Query** is available, you see the SQL that Power Query has written.

The result in M:

```
let
    Source = Sql.Database("server01", "Godavari"),
    Sales = Source{[Schema = "rpt", Item = "Sales"]}[Data],
    FromStart = Table.SelectRows(Sales, each [OrderDate] >= #date(2024, 1, 1)),
    Needed = Table.RemoveColumns(FromStart, {"LineID"})
in
    Needed
```

## When you need your own SQL

Sometimes only a statement of your own will do. Write it like this, so that later steps can still be sent to the database:

```
let
    Source = Sql.Database("server01", "Godavari"),
    Result = Value.NativeQuery(
        Source,
        "SELECT StoreID, SUM(Quantity) AS Quantity FROM rpt.Sales GROUP BY StoreID",
        null,
        [EnableFolding = true])
in
    Result
```

:::warning Read only
Use an account that can only read. A report never needs the right to change or delete data.
:::

## Where this is used

Shop systems, hospital software and accounting programs nearly always store their data in a relational database. The connector may be SQL Server, PostgreSQL, MySQL or Oracle; the thinking is the same.

## Guided practice

A model imports `dbo.SalesLines` with 60 columns and all years since 2009. The report shows 12 columns and three years. Name the two changes with the largest effect.

:::solution
1. Take only the rows of the last three years. This filter runs in the database, so the old rows never travel.
2. Take only the 12 columns. Columns with many different values, such as time stamps and comments, need the most memory.

Both belong in a view, or in the first steps of the query.
:::

## Independent practice

Write a view `rpt.Products` with product number, name, category and list price. Leave out products that were never on sale (column `IsActive`). Explain in one sentence why this rule should not be in the report.

## Common mistakes

- **Loading everything "just in case".** You can add a column later in one minute.
- **`SELECT *` in a view or statement.** New columns come into the model without a decision.
- **Joining all tables in SQL to one wide table.** The model needs facts and dimensions (Unit 4).

## Key takeaways

- Filter rows and columns as early as possible, best in the database.
- A view is a contract: names and rules stay stable.
- Reports use accounts that can only read.

## Homework

Write down three questions that you would ask a database administrator before you connect a report to a busy database.
--- quiz
Q easy: What is a view in a database?
+ A saved query that can be used like a table
- A screenshot of a table for the documentation
- A copy of the database on your computer
- A visual that shows rows in a report
> A view stores the question, not the rows. Reports read it as if it were a table.
Q easy: Which rights should the account of a report have in the database?
+ Only the right to read
- The right to delete old rows
- The rights of the administrator
- The right to create new tables
> A report only reads. Fewer rights mean less damage if something goes wrong.
Q medium: Why is a view better than an SQL statement inside one PBIX file?
+ Many reports can use the same tested rule
- A view is always stored in memory
- An SQL statement cannot contain a filter
- A view needs no credentials
> The rule stands in one place. When it changes, all reports get the new version.
Q medium: A report needs three years, the table holds sixteen. Where is the best place for this filter?
+ In the database or in a step that is sent to it
- In a slicer on the first page
- In each measure with a condition
- In the filter pane of every visual
> Then the old rows never travel and need no memory in the model.
Q medium: What does the statement `SELECT *` in a view lead to?
+ New columns of the table can reach the model without a decision
- The view returns only the first column of the table
- The database refuses each connection from Power BI
- The rows are sorted by the first column
> The star means all columns. Name the columns that you need instead.
Q medium tf: In a model that needs 12 of 60 columns, the other 48 cost memory and refresh time if you import them.
+ True
> Every imported column is stored in the model. Unneeded columns only make it larger and slower.
Q hard: You use `Value.NativeQuery` with `EnableFolding = true`. What is the purpose of the option?
+ Later steps can be added to your SQL and run in the database
- The statement is translated into DAX before it runs
- The result is stored on your computer for a day
- The statement may now change data in the database
> Without the option, the steps after your statement normally run on your computer.
Q hard: A team joins sales, products, stores and customers in one SQL statement and imports one wide table. What is the main objection?
+ The model loses its dimensions, which filters and measures need
- SQL can join only two tables in one statement
- Power BI cannot import the result of a join
- The database deletes the original tables after a join
> The join works, but a star schema with separate dimensions is clearer, smaller and safer. Unit 4 explains this.
=== 2.4 Web Pages, APIs and JSON
## A web page for people, an API for programs

A web page changes its design, and your import breaks. An **API** (application programming interface) is an address made for programs. It answers with data only, mostly in the format **JSON**.

**Before you start:** finish lesson 2.2. You need the internet. The example uses the open data of the World Bank, which needs no key.

@pic flow | From a request to a table | Request: address and options | JSON: records and lists | *Expand: open the levels | Pages: repeat for each page | Table: with types

## What JSON looks like

```json
{
  "page": 1,
  "pages": 2,
  "orders": [
    { "id": 1, "city": "Pune",  "items": [ { "code": "P01", "qty": 2 } ] },
    { "id": 2, "city": "Delhi", "items": [ { "code": "P07", "qty": 1 }, { "code": "P11", "qty": 3 } ] }
  ]
}
```

| Sign | JSON | In Power Query |
|---|---|---|
| Curly brackets | Object with names and values | **Record** |
| Square brackets | List of values | **List** |

You open JSON level by level: click on a list → **To Table** → expand the records with the double arrow. If you expand `items` with **Expand to New Rows**, order 2 becomes two rows. The grain changes from one row for each order to one row for each item.

## Step by step: the population of India

1. **Get data** → **Web**. Enter `https://api.worldbank.org/v2/country/IND/indicator/SP.POP.TOTL?format=json&per_page=20`.
2. Choose **Anonymous** and connect. You see a list with two entries: a record with information about the pages, and a list with the data.
3. Click on the record. The field `pages` says how many pages there are. You have only received the first one.
4. Open the **Advanced Editor** and replace the text by this query, which reads all pages:

```
let
    GetPage = (page as number) as list =>
        Json.Document(Web.Contents(
            "https://api.worldbank.org",
            [
                RelativePath = "v2/country/IND/indicator/SP.POP.TOTL",
                Query = [format = "json", per_page = "20", page = Text.From(page)]
            ])),
    PageCount = GetPage(1){0}[pages],
    Rows = List.Combine(List.Transform({1..PageCount}, each GetPage(_){1})),
    AsTable = Table.FromList(Rows, Splitter.SplitByNothing(), {"Item"}),
    Opened = Table.ExpandRecordColumn(AsTable, "Item", {"date", "value"}, {"Year", "Population"}),
    Typed = Table.TransformColumnTypes(Opened, { {"Year", Int64.Type}, {"Population", Int64.Type} })
in
    Typed
```

5. Compare the number of rows with the field `total` in the first record. They must be equal.

:::note Why RelativePath and Query?
The Service checks the first part of the address before a refresh. It must be a fixed text. If you build the whole address with `&`, the report may refresh in Desktop but not in the Service.
:::

## Other kinds of pages

APIs count in different ways: page numbers, a number of rows to skip, or a link to the next page in each answer. Read the documentation and look for the words *limit*, *offset* and *next*. For a link to the next page, `List.Generate` repeats the request until no link comes back.

## Where this is used

Exchange rates, weather, public statistics, delivery status, survey tools. For ordinary HTML tables use the same **Web** connector and select the table in the Navigator.

## Guided practice

An API returns 100 orders on each page. Your query loads exactly 100 rows, day after day. The shop says it has about 900 orders. What is wrong, and how would you have noticed it earlier?

:::solution
The query reads only the first page. A total that is exactly the size of one page is suspicious. Compare the row count with the total that the API reports, and read all nine pages.
:::

## Independent practice

Change the query so that it reads the indicator for another country (for example `NPL` for Nepal) and add a column with the country name. Tip: the record contains a field `country`, which is a record itself.

## Common mistakes

- **Writing an API key into the address.** Everybody who opens the file can read it. Use the credential type **Web API** where the connector offers it.
- **Reading web pages without looking at the terms of use.**
- **Expanding a list and then adding up order totals.** The order amount now appears once for each item.

## Key takeaways

- A record has names, a list has positions.
- Always ask: is this the only page?
- Keep the first part of the address fixed and put the rest in `RelativePath` and `Query`.

## Homework

Find the web table for **Assignment 2**. Write down its address, its terms of use and what would break your import.
--- quiz
Q easy: Which value does a JSON object become in Power Query?
+ A record
- A list
- A function
- A parameter
> Curly brackets hold names and values. That is a record in M.
Q easy: What is an API in this lesson?
+ An address that gives data to programs
- A visual that shows web pages
- A password for a web page
- A folder for downloaded files
> An API answers a request with data only, without design.
Q medium: An API returns exactly 50 rows each time, although there should be more. What do you check first?
+ Whether the answer has more pages
- Whether the visual is sorted
- Whether the file is in SharePoint
- Whether the measure uses SUMX
> A round number that never changes is typical for a page limit.
Q medium: An order with three items is expanded to new rows. How many rows does this order have afterwards?
+ Three
- One
- Six
- Nine
> Each item becomes one row. The grain is now the item, not the order.
Q medium tf: It is safe to write a secret API key into the address, because readers of the file cannot see it.
+ False
> Everybody who may open the query can read the address. Store the key as a credential.
Q medium: Why do you put the changing part of an address into `RelativePath` and `Query`?
+ The first part stays fixed, so the Service can check it for the refresh
- The API then sends all pages in one single answer
- The data is stored in the PBIX file without compression
- The request no longer needs an internet connection
> The Service tests the base address. An address that is put together as text often cannot be refreshed there.
Q hard: Each order has a field `orderTotal` and a list of items. You expand the items and add up `orderTotal`. What is the result?
+ Too large, because the total is repeated for each item
- Too small, because only the first item is counted
- Correct, because Power Query removes repeated values
- An error, because lists cannot be expanded
> After expanding, an order with three items shows its total three times. Keep orders and items in separate tables.
Q hard: An API gives a link called `next` in each answer, and no link on the last page. Which M function fits best?
+ List.Generate, which repeats until a condition is no longer true
- Table.Pivot, which turns rows into columns
- Text.Combine, which joins all links to one text
- Table.Distinct, which removes the pages read twice
> You do not know the number of pages in advance, so you repeat the request until the link is missing.
=== 2.5 Query Folding
## The step that made the refresh ten times slower

Two queries give the same table. One needs seconds, the other needs an hour. The difference is often a single step in the wrong place. The word for this is **query folding**.

**Before you start:** finish lesson 2.3.

## What folding means

Power Query tries to translate your steps into the language of the source, for example SQL. If this works, the source does the work and sends only the result. If a step cannot be translated, all rows travel to your computer, and this step **and all steps after it** normally run there.

@pic flow | Folding stops at the first step that cannot be translated | Filter year: runs in the database | Choose columns: runs in the database | *Add index: folding ends | Group: runs on your computer

| Folds normally with a database | Often stops folding |
|---|---|
| Filter rows, choose or remove columns | Add an index column |
| Rename columns, sort | Change text to "Capitalize Each Word" |
| Group by, simple calculations | Own functions, `Table.Buffer` |
| Join two tables of the same database | Join tables of two different sources |

The exact list depends on the connector and changes with new versions. So test it, do not learn it by heart.

Excel and CSV files **never fold**. A file cannot answer a question; it can only be read.

## Step by step: find the place where folding stops

1. Open a query that reads from a database.
2. Right-click on a step in **Applied Steps** → **View Native Query**.
3. If it is available, you see the SQL up to this step: folding works.
4. If it is grey, the step may not fold. Go up step by step until it is available again. The step below is the one to look at.
5. In Power Query Online (dataflows) small signs beside the steps show the same. Check your version.

:::note Grey is a hint, not a proof
Some connectors fold but cannot show their query. The database administrator can see which statements really arrive.
:::

## Order the steps

Slow version: the index comes first, so the filter runs on your computer.

```
let
    Source = Sql.Database("server01", "Godavari"),
    Sales = Source{[Schema = "rpt", Item = "Sales"]}[Data],
    Indexed = Table.AddIndexColumn(Sales, "RowNo", 1, 1),
    ThisYear = Table.SelectRows(Indexed, each [OrderDate] >= #date(2025, 1, 1))
in
    ThisYear
```

Better version: first everything that folds, then the rest.

```
let
    Source = Sql.Database("server01", "Godavari"),
    Sales = Source{[Schema = "rpt", Item = "Sales"]}[Data],
    ThisYear = Table.SelectRows(Sales, each [OrderDate] >= #date(2025, 1, 1)),
    Indexed = Table.AddIndexColumn(ThisYear, "RowNo", 1, 1)
in
    Indexed
```

**Look closely:** the row numbers are different now. In the first version they count all rows, in the second only those of this year. Changing the order is only allowed when the result is still what you need.

## Where this is used

Folding matters most in three cases: large tables, DirectQuery (steps that do not fold are refused there), and incremental refresh in the next lesson.

## Guided practice

A query has these steps: Source → Navigation → Capitalize Each Word on `City` → Filter `Region` = "South" → Remove columns → Group by month. In which order should they stand?

:::solution
Source → Navigation → Filter `Region` → Remove columns → Group by month. Then ask whether `City` is still there. If the grouping does not use the city, the step with capital letters is not needed at all. If it does, put it last. Even better: clean the city names in a view.
:::

## Independent practice

Open the query `Sales` of the course file, which reads from Excel. Try **View Native Query** on three steps and explain the result in two sentences. Then write the order of steps that you would choose if the same table came from SQL Server.

## Common mistakes

- **Changing types first out of habit.** The automatic step **Changed Type** can disturb folding in some sources. Set types late or in the view.
- **`Table.Buffer` "for speed".** It loads the table into memory and ends folding.
- **Testing with 1,000 rows.** In the small preview nearly everything looks fast.

## Key takeaways

- Folding means: the source does the work.
- One step that does not fold also stops the steps after it.
- First filter and remove, then calculate and beautify.

## Homework

Write a checklist of five lines: "Before I load a large table, I check …". Use it in your unit project.
--- quiz
Q easy: What does query folding mean?
+ Power Query translates steps so that the source runs them
- Power Query joins several queries into one single file
- Power Query hides steps that are no longer needed
- Power Query compresses the table before it is loaded
> The source receives, for example, one SQL statement and sends only the result.
Q easy: Which source cannot fold any step?
+ A CSV file
- SQL Server
- PostgreSQL
- Oracle
> A file can only be read. It has no engine that could answer a question.
Q medium: The third of six steps does not fold. Where do steps four to six normally run?
+ On the computer that runs Power Query
- In the database, like the first two steps
- In the browser of the report reader
- In the formula engine of the model
> After the break the rows are already with Power Query, so the rest is done there.
Q medium: You want to filter by date and add an index column. Which order is normally faster with a database?
+ First the filter, then the index
- First the index, then the filter
- Both at the same speed in every case
- Only the index, without a filter
> The filter folds. The index normally does not, so it should come afterwards.
Q medium: How can you check in Power BI Desktop whether a step folds?
+ Right-click on the step and look for View Native Query
- Look at the colour of the column header
- Count the visuals on the report page
- Open the list of relationships in Model view
> If the menu entry is available, you see the statement that is sent to the source.
Q medium tf: If View Native Query is grey, this proves that the step does not fold.
+ False
> It is a strong hint only. Some connectors fold without being able to show the query.
Q hard: You move an index step behind a filter to keep folding. What must you check?
+ Whether the new row numbers still have the meaning you need
- Whether the filter now also deletes rows in the database
- Whether the index is now stored as text
- Whether the columns were sorted by their names
> The index now counts only the filtered rows. The result is faster, but it is not the same.
Q hard: A query joins a SQL table with a small Excel list, and then filters by year. The refresh is slow. What is the best first change?
+ Filter the SQL table by year before the join
- Load the Excel list a second time as a CSV file
- Put Table.Buffer around the SQL table
- Move the filter by year into a slicer
> A join of two sources normally does not fold. If the filter comes first, only the needed rows leave the database.
=== 2.6 Incremental Refresh
## Why load five years again every night?

The sales of 2022 do not change any more. Still, a normal refresh deletes the table and loads all years again. **Incremental refresh** keeps the old part and loads only the last days.

**Before you start:** finish lesson 2.5. You need to know what folding is.

@pic cards | Three parts of a table with incremental refresh | Archive: Old years stay as they are, nothing is loaded | *Refresh period: The last days are loaded again at each refresh | Dropped: Older than the archive, removed automatically

## How it works

You give Power Query two parameters with fixed names: `RangeStart` and `RangeEnd`. You filter the table with them. The Service then cuts the table into **partitions**, for example one for each old year and one for each new day. At each refresh it fills in the two parameters and loads only the partitions that need it.

| Decision | Question to ask |
|---|---|
| Archive: how many years? | How far back do the readers really look? |
| Refresh: how many days? | How late can a row still be changed? |
| Only complete days? | Would half a day confuse the readers? |

## Step by step

Use a copy of your course file for this practice.

1. **Transform data** → **Manage Parameters** → **New Parameter**. Name `RangeStart`, type **Date/Time**, value 1 January 2025, 00:00.
2. Create `RangeEnd` in the same way with the value 1 February 2025, 00:00. Upper and lower case matter.
3. In the query `Sales` change the type of `OrderDate` to **Date/Time**. It must be the same type as the parameters.
4. Filter the column: **Date/Time Filters** → **Custom Filter**: is after or equal to `RangeStart` **and** is before `RangeEnd`. The step looks like this:

```
InRange = Table.SelectRows(ChangedType, each
    [OrderDate] >= RangeStart and [OrderDate] < RangeEnd)
```

5. **Close & Apply**. In Desktop you now see only January 2025. This is intended: you develop with little data.
6. Right-click on the table `Sales` → **Incremental refresh**. Set: archive data starting **5 years** before the refresh date, refresh data starting **10 days** before it.
7. Read the message about folding. Our Excel source cannot fold, so the window warns you. With a file the whole file would be read for every partition.
8. After publishing, the first refresh in the Service loads everything. Later refreshes load only the last 10 days.

:::warning Only one equals sign
Use `>=` for the start and `<` for the end. With `<=` a row at exactly midnight belongs to two partitions and is counted twice.
:::

## How many days?

Take the longest delay that really happens, and add a little. If returns are booked up to 7 days later, 10 days is a good choice. Changes in older rows are not seen until you refresh these partitions as well.

## Rules to know

- The parameters must be of type Date/Time. If the table has a number such as `20250131`, change the **parameter** into a number inside the filter, not the column. Then the filter still folds.
- After the first refresh in the Service, the PBIX file can no longer be downloaded from there. Keep your own copy.
- Import tables with incremental refresh also work with a Pro licence. Getting the newest rows in real time needs Premium, Premium Per User or Fabric capacity. Check the current rules before you plan.

## Where this is used

Ticket sales of a bus company, meter readings of a power supplier, bank transactions: tables that grow each day and whose old rows do not change. A table with 50,000 rows does not need it.

## Guided practice

A table holds 36.5 million rows for five years (1,825 days). Rows can change for 10 days. About how many rows does a refresh load with and without incremental refresh?

:::solution
Without: all 36,500,000 rows.
With: 36,500,000 / 1,825 = 20,000 rows a day, times 10 days = about 200,000 rows. That is about 0.5 percent of the table.
:::

## Independent practice

A clinic books laboratory results. Most arrive on the same day, some after up to 21 days. Managers compare the current year with the two years before. Choose archive and refresh period and give a reason for both.

## Common mistakes

- **Using a source that cannot filter.** Without folding, each partition reads everything.
- **Filtering by a "last changed" date.** A changed row would move to another partition and could appear twice. Filter by a date that never changes, such as the order date.
- **Publishing the file again each week.** This replaces the model, and the first long refresh starts again.

## Key takeaways

- `RangeStart` and `RangeEnd` are Date/Time parameters with exactly these names.
- Start with `>=`, end with `<`.
- The refresh period follows from the question: how late can a row change?

## Homework

Finish **Assignment 2** and hand it in. Add two sentences: would incremental refresh help for one of your three sources? Why or why not?
--- quiz
Q easy: What does incremental refresh load again at each run?
+ Only the last period that you have chosen
- All rows since the first day
- Only the tables without relationships
- Only the visuals of the first page
> The old partitions stay. Only the refresh period is loaded again.
Q easy: Which two parameters does incremental refresh need?
+ RangeStart and RangeEnd
- StartDate and EndDate
- FirstRow and LastRow
- FromDay and ToDay
> The names are fixed, and upper and lower case matter.
Q medium: Why does the filter use `>=` at the start but `<` at the end?
+ So that a row on the border belongs to one partition only
- So that the filter also works with text columns
- So that the newest day is never loaded
- So that the parameters can have the type Date
> With an equals sign on both sides, a row at midnight would be loaded twice.
Q medium: Orders can still change for up to 14 days. Which refresh period fits?
+ About 16 days
- 1 day
- 7 days
- 5 years
> The period must cover the longest normal delay with a little reserve. Five years would load everything again.
Q medium tf: After you set up incremental refresh, Power BI Desktop still loads all years into your file.
+ False
> Desktop loads only the range between the two parameter values. The Service loads the rest.
Q medium: Which type must both parameters have?
+ Date/Time
- Text
- Whole number
- True/False
> The Service fills in date and time values, so the parameters must have this type.
Q hard: The source is a large CSV file. What happens with incremental refresh?
+ The file is read again for each partition, so little is gained
- The file is cut into smaller files automatically
- The old rows are deleted from the file after loading
- The file is changed into a database during the refresh
> A file cannot fold. The filter works only after the whole file has been read.
Q hard: A table is filtered by the column `LastChanged` instead of `OrderDate`. An order of March is changed in May. What can happen?
+ The order appears in both months, March and May
- The order is removed from the source database
- The order is loaded with an empty amount
- The order moves to March in both partitions
> The row now falls into the May partition, but the old March partition is not refreshed and keeps its copy.
