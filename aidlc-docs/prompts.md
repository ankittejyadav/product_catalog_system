# Prompts Log

1. **Prompt 1 (2026-04-05):** Establish workflow rules — plan-first approach, folder structure for docs (plans, requirements, story-artifacts, design-artifacts), prompts log, and separate project folders per component. Create necessary directories.
2. **Prompt 2 (2026-04-05):** Intent — Build a product catalog system. Customers: browse, search, view details, add to cart. Admins: manage products and inventory. No solutions proposed yet; acknowledgement only.
3. **Prompt 3 (2026-04-05):** Role: Expert PM with e-commerce domain expertise. Task: Build comprehensive user stories for the product catalog system. Plan first in plans/user_stories_plan.md with checkboxes. Get approval before executing. Deliver to story-artifacts/user_stories.md.
4. **Prompt 4 (2026-04-05):** Role: Software Architect. Task: Group user stories into independent, cohesive units buildable by separate teams. Plan first in plans/units_plan.md. Deliver to story-artifacts/units.md.
5. **Prompt 5 (2026-04-05):** Role: Software Architect & Engineer. Task: Design domain model (components, data models, APIs, interactions) for all user stories. Business-level only, no code. Plan first in plans/domain_model_plan.md. Deliver to design-artifacts/domain_model.md.
6. **Prompt 6 (2026-04-05):** Role: Software Engineer. Task: Review units and create unit_implementation_tracker.md with total count, checkboxes, and suggested implementation order.
7. **Prompt 7 (2026-04-05):** Role: Software Engineer. Task: Implement next unchecked unit (Unit 3: Admin Product & Inventory Management). Built backend (Node.js/Express/SQLite) and frontend (React admin UI).
8. **Prompt 8 (2026-04-05):** Test Unit 3. 43/43 tests passed. All user stories verified.
9. **Prompt 9 (2026-04-05):** Implement + test remaining units. Unit 1 (Product Catalog): built catalog API routes + React customer frontend. 43/43 tests passed. Unit 2 (Shopping Cart): built cart API routes + React cart UI. 34/34 tests passed. All units complete.
10. **Prompt 10 (pending):** Task: All units in tracker should be checked off. Run comprehensive end-to-end tests. Test: (1) all units work independently, (2) all integrations work correctly, (3) complete user flows work end-to-end, (4) all user stories satisfied. Show complete test results and final tracker.
11. **Prompt 11 (pending):** Role: Cloud Architect. Task: Deploy the application to AWS (us-west-2). Create infrastructure as code for all resources. Plan first in plans/deployment_plan.md with checkboxes. Get approval before executing.
12. **Prompt 12 (2026-04-05):** Role: DevOps Engineer. Task: Prepare and push product catalog system to GitHub. Init repo, .gitignore, README.md, review files, initial commit, create GitHub repo, push. Plan first in plans/github_push_plan.md.
