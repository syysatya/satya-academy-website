# The course outline: 16 units (one a week). A lesson: "title | minutes | objective; objective; …"
UNITS = [
("Power BI Architecture and Professional Workflow", "How the parts of Power BI fit together, how professionals set up a project, and how a report travels from raw data to its readers.", """
The Power BI Platform and Its Parts | 45 | Name the parts of Power BI and what each one does; Follow a number from the source to the reader; Choose between Power BI Desktop, the Service and Mobile for a task
The Engines Behind a Report | 50 | Explain what the mashup, storage and formula engines do; Tell which engine works during refresh and which during a click; Find the slow part of a report with Performance Analyzer
Import, DirectQuery, Direct Lake and Composite | 55 | Compare the storage modes; Choose a mode from size, freshness and speed; Give reasons for the choice in writing
Setting Up Power BI Desktop for Professional Work | 45 | Change the settings that prevent hidden errors; Mark a date table and keep base measures together; Load the course dataset and build its model
From Business Question to Report Plan | 50 | Turn a vague request into measurable questions; Write a one-page requirement sheet; Define each KPI so that two people get the same number
Development Workflow, Files and Version Control | 50 | Separate development, test and production; Explain what a PBIP project adds to a PBIX file; Name and document versions"""),
("Advanced Data Connectivity and Import", "Connect to files, folders, databases, web pages and APIs, and load only what the report needs.", """
Choosing the Right Connector | 40 | Compare connectors for the same source; Explain credentials and privacy levels
Files, Folders and SharePoint | 50 | Combine all files of a folder; Protect the import against unexpected files
Relational Databases and SQL | 55 | Connect to a database with a view or a query; Keep the work in the database where possible
Web Pages, APIs and JSON | 60 | Read data from an API; Turn nested JSON into a table; Handle several pages of results
Query Folding | 50 | Explain folding and see whether a step folds; Order steps so that folding is kept
Incremental Refresh | 50 | Set up RangeStart and RangeEnd; Decide how much history to refresh"""),
("Advanced Power Query and M Language", "Read and write M with confidence, and build queries that survive changed files.", """
M Values, Records, Lists and Tables | 50 | Read the four structured values; Pick a field, an item or a row
Transforming Columns with M | 55 | Clean text, dates and numbers with M; Set types with a fixed culture
Custom Functions | 55 | Write a function with parameters; Apply it to each row or file
Merge, Append and Pivot Patterns | 50 | Choose the right join; Move between wide and long tables
Error Handling and Data Quality Checks | 50 | Catch errors with try; Build a query that reports bad rows
Parameters and Reusable Queries | 45 | Switch between test and live sources; Organise queries for others"""),
("Data Modelling and Dimensional Design", "Turn tables into a star schema that is fast, clear and correct.", """
Facts, Dimensions and Grain | 50 | State the grain of a table; Separate facts from dimensions
The Star Schema | 55 | Design a star schema for a business process; Explain its advantages over one flat table
Relationships and Filter Direction | 50 | Set cardinality and direction; Recognise the danger of both-direction filters
The Date Dimension | 45 | Build a complete date table; Add fiscal years and holidays
Keys, Surrogate Keys and Unknown Members | 45 | Choose reliable keys; Treat rows without a partner
From Spreadsheet to Star | 60 | Split a flat file into a star; Check totals before and after"""),
("Advanced Data Modelling and Semantic Models", "Solve the situations a simple star does not cover, and prepare a model that others can build on.", """
Many-to-Many and Bridge Tables | 55 | Recognise many-to-many situations; Solve them with a bridge table
Role-Playing and Inactive Relationships | 45 | Use one date table for several dates; Switch relationships in a measure
Slowly Changing Dimensions | 55 | Tell type 1 from type 2; Report by the values of that time
Hierarchies, Display Folders and Descriptions | 40 | Build useful hierarchies; Describe measures for other authors
Aggregations and Composite Models | 55 | Explain aggregation tables; Combine storage modes safely
Shared Semantic Models | 45 | Separate model and report; Reuse one model in many reports"""),
("DAX Fundamentals and Measure Development", "Write clear, correct base measures and know when a column is better.", """
Measures, Calculated Columns and Tables | 50 | Choose between measure and column; Explain when each one is worked out
Aggregation Functions | 45 | Use SUM, AVERAGE, COUNTROWS and DISTINCTCOUNT correctly; Divide safely
Iterators | 55 | Work row by row with SUMX and AVERAGEX; Choose the table to go through
Logical Functions and Variables | 50 | Decide with SWITCH; Make measures readable with VAR
Text, Date and Format Functions | 45 | Build dynamic titles; Use format strings instead of FORMAT where possible
Testing and Documenting Measures | 45 | Check a measure against a second source; Name and format measures"""),
("Advanced DAX – Evaluation Context", "The one topic that explains nearly every surprise in DAX.", """
Filter Context | 55 | Predict the filter context of any cell; Explain why totals differ from sums
Row Context and Context Transition | 60 | Tell row context from filter context; Explain what CALCULATE does inside an iterator
CALCULATE in Depth | 60 | Add, replace and remove filters; Describe the order of evaluation
ALL, REMOVEFILTERS and ALLSELECTED | 55 | Choose the right function for a share; Explain the difference with an example
KEEPFILTERS and Filter Tables | 50 | Combine filters instead of overwriting; Use a table as a filter
Expanded Tables and Relationships | 55 | Explain how filters travel; Use RELATED and RELATEDTABLE"""),
("Advanced DAX – Business Calculations", "Ranking, segments, customers and budgets: the calculations managers ask for.", """
Ranking and Top N | 50 | Rank with RANKX and WINDOW functions; Treat ties and totals
Pareto and ABC Analysis | 55 | Work out a cumulative share; Put products into classes
New, Returning and Lost Customers | 60 | Define customer groups; Write measures for each group
Budget Against Actual | 50 | Compare tables with different grain; Use TREATAS
Semi-Additive Measures | 50 | Report stock and balances; Use the last date with data
Mid-Course Review and Assessment | 120 | Show what you have learned in units 1 to 8; Solve a business case under time pressure"""),
("Time Intelligence and Advanced Date Calculations", "Compare periods correctly, also with fiscal years, weeks and unfinished months.", """
Year, Quarter and Month to Date | 45 | Use the to-date functions; Meet their conditions
Comparing Periods | 50 | Compare with last year and last month; Compare unfinished periods fairly
Rolling Periods and Moving Averages | 50 | Build rolling totals; Choose the length of a moving average
Fiscal Calendars | 50 | Work with the April to March year; Sort fiscal months
Weeks and Custom Calendars | 55 | Calculate with weeks; Write time intelligence without the ready-made functions
Calculation Groups for Time | 55 | Build one set of time calculations for all measures; Keep formats correct"""),
("Expert DAX and Advanced Semantic Modelling", "Table functions, window functions, calculation groups and field parameters.", """
Table Functions and Virtual Tables | 60 | Build tables with SUMMARIZE and ADDCOLUMNS; Use them inside measures
Window Functions | 55 | Use OFFSET, INDEX and WINDOW; Compare them with older patterns
Calculation Groups | 55 | Create calculation items; Control precedence
Field Parameters and Dynamic Reports | 45 | Let readers choose fields; Combine parameters with titles
Basket and Cohort Analysis | 60 | Find products bought together; Follow groups of customers over time
User-Defined Functions and DAX Query View | 50 | Test measures with queries; Reuse logic in one place"""),
("Advanced Visualizations and Interactive Reports", "Choose, build and connect visuals that people can use without training.", """
Choosing the Right Visual | 45 | Match the visual to the question; Avoid misleading charts
Conditional Formatting and Visual Calculations | 50 | Format by rules and measures; Write visual calculations
Drill-Through, Tooltips and Bookmarks | 55 | Lead the reader from summary to detail; Build report page tooltips
Slicers, Filters and Navigation | 45 | Design clear navigation; Synchronise slicers
Custom, Python and R Visuals | 55 | Judge the risk of custom visuals; Add a statistical chart
Accessibility and Mobile Layout | 45 | Build reports that everyone can use; Design for the phone"""),
("Business Intelligence and Data Storytelling", "Turn numbers into a message, and a message into a decision.", """
KPIs That Matter | 45 | Choose few, useful KPIs; Link each KPI to an action
Dashboard Layout and Design | 50 | Arrange a page so that the answer comes first; Use colour with a purpose
Finding the Insight | 55 | Search for causes systematically; Separate signal from chance
Building the Story | 50 | Write a headline that states the finding; Order pages as an argument
Presenting to Decision Makers | 50 | Present in five minutes; Answer difficult questions
Critique and Improve | 45 | Review a report with a checklist; Improve a weak dashboard"""),
("Power BI Service and Cloud Deployment", "Publish, refresh and share reports in the cloud.", """
Workspaces and Apps | 50 | Organise workspaces; Publish an app
Publishing and Scheduled Refresh | 50 | Publish a report; Set up and watch a refresh
Gateways | 45 | Explain when a gateway is needed; Choose the right kind
Deployment Pipelines and Git | 55 | Move content from test to production; Keep history in Git
Subscriptions, Alerts and Automation | 45 | Send reports on a schedule; Start a flow from an alert
Fabric for Power BI Developers | 50 | Place Power BI in Microsoft Fabric; Explain capacities and licences"""),
("Security, Governance and Administration", "Give every person the right data, and keep the organisation in control.", """
Row-Level Security | 55 | Write static and dynamic roles; Test a role
Object-Level Security and Roles | 45 | Hide tables and columns; Tell workspace roles apart
Sensitivity Labels and Data Protection | 45 | Protect personal data; Apply the Indian and European basics
Endorsement and Lineage | 40 | Certify a model; Read the lineage view
Administration and Monitoring | 45 | Read usage and refresh history; Set tenant rules
Governance in Practice | 45 | Write a simple governance plan; Define owners and reviews"""),
("Performance Optimization and Advanced BI Engineering", "Measure, understand and remove what makes a report slow.", """
Finding the Bottleneck | 55 | Measure before changing; Read Performance Analyzer and server timings
Making the Model Smaller | 50 | Find large columns; Reduce the number of different values
Optimising DAX | 60 | Recognise expensive patterns; Rewrite and measure again
Optimising Power Query and Refresh | 50 | Keep folding; Shorten a refresh
Tools of BI Engineers | 50 | Use Tabular Editor, DAX Studio and VertiPaq Analyzer; Check a model with best practice rules
Automation with PBIP, TMDL and REST | 55 | Read a model as text; Automate a refresh"""),
("Capstone Project and Final Certification", "A complete project of your own, the final examination and your portfolio.", """
Capstone Briefing and Data Audit | 90 | Choose a business problem; Judge the quality of the data
Capstone Model and Measures | 180 | Build and test the model; Document every measure
Capstone Report and Story | 180 | Design the report; Prepare the recommendation
Capstone Review and Presentation | 90 | Present to a panel; Use the feedback
Portfolio, CV and Microsoft Certification | 60 | Publish a portfolio project; Plan the way to a Microsoft certificate
Final Examination and Viva | 150 | Show what you have learned in the whole course"""),
]
COURSE = "Advanced Power BI – Business Intelligence, DAX & Enterprise Analytics"
unit = lambda u: f"Unit {u}: {UNITS[u - 1][0]}"
def lessons():
    pos = 0
    for u, (_, _, text) in enumerate(UNITS, 1):
        for i, line in enumerate(text.strip().split("\n"), 1):
            t, m, o = (x.strip() for x in line.split(" | ")); pos += 1; yield dict(pos=pos, unit=u, title=f"{u}.{i} {t}", name=t, minutes=int(m), obj=[x.strip() for x in o.split(";")])
