# Science Agent Benchmark Lab

An interactive lab for exploring science-agent evaluation, configuring benchmark tasks, and scoring scripted trajectories with synthetic fixtures.

[Open the hosted lab](https://science-agent-benchmark-lab-3e8d93.sleekcoati19.chatgpt.site)

## Run locally

From the project directory:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The lab uses browser-native HTML, CSS, and JavaScript modules. It has no build step, backend, or API key.

## Source layout

| File | Role |
| --- | --- |
| `dist/index.html` | Benchmark anatomy, task designer, and health and medical science views |
| `dist/app.mjs` | Configuration, navigation, trajectory inspector, and JSON export |
| `dist/benchmark.mjs` | Synthetic fixtures, spec generation, replay, and scoring |
| `dist/style.css` | Layout and styles |



### 1. Package the Git commit

From the repository root, switch to the commit you intend to deploy. The archive command uses the committed contents of `dist/` at `HEAD`. Commit any edits you intend to include before running it.

```sh
node --check dist/app.mjs
node --check dist/benchmark.mjs
git rev-parse HEAD
git archive --format=zip --output=../benchmark-lab-deploy.zip HEAD dist/
```

Keep the SHA printed by `git rev-parse HEAD` and the resulting ZIP. Use that same ZIP in both stages.

### 2. Deploy to the owner-only preview

1. In ChatGPT, open **Sites**, find **Science Agent Benchmark Lab Preview**, and select the edit icon. The resulting chat references the existing preview Site.
2. Attach `benchmark-lab-deploy.zip` to that chat and provide the SHA. Use the request below. Review the update and publish it to the preview Site.
3. Open the preview while signed in as the owner. Open **Task Designer**, select **Careful run**, and click **Score replay**. The default task should pass at **100/100**. Check that **Download JSON** exports the evaluation spec. In a signed-out browser, confirm that the preview URL requires sign-in.

> Deploy the attached `dist/` from Git commit `<SHA>` to the existing **Science Agent Benchmark Lab Preview**. Preserve the existing Site identity, hosting manifest, URL, and owner-only access. Confirm the deployed URL and which revision was used.

### 3. Promote the verified commit to production

1. Open **Science Agent Benchmark Lab** in Sites and select its edit icon.
2. Attach the same ZIP and supply the same SHA. Use the request below. Review the update and publish it to the public Site.
3. Open the [public release](https://science-agent-benchmark-lab-3e8d93.sleekcoati19.chatgpt.site) in a signed-out browser and run the same scoring check.

> Deploy the attached `dist/` from Git commit `<SHA>`, already verified in the private preview, to the existing public **Science Agent Benchmark Lab**. Preserve the existing Site identity, hosting manifest, URL, and public access. Confirm the deployed URL and which revision was used.

[ChatGPT Sites editing and publishing documentation](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites)
