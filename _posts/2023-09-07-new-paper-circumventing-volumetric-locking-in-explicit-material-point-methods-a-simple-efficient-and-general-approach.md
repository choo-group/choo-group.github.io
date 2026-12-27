---
title: 'New paper: Circumventing volumetric locking in explicit material point methods: A simple, efficient, and general approach'
date: 2023-09-07 10:52:00 +0900
image: /assets/img/thumbs/dam-break-verification-gimp.jpg
topic: Papers
---

Our paper, co-authored with [Prof. Chenfanfu Jiang](https://www.math.ucla.edu/~cffjiang/) at UCLA, on circumventing volumetric locking in explicit material point methods has been published in the *International Journal for Numerical Methods in Engineering*.

[Link to the paper](https://doi.org/10.1002/nme.7347)

Abstract: The material point method (MPM) is frequently used to simulate large deformations of nearly incompressible materials such as water, rubber, and undrained porous media. However, MPM solutions to nearly incompressible materials are susceptible to volumetric locking, that is, overly stiff behavior with erroneous strain and stress fields. While several approaches have been devised to mitigate volumetric locking in the MPM, they require significant modifications of the existing MPM machinery, often tailored to certain basis functions or material types. In this work, we propose a locking-mitigation approach featuring an unprecedented combination of simplicity, efficacy, and generality for a family of explicit MPM formulations. The approach combines the assumed deformation gradient method with a volume-averaging operation built on the standard particle–grid transfer scheme in the MPM. Upon explicit time integration, this combination yields a new and simple algorithm for updating the deformation gradient, preserving all other MPM procedures. The proposed approach is thus easy to implement, low-cost, and compatible with the existing machinery in the MPM. Through various types of nearly incompressible problems in solid and fluid mechanics, we verify that the proposed approach efficiently circumvents volumetric locking in the explicit MPM, regardless of the basis functions and material types.

<iframe class="yt" src="https://www.youtube-nocookie.com/embed/S8HTOAsFfRs" title="New paper: Circumventing volumetric locking in explicit material point methods: A simple, efficient, and general approach" allowfullscreen loading="lazy"></iframe>

![New paper: Circumventing volumetric locking in explicit material point methods: A simple, efficient, and general approach](/assets/img/news/dam-break-verification-gimp.jpg)

![New paper: Circumventing volumetric locking in explicit material point methods: A simple, efficient, and general approach](/assets/img/news/slope-combined.jpg)
