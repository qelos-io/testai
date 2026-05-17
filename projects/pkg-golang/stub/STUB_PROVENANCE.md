# Stub provenance

This directory is a **vendored application fixture** (Go modules layout for harness presets).

## Origin

- **Template:** [Create a Go module](https://go.dev/doc/tutorial/create-module) (`cmd/` + root `go.mod` layout), trimmed to a single `cmd/hello` command with one unit test.
- **Module path:** `github.com/testingai/stub-golang` (fixture-only; not published).
- **Go toolchain pin:** `go 1.22` in `go.mod` (2026-05-17).

## Commands

- `go test ./...`
- `go build -o bin/hello ./cmd/hello`
- `./bin/hello` (prints `hello, world`)
