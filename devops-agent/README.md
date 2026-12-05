# zeitum-devops-agent

DevOps agent built with the Mistral Agents SDK (`mistralai-agents`). It is deployed
as a Mistral-managed deployment on Mistral Cloud and reaches Vercel through the
`vercel_e653` connector, acting as the user who starts the session.

It watches the zeitum Vercel deployments, reads build and runtime logs, and helps
fix failed deployments.

## Run locally

```bash
uv sync
uv run --env-file .env python -c "import main; print(main.agent.name)"
```

`MISTRAL_API_KEY` goes into `.env` (never committed).

## Deploy

Commit and push, then deploy the managed deployment from this directory
(`build_directory=devops-agent`) of `https://github.com/schmollmolch/zeitum` with
`hardened=true`, or from a checkout with the Mistral CLI: `mistral agents deploy`.

## Chat with it

- In Vibe Code Web via the Managed Agents page / chat link for `zeitum-devops-agent`.
- Programmatically: `agents.Agent.load_from(agent_name="zeitum-devops-agent")`,
  then `start_session()` and `session.run(...)` for follow-ups in one conversation.
