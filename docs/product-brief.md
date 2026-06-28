# Product Brief

## Problem

Software architecture discussions with one model often converge too early, hide assumptions, or produce polished but untested recommendations. The owner needs a structured way to make stronger engineering decisions using multiple independent perspectives.

## Product

Engineering Council is a local chat app/orchestrator that accepts an architecture problem conversationally, prepares it for senior engineering roles, and is intended to produce a structured engineering design review once the real runner is connected.

## Primary User

A software engineer or technical founder who wants sharper architecture decisions before building.

## Core Jobs

- Frame the real problem and constraints.
- Generate independent engineering proposals.
- Force critique across proposals.
- Surface tradeoffs and dissent.
- Produce an actionable final architecture decision.
- Let the owner push back and rerun targeted deliberation.

## Current Scaffold

- Local chat workspace.
- Pipeline explainer page.
- Streamed dry-run progress.
- Role definitions.
- Council protocol.
- Markdown problem intake.
- Prompt packet generation.
- Generic model-client boundary.
- JSON session format.
- Session validation.
- Static HTML report renderer.

## Near Term

- Single-model, role-driven council runner.
- Explicit real-run action with streamed progress.
- Pushback rounds.
- Final `session.json` assembly from model outputs.
- Report rendering from chat-created sessions.

## Later

- Additional provider adapters.
- Model-specific role assignment.
- ADR export.
- Mermaid architecture diagrams.
- Repo context ingestion.
