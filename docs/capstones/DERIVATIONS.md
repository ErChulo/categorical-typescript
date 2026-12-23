# Capstone derivations

Reviewers use this file. It holds the sample results that the learner briefs do not show, because
the assessments ask for them. The course app does not load it. All data and rules are synthetic.

## C05

| Check | Value | Derivation |
|---|---|---|
| Rule count | `9` | `SAMPLE_RULES.rules` has nine entries (`R01` to `R09`). |
| Enabled rule count | `8` | Only `R08` has `enabled: false`. |
| Condition match count | `6` | `R02`, `R04`, `R05`, `R06`, `R07` and `R08` match `SAMPLE_CASE`, including disabled `R08`. |
| Smallest matching priority | `5` | Disabled `R08` has priority `5`; it still counts because its condition matches. |
| Selected rule identifiers | `R02,R04,R05,R06,R07` | Enabled matches sorted by priority then identifier. |
| Equal-priority order | `R05,R06` | Both have priority `40`; `R05` is before `R06`. |
| Units after scaling | `232` | `Math.floor((258 * 900) / 1000) = Math.floor(232.2)`. |
| Units after adding | `262` | `232 + 30`. |
| Decision count | `5` | The five selected rules each add one decision. |
| Final units | `250` | `262` stays `262` at cap `280`, flag-review changes no units, then cap `250` returns `250`. |
| Review reasons | `low-service` | Only `R06` flags a review (`R03` does not match). |

The function does not mutate its arguments. For example, scaling 258 by 900 permille gives
`Math.floor(232.2) = 232`, and scaling 5 by 333 permille gives `Math.floor(1.665) = 1`.

For `SAMPLE_CASE`, only `R02`, `R04`, `R05`, `R06`, `R07` and `R08` have matching conditions.
`R08` is disabled, so five rules run in this order: `R02` (priority 20), `R04` (30), `R05`
(40), `R06` (40) and `R07` (50). `R05` runs before `R06` because `R05` is lexicographically
smaller. The units trace is 258 → 232 (scale by 900 permille) → 262 (add 30) → 262 (cap at 280)
→ 262 (flag `low-service`) → 250 (cap at 250).

## C06

| Check | Value | Derivation |
|---|---|---|
| Case count | `6` | `SAMPLE_WORKSPACE.cases` has six rows, `LK-101` to `LK-106`. |
| Review reason entries | `4` | `LK-102` has one, `LK-105` has one and `LK-106` has two; the other rows add zero. |
| Open review cases | `3` | `LK-102`, `LK-105` and `LK-106` have review reasons and `clearedReviewIds` is empty. |
| Review filter identifiers | `LK-102,LK-105,LK-106` | The review filter keeps cases with an open review in stored order. |
| Selection after clearing | `LK-105` | Under the review filter with `LK-102` selected, clearing `LK-102` hides it; `LK-105` is the first remaining visible case. |
| Review filter visible final units | `500` | `LK-102` (`250`) + `LK-105` (`0`) + `LK-106` (`250`). |
| Empty state after clearing all reviews | `no-review-matches` | Clearing `LK-102`, `LK-105` and `LK-106` under the review filter leaves no visible case and keeps `filter: 'review'`. |
| Invalid import issue count | `7` | `workspaceId` (`invalid-id`), `cases.1.extra` (`unknown-key`), `cases.2.caseId` (`duplicate-id`), `cases.2.retirementTag` (`invalid-option`), `clearedReviewIds.1` (`duplicate-id`), `clearedReviewIds.2` (`unknown-case`) and `extra` (`unknown-key`). |
| Migrated version 1 cases | `3` | `RAW_V1_IMPORT` has valid `LK-101`, `LK-102` and `LK-103` rows; migration adds `filter: 'all'`, `clearedReviewIds: []` and `version: 2`. |
| Total final units | `1120` | `250 + 250 + 120 + 250 + 0 + 250`. |
| Canonical export length | `956` | The compact JSON of `serializeWorkspace(SAMPLE_WORKSPACE)` has 956 UTF-16 code units. |

## D01

| Check | Value | Derivation |
|---|---|---|
| Sample notice count | `6` | `SAMPLE_NOTICES` has six rows, `JR-101` to `JR-106`. |
| Invalid notice issue count | `7` | `RAW_INVALID_NOTICE` gives `claimId` (`invalid-id`), `channel` (`invalid-type`), `coverageTier` (`invalid-option`), `reportedLagDays` (`not-integer`), `claimedUnits` (`out-of-range`), `alpha` (`unknown-key`) and `zeta` (`unknown-key`). |
| Band sequence | `small,medium,medium,large,medium,small` | Thresholds `<= 500` small, `<= 2000` medium, then large over `400, 900, 1500, 2600, 650, 500`. |
| Initial reserves by row | `240, 885, 1540, 3072, 590, 345` | `JR-101`: `floor((400-100)*800/1000)+0=240`; `JR-102`: `floor((900-40)*1000/1000)+25=885`; `JR-103`: `floor((1500-0)*1000/1000)+40=1540`; `JR-104`: `floor((2600-40)*1200/1000)+0=3072`; `JR-105`: `floor((650-100)*1000/1000)+40=590`; `JR-106`: `floor((500-100)*800/1000)+25=345`. |
| Total initial reserve | `6672` | `240 + 885 + 1540 + 3072 + 590 + 345 = 6672`. |
| Total payable | `7052` | Deductibles are `100 + 40 + 0 + 40 + 100 + 100 = 380`; `6672 + 380 = 7052`. |
| JR-102 reserve allocation | `885` | Approved `JR-102` has deductible 40, reserve 885 and payable 925. A payment of 1000 fills the deductible (40), fills the reserve (885) and leaves 75 excess; reserve allocation is 885. |
| JR-104 excess units | `88` | Approved `JR-104` has deductible 40, reserve 3072 and payable 3112. A payment of 3200 applies 3112 and leaves `3200 - 3112 = 88` excess. |
| Settled count after payments | `3` | The sample batch fully pays `JR-102`, `JR-104` and `JR-106`; `JR-101`, `JR-103` and `JR-105` stay partial-paid. |
| Remaining reserve after payments | `1820` | `JR-101` has `240 - 50 = 190` left; `JR-103` has `1540 - 500 = 1040`; `JR-105` paid only its 100 deductible so its reserve is unchanged at 590; `190 + 1040 + 590 = 1820`. |
| Total applied units after payments | `5232` | `150 + 925 + 500 + 3112 + 100 + 445 = 5232`. |
| Total excess units after payments | `218` | `0 + 75 + 0 + 88 + 0 + 55 = 218`. |

Sample payment table:

| Claim | Payment | Deductible allocated | Reserve allocated | Excess | Applied | Next paid | Next status |
|---|---:|---:|---:|---:|---:|---:|---|
| `JR-101` | 150 | 100 | 50 | 0 | 150 | 150 | `partial-paid` |
| `JR-102` | 1000 | 40 | 885 | 75 | 925 | 925 | `settled` |
| `JR-103` | 500 | 0 | 500 | 0 | 500 | 500 | `partial-paid` |
| `JR-104` | 3200 | 40 | 3072 | 88 | 3112 | 3112 | `settled` |
| `JR-105` | 100 | 100 | 0 | 0 | 100 | 100 | `partial-paid` |
| `JR-106` | 500 | 100 | 345 | 55 | 445 | 445 | `settled` |

The sample batch summary has `claimCount: 6`, `bandCounts: { small: 2, medium: 3, large: 1 }`,
`statusCounts: { intake: 0, review: 0, approved: 0, 'partial-paid': 3, settled: 3, closed: 0, denied: 0 }`,
`totalReserveUnits: 6672`, `totalPayableUnits: 7052`, `totalPaidUnits: 5232`,
`remainingReserveUnits: 1820`, `remainingPayableUnits: 1820` and `settledCount: 3`.

`parseClaimNotice(RAW_VALID_NOTICE)` returns `ok: true` with claim id `JR-107` and policy id
`PL-2030`. `parseClaimNotice(RAW_INVALID_NOTICE)` returns `ok: false` with these seven issues
in this exact order:

- `claimId` (`invalid-id`)
- `channel` (`invalid-type`)
- `coverageTier` (`invalid-option`)
- `reportedLagDays` (`not-integer`)
- `claimedUnits` (`out-of-range`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

## D02

| Check | Value | Derivation |
|---|---|---|
| Sample bond count | `6` | `SAMPLE_BONDS` has six rows, `AB-101` to `AB-106`. |
| Invalid term issue count | `8` | `RAW_INVALID_BOND` gives `bondId` (`invalid-id`), `frequency` (`invalid-type`), `creditTier` (`invalid-option`), `faceUnits` (`out-of-range`), `couponRateBps` (`not-integer`), `yearsToMaturity` (`out-of-range`), `alpha` (`unknown-key`) and `zeta` (`unknown-key`). |
| Period count sequence | `4,6,8,2,4,4` | Rows use years times periods per year: `4*1=4`, `3*2=6`, `2*4=8`, `2*1=2`, `2*2=4`, `1*4=4`. |
| Total coupon units | `864` | Coupon per period is `40,30,40,0,37,14`; multiply by periods `4,6,8,2,4,4`: `160+180+320+0+148+56=864`. |
| AB-103 present value at base yield | `2050` | Quarterly speculative: discount yield `450+160=610`, period yield `floor(610/4)=152`, coupon `floor(2000*800/(10000*4))=40`, final flow `2040`, factors `9848,9696,9544,9392,9240,9088,8936,8784`, discounted flows `39,38,38,37,36,36,35,1791`, sum `2050`. |
| AB-103 present value after +100 bps | `2008` | Market yield `450+100=550`, discount yield `550+160=710`, period yield `floor(710/4)=177`, factors `9823,9646,9469,9292,9115,8938,8761,8584`, discounted flows `39,38,37,37,36,35,35,1751`, sum `2008`. |
| Price-class sequence | `discount,premium,premium,discount,discount,premium` | Base present values are `950,1004,2050,447,1496,810`; compare with faces `1000,1000,2000,500,1500,800`: less is `discount`, greater is `premium`. |
| Weighted duration in milli-years | `2529` | Year-weighted flows `4400,3315,4360,1000,3185,835` divided by `950,1004,2050,447,1496,810` give row durations `4631,3301,2126,2237,2129,1030`; weighted sum `17091177`, `floor(17091177/6757)=2529`. |
| Total undiscounted units | `7664` | Principal faces sum `1000+1000+2000+500+1500+800=6800`; coupons sum `864`; `6800+864=7664`. Row totals are `1160,1180,2320,500,1648,856`. |
| Total present-value drop after +100 bps | `171` | Base total present value is `950+1004+2050+447+1496+810=6757`; +100 totals are `905+972+2008+437+1462+802=6586`; `6757-6586=171`. |

Per-bond sample table:

| Bond | Periods | Coupon per period | Discount yield bps | Period yield bps | Undiscounted | PV at 450 | PV at 550 | Price class | Duration milli-years |
|---|---:|---:|---:|---:|---:|---:|---:|---|---:|
| `AB-101` | 4 | 40 | 475 | 475 | 1160 | 950 | 905 | `discount` | 4631 |
| `AB-102` | 6 | 30 | 525 | 262 | 1180 | 1004 | 972 | `premium` | 3301 |
| `AB-103` | 8 | 40 | 610 | 152 | 2320 | 2050 | 2008 | `premium` | 2126 |
| `AB-104` | 2 | 0 | 525 | 525 | 500 | 447 | 437 | `discount` | 2237 |
| `AB-105` | 4 | 37 | 475 | 237 | 1648 | 1496 | 1462 | `discount` | 2129 |
| `AB-106` | 4 | 14 | 525 | 131 | 856 | 810 | 802 | `premium` | 1030 |

The sample portfolio summary at `BASE_MARKET_YIELD_BPS` has `bondCount: 6`,
`frequencyCounts: { annual: 2, semiannual: 2, quarterly: 2 }`,
`tierCounts: { prime: 2, seasoned: 3, speculative: 1 }`,
`priceClassCounts: { premium: 3, par: 0, discount: 3 }`, `totalFaceUnits: 6800`,
`totalUndiscountedUnits: 7664`, `totalPresentValueUnits: 6757`,
and `weightedDurationMilliYears: 2529`. At
`BASE_MARKET_YIELD_BPS + 100`, `totalPresentValueUnits` is `6586`.

`parseBondTerms(RAW_VALID_BOND)` returns `ok: true` with bond id `AB-107` and issuer id
`IS-2030`. `parseBondTerms(RAW_INVALID_BOND)` returns `ok: false` with these eight issues in
this exact order:

- `bondId` (`invalid-id`)
- `frequency` (`invalid-type`)
- `creditTier` (`invalid-option`)
- `faceUnits` (`out-of-range`)
- `couponRateBps` (`not-integer`)
- `yearsToMaturity` (`out-of-range`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

## D03

| Check | Value | Derivation |
|---|---|---|
| Sample account count | `6` | `SAMPLE_ACCOUNTS` has six rows, `AC-101` to `AC-501`. |
| Invalid entry issue count | `9` | `RAW_INVALID_ENTRY` gives `entryId` (`invalid-id`), `period` (`out-of-range`), `lines[0].accountId` (`invalid-id`), `lines[0].amountUnits` (`out-of-range`), `lines[1].side` (`invalid-option`), `lines[1].amountUnits` (`not-integer`), `lines[2].memo` (`unknown-key`), `alpha` (`unknown-key`) and `zeta` (`unknown-key`). |
| Sample entry count | `6` | `SAMPLE_ENTRIES` has six rows, `JE-101` to `JE-106`. |
| JE-106 debit units | `75` | Lines debit `AC-102` for `40` and `AC-501` for `35`, so `40 + 35 = 75`; credit `AC-201` for `75`; difference `0`. |
| Invalid posting issue count | `3` | `INVALID_POSTING_ENTRIES` gives `entries[0].lines[1].accountId` (`unknown-account`), `entries[1].entryId` (`duplicate-entry`) and `entries[1]` (`unbalanced`). |
| Total journal line count | `13` | Entry line counts are `2,2,2,2,2,3`: `2+2+2+2+2+3 = 13`. |
| Period 2 debit units | `720` | `entriesInPeriod(SAMPLE_ENTRIES, 2)` returns `JE-104` (debit `300`) and `JE-105` (debit `420`): `300 + 420 = 720`. |
| Closing trial-balance debit total | `3325` | Closing debits are `2220,590,300,0,0,215`: `2220+590+300+0+0+215 = 3325`; closing credits are `480,0,1025,800,1020,0 = 3325`. |
| Cash closing normal balance | `1740` | `AC-101` is an asset with normal side debit: opening debit `1200`, debit movement `600+420=1020`, credit movement `180+300=480`, so `1200 + 1020 - 480 = 1740`. |
| Accounting-equation difference | `0` | Type normal balances are asset `1740+590=2330`, liability `725`, equity `800`, revenue `1020` and expense `215`; `2330 - 725 - 800 - 1020 + 215 = 0`. |

Per-account sample table after posting `SAMPLE_ENTRIES` to `SAMPLE_ACCOUNTS`:

| Account | Type | Normal side | Opening debit | Opening credit | Debit movement | Credit movement | Closing debit | Closing credit | Normal balance |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| `AC-101` | `asset` | `debit` | 1200 | 0 | 1020 | 480 | 2220 | 480 | 1740 |
| `AC-102` | `asset` | `debit` | 300 | 0 | 290 | 0 | 590 | 0 | 590 |
| `AC-201` | `liability` | `credit` | 0 | 700 | 300 | 325 | 300 | 1025 | 725 |
| `AC-301` | `equity` | `credit` | 0 | 800 | 0 | 0 | 0 | 800 | 800 |
| `AC-401` | `revenue` | `credit` | 0 | 0 | 0 | 1020 | 0 | 1020 | 1020 |
| `AC-501` | `expense` | `debit` | 0 | 0 | 215 | 0 | 215 | 0 | 215 |

`postEntries(SAMPLE_ACCOUNTS, SAMPLE_ENTRIES)` returns `ok: true` with `entryCount: 6` and
the six balances above in chart order. `trialBalance` gives `accountCount: 6`,
`totalDebitUnits: 3325`, `totalCreditUnits: 3325`, `differenceUnits: 0` and `balanced: true`.
`typeNormalBalanceUnits` gives the five type normal balances above (`asset` 2330, `liability`
725, `equity` 800, `revenue` 1020, `expense` 215). `summarizeLedger` gives `accountCount: 6`, `entryCount: 6`, `lineCount: 13`,
`totalDebitUnits: 3325`, `totalCreditUnits: 3325`, `differenceUnits: 0`, `balanced: true`,
those type normal balances and `accountingEquationDifferenceUnits: 0`.

`parseJournalEntry(RAW_VALID_ENTRY)` returns `ok: true` with entry id `JE-301`, account ids
`AC-101` and `AC-201`, period `4` and unchanged sides and amounts.
`parseJournalEntry(RAW_INVALID_ENTRY)` returns `ok: false` with these nine issues in this exact
order:

- `entryId` (`invalid-id`)
- `period` (`out-of-range`)
- `lines[0].accountId` (`invalid-id`)
- `lines[0].amountUnits` (`out-of-range`)
- `lines[1].side` (`invalid-option`)
- `lines[1].amountUnits` (`not-integer`)
- `lines[2].memo` (`unknown-key`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

`postEntries(SAMPLE_ACCOUNTS, INVALID_POSTING_ENTRIES)` returns `ok: false` with these three
issues in this exact order:

- `entries[0].lines[1].accountId` (`unknown-account`)
- `entries[1].entryId` (`duplicate-entry`)
- `entries[1]` (`unbalanced`)

## D04

| Check | Value | Derivation |
|---|---|---|
| Sample run count | `3` | `SAMPLE_REQUESTS` has three rows, `SIM-101` to `SIM-103`. |
| Invalid request issue count | `9` | `RAW_INVALID_REQUEST` gives `runId` (`invalid-id`), `channel` (`invalid-option`), `seed` (`out-of-range`), `drawCount` (`not-integer`), `weights[0]` (`out-of-range`), `weights[1]` (`invalid-type`), `weights[2]` (`out-of-range`), `alpha` (`unknown-key`) and `zeta` (`unknown-key`). |
| SIM-101 draw total units | `1094` | Draws are `163, 570, 309, 52`, so `163+570+309+52=1094`. |
| SIM-102 draw total units | `2269` | Draws are `28, 231, 711, 863, 436`, so `28+231+711+863+436=2269`. |
| Sample observation count | `6` | `SAMPLE_OBSERVATIONS` has six rows, `OB-101` to `OB-106`. |
| Invalid batch issue count | `3` | `INVALID_OBSERVATION_BATCH` gives `observations[1].pairId` (`duplicate-pair`), `observations[2].pairId` (`duplicate-pair`) and `observations` (`zero-x-variance`). |
| Regression slope milli-units | `2000` | Numerator `6*245-21*60=210`, denominator `6*91-21*21=105`, slope `210/105=2`, so `2*1000=2000`. |
| Regression residual-squares milli-units | `12000` | Residuals are `1, -2, 1, 1, -2, 1`, squares sum to `1+4+1+1+4+1=12`, so `12*1000=12000`. |
| Prediction at x=5 milli-units | `13000` | `2000*5+3000=10000+3000=13000`. |
| R-squared milli | `854` | Total squares are `82`, residual squares are `12`, `1-12/82=70/82≈0.8536585`, rounded to `854` milli. |

The full sample fit is `SAMPLE_FIT` above. `validateObservationBatch(SAMPLE_OBSERVATIONS)` gives
`observationCount: 6`, `xSumUnits: 21` and `ySumUnits: 60`. `summarizeStudy` with `SIM-101`
gives the ten summary fields listed in the study-summary section.

`parseSimulationRequest(RAW_VALID_REQUEST)` returns `ok: true` with run id `SIM-301`, channel
`stress`, seed `15`, draw count `2`, offset `5` and weights `[4, 8]`.
`parseSimulationRequest(RAW_INVALID_REQUEST)` returns `ok: false` with these nine issues in this
exact order:

- `runId` (`invalid-id`)
- `channel` (`invalid-option`)
- `seed` (`out-of-range`)
- `drawCount` (`not-integer`)
- `weights[0]` (`out-of-range`)
- `weights[1]` (`invalid-type`)
- `weights[2]` (`out-of-range`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

The sample draw sequences and summaries are:

| Run | Channel | Seed | Draws | Total units | Min units | Max units | Mean milli-units | Range units |
|---|---|---:|---|---:|---:|---:|---:|---:|
| `SIM-101` | `baseline` | 7 | `163, 570, 309, 52` | 1094 | 52 | 570 | 273500 | 518 |
| `SIM-102` | `stress` | 42 | `28, 231, 711, 863, 436` | 2269 | 28 | 863 | 453800 | 835 |
| `SIM-103` | `baseline` | 900 | `339, 642, 633` | 1614 | 339 | 642 | 538000 | 303 |

For `SIM-101`, the baseline states are `148, 545, 294, 27`, the weights cycle `5, 15, 5, 15`,
and the draws are `(148+10+5)=163`, `(545+10+15)=570`, `(294+10+5)=309` and
`(27+10+15)=52`. Their sum is `163+570+309+52=1094`. For `SIM-102`, the stress states are
`7, 202, 687, 842, 407`, the weights cycle `1, 9, 4, 1, 9`, and the draws are
`(7+20+1)=28`, `(202+20+9)=231`, `(687+20+4)=711`, `(842+20+1)=863` and `(407+20+9)=436`.
Their sum is `28+231+711+863+436=2269`.

`validateObservationBatch(INVALID_OBSERVATION_BATCH)` returns `ok: false` with these three
issues in this exact order:

- `observations[1].pairId` (`duplicate-pair`)
- `observations[2].pairId` (`duplicate-pair`)
- `observations` (`zero-x-variance`)

For `SAMPLE_OBSERVATIONS`, `n=6`, `sumX=21`, `sumY=60`, `sumXX=91` and `sumXY=245`. The means
are `meanX=21/6=3.5` (`3500` milli-units) and `meanY=60/6=10` (`10000` milli-units). The slope
numerator is `6*245-21*60=1470-1260=210`, the denominator is `6*91-21*21=546-441=105`, and the
slope is `210/105=2` (`2000` milli-units). The intercept is `10-2*3.5=3` (`3000`
milli-units). At `xUnits` `1, 2, 3, 4, 5, 6`, the predicted values are `5, 7, 9, 11, 13, 15`,
the residuals are `1, -2, 1, 1, -2, 1`, their sum is `0`, their squares sum to
`1+4+1+1+4+1=12` (`12000` milli-units), and the total squares sum to
`16+25+0+4+1+36=82` (`82000` milli-units). The rounded R-squared is `854` milli because
`1-12/82=70/82≈0.8536585`. The prediction at `xUnits` `5` is `2000*5+3000=13000` milli-units.
The full sample `fit` is:

```ts
const SAMPLE_FIT: RegressionFit = {
  observationCount: 6,
  xSumUnits: 21,
  ySumUnits: 60,
  xMeanMilliUnits: 3500,
  yMeanMilliUnits: 10000,
  slopeMilliUnits: 2000,
  interceptMilliUnits: 3000,
  residualSumMilliUnits: 0,
  residualSquaresMilliUnits: 12000,
  totalSquaresMilliUnits: 82000,
  rSquaredMilli: 854,
};
```

- For `SAMPLE_REQUESTS[0]` (`SIM-101`) and `SAMPLE_OBSERVATIONS`, `summarizeStudy` returns the
  summary with `runId: 'SIM-101'`, `drawCount: 4`, `drawTotalUnits: 1094`,
  `drawMeanMilliUnits: 273500`, `drawRangeUnits: 518`, `observationCount: 6`,
  `slopeMilliUnits: 2000`, `interceptMilliUnits: 3000`, `residualSquaresMilliUnits: 12000` and
  `rSquaredMilli: 854`.

## D05

| Check | Value | Derivation |
|---|---|---|
| Sample employee count | `6` | `SAMPLE_EMPLOYEES` has six rows, `EM-101` to `EM-106`. |
| Invalid employee issue count | `7` | `RAW_INVALID_EMPLOYEE` gives `employeeId` (`invalid-id`), `departmentId` (`invalid-id`), `status` (`invalid-option`), `grade` (`out-of-range`), `salaryUnits` (`not-integer`), `alpha` (`unknown-key`) and `zeta` (`unknown-key`). |
| Sample assignment count | `7` | `SAMPLE_ASSIGNMENTS` has seven rows, `AS-101` to `AS-107`. |
| Invalid key issue count | `5` | `INVALID_KEY_*` gives `departments[2].departmentId` (`duplicate-primary-key`), `employees[1].employeeId` (`duplicate-primary-key`), `assignments[1].assignmentId` (`duplicate-primary-key`), `assignments[2].employeeId+projectCode` (`duplicate-unique-key`) and `assignments[3].employeeId+projectCode` (`duplicate-unique-key`). |
| Sample department count | `4` | `SAMPLE_DEPARTMENTS` has four rows, `DP-101` to `DP-104`. |
| Reference issue count | `5` | `INVALID_REFERENCE_*` gives `employees[2].departmentId` (`unknown-department`), `assignments[1].employeeId` (`unknown-employee`), `assignments[3].employeeId` (`unknown-employee`), `departments[0].departmentId` (`department-over-budget`) and `departments[1].departmentId` (`department-over-budget`). |
| Restrict blocking id count | `5` | Deleting `DP-102` with `restrict` blocks on employees `EM-103`, `EM-105` and assignments `AS-104`, `AS-105`, `AS-107`, so `2+3=5`. |
| Cascade remaining hours units | `170` | Deleting `DP-102` with `cascade` removes `AS-104`, `AS-105` and `AS-107`; remaining hours are `40+25+60+45=170`. |
| Sample total hours units | `235` | Sample assignment hours are `40+25+60+30+20+45+15=235`. |
| Audit issue count | `6` | `INVALID_REGISTRY_*` gives `employees[3].employeeId` (`duplicate-primary-key`), `assignments[2].assignmentId` (`duplicate-primary-key`), `assignments[3].employeeId+projectCode` (`duplicate-unique-key`), `employees[2].departmentId` (`unknown-department`), `assignments[4].employeeId` (`unknown-employee`) and `departments[1].departmentId` (`department-over-budget`). |

The sample registry has zero integrity issues. The invalid fixtures are field-valid rows whose
problems are key, reference, budget or audit rules, as stated in each section.

`parseEmployeeRow(RAW_VALID_EMPLOYEE)` returns `ok: true` with employee id `EM-307`, department
id `DP-102`, status `probation`, grade `2` and salary `375`.
`parseEmployeeRow(RAW_INVALID_EMPLOYEE)` returns `ok: false` with these seven issues in this
exact order:

- `employeeId` (`invalid-id`)
- `departmentId` (`invalid-id`)
- `status` (`invalid-option`)
- `grade` (`out-of-range`)
- `salaryUnits` (`not-integer`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

`validateKeys(INVALID_KEY_DEPARTMENTS, INVALID_KEY_EMPLOYEES, INVALID_KEY_ASSIGNMENTS)` returns
`ok: false` with these five issues in this exact order:

- `departments[2].departmentId` (`duplicate-primary-key`)
- `employees[1].employeeId` (`duplicate-primary-key`)
- `assignments[1].assignmentId` (`duplicate-primary-key`)
- `assignments[2].employeeId+projectCode` (`duplicate-unique-key`)
- `assignments[3].employeeId+projectCode` (`duplicate-unique-key`)

The invalid key fixture rows obey the field bounds. Its issues are purely key issues. For
`SAMPLE_DEPARTMENTS`, `SAMPLE_EMPLOYEES` and `SAMPLE_ASSIGNMENTS`, `validateKeys` returns
`ok: true` with `departmentCount: 4`, `employeeCount: 6`, `assignmentCount: 7`,
`distinctAssignedEmployeeCount: 5` and `totalHoursUnits: 235`.

Call `checkReferences` with `INVALID_REFERENCE_DEPARTMENTS`, `INVALID_REFERENCE_EMPLOYEES`
and `INVALID_REFERENCE_ASSIGNMENTS`; it returns `ok: false` with these five issues in this exact
order:

- `employees[2].departmentId` (`unknown-department`): `EM-303` points to `DP-999`.
- `assignments[1].employeeId` (`unknown-employee`): `AS-302` points to `EM-999`.
- `assignments[3].employeeId` (`unknown-employee`): `AS-304` points to `EM-998`.
- `departments[0].departmentId` (`department-over-budget`): `DP-301` has salaries
  `400+450=850`, above its budget `500`.
- `departments[1].departmentId` (`department-over-budget`): `DP-302` has salaries
  `350+250=600`, above its budget `300`.

`DP-303` has no matching employees, so its salary total is `0` and it has no issue. For
`SAMPLE_DEPARTMENTS`, `SAMPLE_EMPLOYEES` and `SAMPLE_ASSIGNMENTS`, `checkReferences` returns
`ok: true` with `departmentCount: 4`, `employeeCount: 6`, `assignedEmployeeCount: 5`,
`totalSalaryUnits: 2760` and `totalBudgetUnits: 3400`. Department salary totals are
`1070 <= 1200`, `650 <= 800`, `560 <= 800` and `480 <= 600`.

For the sample registry, deleting department `DP-102` with `restrict` returns `ok: false`, code
`delete-restricted` and `blockingIds` `['EM-103', 'EM-105', 'AS-104', 'AS-105', 'AS-107']`.
The dependent employees are `EM-103` and `EM-105`; their dependent assignments
are `AS-104`, `AS-105` and `AS-107`, so the blocking list has five ids. Deleting `DP-102` with
`cascade` succeeds with `deletedDepartmentIds: ['DP-102']`,
`deletedEmployeeIds: ['EM-103', 'EM-105']`,
`deletedAssignmentIds: ['AS-104', 'AS-105', 'AS-107']`, `remainingDepartmentCount: 3`,
`remainingEmployeeCount: 4`, `remainingAssignmentCount: 4` and `remainingHoursUnits: 170`
because the remaining assignments are `AS-101` (`40`), `AS-102` (`25`), `AS-103` (`60`) and
`AS-106` (`45`), and `40+25+60+45=170`. Deleting employee `EM-103` with `restrict` returns
`blockingIds: ['AS-104', 'AS-105']`; with `cascade` it removes `EM-103`, `AS-104` and `AS-105`
and leaves `185` hours. Employee `EM-106` has no assignments, so either policy deletes only
`EM-106` and leaves `235` hours.

Call `auditRegistry` with `INVALID_REGISTRY_DEPARTMENTS`, `INVALID_REGISTRY_EMPLOYEES` and
`INVALID_REGISTRY_ASSIGNMENTS`; it returns `ok: false` with `departmentCount: 3`, `employeeCount: 4`,
`assignmentCount: 5`, `totalBudgetUnits: 1500`, `totalSalaryUnits: 1250`,
`totalHoursUnits: 150`, `issueCount: 6` and these issues in this exact order:

- `employees[3].employeeId` (`duplicate-primary-key`)
- `assignments[2].assignmentId` (`duplicate-primary-key`)
- `assignments[3].employeeId+projectCode` (`duplicate-unique-key`)
- `employees[2].departmentId` (`unknown-department`)
- `assignments[4].employeeId` (`unknown-employee`)
- `departments[1].departmentId` (`department-over-budget`)

The budget issue comes from `DP-402`: employees `EM-402` (`450`) and the duplicate `EM-401`
row (`100`) match `DP-402`, so `450+100=550` exceeds budget `300`. `DP-401` has only `400` in
salaries against budget `500`, and `DP-403` has no matching employees. For
`SAMPLE_DEPARTMENTS`, `SAMPLE_EMPLOYEES` and `SAMPLE_ASSIGNMENTS`, `auditRegistry` returns
`ok: true`, counts `4`, `6` and `7`, totals `3400`, `2760` and `235`, `issueCount: 0` and
`issues: []`.

## D06

| Check | Value | Derivation |
|---|---|---|
| Sample quantity count | `6` | `SAMPLE_QUANTITIES` has six rows, `QT-101` to `QT-106`. |
| Invalid quantity issue count | `7` | `RAW_INVALID_QUANTITY` gives `quantityId` (`invalid-id`), `benchId` (`invalid-id`), `kind` (`invalid-option`), `exponentK` (`out-of-range`), `valueMilli` (`not-integer`), `alpha` (`unknown-key`) and `zeta` (`unknown-key`). |
| Sample total value milli | `24700` | `1200+3500+2500+4000+6000+7500=24700`. |
| Invalid dimension issue count | `5` | `INVALID_DIMENSION_QUANTITIES` gives `quantities[1].quantityId` (`duplicate-quantity-id`) and mismatches at `quantities[2].dimension`, `quantities[3].dimension`, `quantities[4].dimension` and `quantities[5].dimension`. |
| Sample bench count | `4` | `SAMPLE_THERMAL_BENCHES` has four rows, `BN-101` to `BN-104`. |
| Invalid thermal issue count | `5` | `INVALID_THERMAL_BENCHES` and `INVALID_THERMAL_RUNS` give `runs[1].benchId` (`unknown-bench`), `runs[5].benchId` (`unknown-bench`), `runs[2].residualMilli` (`energy-imbalance`), `benches[1].heatLimitMilli` (`heat-limit-exceeded`) and `benches[2].heatLimitMilli` (`heat-limit-exceeded`). |
| Sample mechanical state count | `5` | `SAMPLE_MECHANICAL_STATES` has five rows, `MS-101` to `MS-105`. |
| Invalid mechanical issue count | `4` | `INVALID_MECHANICAL_STATES` gives `states[1].stateId` (`duplicate-state-id`) and `energy-over-limit` at `states[3].energyUnits`, `states[4].energyUnits` and `states[5].energyUnits`. |
| Sample total energy units | `7150` | Kinetic scores are `200+1200+900+500+1800=4600`; potential scores are `100+300+800+1250+100=2550`; total `4600+2550=7150`. |
| Audit issue count | `6` | `INVALID_REGISTRY_*` gives `quantities[1].quantityId` (`duplicate-quantity-id`), `quantities[2].dimension` (`dimension-mismatch`), `runs[1].benchId` (`unknown-bench`), `runs[2].residualMilli` (`energy-imbalance`), `states[1].stateId` (`duplicate-state-id`) and `states[2].energyUnits` (`energy-over-limit`). |

The sample registry has zero integrity issues. The invalid fixtures are field-valid rows whose
problems are dimension, balance, limit or audit rules, as stated in each section.

`RAW_VALID_QUANTITY` parses to `quantityId: 'QT-307'`, `benchId: 'BN-102'`, `kind: 'energy'`,
`dimension: { L: 2, M: 1, T: -2, K: 0 }` and `valueMilli: 4200`.
`parseQuantityRow(RAW_INVALID_QUANTITY)` returns `ok: false` with `7` issues in this exact order:

- `quantityId` (`invalid-id`)
- `benchId` (`invalid-id`)
- `kind` (`invalid-option`)
- `exponentK` (`out-of-range`)
- `valueMilli` (`not-integer`)
- `alpha` (`unknown-key`)
- `zeta` (`unknown-key`)

`validateDimensions(INVALID_DIMENSION_QUANTITIES)` returns `ok: false` with `5` issues in this
exact order: `quantities[1].quantityId` (`duplicate-quantity-id`),
`quantities[2].dimension` (`dimension-mismatch`), `quantities[3].dimension`
(`dimension-mismatch`), `quantities[4].dimension` (`dimension-mismatch`) and
`quantities[5].dimension` (`dimension-mismatch`). Row `2` is a velocity with `T: 0` instead of
`T: -1`; row `3` is a force with `L: 2` instead of `L: 1`; row `4` is an energy row with `K: 1`
instead of `K: 0`; row `5` is a power row with `T: -2` instead of `T: -3`.

For the sample runs, the residuals are `0`, `10`, `20`, `-20` and `25`, so all runs are balanced.
Bench heat totals are `BN-101: 3000+1800=4800` at limit `6000`, `BN-102: 2500+1600=4100` at
limit `5000`, `BN-103: 3500` at limit `4000`, and `BN-104: 0` at limit `3000`.
`checkThermalRuns(SAMPLE_THERMAL_BENCHES, SAMPLE_THERMAL_RUNS)` returns `ok: true` with
`benchCount: 4`, `runCount: 5`, `totalHeatInMilli: 12400` and
`totalWorkOutMilli: 3465`.

`checkThermalRuns(INVALID_THERMAL_BENCHES, INVALID_THERMAL_RUNS)` returns `ok: false` with `5`
issues in this exact order:

- `runs[1].benchId` (`unknown-bench`) for `BN-999`.
- `runs[5].benchId` (`unknown-bench`) for `BN-998`.
- `runs[2].residualMilli` (`energy-imbalance`) because `1800+200-1500-474=26`, greater than `25`.
- `benches[1].heatLimitMilli` (`heat-limit-exceeded`) because `BN-202` receives
  `1800+1000=2800`, greater than limit `2500`.
- `benches[2].heatLimitMilli` (`heat-limit-exceeded`) because `BN-203` receives `2600`, greater
  than limit `2500`.

For the sample states, the kinetic scores are `200`, `1200`, `900`, `500` and `1800`; the
potential scores are `100`, `300`, `800`, `1250` and `100`; the totals are `300`, `1500`, `1700`,
`1750` and `1900`. Every score is at most `20000`.
`checkMechanics(SAMPLE_MECHANICAL_STATES)` returns `ok: true` with `stateCount: 5`,
`totalKineticUnits: 4600`, `totalPotentialUnits: 2550` and `totalEnergyUnits: 7150`.

`checkMechanics(INVALID_MECHANICAL_STATES)` returns `ok: false` with `4` issues in this exact
order:

- `states[1].stateId` (`duplicate-state-id`) because `MS-201` repeats.
- `states[3].energyUnits` (`energy-over-limit`) because `MS-203` scores
  `8*50*50 + 8*50*10 = 20000 + 4000 = 24000`.
- `states[4].energyUnits` (`energy-over-limit`) because `MS-204` scores
  `9*50*50 + 9*50*10 = 22500 + 4500 = 27000`.
- `states[5].energyUnits` (`energy-over-limit`) because `MS-205` scores
  `10*50*50 + 10*50*10 = 25000 + 5000 = 30000`.

Call `auditRegistry` with those four invalid fixtures. It returns `ok: false` with
`quantityCount: 3`, `benchCount: 2`, `runCount: 3`, `stateCount: 3`, `totalValueMilli: 6000`,
`totalHeatInMilli: 3700`, `totalWorkOutMilli: 100`, `totalEnergyUnits: 24311`,
`issueCount: 6` and these issues in this exact order:

- `quantities[1].quantityId` (`duplicate-quantity-id`)
- `quantities[2].dimension` (`dimension-mismatch`)
- `runs[1].benchId` (`unknown-bench`)
- `runs[2].residualMilli` (`energy-imbalance`)
- `states[1].stateId` (`duplicate-state-id`)
- `states[2].energyUnits` (`energy-over-limit`)

The totals come from `1000+2000+3000=6000` for values, `1000+500+2200=3700` for heat input,
`0+0+100=100` for work output, and `300+11+24000=24311` for energy: `MS-301` row `0` scores
`2*10*10 + 2*5*10 = 200+100=300`; the duplicate `MS-301` row scores
`1*1*1 + 1*1*10 = 1+10=11`; and `MS-302` scores `8*50*50 + 8*50*10 = 20000+4000=24000`.
`TR-303` has residual `2200+0-2000-100=100`, and `BN-302` receives `2200` at limit `2500`, so
there is no heat-limit issue. For the sample registry, `auditRegistry` returns `ok: true`, counts
`6`, `4`, `5` and `5`, totals `24700`, `12400`, `3465` and `7150`, `issueCount: 0` and
`issues: []`.
