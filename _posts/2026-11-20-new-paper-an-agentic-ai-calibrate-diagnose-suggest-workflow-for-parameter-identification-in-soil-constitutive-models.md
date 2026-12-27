---
title: 'New paper: An agentic-AI calibrate–diagnose–suggest workflow for parameter identification in soil constitutive models'
date: 2026-11-20 09:00:00 +0900
image: /assets/img/thumbs/choi-etal-cg-2027-2.jpg
topic: Papers
---

Our paper, co-authored with [Prof. Yongjin Choi](https://www.umass.edu/engineering/about/directory/yongjin-choi) at the University of Massachusetts Amherst and [Prof. Seunghwa Ryu](https://sites.google.com/site/seunghwalab/professor_1) at KAIST, on an agentic-AI calibrate–diagnose–suggest workflow for parameter identification in soil constitutive models has been published in *Computers and Geotechnics*.

[Link to the paper](https://doi.org/10.1016/j.compgeo.2026.108851)

Abstract: Calibration of advanced soil constitutive models remains challenging because multiple parameters jointly control stress–strain responses. In practice, these parameters are often determined by manual trial and error from a few laboratory tests, leaving two questions unanswered: whether the fitted parameters are identifiable and which additional test would best reduce the remaining ambiguity. A parameter set may therefore reproduce the available data yet remain non-unique, leading to divergent predictions under untested conditions. In this work, we develop a human-supervised agentic-AI calibrate–diagnose–suggest workflow for parameter identification in soil constitutive models. The workflow combines gradient-based parameter estimation, Fisher-information-based diagnosis of weak parameter directions, and a large language model (LLM) agent that translates the weakest Fisher direction into a targeted follow-up laboratory test. This translation is guided by an LLM-organized parameter–response map, which is checked against established expert guidance. We demonstrate the workflow using NorSand in eight simulator-generated triaxial scenarios spanning drainage conditions, density states, and confining pressures. A single agent-suggested follow-up test substantially reduces the broad multi-parameter ambiguity left by single-test calibration: excluding one weakly observable parameter, the median relative error is 0.17%, and Fisher information analysis indicates improved local identifiability in all eight scenarios. The workflow also exposes the parameter that fit-only calibration would leave weakly constrained. We further find that a complementary test selected retrospectively from published data reduces local ambiguity in the targeted parameter combination. These findings show that agentic AI can support auditable calibration by turning numerical identifiability diagnosis into actionable decisions.

![New paper: An agentic-AI calibrate–diagnose–suggest workflow for parameter identification in soil constitutive models](/assets/img/news/choi-etal-cg-2027-1.jpg)

![New paper: An agentic-AI calibrate–diagnose–suggest workflow for parameter identification in soil constitutive models](/assets/img/news/choi-etal-cg-2027-2.jpg)
