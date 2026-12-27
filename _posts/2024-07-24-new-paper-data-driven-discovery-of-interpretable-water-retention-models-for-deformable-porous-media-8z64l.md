---
title: 'New paper: Unstructured moving least squares material point methods: a stable kernel approach with continuous gradient reconstruction on general unstructured tessellations'
date: 2024-07-24 09:32:00 +0900
image: /assets/img/thumbs/unstructured-mpm.jpg
topic: Papers
---

Our paper, co-authored with [Prof. Chenfanfu Jiang](https://www.math.ucla.edu/~cffjiang/) at UCLA, on unstructured moving least squares material point methods has been published in *Computational Mechanics*.

[Link to the paper](https://doi.org/10.1007/s00466-024-02524-x)

Abstract: The material point method (MPM) is a hybrid Eulerian Lagrangian simulation technique for solid mechanics with significant deformation. Structured background grids are commonly employed in the standard MPM, but they may give rise to several accuracy problems in handling complex geometries. When using (2D) unstructured triangular or (3D) tetrahedral background elements, however, significant challenges arise (e.g., cell-crossing error). Substantial numerical errors develop due to the inherent 𝐶0 continuity property of the interpolation function, which causes discontinuous gradients across element boundaries. Prior efforts in constructing 𝐶1 continuous interpolation functions have either not been adapted for unstructured grids or have only been applied to 2D triangular meshes. In this study, an unstructured moving least squares MPM (UMLS-MPM) is introduced to accommodate 2D and 3D simplex tessellation. The central idea is to incorporate a diminishing function into the sample weights of the MLS kernel, ensuring an analytically continuous velocity gradient estimation. Numerical analyses confirm the method’s capability in mitigating cell crossing inaccuracies and realizing expected convergence.

![New paper: Unstructured moving least squares material point methods: a stable kernel approach with continuous gradient reconstruction on general unstructured tessellations](/assets/img/news/unstructured-mpm.jpg)
