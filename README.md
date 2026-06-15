# QR Code Entry Management System

A web-based QR code entry management system that enables event organizers to efficiently manage participant check-ins by scanning QR codes and synchronizing attendance data with Google Sheets.

## Overview

This system streamlines event entry management by replacing manual attendance checks with QR code scanning.

Participants are assigned unique QR codes in advance. At the venue, staff can scan the QR code to instantly verify participant information and update attendance status in Google Sheets.

## Features

### QR Code Check-In

* Scan participant QR codes using a camera-enabled device
* Instantly identify registered participants
* Prevent duplicate check-ins

### Google Sheets Integration

* Read participant information directly from Google Sheets
* Update attendance status automatically
* No dedicated database required

### Participant Information Management

The system retrieves participant data from a spreadsheet with the following format:

| Column | Description    |
| ------ | -------------- |
| A      | Name           |
| B      | Email          |
| C      | Payment Status |
| D      | Entry Status   |

Example range:

```text
当日用!A:D
```

### Attendance Tracking

* Check participant status in real time
* Record successful check-ins
* Reduce manual administrative work

---

## Google Sheets Setup

### 1. Create a Service Account

1. Open Google Cloud Console
2. Create a Service Account
3. Generate and download a JSON key file

### 2. Share the Spreadsheet

Share the target spreadsheet with the Service Account email address and grant **Editor** permission.

Example:

```text
xxx@project-id.iam.gserviceaccount.com
```

### 3. Configure the System

Provide:

* Service Account JSON key file
* Spreadsheet ID
* Data range

Example Spreadsheet ID:

```text
https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
```

Use the string between:

```text
/d/ and /edit
```

Example Data Range:

```text
当日用!A:D
```

---

## Workflow

1. Organizer prepares participant list in Google Sheets.
2. Participants receive QR codes.
3. Staff scans QR codes at the venue.
4. System verifies participant information.
5. Entry status is updated automatically in Google Sheets.

---

## Technologies Used

* TypeScript
* JavaScript
* Google Sheets API
* Google Service Account Authentication
* QR Code Scanning Library
* Web Browser Camera API

---

## Use Cases

* University events
* Seminars and workshops
* Conferences
* Community meetups
* Student organization events

---

## Future Improvements

* Multi-event support
* Entry history logs
* Analytics dashboard
* User authentication
* Export attendance reports

---

## Author

Developed as a web application project for event attendance management.

## License

This project is provided for educational and non-commercial purposes.
