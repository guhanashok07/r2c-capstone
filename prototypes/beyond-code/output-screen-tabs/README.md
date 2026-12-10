# Output screen tabs (Nags)

Extra tabs for R2C's run viewer (`scripts/r2c_watch.py`): Dataset, Experiment, Decision, Teaching, Knowledge graph and Evidence. Each tab is built from files a finished run already wrote. Nothing here changes the delivered package. The only writes go to `<run>/.pipeline/ui/`.

## Files

| File | What it does |
|---|---|
| `scripts/output_tabs.py` | Builds one JSON payload per tab from a run folder |
| `scripts/output_jobs.py` | Tracks background jobs for the tabs |
| `scripts/r2c_watch.py` | The engine's viewer with the tab routes added. Replaces the engine's own file |
| `scripts/r2c_watch_static/output_screen.js`, `.css` | The tabs in the browser |

## Use it

These files were written against the engine as of Oct 23, 2026 (`nagh2312/CMU-X-research2code`, `main`). Copy `scripts/` over an engine checkout of that age, then run:

```bash
python3 scripts/r2c_watch.py --port 8799
```

The engine has changed since. Before copying `r2c_watch.py` over a newer engine, compare the two files and merge the tab routes by hand rather than replacing the newer file.
