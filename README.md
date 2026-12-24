# Vibe Marketing

A skill that helps AI agents plan posts, offers, free tools and communities from work that really happened, inside the hours you have, with a day on which you look and stop or go on.

AI agents know marketing. What they add without asking is the problem: small invented facts, a client's name without a yes, the same text on every channel, a plan with no hours in it and no day to stop. This skill holds five checks against that, four short topic files, and two scripts. It works in Claude Code, Codex and other agents that read the [Agent Skills](https://agentskills.io) format.

## Install

**The easy way.** Paste this into your AI agent (Claude Code, Codex, Cursor or another one that can run commands):

```text
Install the skill from https://github.com/imrishabhchauhan/vibe-marketing for all my projects.
Then tell me in three lines how to use it.
```

**With one command.** `-g` means all your projects. Leave it out to install in the current project only.

```bash
npx skills add imrishabhchauhan/vibe-marketing -g
```

**As a Claude Code plugin.**

```bash
claude plugin install vibe-marketing --marketplace imrishabhchauhan/vibe-marketing
```

**In the Claude app, without a terminal.** Download `vibe-marketing.zip` from the [latest release](https://github.com/imrishabhchauhan/vibe-marketing/releases/latest). In Claude, open Plugins, then Add, then Upload skill (or Upload plugin), and choose the file.

**The whole family with one command.** See [Vibe Skills](https://github.com/imrishabhchauhan/vibe-skills).

Start a new session after the install. The two scripts need Node 22 or later, install nothing and send nothing anywhere. Without Node the agent still has all the topic files.

<details>
<summary>Update, remove, and notes for agents</summary>

|                    | Update                                               | Remove                                                  |
| ------------------ | ---------------------------------------------------- | ------------------------------------------------------- |
| `npx skills`       | `npx skills update vibe-marketing -g`                | `npx skills remove vibe-marketing -g`                   |
| Claude Code plugin | `claude plugin update vibe-marketing@vibe-marketing` | `claude plugin uninstall vibe-marketing@vibe-marketing` |
| Claude app         | Upload the new zip                                   | Remove it in Plugins                                    |

If you are an agent that installs this for a user, run `npx -y skills add imrishabhchauhan/vibe-marketing -g -y`. It asks no questions. Then check that `SKILL.md` is in the folder that the command prints, and tell the user to start a new session.

</details>

## Use

Ask in your own words.

| You say                                          | The agent does                                                                                  |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| "Plan my posts for next week from these notes."  | Lists the ideas first, writes from your notes only, names who must say yes, adds up the minutes |
| "Turn this post into an article and a carousel." | Gives each place its own way in, and says when the facts are too few for an article             |
| "What works in these numbers?"                   | Middle values, not averages; sets lucky posts apart; says what the numbers cannot prove         |
| "Set up an agent that replies for me."           | Says what LinkedIn and X forbid, and sets up one that finds and drafts while you send           |
| "People say it is too expensive."                | Finds out what that means before it touches the price                                           |

To call it by name, type `/vibe-marketing` in Claude Code or `$vibe-marketing` in Codex.

## Your own files

They make the biggest difference. Put them into `~/.vibe-marketing/`, or `.vibe-marketing/` in a project. For several brands make one folder for each; they are never mixed.

```markdown
MARKETING.md
Reader: one kind of person. Offers: name, price, for whom. Views: three that somebody disagrees with.
Hours a week: 5. Places: LinkedIn first, X second. Failed: date, what, why.

STORIES.md

## 2026-11-19 price list

The assistant had write access and changed 40 prices. Lost: 3 hours.
Yes to publish: own story, no names.
```

When a story is missing, the agent asks one short question. It does not fill the gap.

## The family

Each skill has one job. It says where that job ends and which skill goes on. A job with several sides starts several of them. Each one also works alone.

| You say                                                                                     | Skill                                                                    |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| "The menu stutters when it opens." "The home page looks dated." "Name this button."         | [Vibe UI](https://github.com/imrishabhchauhan/vibe-ui)                   |
| "The page takes 6 seconds to open." "Typing lags with 5,000 rows." "Our bill doubled."      | [Vibe Performance](https://github.com/imrishabhchauhan/vibe-performance) |
| "Can other customers open this?" "Our key leaked." "Add coupon codes."                      | [Vibe Security](https://github.com/imrishabhchauhan/vibe-security)       |
| "Write the sales page." "Shorten this email." "This sounds like AI."                        | [Vibe Copywriting](https://github.com/imrishabhchauhan/vibe-copywriting) |
| "Why are we not on Google?" "We change our domain." "ChatGPT never names us."               | [Vibe SEO](https://github.com/imrishabhchauhan/vibe-seo)                 |
| "What do people say about this tool?" "Read this post with all its comments."               | [Vibe Researcher](https://github.com/imrishabhchauhan/vibe-researcher)   |
| "Plan my posts for next week." "People say it is too expensive." "Should we start a group?" | Vibe Marketing                                                           |

All seven with one command: [Vibe Skills](https://github.com/imrishabhchauhan/vibe-skills).

**How Vibe Marketing works with the others:** it decides what to say, to whom, where, how often and when to stop. Vibe Researcher brings what people really say, Vibe Copywriting writes the words, Vibe UI designs the page or the free tool, Vibe SEO brings people from search.

## The scripts

They also work without an agent.

```
$ node posts.mjs week.md --stories STORIES.md --hours 5
2 posts, 1 idea, 215 minutes
  number without a source: price-list (linkedin): 1200 is not in "2026-11-19 price list"
  same first line: price-list (linkedin) and price-list (medium): "I gave our assistant the right to change prices."
  too much work: 215 minutes for posts: 5 hours leave 200 after replies: drop a post
Not checked: invented feelings, quotes and times without a number, permission for names, if it is worth reading.
```

`numbers.mjs` reads a CSV of past posts: middle values, lucky posts, groups that are too small, and causes that cannot be told apart.

## Does it help?

A smaller model gains clearly. The strongest one hardly does, because it already knows marketing. Measured on 24 December 2026 at medium effort, without tools, two runs for each task, judged with yes or no by Claude Sonnet 5.6.

| Exam                                                                     | Model             | Without the skill | With the skill               |
| ------------------------------------------------------------------------ | ----------------- | ----------------- | ---------------------------- |
| 8 tasks, 48 points, written by another model that did not know the skill | Claude Sonnet 5.6 | 81%               | 91%                          |
| The same                                                                 | Claude Opus 5.6   | 90%               | 92%, no real difference      |
| 10 tasks, 67 points, our own, made from known weak spots                 | Claude Opus 5.6   | 72%               | 92%                          |
| 5 sets of notes made into 20 posts: invented statements                  | Claude Opus 5.6   | 6                 | 4, too few to prove anything |

Trust the first row most. The third one shows the faults that the skill was written for, so it flatters. What the exam cannot show is the use of your own files over months.

## Develop

`npm ci`, then `npm run check` and `npm test`. The tests need no network. `docs/sources/sources.md` says where the platform rules come from and when they were read.

## License

MIT
