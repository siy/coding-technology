# Part IV — Deploy & operate like a senior

Part III proved the app four ways: as logic, as a cluster under chaos, as a load curve, and
as the destination of a migration. Running it in production is the last skill this book teaches,
and the senior version of it is not the deploy command. It is knowing what the runtime guarantees,
what it does not, and shaping both your operations and your design around the difference. This
part assembles and ships a blueprint, scales one slice without scaling the app, rolls a new
version out without a window, reads what the running cluster reports, and treats the majority-of-
nodes rule as a force on your design rather than a footnote in your runbook.

## Blueprints and shipping a slice

You have slices; production needs them assembled into a deployable unit, placed on a cluster, and
made live — without hand-wiring and without a maintenance window for the first cut. A blueprint is
that assembly: the declarative deployable that names the slices, the same assembling from Part 0
raised to deployment scale. Before anything loads, the cluster checks the config sections those
slices resolve, read from the slice manifests and checked against the node configuration and each
slice's own `resources.toml`.

Operating it is three moves: stand the cluster up once, then push and deploy on each release.

```bash
# once — stand up the cluster (eight phases; config per bootstrap-config.md)
aether cluster bootstrap orders-cluster.toml --wait

# each release
aether -c <node-ip>:8080 artifacts push   org.example:orders:1.0.0
aether -c <node-ip>:8080 blueprints deploy org.example:orders:1.0.0 --wait
```

Coordinates are `group:artifact:version`, and the version is a release: the cluster's artifact
repository is write-once and refuses a SNAPSHOT. `blueprints deploy` appends `:blueprint` for you, and
`--wait` blocks until the deploy settles. The `deploy-prod.sh` that `jbct init` scaffolds emits
exactly these two commands, taking the cluster address from `-c` or `AETHER_ENDPOINT`. The
getting-started tutorial walks the whole path end to end, including a real cloud bootstrap; this
chapter assumes it and works from the operating side.

Why a blueprint rather than a deploy script: because assembling is declarative and
environment-independent (Part 0), one blueprint deploys to Forge, staging, and production and
differs only in the config sections resolved per environment. The deploy is a data operation, not
a rewiring one — which is what makes "configuration change, not code change" hold at the cluster
boundary, not just inside a slice.

Two operational edges of the deploy path are worth knowing before you hit them.

Security gates the push. `artifacts push` requires an OPERATOR or ADMIN identity on a secured
cluster, and clusters are secured by default: an unset `security_mode` means `API_KEY`, and the
bootstrap mints an admin key for exactly this, so the key CI presents is the one the bootstrap
gave you. A cluster bootstrapped with `security_mode = "NONE"` accepts pushes unauthenticated,
each one logged with a security warning, which makes NONE what it sounds like: a development and
evaluation posture in which anyone who can reach the management port can load code into the
cluster. Leave production on the default and hand CI the operator key.

Teardown is honest about failure. `aether cluster destroy` removes the cluster's registry entry
only after the cloud cleanup actually succeeds; a failed cleanup keeps the entry as your handle
for the retry, prints the exact command to re-run, and exits with a distinct `CLEANUP_FAILED`
code, so a CI gate reading the exit code cannot mistake stranded, still-billing VMs for a clean
teardown. `tools/cloud-reaper.sh` is the independent sweep for orphaned cloud resources, and the
CLI names it in the failure message; it is a second opinion, not a workaround.

## Scaling one slice, not the app

A sale drives orders; the payment slice saturates while the catalog idles. Scaling the whole app
to relieve one slice wastes nodes and keeps the two coupled — the thing slicing was meant to undo.
Aether scales on two independent axes instead.

A slice runs a number of instances across nodes, set per slice, so payment can run at fifty while
catalog idles at one, because each slice is its own deployable (Part I). Underneath, the cluster
scales its node count. Both are direct commands:

```bash
aether scale org.example:orders:1.0.0-SNAPSHOT -n 8 --placement WORKER_PREFERRED --wait
aether cluster scale hetzner worker --count 3
```

The blueprint carries the bounds and thresholds (`instances`, `minAvailable`, `maxInstances`,
`scaleUpThreshold`, `scaleDownThreshold`); `--placement` chooses `CORE_ONLY`, `WORKER_PREFERRED`,
or `WORKER_ONLY`. Core nodes stay odd and at least three — that is the majority rule at the end of
this part, wearing its operational face.

The decision can be automatic. A per-slice autoscaler decides each slice from that slice's own
composite load — active invocations and p95 latency, not a cluster-wide CPU average — and moves it
one instance at a time between its min and max. That reactive tier is on by default and runs on the
leader. Above it, a predictive tier forecasts load from a time series and scales ahead of the
curve; it ships but is off by default and needs an operator-trained model, so treat it as opt-in
rather than assumed. A third, LLM-driven planning tier is on the roadmap and not in the runtime —
name it as the direction of travel, don't reach for it.

Why scale per slice: because slices are independent deployables, the unit of scaling is the unit
of load, so you add capacity exactly where the pressure is and nowhere else. And because the
reactive decision reads each slice's own signal, a busy payment slice never drags the idle catalog
up alongside it.

## Shipping a new version without a window

A new orders version is ready at two on a Tuesday. You want it live without a maintenance window,
and without betting everything on it being correct. The basic deploy, `aether deploy <coords>`, is
the same immediate deploy as `blueprints deploy`, and it does not give you that. It orders the old
version of every changed slice to unload as soon as the new version is the target, so those slices
are down until the new version serves, and more instances do not help. A rollout keeps the old
version loaded beside the new one until you say you are done:

```bash
aether deploy org.example:orders:1.1.0 --canary -n 3
aether deploy status   <deploymentId>
aether deploy promote  <deploymentId>     # records the next stage
aether deploy complete <deploymentId>     # keeps the new version, ends the rollout
aether deploy rollback <deploymentId>     # or makes the old version the target again
```

Read this as two versions running side by side, and nothing more. The new version does real work
from the start, before any `promote`: a node that hosts it answers HTTP requests with it, its
scheduled tasks run, and its ephemeral topic subscribers handle each message as well as the old
version's do. `promote` records a stage and moves no traffic. So the two versions have to be safe
to run together, and `rollback` does not undo what the new version has already done.

You are the one who watches. Nothing compares the new version with the old one, and nothing
promotes a rollout or rolls it back for you: read the metrics and logs of the new version before
you `promote` and before you `complete`. The automatic rollback manager covers versions outside a
rollout only.

> _Not there yet: a rollout that gives the new version a chosen share of the traffic and checks its
> health at each stage. That is planned. The command line already accepts options for it, and they
> have no effect: `--traffic`, `--error-rate`, `--latency`, `--drain-timeout`, `--manual-approval`.
> `--blue-green` and `--rolling` also run both versions side by side; blue-green has no single
> moment when the traffic switches, and rolling does not shift it gradually._

<!-- BANNER:deploy-mixed-version-434 status:rc3 remove-when:#434-ships -->
> _Status as of rc3 (#434): these strategies roll a new **slice** version across a cluster whose
> nodes all run the **same Aether release**. They are not a cluster-binary upgrade. There is no
> version negotiation on the cluster wire yet, so nodes on different Aether protocol versions cannot
> decode each other; the rule for upgrading Aether itself is rebuild-together — every node on one
> release. Roll your application out slice by slice; upgrade the runtime as a fleet._
<!-- /BANNER:deploy-mixed-version-434 -->

Why run both versions at all: a new version's real behavior shows only under real work, and with
the old version still loaded, going back does not have to wait for it to load again. What you do not
get is a small blast radius. The share of requests that the new version answers depends on where
they arrive and where its instances run, not on a number you chose. Decide on a rollout with that in
mind.

## Reading what the cluster reports

In production you cannot attach a debugger; you operate on what the cluster tells you. It tells you
two things well: where one request went, and how each slice is behaving.

Every inbound request is given a request id, and the runtime carries it for you. It propagates
across async hops — the `Promise` carries the ambient context through the pipeline — and across
slice calls and nodes, because the id rides the invocation message on the wire. It is bound into
the logging context too, so a log line on any node the request touched carries the same id, and you
can pull the whole distributed trace by it:

```bash
curl http://<node-ip>:8080/api/traces?id=<requestId>
```

You get this without threading a parameter through your own code; the correlation is a property of
the invocation fabric, not a discipline each handler has to keep.

The metrics surface is the management API. It exposes per-node and per-slice metrics, including
per-method latency percentiles — p50, p95, p99 — and a slow-invocation list, at `/api/metrics`
(with `/api/metrics/prometheus` for scraping), `/api/invocations/metrics`, and
`/api/invocations/metrics/slow`. Per-method observability depth is tunable at runtime for a single
`(slice, method)` pair through `/api/observability/config` and `/api/observability/depth`, so you
turn detail up on the one method you are chasing and leave the rest cheap. Coordination load
itself reaches the same wire: `GET /api/v1/metrics/comprehensive` carries a `consensus` block of
live vote-round and fast-path totals, mirrored as `consensus_*` Prometheus gauges on the same
scrape endpoint (#674), so the majority rule the next section names is not a black box from the
outside either.

Why the automatic correlation is the load-bearing piece: because the id is bound by the framework
and propagated through the `Promise` context and the invocation fabric, a request stays traceable
across every slice and node it touched with no application code carrying it. The observability is
the runtime's, so it is uniform across your services instead of as good as each team remembered to
make it.

The management API is the wider operator surface too, beyond tracing and metrics.
`POST /api/cluster/migrate`, with a `/cluster/migrate/plan` dry run, relocates slice instances
between nodes on request. `GET /api/dht/replication-map` reads the current partition-to-node
assignment underneath entities and streams, the thing scaling and failover actually move. `GET`,
`POST`, and `DELETE` on `/api/logging/levels` read, set, or reset a logger's level on the node
you're talking to, no restart required. `POST /api/alerts/inject` and `POST
/api/controller/evaluate` are the operator's own hooks into the same machinery the cluster runs
on its own: injecting a synthetic alert to test a response path, or forcing a controller
evaluation cycle instead of waiting for its next tick.

One entry in that surface checks a correctness invariant rather than offering a lever: `GET
/api/storage/retention` (`aether storage retention` from the CLI) walks every stream partition on
the node it's asked and reports, per partition, the WAL's live counters, the sealed-segment bound,
the entity checkpoint floor, and a joint verdict across the three. The invariant is narrower than
it sounds: an entity partition with a committed checkpoint must have some local source — WAL,
in-memory ring, or sealed segment — starting at or before that checkpoint plus one. That is the
necessary half of recoverability, not the sufficient half; a clean verdict means no source starts
too late, not that every record in between is actually present. The three sources are read one
after another rather than as one atomic snapshot, which is the genuine reason the periodic watch
requires two consecutive bad reads, not one, before it pages a `CRITICAL` `retention-invariant`
alert (`#634` items 3+4, `RetentionRoutes.java`) — and that periodic half runs on a fixed
interval (`RETENTION_INVARIANT_CHECK_INTERVAL`), whether or not anyone is watching. The same
response carries
`wal.failStopped`: a WAL that has stopped accepting writes after a failed fsync shows up here
before it shows up as a missing event.

## The majority rule, as a design force

The last question is how much failure the cluster absorbs, and — the senior form of the question —
how that should shape what you build, not only how you operate.

Aether commits through consensus, and consensus needs a strict majority of the voting nodes. The
voting nodes are the core nodes; workers and spot nodes add capacity but not votes. So the cluster
stays writable while a majority of core nodes are alive and mutually reachable — quorum is half the
core count plus one — and it tolerates the loss of a minority: three core nodes tolerate one
failure, five tolerate two.

The edge is the part that matters. A partition or failure that drops a side below quorum makes that
side go passive: it stops committing rather than serving stale writes, so there is no split-brain
and no divergent history — the majority side keeps going, the minority side waits to rejoin. An
even split leaves neither side with a majority and both go passive, which is why the core count is
kept odd.

This is why "highly available" is the wrong phrase for it. The honest statement is per-operation
and names its mechanism: writable while a strict majority of core nodes is alive; a minority loss
tolerated; a sub-majority partition stops committing on the losing side. That is more useful to an
operator than a one-bit label, because it tells you exactly what to check and exactly what will
happen when you lose a node.

And it is a design force, not only an ops fact. Because availability is conditional on
majority-core liveness, you size the core for the failures you must survive — three to tolerate
one, five to tolerate two — and let cheaper workers carry load without carrying votes. Because a
minority partition pauses rather than lies, your slices never have to defend against split-brain
writes; the runtime refuses them. Idempotency from Part I and this rule are the two facts your
design leans on: an operation that is safe to repeat, running on a consensus that never diverges,
can be asked again after a failover without harm. The condition sits on the operation: a write
that is neither idempotent nor keyed by an identity the repeat carries is unsafe to repeat, however
the repeat is made. Who asks again is named per path: the HTTP entry node re-sending a
request that is safe to re-send, a stream redelivering an event, a retry declared on the method,
or your own client. That conditional guarantee is the one the whole book has been building toward.

With the app deployed, scaled, updated, observed, and understood at its failure boundary, the
mechanics are complete. Part V steps back from them to the way of thinking that produced them:
deriving an idiom when the runtime offers none, designing for idempotency and failure from the
first line, and the techniques this book had to invent along the way.
