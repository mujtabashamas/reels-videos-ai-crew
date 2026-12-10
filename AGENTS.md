# Agent entry point

## Daily status
At the start of each day run `python3 agentic-status/log.py new`. Mark each task in `agentic-status/tasks.md` as you go (`log.py <task#> x|~|- "what happened"`), record the numbers (`log.py num <key> <value>`) and anything waiting on the owner (`log.py wait "..."`). Format and dashboard: `../agentic-status/README.md`. `agentic-status/` is git-ignored.
