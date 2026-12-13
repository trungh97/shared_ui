# shared-ui

React component library for the chat app: TypeScript (strict), Tailwind 3, Storybook 8, built with Webpack + `tspc`. It is consumed by `../frontend` as a packed tarball.

## Commands

| Task       | Command                                                                                             |
| ---------- | --------------------------------------------------------------------------------------------------- |
| Storybook  | `npm run storybook`, which serves `http://localhost:6006`                                           |
| Tests      | `npm test` (Jest + jsdom)                                                                           |
| Type check | `npx tsc --noEmit`                                                                                  |
| Lint       | `npm run lint`                                                                                      |
| Build      | `npm run build` (JS through Webpack, then `.d.ts` through `tspc` with `typescript-transform-paths`) |

## Releasing to the frontend

The frontend installs `shared-ui` from `shared-ui-<version>.tgz`, so changes don't reach it automatically:

1. Bump `version` in `package.json` when the change should be versioned.
2. Run `npm run rebuild:cmd` (cmd) or `npm run rebuild:powershell` followed by `npm pack`.
3. In `../frontend`, update the tarball path in `package.json` and the `reinstall-ui` script if the version changed, then run `npm run reinstall-ui`.

Only do steps 1 and 3 when asked; they change another repo.

## Structure and conventions

- Each component lives in `src/components/<Name>/` with `<Name>.tsx`, `types.ts` when needed, and `index.ts`. Export it from `src/components/index.ts`; that barrel is the public API.
- Components are function components, using `forwardRef` when they wrap a DOM element. Props extend the matching `React.HTMLAttributes<...>` and pass through `className`, `style` and `...props`.
- Merge class names with `clsx` / `tailwind-merge`, and use `class-variance-authority` for variants.
- Keep components presentational and generic. No Apollo, routing or app-specific data shapes; those belong in `frontend`.
- Design tokens live in `tailwind.config.js`, which the frontend imports. Changing tokens affects the frontend's styling.
- Add or update a story in `src/stories/` for every new or changed component. Tests go next to the component (`*.test.tsx`) or in `__tests__/`.
- Formatting: Prettier with single quotes, semicolons and the Tailwind class-sorting plugin. `lint-staged` runs on pre-commit.
- `src/App.tsx`, `src/index.tsx`, `Counter.tsx` and the default Storybook example stories (`Button`, `Header`, `Page`) are scaffolding, not library code.
