---
layout: page
title: Jinhyun Choo (주진현)
nav: /people
permalink: /jinhyun-choo.html
wide: true
---

<div class="bio">
<img src="/assets/img/people/jinhyun-choo.jpg" alt="Jinhyun Choo">
<div markdown="1">

Jinhyun Choo is an Associate Professor of Civil, Urban and Environmental Engineering at Seoul National University (SNU). He received his B.S. and M.S. degrees from SNU and, as a Fulbright Scholar, completed his Ph.D. at Stanford University and postdoctoral research at Columbia University. Prior to returning to SNU, he held faculty positions at The University of Hong Kong (HKU) and the Korea Advanced Institute of Science and Technology (KAIST).

His research combines physics-based models, computational methods, experimental characterization, and artificial intelligence to study the mechanics and multiphysics of geomaterials and their interactions with natural and engineered systems. He serves on the editorial boards of leading international journals in his fields and is a core member of the ISSMGE Technical Committee on *Geomechanics from Micro to Macro*. He is an elected member of the Young Korean Academy of Science and Technology (Y-KAST) and a recipient of the Asian Pacific Association for Computational Mechanics (APACM) Young Investigator Award.

[Curriculum Vitae](/s/CV_JinhyunChoo.pdf)&nbsp;&#124; [Google Scholar](https://scholar.google.com/citations?hl=en&user=cKhIwRcAAAAJ&view_op=list_works&sortby=pubdate)&nbsp;&#124; [ResearchGate](https://www.researchgate.net/profile/Jinhyun_Choo)&nbsp;&#124; [ORCID](https://orcid.org/0000-0002-5861-3796)&nbsp;&#124; [LinkedIn](https://www.linkedin.com/in/jinhyun-choo)

</div>
</div>
{% for s in site.data.cv %}<section class="cvs"><h2 id="{{ s.section | slugify }}">{{ s.section }}</h2><div>
{% for b in s.blocks %}{% if b.group %}<h3 class="g">{{ b.group }}</h3>{% endif %}{% if b.head %}<p class="r h"><strong>{{ b.head }}</strong><span>{{ b.when }}</span></p>{% endif %}
{% for i in b.items %}<p class="r"><span class="x">{{ i.text | replace: '|', ' &#124;' | markdownify | remove: '<p>' | remove: '</p>' | strip }}</span><span>{{ i.when }}</span></p>
{% endfor %}{% endfor %}</div></section>
{% endfor %}
