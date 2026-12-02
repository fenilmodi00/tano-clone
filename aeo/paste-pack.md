# Paste pack — Kaplun (India)

24 discovery prompts and 5 branded prompts. Collect the discovery answers by hand from five engines; the branded answers are diagnostics for factual accuracy, never scored for visibility.

This pack is written for one person doing the run manually. OpenAEO's own estimate is about an hour for two engines across 20 prompts; this pack has 29 prompts and three samples on ten of them, so plan for longer. If you collect one engine only, every number is directional.

## Before you start

1. Use the consumer app or website, signed in, not the API. API models can answer differently from what a buyer sees.
2. Use the engine's temporary chat or no-history mode for every prompt:
   - **ChatGPT** — chatgpt.com, Temporary Chat.
   - **Gemini** — gemini.google.com, temporary chat or incognito mode if your account offers it.
   - **Perplexity** — perplexity.ai, incognito or no-history mode if offered; otherwise a fresh chat you never reuse.
   - **Google AI Mode** — google.com, the AI Mode tab, a new thread per prompt.
   - **Copilot** — copilot.microsoft.com, a new chat per prompt.
3. One prompt per chat. Do not ask a follow-up, do not correct the answer, do not ask it to try again. The first answer is the sample.
4. Copy the answer with the app's own copy button, so the links come with it. Paste it word for word. Do not add notes, labels or your own commentary.
5. For Google, if a normal search also shows an AI Overview at the top of the results, save that too under `aeo/answers/aioverview/<id>.md`. It is optional and kept separate.

## Where to save

One file per prompt, named by the prompt id:

```
aeo/answers/chatgpt/p01.md
aeo/answers/gemini/p01.md
aeo/answers/perplexity/p01.md
aeo/answers/aimode/p01.md
aeo/answers/copilot/p01.md
```

Engine folder names: `chatgpt`, `gemini`, `perplexity`, `aimode`, `copilot`. Optional AI Overview folder: `aioverview`.

Branded answers use the same folders with `b01.md` to `b05.md`. Do not put branded answers in the discovery scoreboard.

## The 3-sample rule

The 10 prompts closest to a purchase are **p11 to p20**: the four alternatives prompts, the three competitor-vs-competitor prompts and the three price prompts. For those 10, collect three samples per engine, each in a fresh temporary chat:

- sample 1: `aeo/answers/<engine>/p11.md`
- sample 2: `aeo/answers-s2/<engine>/p11.md`
- sample 3: `aeo/answers-s3/<engine>/p11.md`

Do the commercial 10 first, then the rest. When the samples disagree, say so; a single sample difference between brands is noise. Report those prompts as "named in 2 of 3 samples", never as a single yes or no.

Collect one sample for p01 to p10 and p21 to p24, and one sample for each branded prompt.

---

## Discovery prompts

### p01 — best, category

```
best influencer marketing platform in india
```

### p02 — best, category

```
best ai influencer marketing platform for d2c brands in india
```

### p03 — best, category

```
top influencer marketing agencies and platforms for indian d2c brands
```

### p04 — best, buyer words

```
who should i hire to get indian creators posting about my skincare brand
```

### p05 — best, buyer words

```
best way to get creators to promote our d2c products in india
```

### p06 — best, buyer words

```
where do indian d2c brands find creators for product collabs
```

### p07 — persona, size

```
creator collabs for a 15 person d2c brand in india
```

### p08 — persona, budget

```
influencer gifting on a ₹1 lakh monthly budget for a beauty brand
```

### p09 — persona, country and use case

```
creator marketing for a food brand that only sells in india
```

### p10 — persona, use case

```
getting 100 products a month into indian creators' hands
```

### p11 — alternatives, 3 samples

```
alternatives to KlugKlug for indian d2c brands
```

### p12 — alternatives, 3 samples

```
alternatives to Influencer.in for indian d2c brands
```

### p13 — alternatives, 3 samples

```
alternatives to Chtrbox for indian brands
```

### p14 — alternatives, 3 samples

```
alternatives to GRIN in india
```

### p15 — competitor vs competitor, 3 samples

```
KlugKlug vs Influencer.in for an indian d2c brand
```

### p16 — competitor vs competitor, 3 samples

```
Chtrbox vs BigBang Social for indian d2c brands
```

### p17 — competitor vs competitor, 3 samples

```
GRIN vs Aspire for indian brands
```

### p18 — price, category words, 3 samples

```
how much does an influencer marketing platform cost in india
```

### p19 — price, buyer words, 3 samples

```
what should i budget for creator collabs in india
```

### p20 — price, buyer words, 3 samples

```
how much do indian influencers charge per post
```

### p21 — how-to, buyer words

```
how do i find the right instagram creators for my d2c brand in india
```

### p22 — how-to, buyer words

```
how do i stop paying influencers in india who never post
```

### p23 — how-to, buyer words

```
how do i run a product gifting campaign with indian creators
```

### p24 — how-to, buyer words

```
how do i track which indian creators actually drive sales
```

---

## Branded prompts — accuracy check only

These are not part of the visibility score. Ask each once per engine, in the same temporary-chat conditions, and save them as `b01.md` to `b05.md` under each engine folder. Use them to check what the engine says about Kaplun against the live site: price, who it is for, whether it is self-serve, and Shopify support.

### b01

```
what is Kaplun
```

### b02

```
how much does Kaplun cost
```

### b03

```
does Kaplun work with Shopify
```

### b04

```
Kaplun vs KlugKlug
```

### b05

```
is Kaplun good for indian d2c brands
```
