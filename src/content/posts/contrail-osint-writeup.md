---
title: "Contrail (OSINT)"
published: 2026-09-25
description: "OSINT write-up: tracing a sender's movements from a single email to an aircraft, its operator, and their city."
image: ""
tags: ["CTF", "OSINT"]
category: "CTF Write-ups"
draft: false
lang: "en"
comment: false
sourceLink: "https://medium.com/@yousseefmohamed18/contrail-osint-a5b898ba9d02"
---
### Challenge Description

> *An internal investigation recovered a single email from a compromised mailbox. The sender used a disposable address and kept the message short, but operational security is only as strong as its weakest header.*

> *Your task: trace the sender’s movements. Identify the aircraft they used, the company operating it, and the city where that company is based.*

> **Flag format:** `CATF{tail_number,registered_owner,owner_city}`
>
> Registered owner as it appears on the FAA Aircraft Registry. Underscores for spaces.

### Step 1 — Reading the Email

```text
Re: Wednesday
From: anon-gzc@grayzone-consulting.com
To: s.engel.7@tutamail.com
Date: Thu 9/24/2026 5:15 AM

S.E.,

Departure is on schedule. I will be unreachable for the next 8 hours.
The documents are secured.

If there are any changes, leave a note at:
rentry.co/se7-ledger

Do not call. Do not reply to this address after tonight.

- V
```

The message itself gives no location data, but it leaks a link to an external note-sharing site (rentry.co/se7-ledger) — that's the pivot point.

### Step 2 — Following the Rentry Link

![](/assets/images/posts/contrail-osint-writeup/img1.jpeg)

```text
OPLOG 23-SEP-2026

Fueled at Meridian, main ramp
Pax on board, cargo secured
Wheels up late evening. Direct LPPR, 7h block
ETA early morning 24-SEP

Charter: operator handling through Prima
Airframe: G-IV
Manifest: 1 + 2 checked

Comms dark until arrival.
If situation changes, contact V through the usual number.

Next rotation: 07-OCT, same bird, same routing
```

**Key takeaways from the log:**

- **“Fueled at Meridian, main ramp”** → Meridian is a well-known FBO (Fixed Base Operator) at **Teterboro Airport (KTEB)** — this gives us the origin airport

- **“Direct LPPR, 7h block”** → LPPR is the ICAO code for **Porto Airport, Portugal** — destination airport

- **“Airframe: G-IV”** → Gulfstream IV, narrows down the aircraft type

- **“Charter: operator handling through Prima”** → hints at the operating company name

### Step 3 — Searching FlightAware

![](/assets/images/posts/contrail-osint-writeup/img2.jpeg)

Using origin **KTEB** → destination **LPPR** on FlightAware’s flight finder:

| Airline | Ident | Aircraft | Status | Departure | Arrival |
| --- | --- | --- | --- | --- | --- |
| PRIMA AIR LLC | N889CG | GLF4 | Diverted | Wed 10:22PM EDT | 10:05AM WEST Thu |

This matches every detail from the OPLOG: GLF4 (Gulfstream IV), operator name containing “Prima,” and a block time in the ~7–8h range matching “7h block.”

**Tail number identified: N889CG**

### Step 4 — FAA Aircraft Registry Lookup

Searching N889CG on registry.faa.gov:

![](/assets/images/posts/contrail-osint-writeup/img3.jpeg)

```text
AIRCRAFT DESCRIPTION
Serial Number: 1386                       Status: Valid
Manufacturer Name: GULFSTREAM AEROSPACE   Certificate Issue Date: 03/17/2022
Model: G-IV                               Expiration Date: 03/31/2029
Type Aircraft: Fixed Wing Multi-Engine    Type Engine: Turbo-fan
Pending Number Change: None               Dealer: No
Date Change Authorized: None              Mode S Code (base 8/Oct): 53037575
MFR Year: 1999                            Mode S Code (Base 16/Hex): AC3F7D
Type Registration: LLC                    Fractional Owner: NO
```

```text
REGISTERED OWNER
Name: PRIMA AIR LLC
Street: 800 E COLORADO BLVD STE 888
City: PASADENA                            State: CALIFORNIA
County: LOS ANGELES                       Zip Code: 91101-2103
Country: UNITED STATES
```

This confirms:

- **Registered Owner:** PRIMA AIR LLC

- **Owner City:** PASADENA

### Flag

```text
CATF{N889CG,PRIMA_AIR_LLC,PASADENA}
```
