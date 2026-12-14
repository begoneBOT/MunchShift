function makeStudio(role, seed) {
  // Keep each shift reproducible, even after a role switch.
  let state = Math.imul(seed, 0x9e3779b1) >>> 0;
  function random(limit) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * limit);
  }
  function shuffle(rows) {
    const result = rows.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = random(i + 1);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function file(name, subtitle, ...paragraphs) {
    return { name, subtitle, body: paragraphs.join("\n\n") };
  }

  const pier = ["Lime Quay", "Lantern Pier", "Salt Wharf", "Goose Steps"][
    random(4)
  ];
  const boat = ["Petrel", "Wagtail", "Plover", "Bittern"][random(4)];
  const delay = 6 + random(5);
  const seats = 48;
  const riders = 30 + random(7);
  const spare = seats - riders;
  const missed = 4 + random(4);
  const loaded = riders + missed;
  const route = `Glassbank to ${pier}`;

  const teams = {
    ceo: {
      projects: [
        ["First light pilot", "Mara"],
        ["Shore power lease", "Val"],
        ["Market hall passes", "Kit"],
        ["Fleet reserve", "Oren"],
      ],
      meetings: ["Pier walk with Mara", "Power lease terms", "Board preview"],
      files: [
        file(
          "First light.md",
          "Decision memo · Operations",
          `The market opens at seven. Our first ferry from Glassbank ties up at ${pier} at seven past. Stallholders are paying a water taxi to beat us by twelve minutes.`,
          `Mara can bring the first trip forward by twenty minutes for four Fridays. The ${boat} already sleeps at Glassbank. Moving the crew call is the only extra expense.`,
          "Approve the trial if the hall signs for twelve seats per week. Leave the second departure alone until we see who switches boats.",
        ),
        file(
          "Lease counteroffer.txt",
          "Harbour office · Draft",
          `The harbour offered a five-year licence on the charging cabinet at ${pier}. They want a fixed fee for both sockets from the day we sign.`,
          "Only one socket has passed inspection. Val thinks the second will clear in spring, but the inspector has yet to discover which spring.",
          "Offer the full term with separate start dates. Each socket starts earning rent on its first successful charge under load.",
        ),
        file(
          "Board notes.md",
          "Quarterly review · Working copy",
          `Open with the morning crossing from ${route}. We carried ${riders} people on the last count and left ${spare} seats empty. The next sailing filled up.`,
          "Moving one departure could make the fleet more useful without adding a hull. Kit has interviews with the traders who currently take the taxi.",
          "Ask for four weeks to test the timetable. Bring the capacity proposal back in June with a count of genuinely new riders.",
        ),
        file(
          "Standby charter.txt",
          "Fleet planning · Two options",
          "The yard can hold a spare boat for us on market days. We pay a small retainer every Friday and a crew fee if we call it in.",
          `Our own relief boat needs a new ramp hinge. Oren expects two weeks in the shed, overlapping the first two Fridays of the ${pier} trial.`,
          "Take the short charter if the yard includes a crew in the first hour. A spare boat without a skipper is an expensive bench.",
        ),
        file(
          "Hall agreement.md",
          "Partnerships · Redlines",
          "The market hall wants twelve transferable passes on the early sailing. Their roster changes on Thursday nights, so a named ticket would be out of date before breakfast.",
          "Issue a book of twelve single-use codes to the hall steward each week. Any unused places go back on sale ten minutes before boarding.",
          "Keep the guarantee through bad weather. If we cancel, roll the codes into the following Friday or refund the hall at its choice.",
        ),
        file(
          "Crew bulletin.txt",
          "All hands · For review",
          `Yesterday the ${boat} left ${pier} ${delay} minutes late. The pier team kept a paper tally while the gate screen caught up.`,
          "Every rider made the crossing. Some saw a second boarding notice on their phones. Support has the wording for anyone worried about a second fare.",
          "Thanks to the night crew for saving the paper slips. For once the most useful piece of equipment on the pier was a pencil.",
        ),
      ],
      mail: [
        [
          "Mara",
          "Four Fridays on hold",
          "The crew can start earlier if I confirm today. I kept the second run in its usual slot for the school crowd.",
        ],
        [
          "Val",
          "Second socket",
          "The harbour will split the invoice. They still want one start date. Can I offer a longer term in exchange?",
        ],
        [
          "Kit",
          "Twelve at the table",
          "The hall steward found twelve traders willing to try the first boat. Two want to bring flower carts. I asked for dimensions.",
        ],
        [
          "Oren",
          "The yard called back",
          "Their spare includes a skipper for the first hour. I have a hold through lunch on both dates.",
        ],
        [
          "Luz",
          "A shorter board deck",
          "I moved the fleet drawings to the appendix. We now get to the timetable decision before the coffee goes cold.",
        ],
        [
          "Nell",
          "Gate follow-up",
          `We matched all ${riders} morning fares to the paper count. The duplicate notices are a separate issue. No refunds due.`,
        ],
        [
          "Bo",
          "A small change to the sign",
          `The sign at ${pier} still promises a seven o’clock arrival. May I replace that with the actual timetable?`,
        ],
        [
          "Pax",
          "Reserve review",
          "The four-week pilot fits the operating reserve. A full season would need a new vote. I added the threshold to your notes.",
        ],
      ],
      chat: [
        ["Kit", "Do flower carts count as luggage? The hall has opinions."],
        ["Mara", "Meet by the blue bollard for the pier walk."],
        [
          "Val",
          "Lease draft is back. Two signatures, one surprisingly good pen.",
        ],
        ["Luz", "Board wants the pilot decision on page one."],
        ["Oren", `The ${boat} is back on time.`],
        ["Nell", "The second notice never reached billing."],
        ["Pax", "I left room in the reserve for two charter days."],
        ["Bo", "New timetable fits the old sign frame."],
        ["Kit", "The steward can handle code distribution."],
        ["Mara", "I have four volunteers for the earlier call."],
        ["Val", "The harbour chair has ten minutes after lunch."],
        [
          "Luz",
          "Do we need the fleet model in the room? It takes a whole chair.",
        ],
      ],
    },
    engineer: {
      projects: [
        ["Gate replay fix", "Jae"],
        ["Pier cache", "Sol"],
        ["Sailing clock", "Ivo"],
        ["Ticket receipts", "Rue"],
      ],
      meetings: [
        "Gate incident review",
        "Offline queue walkthrough",
        "Release handoff",
      ],
      files: [
        file(
          "gate-replay.md",
          "Incident log · Gate 2",
          `Gate 2 at ${pier} lost its connection during boarding. The ${boat} departed ${delay} minutes late while the crew reconciled the manifest.`,
          `The local queue retried ${missed} accepted scans. We stored ${loaded} events for ${riders} passengers. Each retry generated a fresh notice on the rider’s phone.`,
          "Billing already groups receipts by ticket and sailing. Apply the same rule to boarding notices and preserve the raw attempts for diagnostics.",
        ),
        file(
          "manifest.ts",
          "Review draft · Boarding count",
          "A ticket can cover a return journey. Only collapse repeated scans within the same sailing.",
          "function countBoarded(scans: Scan[]) {\n  const seen = new Set<string>()\n  for (const scan of scans) {\n    if (!scan.accepted) continue\n    seen.add(JSON.stringify([scan.trip, scan.ticket]))\n  }\n  return seen.size\n}",
          "This helper expects the full manifest. The pier screen currently supplies one page at a time. Move the count upstream before wiring it in.",
        ),
        file(
          "retry.spec.ts",
          "Regression case · Return tickets",
          "Recreate the last two records from the offline queue, then add the same ticket on the return leg.",
          "const out = { trip: 'A', ticket: '27', accepted: true }\nconst back = { ...out, trip: 'B' }\nexpect(countBoarded([out, out, back])).toBe(2)",
          "Also cover a declined scan followed by acceptance. A declined attempt should leave the ticket available.",
        ),
        file(
          "cache-notes.md",
          "Pier display · Local storage",
          "The sign keeps a copy of the last confirmed timetable. When the connection drops it displays the age of that copy in the lower corner.",
          `At ${pier} the screen runs overnight. A morning restart can briefly show yesterday’s last boat as the next departure.`,
          "Store the service date with the snapshot. Until a fresh copy arrives, show the printed timetable prompt if the date has changed.",
        ),
        file(
          "clock-fixtures.txt",
          "Scheduler · Midnight cases",
          "The last crossing leaves Glassbank at 23:55 and reaches the far bank at 00:12. It belongs to the departure day in crew reports.",
          "A delayed departure keeps its original sailing ID. Moving the estimate past midnight must leave the crew roster intact.",
          "Test the wall clock and the service date separately. The sign should say tomorrow while the roster still says Friday.",
        ),
        file(
          "rollout.md",
          "Release checklist · Notices",
          "Run the new grouping rule against a copy of yesterday’s queue. Compare the notice count with the signed manifest before enabling delivery.",
          `Start with the staff reader at ${pier}. Send the same test scan twice, then reconnect the reader and check the outbox.`,
          "Expect one notice and two attempts. If either count is off, switch the reader back to the previous build and save the trace.",
        ),
      ],
      mail: [
        [
          "Jae",
          "A replay you can reproduce",
          `I saved the queue from Gate 2. The last ${missed} accepted scans appear twice with different attempt IDs. The ticket IDs match.`,
        ],
        [
          "Sol",
          "The morning cache",
          "The timetable survives a restart. So does the service date, unfortunately. I have a failing test for the first sailing.",
        ],
        [
          "Rue",
          "One receipt per crossing",
          "Billing uses the ticket and trip pair. I checked the affected receipts against the ledger and found no second charges.",
        ],
        [
          "Ivo",
          "Friday runs into Saturday",
          "The overnight fixture now includes a delayed departure. Please check the day label on both ends of the route.",
        ],
        [
          "Nell",
          "Support needs one sentence",
          "Can we tell riders the extra notice is safe to dismiss? I want to use the same wording at both desks.",
        ],
        [
          "Bo",
          "Reader available at noon",
          `The staff reader at ${pier} is yours between sailings. I put a paper test pass under the stand.`,
        ],
        [
          "Tess",
          "Manifest review",
          "The mobile list loads twenty rows at a time. Counting in the view will give a very convincing answer of twenty.",
        ],
        [
          "Mara",
          "Paper tally attached",
          `The crew counted ${riders} riders on the ${boat}. Everyone boarded through Gate 2. That should make a clean comparison.`,
        ],
      ],
      chat: [
        ["Jae", "Two attempts, same ticket. I can reproduce it offline."],
        ["Rue", "Receipts look clean on my side."],
        ["Sol", "I found yesterday hiding in the cache."],
        ["Ivo", "Can someone review the midnight fixture?"],
        ["Bo", "Staff reader is charged and labelled."],
        ["Tess", "I added the return leg to the test."],
        ["Jae", "Keep the raw events around for the incident review."],
        ["Nell", "One rider got both notices on a watch."],
        ["Sol", "The pier clock is accurate to a second. I owe it an apology."],
        ["Rue", "The receipt key includes the trip ID."],
        ["Tess", "Pagination case is ready for review."],
        ["Mara", `The ${boat} is on the next turnaround now.`],
      ],
    },
    analyst: {
      projects: [
        ["Morning demand", "Ena"],
        ["Scan reconciliation", "Dev"],
        ["Pier dwell study", "Ari"],
        ["Pass renewal", "Lin"],
      ],
      meetings: [
        "Ridership huddle",
        "Finance forecast review",
        "Pilot design session",
      ],
      files: [
        file(
          "morning-load.csv",
          "Field sample · One sailing",
          `The crew counted riders by hand on the first sailing from ${route}. Gate 2 reconnected just before departure.`,
          `vessel,seats,scan_rows,boarded,open\n${boat},${seats},${loaded},${riders},${spare}`,
          `Use ${Math.round((100 * riders) / seats)}% as the rounded load factor. The raw feed includes ${missed} repeat attempts. Leave the source rows intact for the audit.`,
        ),
        file(
          "pilot-model.md",
          "Planning · Friday scenario",
          `The first boat has ${spare} empty seats in our latest sample. The market hall wants twelve. If every pass brings a new rider, we would have ${spare - 12} seats left on a similar day.`,
          "That estimate assumes everyone who takes the current boat can leave twenty minutes earlier. Interview the regulars before treating it as a forecast.",
          "Track both morning trips together. A fuller first boat may simply mean a quieter second one.",
        ),
        file(
          "dwell-study.txt",
          "Field notes · Timing method",
          `The ${boat} left ${pier} ${delay} minutes behind schedule during the reader outage. Most of that time went into checking paper slips.`,
          "For the next week, log the time the ramp drops, the last rider boards and the ramp clears. Keep the clock running during equipment delays.",
          "Report the median alongside the longest wait. Flag the outage in the chart so the pier team can explain the gap.",
        ),
        file(
          "boarding.sql",
          "Working query · Accepted scans",
          "One return ticket can appear on two boats. Count distinct tickets inside each sailing before joining to vessel capacity.",
          "SELECT trip_id, COUNT(DISTINCT ticket_id) AS riders\nFROM gate_scans\nWHERE accepted = TRUE\nGROUP BY trip_id",
          "Start the final report from the schedule and join these counts onto it. An empty sailing should still get a row.",
        ),
        file(
          "renewals.md",
          "Cohort notes · Weekly passes",
          "The hall buys passes on Thursday and distributes them on Friday. Purchases belong to the invoice week. Usage belongs to the crossing date.",
          "A book of twelve codes represents one buyer. Counting the codes as customers makes the first renewal look like a small migration.",
          "Keep the hall out of the individual renewal chart. Add a separate line for books sold and another for codes used.",
        ),
        file(
          "weather-pairs.txt",
          "Pilot design · Comparison days",
          "Pair each trial Friday with a recent Friday that had the same market hours and a similar rain forecast. Traders make travel plans the night before.",
          "Record actual rain separately. A sunny morning after a gloomy forecast tells us something useful about advance bookings.",
          "If a sailing is cancelled, record the lost service and leave the pair out of the load comparison. Publish the excluded dates with the results.",
        ),
      ],
      mail: [
        [
          "Ena",
          "How many seats remain?",
          `I get ${spare} open seats after the hand count. Could you add a line for the twelve hall passes before the forecast review?`,
        ],
        [
          "Dev",
          "Repeats in the feed",
          `Gate 2 logged ${loaded} accepted events for ${riders} distinct tickets. I left both columns in the export so we can trace the difference.`,
        ],
        [
          "Ari",
          "Three times per stop",
          "The crew can record ramp down, last boarding and ramp up for a week. One person will use the same watch throughout.",
        ],
        [
          "Lin",
          "One buyer, twelve codes",
          "The steward pays a single invoice. Please move the market hall out of the individual renewal series before Friday.",
        ],
        [
          "Pax",
          "Forecast range",
          "Show me what happens if half the hall riders already use the second boat. I need a range for total morning fares.",
        ],
        [
          "Mara",
          "A wrinkle in the sample",
          `The ${boat} was held for a paper check at ${pier}. Keep the delay visible in the turnaround report.`,
        ],
        [
          "Kit",
          "Market calendar",
          "The hall opens an hour later on the last Friday of the month. I marked it in the comparison sheet.",
        ],
        [
          "Jae",
          "Query looks good",
          "A declined attempt can precede a successful scan. Filtering for accepted rows first handles that case.",
        ],
      ],
      chat: [
        ["Dev", `The paper total is ${riders}. My query agrees.`],
        ["Ari", "I can time the next three turnarounds."],
        ["Ena", "Please keep the second sailing on the chart."],
        ["Lin", "One hall invoice landed this morning."],
        ["Pax", "Whole percentages are fine for the board."],
        ["Kit", "The late market opening is on the calendar."],
        ["Dev", "I found a zero in the export. A real one, for once."],
        ["Ari", "Do we have the overnight rain forecast?"],
        ["Mara", "Both ramps were clear by the second run."],
        ["Ena", "Use the same scale for both morning boats."],
        ["Lin", "The hall wants a weekly usage total."],
        ["Jae", "The raw feed keeps every retry by design."],
      ],
    },
  };

  const team = teams[role];
  let minutes = 8 + random(12);
  const symbols = [
    "TRNL",
    "QYBR",
    "SKLF",
    "BRKT",
    "FNNR",
    "GLSB",
    "LMPY",
    "KLTN",
    "WVRY",
    "PLVR",
    "MRSH",
    "CAYD",
  ];
  return {
    company: "Ternline",
    symbol: "TRNL",
    projects: shuffle(team.projects).map(([name, owner]) => ({
      name,
      owner,
      percent: 12 + random(83),
    })),
    meetings: shuffle(team.meetings).map((title) => {
      const meeting = { title, minutes };
      minutes += 22 + random(23);
      return meeting;
    }),
    files: shuffle(team.files),
    mail: shuffle(team.mail).map(([from, subject, body]) => ({
      from,
      subject,
      body,
    })),
    chat: shuffle(team.chat).map(([from, body]) => ({ from, body })),
    quotes: shuffle(symbols).map((symbol) => ({
      symbol,
      value: (1200 + random(26800)) / 100,
      change: (random(801) - 400) / 100,
    })),
  };
}
