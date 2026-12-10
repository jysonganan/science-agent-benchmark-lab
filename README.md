# Science Agent Benchmark Lab

An interactive lab for exploring science-agent evaluation, configuring benchmark tasks, and scoring scripted trajectories with synthetic fixtures.


[Open the lab](https://jysonganan.github.io/science-agent-benchmark-lab)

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




