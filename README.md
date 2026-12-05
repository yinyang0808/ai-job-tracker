
# AI-Powered Job Tracker

A Chrome extension that transforms unstructured job postings into organized, actionable application records in Notion with a single click.

## Overview

Job Tracker simplifies the job search process by automating the collection, extraction, and organization of job posting information.

Built with JavaScript, the Claude API, and the Notion API, the extension enables users to save job opportunities directly from recruitment websites without manually entering information.

## Problem

Managing job applications across multiple recruitment platforms requires repetitive manual work.

- Job postings are scattered across different websites.
- Information is presented in inconsistent formats.
- Manually recording job details creates unnecessary friction.
- Tracking application deadlines and posting dates becomes increasingly difficult.

I wanted to reduce the administrative work involved in job searching and allow users to focus on evaluating opportunities and preparing applications.

## Solution

Job Tracker automates the workflow from discovering a job posting to organizing it in a centralized database.

With a single click, the extension:

1. Extracts information from the current job posting.
2. Processes unstructured content using Claude.
3. Generates a concise, recognizable job title.
4. Converts extracted information into structured data.
5. Saves the result directly to Notion.

## Key Features

- One-click job saving
- AI-powered information extraction
- Multi-method web scraping with fallback mechanisms
- Standardized job titles
- Direct links to original job postings
- Application status tracking
- Posting date and deadline management
- Employment period and duration extraction
- Automatic posting-age calculation

## Demo

### One-Click Job Saving

![Job Tracker Demo](assets/jt_demo.gif)


## System Architecture


```mermaid
flowchart TD
    A[Job Posting Website] --> B[Content Script]
    B --> C[Popup Controller]
    C --> D[Background Service Worker]
    D --> E[Claude API]
    E --> D
    D --> F[Data Validation and Mapping]
    F --> G[Notion API]
    G --> H[Notion Database]
```

### Technology Stack

- JavaScript
- HTML and CSS
- Chrome Extension Manifest V3
- Chrome Extension Messaging API
- Claude API
- Notion API
- JSON-LD and DOM Parsing

### Project Structure

```text
notion-jt-v2/
├── manifest.json
├── popup.html
├── popup.js
├── content.js
├── background.js
├── config.example.js
├── .gitignore
└── README.md
```

| File | Responsibility |
|---|---|
| manifest.json | Extension configuration and permissions |
| popup.html | User interface |
| popup.js | User interactions and workflow coordination |
| content.js | Job posting data extraction |
| background.js | AI processing, data validation, and API integration |
| config.example.js | Configuration template |

## Product Iteration

### V1 — Proof of Concept

The initial version focused on establishing an automated pipeline between recruitment websites, an LLM, and Notion.

It extracted a broad range of information, including required skills, keywords, salary, and job descriptions.

However, collecting more information did not necessarily make the application tracking experience more efficient.

### V2 — Workflow Optimization

The second version focused on simplifying the product around its primary use case: discovering, saving, and managing job opportunities.

Key improvements:

- Reduced the database schema from 21 properties to 11.
- Prioritized information relevant to application decisions.
- Standardized job titles through AI processing.
- Replaced text-based dates with structured date properties.
- Reduced dependency on Notion automations.
- Separated UI logic from data processing and API communication.
- Centralized API configuration management.

The design shifted from maximizing data collection to minimizing user friction.

## Data Extraction Strategy

The extension uses three complementary extraction methods:

1. JSON-LD: retrieves structured job posting metadata.
2. DOM Parsing: extracts information directly from webpage elements.
3. URL Pattern Recognition: identifies potential company names when other information is unavailable.

Claude processes the collected information into a standardized JSON structure.

Missing factual information is left blank rather than generated without supporting evidence.

## Installation

1. Clone or download this repository.
2. Create a Claude API key.
3. Create an internal Notion integration.
4. Grant the integration access to your job tracker database.
5. Obtain the Notion Data Source ID.
6. Copy config.example.js and rename it to config.js.
7. Enter your own API credentials and Data Source ID.
8. Configure the Notion database properties.
9. Open chrome://extensions/ in Chrome.
10. Enable Developer Mode.
11. Select Load unpacked and choose the project folder.

## Security

API credentials are stored in a local configuration file excluded from version control through .gitignore.

This project is currently designed for personal local use. Public distribution would require a secure server-side architecture for managing API credentials.

## Future Improvements

- Duplicate job detection
- Improved extraction accuracy across recruitment platforms
- Job description archiving
- Support for rolling application deadlines
- Resume-to-job matching
- Personalized application insights
- Independent web dashboard

## Project Status

V2 MVP completed in December 2026.

The core extraction, AI processing, and Notion integration workflow has been implemented and manually tested.

## Author

Jennie Cho
Data Science, University of Wisconsin–Madison