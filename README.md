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

## Publish the lab on GitHub Pages

Create an empty **public** repository named `benchmark-lab` in your GitHub account. Leave the README option unchecked because this ZIP already includes one. Extract the ZIP and open a terminal in the `science-agent-benchmark-lab` folder. Replace `YOUR-USERNAME` with your GitHub username.

```sh
git init -b main
git add README.md .gitignore dist/ .github/workflows/pages.yml
git commit -m "Publish the science-agent benchmark lab"
git remote add origin "https://github.com/YOUR-USERNAME/benchmark-lab.git"
git push -u origin main
```

1. Open the GitHub repo. Under **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
2. Open **Actions → Publish benchmark lab → Run workflow**, select `main`, and run it. The included `.github/workflows/pages.yml` publishes the static files in `dist/`.
3. When the run succeeds, open the URL shown in **Settings → Pages**. For a repo named `benchmark-lab`, it will normally be `https://YOUR-USERNAME.github.io/benchmark-lab/`.
4. On the published site, open **Task Designer** and click **Score replay**. The default careful run should pass at **100/100**. Confirm that **Download JSON** exports the spec.

For a later public release, push the reviewed version to `main` and run **Publish benchmark lab** again. The workflow starts when you run it from the Actions tab.

[GitHub Pages publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Link to the lab from a future portfolio

Create the portfolio separately in a repository named `YOUR-USERNAME.github.io`. Add a project card to your portfolio that links to the live lab. Replace the URL below with the one GitHub shows for the deployed lab.

```html
<article>
  <h3><a href="https://YOUR-USERNAME.github.io/benchmark-lab/">Science Agent Benchmark Lab</a></h3>
  <p>Explore science-agent evaluation design, replay scored trajectories, and build evaluation specs for synthetic scientific and clinical tasks.</p>
</article>
```

## Use the private preview and optional public release on ChatGPT Sites

Follow steps 1 and 2 below to preview a commit privately. If GitHub Pages is your public release, run the Pages workflow on the same reviewed revision after checking the preview. Step 3 applies when you also want to update the public ChatGPT Site.

The lab is a static site. Serve `dist/` as the web root. It contains the HTML, CSS, and JavaScript modules that go into both deployments. The public Git repo tracks the app source, and each existing ChatGPT Site keeps its own hosting manifest and access settings. Publish updates manually through Sites.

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
