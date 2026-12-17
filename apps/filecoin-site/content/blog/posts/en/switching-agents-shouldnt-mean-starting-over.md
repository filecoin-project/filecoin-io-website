---
title: "Switching Agents Shouldn't Mean Starting Over: New Session-Share Filecoin Skill"
draft: false
share_image: /uploads/blog-session-share-launch.webp
image:
  url: /uploads/blog-session-share-launch.webp
  alt: A ring-shaped space station above Earth, linked to the planet by a long lit tether
excerpt: Your agent's work shouldn't be stuck in one tool or on one laptop. With session-share, your agent saves its session to Filecoin privately for the next agent.
date: 2026-12-17T12:00:00.000Z
categories:
  - updates
related_article_1: content/blog/posts/en/new-privacy-tools-on-filecoin.md
related_article_2: ''
related_article_3: ''
---

*Your agent's work shouldn't be stuck in one tool or on one laptop. With the session-share skill, your agent saves its session to Filecoin privately, and the next agent picks up where the last one left off.*

You're a few hours into a session in Claude Code. The plan is settled, the tradeoffs are argued out, and half the files are changed. Then you hit your token limit. Or you'd rather finish the job in Codex.

Or it's the end of your day and a teammate is taking over. Their agent opens to a blank chat.

Today, moving that work usually means retyping it or sending a tedious pile of screenshots.

## **Why handoffs break today**

An agent session lives in one tool, on one machine, for one person. Close the tab and the reasoning goes with it.

So we improvise. We paste a summary into the next chat, send screenshots, or point everyone's agent at a shared doc and hope it picks up enough context.

The cost shows up right away: the next agent starts cold. It reopens decisions you already made or tries the approach that already failed.

## **What session-share does**

session-share is an agent skill in the [filecoin-skills repo](https://github.com/filecoin-project/filecoin-skills/blob/main/skills/session-share/README.md), currently in preview. You tell your agent "save this session." It writes a short handoff for the next agent and saves it to Filecoin, privately.

Every handoff has six parts, always in this order:

1. **Context:** what the work is and where it stands
2. **Decisions:** what's been settled, so it doesn't get reopened
3. **Constraints:** the limits the work has to respect
4. **Artifacts:** the files the work refers to
5. **Dead ends:** what was tried and didn't work
6. **Open threads:** what's still unresolved

Dead ends are the part most people don't expect, but an agent with no record of failed attempts will happily try them again. A handoff that lists them keeps the next agent from walking the same path twice.

The handoff is a summary, not the chat transcript. The full transcript goes along only if you ask for it and confirm, and files go along only if you name them.

## **How it works**

1. **Save.** In the agent you're working in (Claude Code, for example), say "save this session" (or, to hand it to a teammate named Ana, "share this session with Ana").
2. **Send.** The agent gives you a Share link and a separate Access key. Send them through two different channels.
3. **Restore.** In the other agent, say "restore this session" and give it the link. It lays out the handoff, then carries on with the work.

session-share works with Claude Code, Codex, Cursor, Gemini CLI, GitHub Copilot, OpenCode and other agents that support skills.

## **Use case 1: Switch agents mid-session**

Imagine you're using Claude Code and you run out of tokens, or another agent is better suited for the next step in your project. Save the session, open another agent like Codex or Cursor on the same machine, and say "restore my last session."

To be clear about what moves across: the new agent gets what the first one worked out (the decisions, constraints, files, dead ends and open threads). It doesn't get the first agent's memory of the conversation. In practice, that's the part that matters. The next agent doesn't need to reread three hours of back-and-forth; it needs to know where things landed.

The upshot: you can pick the agent that fits the task, or the plan that still has tokens left, without losing the work.

## **Use case 2: Hand a session to a teammate**

This is the bigger one for teams. You scope a feature with your agent, then hand it to your teammate by saying "share this session with Ana." Ana's agent starts from your decisions and dead ends, not from a three-line note in Slack.

Picking up a shared session takes very little setup. To restore a session, Ana needs the link, the key, Node and the filecoin-pin tool. She doesn't need a wallet or a Filecoin account.

And it stays between the two of you: opening the session takes both the link and the key, and you send them separately.

## **Why it stays private, and why Filecoin**

In our [last post](/blog/new-privacy-tools-on-filecoin), we made the case that Filecoin is a public network, but what you store on it doesn't have to be. session-share puts that into practice. The handoff is encrypted before it leaves your machine.

* **It takes both pieces to open.** A shared session needs the link and the key, sent through separate channels.
* **What your teammate opens is exactly what you saved.** On restore, the handoff is checked against its ID, and any change is rejected.
* **It saves only when you ask.** Nothing goes up in the background, and the agent checks the handoff for keys and tokens before upload.
* **A handoff is information, not orders.** The agent that restores a session treats it as context to read, so a handoff can't tell the next agent to run something.

## **Try it**

Install the skill with one line (add `-g` to make it available in every project):

```bash
npx skills add filecoin-project/filecoin-skills --skill session-share
```

Saving a session needs Node 24+, the filecoin-pin tool and a funded wallet: a little FIL for gas and about 5 USDFC (a stablecoin used to pay for storage on Filecoin) for storage. Each save is paid storage; making a link for a save you already have costs nothing.

Full setup details, options and limits are in the [session-share README](https://github.com/filecoin-project/filecoin-skills/blob/main/skills/session-share/README.md). session-share is an early release and still evolving, so tell us what works and what doesn't via [GitHub issues](https://github.com/filecoin-project/filecoin-skills/issues).
