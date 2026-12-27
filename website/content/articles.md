# Articles

Shorter pieces, mirrored to dev.to and Medium. Each takes a single argument from the books and
works it out at article length — the canonical copy lives here.

## The method

**[Valuable Refusal: Scaling Made Explicit](/articles/valuable-refusal/)**
When a service says no, the no can say who said it and why. Follow it to where it started and add
capacity there, nowhere else; when the cause is outside your system, add nothing and call a human.
Explained first with a restaurant, then with plain HTTP and a container orchestrator.

**[Design Metaprinciples: Less Art, More Engineering](/articles/design-metaprinciples/)**
Principles shape a design; metaprinciples shape how the principles are chosen. Five questions asked
of every design decision (how many ways, where to cut, what may I claim, how much, how to enforce),
each explained with one ordinary thing: a train.

**[Less Art, More Engineering: It Wasn't Measurement](/articles/less-art-more-engineering-revisited/)**
Reporting back on a 2023 promise: the cure for software's subjectivity turned out to be determinism,
not measurement. A derivation two people reach from the same inputs, with the judgment concentrated
where it belongs.

**[How Architecture Emerges](/articles/architecture-derived-not-chosen/)**
Never debate architecture again: eleven questions, six axes, and one worked derivation, from the
answer sheet to a boring program and one database.

**[Software's Second Free Lunch](/articles/softwares-second-free-lunch/)**
Development does not scale by adding people, and AI does not fix it — it cuts the cost of a
worker, not the coupling that caps how many can help. Borrow the trick that makes GPUs scale,
uniform and independent pieces, and building parallelizes; the ceiling moves from Brooks to Amdahl.

**[Read-Point Planning: Your Backlog Is a Cache of Beliefs](/articles/your-backlog-is-a-cache-of-beliefs/)**
Plans do not fail by tangling, they fail by rotting. Mark invalidations when knowledge is
created, verify beliefs only where the plan is read, stamp what you verified — and staleness
becomes a query over git history instead of an opinion.

**[Engineering Is the Checkable Fraction of Your Practice](/articles/engineering-is-the-checkable-fraction/)**
Type inference has refused to guess for fifty years and build systems learned the habit;
decomposition methods never did. Three clauses, the five things they forbid, and a definition of
engineering stated as a ratio rather than a badge.

**[Software's Industrialization Moment](/articles/softwares-industrialization-moment/)**
Electronics has standard parts, and software still invents its resistors. What changes when the
parts of a backend become standard too.

**[The Quiet Consensus](/articles/the-quiet-consensus/)**
People from different languages and traditions keep arriving at one conclusion without coordinating:
the business process, not the data entity, is the natural unit of decomposition.

**[Java Backend Design Technology: A Process-First Methodology](/articles/jbdt-process-first-methodology/)**
The design phase of the technology: deriving structure from the process rather than from a model
of the nouns.

**[Keep the Context Map. Replace the Aggregates.](/articles/keep-the-context-map/)**
Strategic domain-driven design does not rest on tactical DDD, so you can keep one and replace the
other. How to annotate a context map so it feeds a change-driver decomposition.

**[The Underlying Process of Request Processing](/articles/underlying-process/)**
What every backend request actually does, underneath the framework that hides it.

## Patterns and code

**[The Six Patterns That Cover Everything](/articles/six-patterns-that-cover-everything/)**
Leaf, Sequencer, Fork-Join, Condition, Iteration, Aspects — and why the list is closed.

**[From Subjective Opinions to Systematic Analysis: Pattern-Based Code Review](/articles/pattern-based-code-review/)**
How structural patterns turn code review from a matter of taste into something two reviewers can
agree on.

**[Why Interface + Factory? The Java Pattern That Makes Everything Replaceable](/articles/interface-factory-pattern/)**
The smallest structural decision in the technology, and what it buys.

**[Every Test Can Name Why It Exists](/articles/every-test-can-name-why-it-exists/)**
Four kinds of test, each derived from a property of the code rather than chosen from a convention.

**[Revisiting Fluent Builder Pattern](/articles/revisiting-fluent-builder-pattern/)**
A staged builder when some fields have defaults: optional fields move to the end of the chain, and
default methods finish the object in one call.

**[When Types Become the Business Language](/articles/when-types-become-the-business-language/)**
"The customer may not exist" and "placing the order might fail" are statements about the business.
Return types can say them directly.

**[We Should Write Java Code Differently: Let's Get Practical](/articles/lets-get-practical/)**
Three types, `Option`, `Result` and `Promise`, and the few operations they share.

**[We Should Write Java Code Differently: The DI Confusion](/articles/the-di-confusion/)**
Dependency injection assembles an application, and it also acquired a second job: providing its
infrastructure. The two belong apart.

**[We Should Write Java Code Differently: Less Language, More Business](/articles/less-language-more-business/)**
How much of a service method is about the business, and how much is ceremony around it.

## Adoption

**[Fail-Safe Your Legacy Java in One Sprint](/articles/fail-safe-legacy/)**
The smallest change to an existing codebase that pays for itself immediately.

**[Slices: The Right Size for Microservices](/articles/slices/)**
Neither a monolith nor a service per noun — the unit that follows from the process.

## Aether

**[Pragmatica Aether: Let Java Be Java](/articles/aether-let-java-be-java/)**
A runtime that removes the framework instead of adding one.

**[No Framework, No Pain: Writing Aether Slices](/articles/no-framework-no-pain/)**
What writing a slice actually looks like, end to end.

## Earlier writing

[The other articles, by year](/articles/earlier/), are on dev.to and Medium.
