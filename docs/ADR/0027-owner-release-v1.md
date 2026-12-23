# ADR 0027: Owner decisions for v1.0 and v1.1

Status: accepted by the owner, 2026-12-23. This ADR overrides SPEC-v1, the amendments, PRODUCT.md
and AGENTS.md where they conflict.

## Purpose

Teach a working developer to turn a written business rule into typed, tested code, with category
theory as the design tool: prose rule → predicates → types → composed functions → tested code.
Teaching comes before process. When a choice is open, take the one that helps the learner do this.
Add no gates, amendments or anti-forgery code.

## Decisions for v1.0

1. All 22 lessons open from fresh progress. Prerequisites are advice for lessons. They still gate
   module and capstone passes. An unwritten module is skipped in that gate and shows as "Roadmap".
   The course starts at M01.
2. M01 to M04 and M08 to M12 get assessments in the M13 format. Course completion is every written
   module plus C01 to C06. There is no certificate.
3. Capstone pages show their briefs, also offline. No brief gives an assessment answer.
4. D02 measures duration in years: `D = sum((t/m) × CF) / PV`, consistent with the linear discount
   factor. The factor floor is handled explicitly.
5. C04 is a benefit classification and weighting exercise, not a valuation engine.
6. The shell checker keeps the meaning of quotes: `cd "~"` is not `cd ~`, `ls "*.ts"` is not
   `ls *.ts`, `"a\b"` keeps its backslash, and `git add "."` passes.
7. The interface states the real rule: 10 of 10 exact answers. "Reviewed" becomes
   "Agent-reviewed". A capstone pass says "answers checked, code not verified". C01 has a
   downloadable test file.
8. In a Cartesian closed category with coproducts, distributivity is a theorem, not an extra
   condition.
9. `npm audit` alerts are fixed if the tests stay green. No licence is chosen here.

## Decisions for v1.1

M05, M06, M07, M17, M22, M23, M24 and M26 get two lessons and one assessment each. A lesson starts
from one fictional pension rule in prose and ends with tested code. It shows the simple solution
first and then what the abstraction improves. It separates what the compiler checks, what tests
sample and what a proof shows. Its code is compiled and run with the pinned compiler. It cites a
stored snapshot or a new official source; with no source, the claim is left out. All of it is
labelled as agent-written.

## Consequences

- Stored progress migrates. A pass or an attempt that an older course revision accepted stays valid:
  the record lists the module in `waivedPrerequisites`, and that module's prerequisites are not
  checked again. Self-marked practice attempts move to `earlierPractice`, so they do not use the
  three attempts of the new assessments.
- A change to an expected value in a test is derived in its commit.
- `docs/V1-PLAN.md` holds the work list. Nothing is merged to `main` or deployed by this ADR.
