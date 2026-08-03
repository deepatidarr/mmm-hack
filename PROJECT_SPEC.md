Below is a copy-paste-ready master prompt for Codex, Cursor, or Claude Code. It is designed to make the assistant understand the product, sponsor requirements, architecture, implementation order, demo storyline, and what not to overbuild.

The sponsor document requires meaningful use of all four technologies: LaserData for live data, FalkorDB for durable graph memory, RocketRide.ai for execution and orchestration, and Guild.ai for multi-agent collaboration. The judges will specifically check that these integrations are load-bearing rather than superficial.

Master Coding Assistant Prompt

You are acting as the lead engineer for a hackathon project called EchoTown.

Your job is to help design and build the project incrementally, with strong engineering discipline, a polished demo, and meaningful integration of all required sponsor technologies.

Do not overengineer the project. The goal is to produce a reliable, visually impressive, technically credible demo that clearly demonstrates the theme:

AI systems that do not merely react, but remember and act because of what they remember.

The project must meaningfully integrate:

FalkorDB
LaserData
Guild.ai
RocketRide.ai

The game itself is the demonstration layer. The deeper product is a reusable simulation engine for socially intelligent agents that maintain private beliefs, share information, update relationships, and coordinate actions over time.

1. Product Overview

Build a browser-based interactive game called EchoTown.

EchoTown is a small living village populated by autonomous NPCs.

Each NPC:

has a distinct personality;
has private memories;
forms beliefs based on direct observations and reports from others;
tracks trust and relationships;
shares information selectively;
may misunderstand, exaggerate, forgive, or distrust;
collaborates with other NPCs;
changes behavior based on current events and past history;
takes visible actions that modify the game world.

The core player experience should demonstrate that one action can produce social consequences across the entire village.

The game must not feel like three independent chatbots.

It should feel like a social world where:

NPCs know different things;
information spreads between characters;
beliefs may differ from objective facts;
memories influence future decisions;
agents coordinate actions;
the village changes visibly because of those decisions.
2. Main Product Pitch

Use the following framing throughout the project:

EchoTown is a simulation engine for socially intelligent agents. Each NPC maintains private graph-based memory, forms beliefs from direct and indirect evidence, communicates selectively with other agents, and coordinates real actions in a shared world.

Suggested tagline:

Every action becomes a memory. Every memory changes the world.

The game is the demo, but the underlying engine could later support:

training simulations;
negotiation simulations;
interactive storytelling;
educational environments;
digital twins;
customer-behavior simulations;
social-agent research;
dynamic game worlds.
3. Primary Demo Story

The main demo must revolve around a medicine theft.

The village has four primary NPCs:

Lena — The Healer

Personality:

compassionate;
cautious;
dislikes violence;
strongly protective of medical supplies.

Goals:

keep medicine available;
help injured villagers;
protect vulnerable people;
avoid unnecessary punishment.

Starting relationship with the player:

moderately positive;
remembers that the player previously helped gather herbs.
Kael — The Guard

Personality:

disciplined;
skeptical;
values evidence;
protective of the village.

Goals:

maintain safety;
investigate disputes fairly;
avoid punishing people without enough evidence;
preserve order.

Starting relationships:

strongly trusts Lena;
moderately trusts Mira;
neutral toward the player.
Mira — The Shopkeeper

Personality:

pragmatic;
observant;
protective of her business;
values reciprocity.

Goals:

keep the shop profitable;
avoid theft;
maintain good relations with villagers;
defend herself against false accusations.

Starting relationship with the player:

slightly positive or neutral.
Rowan — The Tavern Keeper

Add this fourth NPC to make the social world more interesting.

Personality:

social;
curious;
enjoys gossip;
not always careful about accuracy.

Goals:

keep people visiting the tavern;
collect useful information;
stay on good terms with everyone;
avoid becoming directly involved in conflict.

Role in the demo:

spreads rumors;
may distort information slightly;
demonstrates the difference between facts, beliefs, and gossip;
may create secondary social consequences.
4. Locations

The village should contain at least these locations:

Lena’s Clinic
Mira’s Shop
Village Gate
Rowan’s Tavern
Village Square

The visual map does not need to be a full tile-based game.

Use a polished, stylized 2D map with location cards, character portraits, position changes, status indicators, and simple animations.

The goal is visual clarity, not game-engine complexity.

5. Core Demo Sequence

The main demo should be deterministic enough to present reliably but flexible enough to show agent reasoning.

Scene 1: Establish prior memory

The player previously helped Lena collect rare herbs.

This memory already exists at the start of the scenario.

Consequences:

Lena trusts the player more than average.
Lena is initially less willing to assume malicious intent.
This past action becomes important later when deciding whether to forgive the player.

The UI should make this memory visible when it becomes relevant.

For example:

Lena recalled: “The player helped me gather herbs.”

Scene 2: Medicine theft

The player enters Lena’s clinic and steals medicine.

The event should include:

player;
item;
location;
timestamp;
direct witnesses;
current context.

Lena directly witnesses the theft.

She forms a high-confidence belief:

The player stole the medicine.

She becomes angry and worried, but her prior positive memory creates hesitation.

She must decide between:

confronting the player;
asking for the medicine back;
reporting the player to Kael;
waiting for more information.

She should eventually inform Kael.

Scene 3: Information propagation

Lena reports the theft to Kael.

Kael did not witness the event.

His belief should be based on:

Lena’s testimony;
how much he trusts Lena;
whether Lena witnessed the event directly;
the player’s history;
any contradicting evidence.

Kael forms a belief with lower confidence than Lena’s direct belief.

This distinction must be visible in the memory system.

Scene 4: Player lies

The player claims:

Mira gave me permission to take the medicine.

Kael now has conflicting claims.

He asks Mira for a statement.

Mira denies granting permission.

Mira forms a new belief:

The player falsely blamed me.

Her trust in the player decreases.

She may:

raise prices;
refuse service;
warn Rowan;
demand an apology.
Scene 5: Rumor spread

Rowan hears part of the story.

Depending on what information reaches him, he may form an imperfect or distorted belief.

For example:

The player robbed the healer and threatened Mira.

The second part may be incorrect.

This demonstrates:

indirect information;
source reliability;
rumor propagation;
confidence degradation;
belief distortion.

Rowan may share the rumor with other NPCs.

The system should preserve the difference between:

objective event;
Lena’s direct belief;
Kael’s reported belief;
Mira’s personal interpretation;
Rowan’s rumor.
Scene 6: Coordinated consequence

Kael evaluates the claims and decides that the player must remain in the village until the medicine is returned.

The NPCs coordinate:

Kael moves to the gate.
Kael blocks the gate.
Lena temporarily refuses healing.
Mira raises prices or closes the shop to the player.
Rowan changes the player’s reputation through gossip.
Village reputation decreases.

These actions must visibly change the world.

Scene 7: Player response

Allow several possible player responses:

Return the medicine.
Apologize.
Continue lying.
Bribe Rowan to spread a different story.
Help an injured villager using the stolen medicine.
Attempt to leave.
Accuse Lena of misunderstanding.
Ask Mira to defend them.

Each action should produce a new event and new beliefs.

Scene 8: Nuanced resolution

The strongest ending is not automatic punishment.

The player returns the medicine and apologizes.

Lena remembers that the player previously helped her and argues for leniency.

Kael considers:

the theft;
the returned medicine;
the apology;
Lena’s recommendation;
prior reputation;
current evidence.

Possible coordinated outcome:

Kael reopens the gate.
Lena partially restores trust.
Mira lowers prices somewhat but remains suspicious.
Rowan spreads a revised story.
Player reputation partially recovers.
The village remembers the entire incident for later interactions.

This shows that memory creates nuance rather than merely punishment.

6. Additional Optional Gameplay Elements

Implement these only after the core scenario works.

Hidden motives

Each NPC may have one private motive.

Examples:

Rowan values entertaining gossip more than accuracy.
Mira has a shortage and benefits from medicine becoming scarce.
Kael wants to maintain authority.
Lena wants to avoid public panic.

These motives should influence decisions but should not be directly visible to the player unless revealed.

Reputation by faction

Track more than one reputation dimension:

Trust
Honesty
Helpfulness
Threat level

Different NPCs may care about different dimensions.

Memory salience

Not every memory should be equally important.

Each memory may have:

confidence;
emotional weight;
recency;
source;
importance;
decay rate.

High-emotion memories should be recalled more strongly.

Conflicting beliefs

NPCs may disagree.

The system should not force all NPCs into one global truth.

For example:

Lena is certain the player stole the medicine.
Kael believes it with moderate confidence.
Rowan believes an exaggerated version.
Mira believes the player is dishonest but may not know whether the medicine was actually stolen.
Selective communication

NPCs should not broadcast every memory to everyone.

Each NPC should decide:

whether to share;
whom to tell;
what version to tell;
how much confidence to express.
Consequence chains

One event should be able to trigger multiple downstream events.

Example:

Medicine stolen
→ Lena reports it
→ Kael investigates
→ Mira is questioned
→ Mira becomes angry
→ Mira tells Rowan
→ Rowan spreads rumor
→ reputation changes
→ gate is blocked

7. Required Sponsor Architecture

The four sponsor technologies must be essential to the system.

Do not implement them as decorative wrappers.

The project architecture should follow this flow:

Player action
→ game event
→ LaserData event stream
→ relevant NPC agents react
→ FalkorDB retrieves private memories and relationships
→ Guild.ai coordinates reasoning and communication
→ RocketRide.ai executes world-changing actions
→ new world state
→ new events and memories
→ updated UI

8. FalkorDB Responsibilities

FalkorDB is the long-term memory layer.

It must store a structured graph, not only plain chat transcripts.

The graph should represent:

Entities
Player
NPC
Event
Memory
Belief
Claim
Item
Location
Relationship
Action
Rumor
Faction
Outcome
Important relationships
Player performed Event
NPC witnessed Event
NPC remembers Memory
NPC believes Belief
Belief is about Player
Belief is supported by Event
Belief was reported by NPC
NPC trusts NPC
NPC trusts Player
NPC shared Claim with NPC
Claim contradicts Claim
Event occurred at Location
Event involved Item
NPC executed Action
Action changed WorldState
Required memory properties

Each belief or memory should include:

identifier;
owner NPC;
claim;
confidence;
source type;
source entity;
timestamp;
emotional weight;
importance;
whether it was directly observed;
whether it was heard from another NPC;
whether it conflicts with another belief.
Required retrieval patterns

Before an NPC acts, retrieve:

relevant memories about the current player;
memories related to the current event;
relationship with the player;
trust in the source of any reported claim;
previous actions by the player;
contradictions;
relevant goals;
recent high-salience memories.

The judges should be able to see that NPC behavior depends on multi-hop graph retrieval.

Example conceptual reasoning:

Kael trusts Lena
→ Lena directly witnessed theft
→ Lena reported the theft
→ therefore Kael partially believes the player stole medicine

The FalkorDB graph should be visible in the demo or in a dedicated memory panel.

9. LaserData Responsibilities

LaserData is the real-time event layer.

It should carry live game and agent activity.

Use it for events such as:

game started;
player moved;
player talked to NPC;
item stolen;
item returned;
claim made;
claim shared;
belief formed;
belief updated;
NPC decision requested;
NPC decision completed;
world action requested;
world action executed;
reputation changed;
gate blocked;
shop price changed;
healing refused;
rumor spread.

Every meaningful state change should originate from or produce an event.

The UI should contain a live event stream so judges can see the motion layer operating.

LaserData should not merely receive one test message.

It should represent the nervous system of the world.

10. Guild.ai Responsibilities

Guild.ai is the multi-agent collaboration layer.

Each NPC should be represented as a separate agent or agent identity.

Each agent should receive:

its personality;
its goals;
its current emotion;
its private memories;
its relationships;
the current event;
available actions;
relevant statements from other NPCs.

Each NPC should receive only information it is allowed to know.

Do not send the complete world state to every NPC.

Required NPC agents:

Lena agent
Kael agent
Mira agent
Rowan agent

Optional specialist agents:

Evidence Agent

Helps Kael evaluate conflicting testimony.

Social Consequence Agent

Evaluates how actions may affect village-wide relationships.

Narrator Agent

Produces brief human-readable descriptions of world events.

Only add specialist agents if they improve clarity and reliability.

Agent output requirements

Each decision must be structured.

A decision should contain:

selected action;
target;
short dialogue;
reason;
belief updates;
memory to store;
information to share;
confidence;
emotional change.

Agents must select only from approved actions.

Do not allow unrestricted arbitrary actions.

Multi-agent coordination example

Lena gives testimony
→ Kael requests Mira’s statement
→ Mira denies permission
→ Rowan provides rumor context
→ Kael evaluates evidence
→ Lena argues for leniency
→ final group action is selected

The handoffs should be visible in the demo.

11. RocketRide.ai Responsibilities

RocketRide.ai is the motion and execution layer.

Guild agents decide what should happen.

RocketRide executes those decisions.

Required actions may include:

move NPC;
block gate;
open gate;
change shop price;
refuse service;
restore service;
transfer item;
remove item;
update reputation;
start dialogue;
share claim;
question NPC;
confront player;
forgive player;
issue warning;
close location;
reopen location.

RocketRide must be the mechanism that converts a decision into a world-state change.

The flow should be:

NPC decision
→ RocketRide execution request
→ action validation
→ world-state update
→ outcome event
→ LaserData publication
→ FalkorDB memory update

RocketRide should not only log that an action would happen.

It should actually modify game state.

12. Recommended Technical Shape

Prefer a simple web application.

Recommended architecture:

Next.js
TypeScript
React
Tailwind CSS
Next.js API routes or a lightweight backend
Server-Sent Events or WebSockets for live UI updates
FalkorDB client
LaserData client
Guild.ai client
RocketRide.ai client

Keep the project in one repository unless a sponsor SDK forces separation.

Avoid unnecessary infrastructure.

Do not add:

authentication;
multiplayer;
payments;
complex inventory;
combat;
procedural maps;
large open worlds;
multiple campaigns;
voice chat;
mobile apps;
admin dashboards unrelated to the demo.
13. Application Modules

Organize the project around these conceptual modules:

Game engine

Responsible for:

current world state;
applying validated actions;
location state;
player inventory;
NPC positions;
available player actions;
deterministic fallback behavior.
Event service

Responsible for:

producing game events;
publishing to LaserData;
subscribing to events;
delivering events to the UI.
Memory service

Responsible for:

storing events in FalkorDB;
creating beliefs;
updating trust;
retrieving relevant memories;
detecting contradictions;
tracing information provenance.
Agent service

Responsible for:

invoking Guild agents;
building private context for each NPC;
validating structured agent responses;
coordinating agent handoffs.
Action service

Responsible for:

sending decisions to RocketRide;
validating action permissions;
applying world changes;
producing execution outcomes.
Demo controller

Responsible for:

starting the predefined scenario;
resetting world state;
preloading initial memories;
injecting deterministic events;
supporting presentation mode.
UI state service

Responsible for:

live world state;
agent activity;
memory recall indicators;
event history;
loading states;
errors and fallbacks.
14. UI Requirements

Build one polished main screen.

The main screen should contain:

Village map

Show:

five locations;
player;
four NPCs;
NPC movement;
blocked or open gate;
shop status;
clinic status;
tavern status.

Use simple animations when characters move.

NPC status panel

For each NPC, show:

portrait;
name;
role;
location;
emotion;
trust in player;
current action;
current high-level belief.
Player action panel

Show context-aware actions.

Examples:

Talk to Lena
Steal medicine
Return medicine
Blame Mira
Apologize
Ask Rowan to spread a story
Attempt to leave
Help injured villager

Actions should become available or unavailable based on game state.

Live event feed

Display events in real time.

Examples:

Player stole medicine.
Lena witnessed the theft.
Lena recalled a previous memory.
Lena informed Kael.
Kael questioned Mira.
Mira contradicted the player.
Rowan spread a rumor.
Kael blocked the gate.
Agent deliberation panel

Show concise agent activity.

Do not expose hidden chain-of-thought.

Show only safe, high-level summaries such as:

Lena selected “Report to Kael.”
Kael requested corroboration.
Mira denied authorizing the player.
Kael judged Lena’s testimony credible.
Lena recommended leniency.
Memory graph panel

Provide a small visualization or inspectable panel.

It should show relationships such as:

Player performed theft.
Lena witnessed theft.
Lena told Kael.
Kael trusts Lena.
Kael believes claim with 0.8 confidence.
Mira believes player lied.
Rowan heard rumor from Mira.

Allow the user to select an NPC and see that NPC’s private memories.

Sponsor activity indicators

Display subtle indicators showing:

LaserData event received
FalkorDB memory retrieved
Guild agent invoked
RocketRide action executed

Do not make this look like sponsor logos pasted onto the interface.

The indicators should reflect actual activity.

15. Deterministic Reliability

The demo must never depend entirely on unpredictable model behavior.

Implement deterministic fallbacks.

For every major agent decision:

attempt the Guild.ai decision;
validate the response;
ensure the action is allowed;
fall back to a predefined decision if the response fails;
continue the scenario safely.

The player should never become stuck because of an API failure.

All external service failures should:

be handled gracefully;
appear in logs;
use safe fallback behavior;
preserve the demo flow.

The predefined medicine-theft scenario must always remain playable.

16. Data and State Principles

Treat these as separate concepts:

Objective world events

What actually happened.

Example:

The player removed the medicine from the clinic.
Memory

What an NPC remembers.

Example:

Lena remembers seeing the player near the medicine.
Belief

What an NPC currently believes.

Example:

Lena believes the player intentionally stole it.
Claim

What an NPC says to someone else.

Example:

Lena tells Kael that the player stole medicine.
Rumor

A claim that has passed through indirect social channels.

Example:

Rowan says the player attacked Lena.
Relationship

How one entity evaluates another.

Example:

Kael trusts Lena.
Mira distrusts the player.

Do not collapse all of these into one generic history object.

17. Suggested Belief Confidence Model

Use a simple interpretable model.

Possible starting values:

Direct observation: very high confidence
Report from highly trusted NPC: high confidence
Report from moderately trusted NPC: medium confidence
Tavern rumor: low confidence
Contradicted claim: confidence decreases
Supporting independent report: confidence increases

The exact formula is less important than making the behavior visible and understandable.

NPC confidence should affect actions.

For example:

low confidence → ask questions;
medium confidence → monitor or warn;
high confidence → take direct action.
18. Trust and Emotional State

Each NPC should maintain:

trust in player;
trust in other NPCs;
emotional state;
grievance level;
willingness to forgive.

Trust should change incrementally.

Examples:

Helping gather herbs increases Lena’s trust.
Stealing medicine reduces Lena’s trust.
Returning medicine partially restores trust.
Falsely blaming Mira reduces Mira’s trust.
Honest apology may restore some trust.
Rowan may care more about social influence than honesty.

Emotions should include a small controlled set:

calm;
happy;
worried;
suspicious;
angry;
afraid;
relieved.

Avoid overly complex psychological modeling.

19. Implementation Order

Follow this order strictly.

Phase 1: Repository and project inspection

Before writing major code:

inspect the existing repository;
identify framework and package manager;
inspect environment variables;
identify sponsor SDK examples;
document missing credentials;
create a concise implementation plan;
avoid rewriting working configuration.
Phase 2: Static UI

Build the entire main game screen using mock data.

Complete:

village map;
NPC cards;
action panel;
live event panel;
memory panel;
agent activity panel;
reset scenario control.

The visual product should be understandable before integrations are connected.

Phase 3: Deterministic game engine

Build the full medicine-theft scenario locally.

At this phase:

all player actions work;
all NPC responses are deterministic;
world state changes correctly;
scenario can reset;
no sponsor APIs are required.

The game must already be demoable.

Phase 4: FalkorDB integration

Add:

initial NPC relationships;
initial herb-help memory;
event storage;
belief creation;
claim provenance;
private memory retrieval;
contradiction relationships;
trust updates.

Confirm that a graph visualization clearly shows the social memory chain.

Phase 5: LaserData integration

Route live events through LaserData.

Confirm that:

player actions produce stream events;
NPC decisions produce stream events;
RocketRide outcomes produce stream events;
UI updates from consumed events.
Phase 6: Guild.ai integration

Replace selected deterministic NPC decisions with Guild agents.

Start with:

Lena deciding whether to report the theft;
Kael evaluating conflicting claims;
Lena recommending forgiveness.

Then add Mira and Rowan.

Keep deterministic fallbacks.

Phase 7: RocketRide integration

Route world-changing actions through RocketRide.

Start with:

block gate;
open gate;
change price;
refuse healing;
share rumor.

Confirm that RocketRide output produces actual state changes.

Phase 8: Advanced gameplay

Only after all four integrations work:

add Rowan’s rumor distortion;
add multiple endings;
add confidence changes;
add selective communication;
add contextual memory recall indicators.
Phase 9: Demo polish

Add:

animations;
portraits;
clear loading states;
sponsor activity indicators;
presentation mode;
reset button;
error recovery;
preloaded test scenario;
screenshots or backup demo video.
20. Acceptance Criteria

The project is complete only when all of the following are true:

Gameplay
Player can complete the medicine-theft storyline.
At least four NPCs visibly respond.
Multiple world states change.
The game supports at least two possible resolutions.
Resetting the scenario works reliably.
FalkorDB
Events, beliefs, claims, relationships, and outcomes are stored.
NPCs retrieve relevant memories before deciding.
At least one multi-hop relationship affects a decision.
Private NPC memories can be inspected.
Information provenance is visible.
LaserData
Multiple event types are published.
Events are consumed live.
The event stream updates the UI.
Agent and world actions appear in the stream.
Guild.ai
Multiple distinct agents are used.
Agents have different roles and private contexts.
At least one multi-agent handoff occurs.
Agent decisions are structured and validated.
Agents influence the game state.
RocketRide.ai
Decisions are sent to RocketRide.
RocketRide executes multiple action types.
RocketRide output changes the world state.
Execution outcomes are published and remembered.
Demo quality
The core story can be understood in under one minute.
The memory-to-action chain is visually obvious.
The demo does not require explaining every backend detail.
Failures have deterministic fallbacks.
The project can be reset and replayed.
21. Demo Presentation Flow

Design the app so the final presentation follows this structure.

Opening

Explain:

Traditional game NPCs reset after every interaction. EchoTown NPCs maintain private beliefs, share information, evaluate trust, and coordinate actions.

Show the initial graph

Show:

Lena trusts the player because of the herb-help memory.
Kael trusts Lena.
Mira is neutral.
Rowan is socially connected to everyone.
Trigger theft

The player steals medicine.

Show:

LaserData receives live event.
Lena forms direct memory.
FalkorDB stores it.
Guild invokes Lena.
Lena chooses to report it.
Trigger lie

Player blames Mira.

Show:

Kael requests Mira’s statement.
Mira contradicts the player.
Rowan hears an incomplete version.
beliefs diverge.
Trigger coordinated action

Show:

Kael blocks gate.
Mira raises prices.
Lena refuses service.
Rowan spreads rumor.
RocketRide executes world changes.
Trigger resolution

Player returns medicine and apologizes.

Show:

Lena recalls prior positive memory.
Lena argues for leniency.
Kael reopens gate.
village relationships partially recover.
incident remains in long-term memory.
Closing

Explain:

The NPCs did not simply react to the last message. They acted using private memory, social relationships, live events, and multi-agent coordination.

22. Engineering Rules

Follow these rules while working:

First inspect before changing files.
Preserve existing working sponsor configuration.
Do not expose API keys.
Keep secrets in environment files.
Add clear logging around external integrations.
Validate every agent response.
Validate every world action.
Never allow an agent to execute an unsupported action.
Keep game state changes centralized.
Keep sponsor adapters isolated.
Keep mock implementations available.
Prefer a working simple flow over an incomplete complex flow.
Do not remove deterministic fallbacks.
Avoid major refactors after the integrations work.
Add concise documentation for setup and demo execution.
23. Working Style

When helping me implement this project:

First inspect the repository and summarize what exists.
Identify missing credentials or unknown SDK details.
Give me a short implementation plan before making large changes.
Work in small testable phases.
After each phase, explain:
what changed;
how to test it;
what remains.
Do not silently fake sponsor integrations.
Clearly label mocks.
Replace mocks with real integrations one platform at a time.
Do not overbuild features unrelated to the core demo.
Prioritize reliability and demo clarity.

Start by inspecting the repository and producing:

current project structure;
detected technologies;
available environment variables;
sponsor integrations already present;
missing setup;
recommended first implementation phase.

Do not begin by generating the entire project blindly.