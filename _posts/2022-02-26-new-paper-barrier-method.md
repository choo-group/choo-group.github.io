---
title: 'New paper: A barrier method for frictional contact on embedded interfaces'
date: 2022-02-26 14:21:00 +0900
image: /assets/img/thumbs/inclusion-deformed-mesh.jpg
topic: Papers
---

Our paper, co-authored with [Prof. Chenfanfu Jiang](https://www.math.ucla.edu/~cffjiang/) at UCLA and [Prof. Kenichi Soga](https://ce.berkeley.edu/people/faculty/soga) at UC Berkeley, on a barrier method for embedded interfaces with frictional contact has been accepted for publication in *Computer Methods in Applied Mechanics and Engineering*.

[Link to the paper](https://doi.org/10.1016/j.cma.2022.114820)

Abstract: We present a barrier method for treating frictional contact on interfaces embedded in finite elements. The barrier treatment has several attractive features, including: (i) it does not introduce any additional degrees of freedom or iterative steps, (ii) it is free of inter-penetration, (iii) it avoids an ill-conditioned matrix system, and (iv) it allows one to control the solution accuracy directly. We derive the contact pressure from a smooth barrier energy function that is designed to satisfy the non-penetration constraint. Likewise, we make use of a smoothed friction law in which the stick–slip transition is described by a continuous function of the slip displacement. We discretize the formulation using the extended finite element method to embed interfaces inside elements, and devise an averaged surface integration scheme that effectively provides stable solutions without traction oscillations. Subsequently, we develop a way to tailor the parameters of the barrier method to embedded interfaces, such that the method can be used without parameter tuning. We verify and investigate the proposed method through numerical examples with varied levels of complexity. The numerical results demonstrate that the proposed method is remarkably robust for challenging frictional contact problems, while requiring low cost comparable to that of the penalty method.

![New paper: A barrier method for frictional contact on embedded interfaces](/assets/img/news/inclusion-deformed-mesh.jpg)
