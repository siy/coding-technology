---
title: "Valuable Refusal: Scaling Made Explicit"
description: "When a service says no, the no can say who said it and why. Follow it to where it started, add capacity there, and nowhere else. When the cause is outside your system, add nothing and call a human."
tags: [distributedsystems, scalability, architecture, devops]
canonical_url: https://pragmatica.dev/articles/valuable-refusal
published: true
---

# Valuable Refusal: Scaling Made Explicit

Adding people to a late software project makes it later. Fred Brooks wrote that down in 1975, and it is still the most quoted sentence in our trade, because everyone has watched it happen.

Here is its younger cousin, and you may be watching it happen right now: adding servers to an overloaded system can make it slower. This has been observed, not just argued. Researchers who built a large microservice benchmark watched an autoscaler add instances to a tier that only looked busy, because it was waiting on a tier behind it, a cache that was not even saturated itself. Their summary: scaling out the busy-looking tier "can potentially make it worse, by admitting even more traffic into the system" (DeathStarBench, 2019).

The system was not short of capacity. It was short of one piece of information: who actually said no.

## A restaurant on a Friday night

Picture a busy restaurant. Waiters take orders and carry them to the kitchen. The kitchen cooks. The manager walks the floor and decides who to hire for the next shift.

On Friday night the kitchen falls behind. The grill can only hold so many steaks. Orders pile up, and the waiters stand at the pass, waiting. The manager looks around and sees exhausted, busy waiters everywhere. So the manager hires more waiters.

More waiters take more orders. More orders reach the grill that was already full. Friday gets worse.

Nobody in this story is stupid. The manager measured what was visible, and what was visible was busy waiters. The trouble is that a waiter waiting on the kitchen looks exactly like a waiter who is overworked.

Now change one rule. When the grill is full, the kitchen does not take the order and leave it on a pile. It hands back a note, before cooking anything: "Kitchen full: grill." The waiter carries that note to the table unchanged. The waiter does not add "and I am busy too", because the waiter is not the problem. At the end of the hour, the manager counts the notes. Forty notes say "grill". The manager hires a grill cook, not a waiter.

One more case. A note comes back that says: "Out of fish. The supplier did not deliver." Hiring cooks will not fix that. Neither will hiring waiters. The manager picks up the phone and calls the supplier.

And one precondition, easy to miss. A kitchen that never says no, that just keeps stacking tickets on the rail, tells the manager nothing until the food is an hour late. The right to refuse is what makes the signal possible.

## Three rules

In system terms, the restaurant comes down to three rules.

1. **Refuse before you start.** If you cannot take the work, say so before doing any of it. Then a retry is always safe, because nothing happened.
2. **Pass the no up unchanged.** Whoever said no first signs it, with a cause. Everyone between that point and the user carries the note as it is, and does not retry.
3. **Grow only where the no started.** Count the refused work, not the notes: a retry is the same work asking again. Add capacity to the origin, never to the relays in front of it. If the cause is a dependency you do not control, add nothing and call a human.

None of this needs a tracing system, a model of your topology, or a team of people reading dashboards during an incident. The refusal carries its own diagnosis.

## In a real system

Restaurants are easy. Here is the same thing with plain HTTP and an ordinary container orchestrator. A request path that looks like this:

```
client -> edge -> checkout -> pricing -> tax-rates database
```

**Each instance has a limit.** Every instance of every service has a fixed number of requests it will work on at once. When a request arrives and the instance is at its limit, it answers immediately, before the handler runs. That is rule 1. The limit is a plain number in configuration, nothing learned and nothing clever.

**Try a neighbour first.** A full instance is not a full service. If the instance knows a peer with room to spare (and a load balancer usually does), it sends the caller there:

```
HTTP/1.1 307 Temporary Redirect
Location: http://pricing-7.internal/quote
```

In this scheme a 307 means "not executed, try there". HTTP guarantees the method and body travel along unchanged, and the scheme guarantees nothing ran, so following it is safe. Allow one hop, not a chain, or two full instances will bounce requests between them forever.

**Sign the refusal.** When no peer has room, the service is genuinely full, and the instance says so with a signature:

```
HTTP/1.1 503 Service Unavailable
Retry-After: 1
Refused-By: pricing; cause=own
```

The header name here is illustrative. What matters is what it carries: who refused, and why. There are three kinds of why. `cause=own` means "my own limit is full, more of me would help". `cause=dependency; dep=tax-rates-db` means "I am fine, the thing I depend on is not". `cause=policy` means "you have used up your allowance": a rate limit or a quota, which usually travels as a 429 rather than a 503. Only the first one buys servers.

**Relays pass it on.** When checkout receives a signed 503 from pricing, it does not retry (pricing already tried its neighbours) and it does not sign over the top. It returns the 503 upward with the `Refused-By` header untouched. One subtlety: the signature survives the trip, but the retry safety may not. Checkout might have done something before it called pricing, so a relayed refusal says where the bottleneck is, not that the whole request was free of side effects.

**The edge counts, then strips.** The edge records each refusal by origin and cause, then removes the header before the response leaves your network. Your internal topology is nobody else's business. The client sees a normal 503, or 429, with `Retry-After`.

**The scaler reads the count.** The counts become a metric, refused work per origin and cause over a short window, and the orchestrator's autoscaler scales on that metric instead of on how busy a service looks. Forty pieces of work refused with `pricing; cause=own` in a minute scale the pricing deployment. They do not touch checkout, which was only waiting. Any autoscaler that accepts a custom metric can do this; the rule lives in what you feed it.

**A dependency cause scales nothing.** Refusals that say `cause=dependency; dep=tax-rates-db` raise an alert instead. Adding pricing instances in front of a saturated database would send the database even more traffic, which is the restaurant hiring waiters again.

**A policy cause scales nothing and goes nowhere.** A refusal for a rate limit or a quota says nothing about capacity: count it, and a client being throttled would buy itself more servers. It is never sent on to a neighbour or retried there either. Each instance holds a share of one limit, so passing the request along would hand the client a second share, then a third. Its `Retry-After` is the time until the window resets. The edge reports these refusals apart from the capacity counts, because a customer hitting their ceiling is a business signal, not an operational one.

There is one design detail that makes the whole thing honest. "Own" must mean "my own limit is full", never "I am waiting on someone". So give each outbound dependency its own small pool of connections, separate from the instance's own limit (engineers call this a bulkhead). When pricing's own limit fills, the cause is `own`. When its pool for the database fills, the cause is `dependency`. Waiting stops looking like work.

That detail pays a bonus. Suppose a refusal names an internal service as the dependency: checkout refuses with `cause=dependency; dep=pricing`. That should never happen, because pricing should have refused for itself. If it did not, pricing is queueing when it should be refusing, and the signal has just pointed at the misconfigured service by name.

The same applies to the most fashionable dependency of the year. If your service wraps a hosted model API and the provider starts returning rate-limit errors, no number of extra pods will help. That is `cause=dependency`, and the right reaction is a phone call, not a bigger bill.

## What it cannot do

Four limits come with the idea itself, and they are worth knowing before you build it.

**It only sees refusals.** A service that queues instead of refusing produces latency and no signal at all. Bounded queues and admission limits are not an option here, they are the price of entry. The kitchen has to be allowed to say no.

**Own must exclude waiting.** If a service counts time spent waiting on its dependencies as its own load, relays will blame themselves and the whole scheme degrades into busy-looking waiters again. The bulkhead split above is what prevents it.

**A retry is not a new customer.** A client told `Retry-After: 1` comes back a second later and collects another note for the same work. Count notes and five persistent clients look like forty, and the error feeds itself: refusals cause retries, retries look like demand, demand adds pods. If the clients are yours, an attempt header lets the edge count first attempts as demand and keep retries as a separate series, which says something else: how long refused work keeps waiting. If they are not, the edge can deduplicate on a request or idempotency key over the window, and can grow `Retry-After` for a key that keeps coming back. The refusals still point at the right service either way; what retries distort is how much to add.

**Moving bottlenecks are found one round at a time.** Scale the grill, and next Friday the fryer may be the slowest station. The system will find it, because the fryer starts writing notes, but it finds it one step later. If you know two tiers always saturate together, scaling one at a time costs you a round per step.

And one thing it does not cover: refusals tell you when to grow, not when to shrink. Scaling down needs its own signal, such as spare room measured over time.

## The parts are old

Nothing in the three rules is exotic, and the credit belongs to the people who wrote the parts down.

Refusing before any work happens, so a retry is safe, is standard: HTTP/2's REFUSED_STREAM promises the server "refused the stream prior to performing any application processing", and gRPC and Twitter's Finagle build retries on the same promise. Retrying only at the layer directly above the one that refused, and telling everyone else not to, is in the Google SRE book, written to stop retry explosions; Amazon's Builders' Library shows how three retries at each of five layers multiply into 243 times the load on a database. Relays that must not rewrite a failure, and a field naming the host that set it, are in the Diameter telecom protocol, standardised in 2003 and revised in 2012. Uber runs an error-ownership header across its service mesh, and described in 2026 how it cut the deepest call path a retry storm could reach from 25 hops to 3.

Research autoscalers and performance-debugging systems have long aimed at acting only on the culprit, inferring it from traces and metrics. What the three rules add is small: the refusal carries its origin and its cause, so the culprit is named at the moment of refusal, and the dependency cause gives a second answer the scaler otherwise lacks, which is "do not scale, call someone". The culprit is declared instead of inferred, and the decision where to scale becomes explicit.

## The cheapest measurement you have

Every overloaded system already refuses work. Most of them throw the refusal away, or worse, hide it in a queue, and then spend real money working out afterwards what the refusal could have said at the time.

A refusal is the most honest measurement a busy system makes: it happens exactly where the limit is, exactly when it is hit. Sign it, pass it on unchanged, and read it. It is the most valuable no you will ever get.
