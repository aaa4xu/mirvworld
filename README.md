# mirvworld

## Creating a new runtime
1. Generate a new runtime from the template:
    ```bash
    bun create runtime runtimes/0.28.0 --no-git
    ```
2. Update `name` and `openfront.rev` in `package.json` and then run:
    ```bash
    bun install
    ```
3. Copy the game sources:
    ```bash
    bun run scripts/prepare.ts
    ```
4. Verify `openfront.assets` in `package.json` is correct.

