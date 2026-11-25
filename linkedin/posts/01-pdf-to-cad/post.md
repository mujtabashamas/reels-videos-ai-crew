# Post 01 — PDF plan drawings → 3D CAD (build log)

Status: approved text (2026-10-23), image approved S1 straight-on wireframe (2026-10-24). Not yet posted.
Image: `pdf-to-cad-post.png` (1080×1350). No link anywhere (user decision 2026-10-24): not in the body, not in a comment, not on the image.

---

Teaching an AI to read plan drawings because apparently measuring PDFs by hand is beneath me now 😭📐✨

Recent project: every job starts as two PDFs. A plan drawing and an equipment schedule. Someone measures the plan by hand, cross-references the schedule, and rebuilds the whole thing in CAD. For every type. Every time.

Built a pipeline that does the reading. Vision extraction pulls the dimensions and components off the pages, every value is linked back to the exact page and region it came from, the structured result is checked against the schedule, and then it generates the 3D CAD model as a STEP file.

One wall panel: 108 components, 348 measurements, 150 evidence records, 611 STEP solids.

The important bit: it doesn't hide what it doesn't know. 7 gaps are documented with where the source was unclear, instead of a confident guess being quietly baked into the geometry.

Basically, I automated the measuring and the modelling, and kept the engineer exactly where the judgment is.

(I don't do CAD. I build the thing that does the CAD. There's a difference, and it's the whole job.)

#ConstructionTech #DocumentAI #AIAgents #WorkflowAutomation #BuildInPublic
