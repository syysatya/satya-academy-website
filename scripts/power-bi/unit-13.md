=== 13.1 Workspaces and Apps
## Where does a report live after your computer?

Sending a .pbix file by e-mail creates ten copies, and after a week nobody knows which one is right. In the **Power BI service** (app.powerbi.com) there is one report for everybody. Two places matter: the **workspace**, where the team works, and the **app**, which the readers see.

**Before you start:** you need a work or school account for the practical steps. Without one, follow your teacher's demonstration and take notes.

@pic flow | The way of a report from the author to the reader | Power BI Desktop: you build the file | Workspace: the team tests and changes | *App: the finished package | Readers: open it in the browser or on the phone

## Workshop and shop window

| | Workspace | App |
|---|---|---|
| For | Authors | Readers |
| Shows | Everything, also drafts | Only what you have chosen |
| Changes | Visible at once | Report changes after **Update app** |
| Right | By role | By audience |

**My workspace** is private. Use it for tests only: if you leave the company, nobody can look after the reports there.

## Four roles

Each role includes the rights of the roles below it:

| Role | May do | Typical person |
|---|---|---|
| **Admin** | Delete the workspace, manage all roles | Two people of the team |
| **Member** | Publish the app, add people with the same or lower role | Lead developer |
| **Contributor** | Create, change and delete content | Developer |
| **Viewer** | Read | Tester |

Give the lowest role that is enough. Readers normally need **no** role: they get the app. Better than single names are **security groups**: a new employee joins the group and sees the right reports at once.

:::warning Row-level security and roles
Rules for rows work only for people with the role Viewer or for readers of the app. Contributors, members and admins see all rows. You will learn this in unit 14.
:::

## How many workspaces?

One for each subject and team, for example `Sales`, `Finance`, `HR`. Large teams add test and production: `Sales [Test]` and `Sales`. Not one for each report, and not one for the whole company.

## Step by step

1. Open app.powerbi.com → **Workspaces** → **New workspace**.
2. Name: `Godavari Sales`. Add a description and a contact person. **Apply**.
3. In the workspace choose **Manage access** → **Add people or groups** → role **Viewer** for a test person.
4. Publish a report into it (lesson 13.2).
5. Choose **Create app**. Tab **Setup**: name, description, a colour.
6. Tab **Content**: add the reports in the order in which people should read them. Leave out tests.
7. Tab **Audience**: make one group `Managers` and one `Stores`. Hide with the eye symbol what a group should not see.
8. **Publish app** → copy the link and open it as the test person.

Hiding a page for an audience tidies the menu. It does not replace security in the data. To share with others, you and the readers normally need a Pro licence; lesson 13.6 explains the exceptions.

## Where this is used

Nearly every company with Power BI works this way: developers in workspaces, hundreds of readers in a few apps.

## Guided practice

A chain has 3 developers, 1 team leader, 2 testers and 200 store staff. Who gets what?

:::solution
Developers: Contributor. Team leader: Admin, and a second admin as a reserve. Testers: Viewer. The 200 store staff get no role but the app, through a security group. So nobody of them can change or delete a report by accident.
:::

## Independent practice

Draw the workspaces, roles and apps for a college with the subjects admissions, examinations and finance. The head of the college wants to read everything.

## Common mistakes

- **Making every reader a Member.** Then everybody can change reports and give rights to others.
- **Only one admin.** During the holidays nobody can help.
- **Forgetting "Update app".** You see the new page, your readers do not.

## Key takeaways

- Workspace for building, app for reading.
- Lowest role that is enough, groups instead of names.
- Hiding is not security.

## Homework

Write a one-page plan of workspaces and roles for Godavari Retail. You will use it in **Unit project 5**.
--- quiz
Q easy: What is an app in the Power BI service?
+ A published package of reports for readers
- A program for writing DAX measures
- A copy of the data on each phone
- A private place for your own tests
> The team works in the workspace, and the readers use the app.
Q easy: Which role is enough for a person who only reads and tests?
+ Viewer
- Contributor
- Member
- Admin
> A viewer can read, but not change.
Q medium: You added a page in the workspace, but the readers of the app do not see it. Why?
+ The app was not updated yet
- The readers need the role Admin
- The data must be refreshed twice
- New pages are only for the phone
> Report changes reach the readers after Update app.
Q medium: Why should rights be given to groups and not to single people?
+ New employees get the right access when they join the group
- Groups can see more rows than single people can see
- Reports open faster when a group is used
- Groups do not need any licence for Power BI
> You maintain one list of people instead of many.
Q medium: Which role is enough to change reports, but not to manage the access of others?
+ Contributor
- Viewer
- Member
- Admin
> Contributors work on the content. Members can add people.
Q medium tf: Hiding a report for one audience of an app is enough to protect secret data.
+ False
> It only tidies the menu. Secret data needs rights or security in the model.
Q hard: A person with the role Contributor sees all regions, although a row-level security rule allows only North. Why?
+ The rule does not apply to people who can edit the model
- The rule works only if the person uses a phone
- The app was published before the rule was written
- Contributors must first refresh the model on their own
> Rules limit viewers and app readers. Editors see all data.
Q hard: An analyst kept the official sales report in "My workspace" and has now left the company. What was the mistake?
+ Official content belongs in a shared workspace with more than one admin
- Official content belongs in an e-mail with the file as an attachment
- The report should have been made without a semantic model
- The analyst should have shared the password with the team
> A personal place depends on one person. A team needs shared ownership.
=== 13.2 Publishing and Scheduled Refresh
## The report that showed yesterday's truth

With import, a published report holds a copy of the data. If nobody renews it, the report becomes older each day, and looks as good as on the first day. A **scheduled refresh** loads the data again at fixed times. And you must learn about it when it fails.

**Before you start:** finish lesson 13.1. Repeat storage modes in lesson 1.3.

@pic steps | What happens from publishing to a watched refresh | Publish: report and semantic model go to the workspace | Credentials: the service needs its own sign-in to the source | *Schedule: days, times and time zone | Watch: refresh history and a message when it fails

## What is published?

**Publish** creates two items: the **semantic model** (tables, relationships, measures) and the **report** (pages). Several reports can use one model. If you publish a file with the same name again, both are replaced.

Your passwords are **not** in the file. So the service asks for credentials once more.

## Limits that you should know

| | Shared capacity (Pro) | Premium Per User, Premium or Fabric capacity |
|---|---|---|
| Scheduled refreshes a day | 8 | 48 |
| Longest time for one refresh | 2 hours | 5 hours |

Limits can change; compare them with Microsoft Learn. Two more facts are useful: after repeated failures the service switches the schedule off, and if nobody opens a report of the model for two months, the refresh is paused.

## Show the age of the data

Readers should see when the data was loaded. This Power Query table stores the time in Indian time:

```
let
    Now = DateTimeZone.SwitchZone ( DateTimeZone.UtcNow (), 5, 30 ),
    Result = #table (
        type table [LoadedAt = datetime],
        { { DateTimeZone.RemoveZone ( Now ) } }
    )
in
    Result
```

Name the query `Refresh`. Then write a measure for a card:

```
Data As Of =
"Data as of " & FORMAT ( MAX ( Refresh[LoadedAt] ), "dd mmm yyyy, hh:nn" )
```

:::note The service works in UTC
`TODAY ()` and `NOW ()` use the clock of the service, which is UTC. At 4:00 in the morning in India, `TODAY ()` still gives yesterday. In Power BI Desktop you do not notice this.
:::

## Step by step

1. Save the file. **Home** → **Publish** → choose the workspace.
2. Open the workspace. Point at the **semantic model** → **Schedule refresh** (the sign with the clock), or **…** → **Settings**.
3. **Data source credentials** → **Edit credentials** → sign in. For files on your own computer you see that a gateway is missing (lesson 13.3).
4. Open **Refresh**. Set the time zone to India, switch the schedule on and add a time, for example 6:30.
5. Enter a second person under the contacts for failure messages.
6. Click **Refresh now** at the semantic model. Do not wait until tomorrow to see whether it works.
7. Open **Refresh history**. Read start, end and, if it failed, the message.

Plan the time **after** the source is ready. If the accounting system finishes at 6:00, a refresh at 5:30 loads the numbers of the day before.

## Where this is used

Morning reports for stores, daily stock lists, weekly numbers of a hospital. The question "How fresh is this number?" comes in nearly every meeting.

## Guided practice

A refresh ran well for months. On Monday it fails with a message about credentials. On Friday the analyst had changed his company password. What happened, and how do you prevent it?

:::solution
The service had saved his old sign-in. Enter the new one under **Data source credentials** and start a refresh. For the future use a technical account that the IT department looks after, so that the report does not depend on the password of one person.
:::

## Independent practice

A shop closes at 21:00. The till system sends its data at 23:00, the manager reads the report at 7:30. The refresh takes 20 minutes. Write a schedule with a second run as a reserve, and give your reasons.

## Common mistakes

- **Failure messages to one person only.** During the holidays nobody reads them.
- **A schedule every 30 minutes "to be safe"**, although the source changes once a day.
- **No date on the page.** Then old numbers look like new ones.

## Key takeaways

- Publishing sends model and report, but no passwords.
- Refresh after the source is ready.
- Show the age of the data and watch the history.

## Homework

Start **Assignment 13: Publish and refresh**. Write the first half of the handover page.
--- quiz
Q easy: Which two items are created when you publish a file with data?
+ A semantic model and a report
- A dashboard and an app
- A gateway and a workspace
- A dataflow and a phone page
> Tables and measures are in the model, pages are in the report.
Q easy: Why does the service ask for credentials after publishing?
+ Passwords are not stored in the published file
- The password in the file is always too short
- Every reader must sign in to the data source
- The report has too many pages for the service
> The service needs its own sign-in for the refresh.
Q medium: How many scheduled refreshes a day does a model on shared capacity (Pro) allow?
+ 8
- 1
- 24
- 48
> 48 are possible on Premium Per User, Premium or Fabric capacity.
Q medium: The source is ready at 6:00, people read at 8:00, and the refresh takes 20 minutes. Which time fits?
+ 6:30
- 5:45
- 7:55
- 23:00
> It starts after the source is ready and leaves time for a second try.
Q medium tf: In the Power BI service, `TODAY ()` always uses the time zone of the reader.
+ False
> It uses UTC. In the early morning in India it still gives the day before.
Q medium: Where do you first look when a scheduled refresh has failed?
+ In the refresh history of the semantic model
- In the format pane of the report
- In the audience settings of the app
- In the Performance Analyzer of the page
> The history shows time and error message.
Q hard: Nobody has opened a report for ten weeks. Now its data is old, and there was no error in the source. What is the likely reason?
+ The schedule was paused because nobody used the model
- The measures of the model were deleted by the service
- The report was changed into a DirectQuery report
- The workspace was turned into a private workspace
> After two months without use the service pauses the refresh.
Q hard: After a change of password by one analyst, three reports stop refreshing. What is the best long-term solution?
+ Use a technical account for the data source and name two contacts
- Ask the analyst never to change the password again in the future
- Publish the three files again by hand on each working day
- Write the password into a hidden table of each of the models
> A company report should not depend on one person's account.
=== 13.3 Gateways
## Why can the cloud not see your database?

The Power BI service runs in Microsoft's data centres. Your company database stands behind a firewall, which keeps strangers out, and the service too. A **gateway** is a program inside the company network that carries questions and data between both.

**Before you start:** finish lesson 13.2. You know what a refresh is.

@pic flow | The path of a refresh through a gateway | Power BI service: needs new data | Gateway: fetches the request from the cloud | *Source in the office: SQL Server or file share | Gateway again: sends the result encrypted

## Do I need one?

Ask: **can a computer outside the company reach the source over the internet?**

| Source | Gateway? |
|---|---|
| Excel file in SharePoint or OneDrive | No |
| Azure SQL Database with public access | No |
| Public website or web service | Normally no |
| SQL Server in the office | Yes |
| Folder `D:\Sales` on your computer | Yes |
| Database in a closed cloud network | Yes, or a virtual network gateway |

If one model uses a cloud source and an office source together, a gateway is still needed for the office source.

The gateway opens the connection from the **inside to the outside**. So the company does not have to open a door in its firewall for visitors.

## Three kinds

| | Standard | Personal mode | Virtual network |
|---|---|---|---|
| For | Teams, many sources | One person | Sources in an Azure network |
| DirectQuery | Yes | No, import only | Yes |
| Installed on | A server in the office | Your own computer | Managed by Microsoft, needs capacity |
| Use it | Nearly always | Only for tests | With closed cloud networks |

For important reports, install the standard gateway on two servers as a **cluster**. If one server stops, the other continues.

## Where should it run?

- On a server that is **always on**. A laptop sleeps at night, exactly when the refresh runs.
- **Near the source** in the network, because the data travels this way.
- With enough memory: Power Query steps that do not fold run on the gateway machine (lesson 2.5).
- Updated regularly. New versions appear about every month, and old ones lose support.

## Step by step

If you have no server, read the steps and do 1, 5 and 6 with your teacher.

1. Power BI service → **Settings** (wheel) → **Manage connections and gateways**. See which gateways exist.
2. On the server: download the standard gateway from the official Microsoft page and install it.
3. Sign in with a work account, give a clear name such as `GW-Vijayawada-1`, and save the **recovery key** in the password safe of the company.
4. Add a second administrator to the gateway.
5. **New connection** → gateway, type **SQL Server**, server and database name, sign-in. The names must be written exactly as in Power Query.
6. Semantic model → **Settings** → **Gateway and cloud connections** → choose the connection → **Apply**.
7. **Refresh now** and read the history.

A parameter makes the source easy to change later:

```
let
    Source = Sql.Database ( ServerName, DatabaseName ),
    Sales = Source{[Schema = "dbo", Item = "Sales"]}[Data]
in
    Sales
```

`ServerName` and `DatabaseName` are text parameters. You will need them again for deployment.

## Where this is used

Factories, hospitals and banks keep many databases in their own buildings. In such companies the gateway is often the reason when all reports fail on the same morning.

## Guided practice

A small company keeps its monthly Excel files on the laptop of the owner. The refresh fails twice a week. Give a cheap solution.

:::solution
Move the files to SharePoint or OneDrive for work and change the source in Power Query to this address. Then no gateway is needed, and the laptop may sleep. A server only for a few Excel files would be too much.
:::

## Independent practice

Decide for each source whether a gateway is needed, and which kind: Google Sheets that are published on the web, Oracle database in a hospital, SharePoint list, CSV files on an office server.

## Common mistakes

- **Gateway on a laptop.** It works in the test and fails at night.
- **Lost recovery key.** Without it you cannot move the gateway to a new server.
- **Different spelling.** `SQL01` in Power Query and `sql01.company.local` in the connection do not match.

## Key takeaways

- A gateway is needed when the internet cannot reach the source.
- Standard mode on a server that is always on.
- Two servers and two administrators for important reports.

## Homework

Write the gateway decision for **Assignment 13: Publish and refresh**: needed or not, which kind, and why.
--- quiz
Q easy: What does a gateway do?
+ It connects the service with sources inside a company network
- It makes the report pages look right on a phone
- It stores all the reports of the company as a backup
- It translates DAX measures into the M language
> It carries requests and data between cloud and office.
Q easy: Which source normally needs no gateway?
+ An Excel file in SharePoint Online
- A SQL Server in the office
- A folder on your own computer
- A CSV file on an office server
> SharePoint Online is already in the cloud.
Q medium: Why is a laptop a bad place for a gateway?
+ It is often off when the refresh runs
- It cannot be connected to the internet
- It can store only one Excel file
- It has no licence for Power Query
> A gateway must be on at the time of every refresh.
Q medium: A team needs DirectQuery to a SQL Server in the office. Which gateway fits?
+ The standard gateway
- The gateway in personal mode
- No gateway, only a schedule
- A second workspace
> Personal mode supports only import and one person.
Q medium tf: For a gateway, the company must open its firewall for connections from outside.
+ False
> The gateway itself opens the connection from the inside to the outside.
Q medium: What is the recovery key for?
+ To move or restore the gateway on another machine
- To sign in to the Power BI service as a reader
- To open a protected Excel file in a query
- To unlock the filters of a published report
> Without the key you must set the gateway up again.
Q hard: One model reads an Azure SQL database with public access and a file on an office server. What is needed?
+ A gateway for the office file
- No gateway, because one source is in the cloud
- Two gateways for each of the two sources
- A personal gateway for every reader
> One source behind the firewall is enough to need a gateway.
Q hard: Twenty reports with different office sources fail on the same morning. What do you check first?
+ Whether the gateway server is running
- Whether all twenty reports have a DAX error
- Whether the theme of the reports was changed
- Whether the readers have the newest browser
> The gateway is the part that they have in common.
=== 13.4 Deployment Pipelines and Git
## Never repair a running report

It is Friday at 16:00, and you "quickly" change a measure in the report that 300 people use. At 16:05 all totals are wrong. Software teams solved this long ago: they work on a **copy**, test it, and only then move it. They also keep every older version.

**Before you start:** finish lessons 13.1 to 13.3. Deployment pipelines and Git need a workspace on Premium Per User, Premium or Fabric capacity.

@pic flow | The three stages of a deployment pipeline | Development: you change and try | *Test: others check with real amounts of data | Production: the readers use it

## The pipeline

A **deployment pipeline** connects workspaces, normally three. **Deploy** copies the content to the next stage.

| Is copied | Is not copied |
|---|---|
| Report pages | The data itself |
| Tables, relationships, measures | Roles in the workspace |
| Settings of the content | The published app |

So after the first deployment you must **refresh** the model in the new stage, and after each one you **update the app** in production.

**Deployment rules** change the source: development reads a small test database, production reads the real one. This is the reason for the parameters in lesson 13.3.

| Stage | ServerName | DatabaseName |
|---|---|---|
| Development | sql-test | SalesSmall |
| Production | sql-main | Sales |

## Git keeps the history

A .pbix file is one closed package. You cannot see what was changed. If you save as a **Power BI project (.pbip)**, you get folders with text files. A measure then looks like this in the format TMDL:

```
measure 'Total Sales' =
        SUMX (
            Sales,
            Sales[Quantity] * Sales[UnitPrice] * ( 1 - Sales[Discount] )
        )
    formatString: #,0
```

**Git** stores each version of such files: who changed what, when and why. Four words are enough to begin:

| Word | Meaning |
|---|---|
| Repository | The folder with its whole history |
| Commit | A saved step with a message |
| Branch | A side line for your change |
| Pull request | "Please check my change before it goes into the main line" |

A Fabric workspace can be connected with a repository in Azure DevOps or GitHub.

:::note Which one do I need?
Git answers "What was changed, and how do I go back?". A pipeline answers "How does the tested version reach the readers?". Large teams use both. Small teams start with two workspaces and careful file names.
:::

## Step by step

1. Service → **Workspaces** → **Deployment pipelines** → **New pipeline**. Name: `Sales`. Keep the three stages.
2. Assign the workspace `Godavari Sales [Dev]` to the first stage.
3. Choose the content → **Deploy** to the test stage. Power BI can create the next workspace for you.
4. In the test stage open **Deployment rules** for the semantic model and set the two parameters.
5. Refresh the model in the test stage and check three numbers.
6. Deploy to production, refresh, update the app.
7. For Git without a capacity: **File** → **Save as** → type **Power BI project files (*.pbip)**. Older versions must first switch this on under **Options** → **Preview features**.
8. Open the folder in Visual Studio Code, change nothing, and look for your measure `Total Sales`. Then store the folder in a repository.

Names in the menus change from time to time. Check your version.

## Where this is used

In advertisements for BI developers, "Git" and "deployment pipelines" appear more and more often. Banks and insurance companies even require that a second person checks each change.

## Guided practice

After a deployment to production the report shows correct pages but empty visuals. What was forgotten?

:::solution
The refresh. The pipeline copies the structure, not the data. Start a refresh in production. If it fails, check the deployment rule for the source and the credentials of this stage.
:::

## Independent practice

Write a plan for a team of two without a capacity: two workspaces, file names, who checks, and how to go back to the version of last week.

## Common mistakes

- **Testing with the readers.** They lose trust faster than you can repair.
- **Production reads the test database.** The rule was forgotten, and the numbers look possible but are wrong.
- **Commit messages like "new".** Write what and why: "Exclude cancelled orders from sales".

## Key takeaways

- Change, test, deploy: three places.
- Structure is copied, data is not.
- Text files make changes visible.

## Homework

Write the deployment plan for **Unit project 5: Ready for the company**.
--- quiz
Q easy: What is the usual order of the three stages?
+ Development, test, production
- Production, test, development
- Test, production, development
- Development, production, test
> You change first, then others check, and then the readers use it.
Q easy tf: A deployment pipeline copies the data of a semantic model to the next stage.
+ False
> It copies the structure. The new stage needs its own refresh.
Q medium: What are deployment rules used for?
+ To use another data source in each stage
- To hide pages from certain readers
- To set the colours of the report
- To limit the number of daily refreshes
> Development can read test data and production the real data.
Q medium: Why is the .pbip format better for Git than .pbix?
+ It stores the content as text files that can be compared
- It makes the data smaller than any other format
- It can be opened without Power BI by every reader
- It contains the passwords for all three stages
> In text files you see exactly which line has changed.
Q medium: What is a pull request?
+ A request to check a change before it joins the main line
- A request to load the newest data from the source
- A command that deletes all old versions of a file
- A message that the refresh in production has failed
> A second person reads the change first.
Q medium: What must happen in production so that app readers see the new report page?
+ The app must be updated after the deployment
- The readers must install Power BI Desktop
- The gateway must be installed once more
- The repository must be deleted and created again
> The pipeline does not publish the app for you.
Q hard: After a deployment, production shows plausible but much too small sales. The refresh was successful. What do you check first?
+ Whether the production model still reads the test database
- Whether the readers have set the wrong screen size
- Whether the report has lost its theme and its fonts
- Whether the schedule contains too many refreshes
> A missing deployment rule gives correct-looking numbers from the small test data.
Q hard: A team has no capacity but wants to avoid mistakes in live reports. What is the best start?
+ A test and a live workspace, project files in Git, and a second person who checks
- One workspace for all, and changes only on Friday afternoon after work
- All readers get the .pbix file and choose the best version themselves
- No changes at all after the first publication of a report
> The idea of stages and history works without the automatic pipeline too.
=== 13.5 Subscriptions, Alerts and Automation
## The report comes to the reader

Many people do not open a report each morning. They want to be told when it matters. Power BI offers three ways: a picture of the report on a **schedule**, a message when a **limit** is passed, and a **flow** that does something by itself.

**Before you start:** finish lessons 12.1 and 13.2. You need one KPI with a limit for action.

@pic cards | Three ways to inform a reader | Subscription: every Monday at 8:00, always | *Alert: only when a limit is passed | Flow: when it happens, do the next step

## Which one fits?

| | Subscription | Alert | Flow |
|---|---|---|---|
| Starts | At a fixed time | When a value passes a limit | By an event, a button or a time |
| Sends | Picture and link, or a file | A message | Whatever you build |
| Tool | Power BI service | Alert in the service, Fabric Activator | Power Automate |
| Example | Weekly report for the board | Stock below the minimum | Create a task for the buyer |

An important difference: a subscription comes also when all is well. After four weeks many people no longer open it. An alert comes seldom, so it is read.

## A good limit

A limit that is passed every day is noise. One that is never passed is useless. Look at the past first: how often would the alert have come last year?

This measure is made for an alert. It is 1 if action is needed and otherwise 0:

```
Alert North =
VAR Reached =
    CALCULATE ( [Target Reached], Stores[Region] = "North" )
RETURN
    IF ( NOT ISBLANK ( Reached ) && Reached < 0.9, 1, 0 )
```

For the whole year 2025, North reached {{ach_north}}. So the value is 1, and somebody should act.

:::note Alerts follow the data
With import, a value changes only at a refresh. An alert on a model that is refreshed once a day can come once a day at most. For minutes you need DirectQuery or a real-time solution.
:::

## Step by step: subscription

1. Open the report in the service and set the filters as the reader needs them.
2. Choose **Subscribe to report** → **Create a subscription**.
3. Enter the readers, a subject and a short text: what should they look at?
4. Set the days, the time and the time zone. Or choose **After data refresh**, so that nobody gets old numbers.
5. Send a test to yourself first.

## Step by step: alert and flow

1. **Alert on a report:** in a workspace with Fabric capacity open the report in editing view. At the visual choose **…** → **Add alert**, set the condition (for example "becomes greater than 0") and the way: e-mail or Teams.
2. **Alert on a dashboard:** pin a card, KPI or gauge to a dashboard. At the tile choose **…** → **Manage alerts** → **Add alert rule**. Alert rules of a dashboard are personal: only you get the message.
3. **Flow:** open Power Automate → **Create** → **Automated cloud flow** → search "Power BI" → trigger for a data-driven alert. Add the step "Create a task" in Planner or "Post a message" in Teams.
4. Test it with a limit that is surely passed. Then set the real limit.

Names and conditions of these functions change. Check your version, and ask your administrator if a button is missing.

## Where this is used

Stock warnings, budget limits, temperatures in cold stores, daily reports for store managers without a computer.

## Guided practice

A manager wants an e-mail for every order above ₹50,000. There are about 40 a day. What do you suggest?

:::solution
40 e-mails a day are deleted without reading. Ask what he does with the message. If he wants to call the customers, one list each morning is better: a subscription to a page with the large orders of the day before. Keep the alert for rare cases, for example orders above ₹2,00,000.
:::

## Independent practice

For a hospital, plan one subscription, one alert and one flow. Write for each: who gets it, when it starts, and what the person does then.

## Common mistakes

- **Alerts to everybody.** Each person thinks that somebody else will act.
- **Forgotten subscriptions.** People have changed jobs and still get internal numbers. Check the list twice a year.
- **Personal data in an e-mail.** A picture in a mailbox is no longer protected by the rights in the report.

## Key takeaways

- Schedule for routine, alert for exceptions, flow for the next step.
- Test a limit with old data.
- Every message needs one person who acts.

## Homework

Solve the lab challenge **Did the regions reach their targets?** and write an alert rule for it.
--- quiz
Q easy: What starts a subscription?
+ A fixed time or a data refresh
- A limit that was passed
- A click on a bar in a chart
- A new version of Power BI Desktop
> It is sent by plan, also when nothing special has happened.
Q easy: A message should come only when stock falls below the minimum. What fits?
+ An alert
- A weekly subscription
- A new workspace
- A second report page
> An alert watches a limit.
Q medium: Why do people stop reading messages that come every day?
+ Most of them need no action
- They are too short to understand
- They contain a link to the report
- They arrive at the same time of day
> Only exceptions keep their effect.
Q medium: A model with import is refreshed once a day. How often can an alert react at most?
+ Once a day
- Every minute
- Every hour
- At each click
> Without new data the value does not change.
Q medium: What can a flow in Power Automate do that a subscription cannot?
+ Create a task in another program
- Send a report on Monday
- Send a link to a report
- Show a picture of a page
> A flow connects steps in different programs.
Q medium tf: An alert rule on a dashboard tile sends its message to all readers of the dashboard.
+ False
> It is personal. For others you build a flow or an alert with named receivers.
Q hard: How do you find a good limit for a new alert?
+ Check how often it would have been passed in the past
- Take the average, so that it comes on half of all days
- Take the highest value that was ever measured
- Set it to zero and wait for complaints by the readers
> The past shows whether the alert would be noise, useful or never seen.
Q hard: A subscription sends a page with names of patients to ten mailboxes. What is the main problem?
+ The pictures in the mailboxes are outside the protection of the report
- The pictures are too large for the screen of most phones
- The ten receivers could open the report at the same time
- The refresh of the model takes longer with each receiver
> Rights in the report do not help for a copy that can be forwarded. Send a link without personal data.
=== 13.6 Fabric for Power BI Developers
## One roof for all data work

In many companies one team copies data, another one cleans it, a third builds reports, and each has its own programs and copies. **Microsoft Fabric** puts these tools into one service with one common storage. Power BI is a part of it. As a Power BI developer you should know the rooms of this house, even if you work only in one.

**Before you start:** finish lessons 1.3 and 13.1.

@pic star | Microsoft Fabric with its common storage in the centre | *OneLake: one storage for all tools | Data Factory: load data | Lakehouse: files and tables | Warehouse: tables with SQL | Real-Time: data streams | Power BI: models and reports

## What is what?

| Word | In short | You know it as |
|---|---|---|
| **OneLake** | One storage for the whole company | "OneDrive for data" |
| **Lakehouse** | Files and Delta tables together | A folder that can answer SQL |
| **Warehouse** | Tables that are written with SQL | A database for reports |
| **Dataflow Gen2** | Power Query in the cloud, with a target table | Units 2 and 3 |
| **Notebook** | Python or Spark code for large data | – |
| **Direct Lake** | The model reads Delta tables without import | Lesson 1.3 |

A usual order has three layers: **bronze** (raw, as it came), **silver** (cleaned), **gold** (star schema for reports). Your knowledge of units 3 and 4 is exactly what the gold layer needs.

After loading, a table in a lakehouse can be checked with SQL:

```
SELECT   s.Region,
         SUM(f.Quantity * f.UnitPrice * (1 - f.Discount)) AS Sales
FROM     dbo.Sales AS f
JOIN     dbo.Stores AS s ON s.StoreID = f.StoreID
GROUP BY s.Region;
```

For the course data the four results must add up to {{sales}}.

## Capacity and licence

Two different things are paid for:

- A **licence** belongs to a **person**: Free, Pro or Premium Per User (PPU).
- A **capacity** belongs to the **company**: computing power for workspaces, in sizes F2, F4, F8 … F64 and larger.

| Question | Answer |
|---|---|
| Who may publish reports to a shared workspace? | People with Pro or PPU |
| Who may read in a normal shared workspace or its app? | People with Pro or PPU |
| Who may read if the workspace is on F64 or larger? | Also people with a free licence, as viewers |
| And on a smaller one, for example F8? | Readers of Power BI content need Pro |
| Who may read in a PPU workspace? | Only people with PPU |

So the number of readers decides: with few readers, Pro for each is cheaper; with many hundreds, a capacity from F64 can be. Prices change, so calculate with the current price list.

:::example A simple calculation
Cost with Pro = number of authors and readers × price of Pro.
Cost with capacity = price of F64 + number of **authors** × price of Pro.
Put both in Excel and find the number of readers where the lines cross.
:::

If too much work runs on a capacity for a long time, Fabric slows it down (**throttling**). A badly written report can then disturb others. Unit 15 shows how to avoid this.

## Step by step

Use a trial capacity, if your school or company allows it. Otherwise watch the demonstration.

1. Service → picture of your account → look for the trial of Fabric and start it.
2. New workspace `Fabric Practice`. In its settings choose the trial capacity as the licence type.
3. **New item** → **Lakehouse** → name `GodavariLake`.
4. Upload `godavari-retail.xlsx` into **Files**.
5. **New item** → **Dataflow Gen2** → load `Sales` and `Stores` with the steps you know from Power Query. Choose the lakehouse as the **data destination**.
6. Open the **SQL analytics endpoint** of the lakehouse and run the query above.
7. Create a semantic model on the tables, add the relationship and the measure `Total Sales`. Compare it with your .pbix file.
8. Delete the workspace at the end, if you do not need it any more.

## Where this is used

Companies with many sources or billions of rows. A shop with one Excel file and five readers does not need Fabric: Power BI Pro is enough.

## Guided practice

A company has 12 authors and 900 readers. Its workspaces run on an F8 capacity. The head of IT believes the readers need no licence, "because we have Fabric". Is this right?

:::solution
No. Free readers can open Power BI content only from F64 on. With F8 each of the 900 readers needs Pro. The company should compare: 912 Pro licences plus F8, or F64 plus 12 Pro licences.
:::

## Independent practice

Draw the way of the data of Godavari Retail through bronze, silver and gold. Write into each layer two steps that happen there.

## Common mistakes

- **Mixing up licence and capacity.** One is for a person, the other for the computing power.
- **Fabric for everything.** Large tools also need care, knowledge and money.
- **Forgetting the star schema.** A lakehouse with one wide table gives the same problems as in unit 4.

## Key takeaways

- OneLake is the common storage, Power BI is one of the tools on it.
- Licence = person, capacity = company.
- From F64 on, readers may have a free licence.

## Homework

Finish **Assignment 13: Publish and refresh**. Add two sentences: which licences do the authors and readers of your report need?
--- quiz
Q easy: What is OneLake?
+ The common storage of Microsoft Fabric
- A visual for showing maps
- A licence for a single reader
- The phone app of Power BI
> All tools of Fabric keep their data there.
Q easy tf: A capacity belongs to a person and a licence belongs to the company's computing power.
+ False
> It is the other way round: the licence is for a person, the capacity is computing power.
Q medium: From which size of an F capacity can people with a free licence view Power BI content?
+ F64
- F2
- F8
- F32
> On smaller sizes the readers need Pro.
Q medium: Which tool of Fabric uses the Power Query steps that you already know?
+ Dataflow Gen2
- Notebook
- Eventhouse
- Warehouse
> It is Power Query in the cloud and can write into a table.
Q medium: Which layer holds the star schema for reports?
+ Gold
- Bronze
- Silver
- None of them
> Bronze is raw, silver is cleaned, gold is ready for analysis.
Q medium: A shop has one Excel file and five readers. What is enough?
+ Power BI Pro and a file in SharePoint
- An F64 capacity with a warehouse
- A lakehouse with three layers
- A notebook with Spark for each reader
> Small tasks do not need a large platform.
Q hard: 10 authors and 400 readers work with workspaces on F16. Who needs at least Pro?
+ All 410 people
- Only the 10 authors
- Only the 400 readers
- Nobody, because of the capacity
> Below F64, readers of Power BI content need a paid licence too.
Q hard: Since this morning all reports on one capacity are slow, also those that nobody has changed. What is a likely reason?
+ One heavy job uses up the capacity, so Fabric slows down the work
- The colours of the reports need more memory than on the day before
- All semantic models have lost their relationships at the same time
- The readers have a free licence, and free readers get slower visuals
> Workspaces share the capacity. One expensive job can slow down the others.
