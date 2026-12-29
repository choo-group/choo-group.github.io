# SNU Geomechanics Lab 홈페이지

파일을 고쳐 저장(Commit)하면 1~2분 뒤 홈페이지에 반영됩니다. GitHub 웹 화면에서 바로 고칠 수 있습니다.

| 바꿀 내용 | 고칠 파일 |
|---|---|
| 뉴스 글 | `_posts/`에 `2027-01-15-new-paper.md`처럼 날짜와 영문 제목으로 새 파일을 만듭니다 |
| 구성원 | `_data/members.yml` (사진은 `assets/img/people/`) |
| 논문 | `_data/publications.yml` (`topics:`와 `approaches:` 줄이 Publications 메뉴의 분류) |
| 연구 분야(Research Areas)와 접근법 | `_data/research.yml`, `_data/approaches.yml` (소개 그림은 `assets/img/topics/`와 `assets/img/approaches/`) |
| 연구 과제와 지원 기관 | `_data/projects.yml` |
| 강의 | `_data/courses.yml` |
| 과목별 페이지 | `teaching/` 안의 과목 파일. 맨 위에서 학기, 시간, 강의실, 조교, 강의노트 주소(`notes`, `#` 자리에 토픽 번호)를 고칩니다. 강의노트는 `assets/notes/` 안의 과목 폴더에 둡니다. 강의노트를 올리지 않는 과목은 `notes` 줄을 넣지 않습니다. 파트 그림은 `motion`에 적은 이름으로 `assets/js/course.js`와, `scenes`에 적은 파일(`assets/js/course-ground.js`)이 그립니다. 새 과목은 파일을 복사해 고치고 `_data/courses.yml`에 `page:` 줄을 넣습니다. 공개 저장소이므로 강의노트는 반드시 과목 암호를 건 PDF만 올리고, 암호나 암호 없는 파일은 넣지 않습니다 |
| EXCAD FEM(`/excad-fem/`, 메뉴와 검색에 없음) | `excad-fem/index.html` 맨 위의 `cases`, `plan`, `design`, `stages`. 결과 파일은 같은 폴더에, 그래프는 `_includes/excad/`에, 그림은 `assets/img/excad-fem/`에 둡니다 |
| 교수 소개 글 | `jinhyun-choo.md` |
| 교수 학력, 경력, 수상 | `_data/cv.yml` |
| 연락처, 학생과 협력 안내 | `contact.html` |
| CV | `s/CV_JinhyunChoo.pdf`를 같은 이름으로 교체합니다 |
| 아이콘 | `favicon.ico`(브라우저 탭), `assets/img/icon-192.png`, `icon-512.png`, `apple-touch-icon.png` |
| 메뉴 | `_data/nav.yml` |
| 홈과 Research의 문구, 홈의 한글 소개(`about_ko`) | `_data/text.yml` |

## 뉴스 글 형식

```
---
title: "New paper: Title of the paper"
date: 2027-01-15 09:00:00 +0900
image: /assets/img/news/photo.jpg
topic: Papers
---

본문을 씁니다. [링크 글자](https://example.com)

![사진 설명](/assets/img/news/photo.jpg)
```

사진은 `assets/img/news/`에 먼저 올립니다. `image`는 목록에 보이는 대표 사진입니다. 제목에 쌍점(:)이 있으면 제목 전체를 큰따옴표로 감쌉니다.

사진이 여러 장인 글은 작은 사본을 `assets/img/gallery/`에 같은 이름으로 넣고 목록에는 그 사본을 씁니다. 사본이 없으면 원본 주소를 그대로 써도 됩니다. 사진마다 `width`와 `height`를 적으면 장수와 모양에 맞춰 잘리는 곳 없이 자동으로 배열됩니다. 줄마다 놓을 장수를 직접 정하려면 `<div class="gallery" data-rows="2,3">`처럼 적습니다. `1+2`는 큰 사진 한 장 옆에 작은 사진 두 장을 위아래로 놓습니다. 사진에는 링크를 걸지 않습니다.

`topic`은 News 화면의 종류입니다. `Papers`, `Awards and Service`, `Talks, Visits and Events`, `Group Life` 가운데 하나를 씁니다.

## 연구 주제 그림 바꾸기

`assets/img/topics/`에 새 그림(JPG, PNG, SVG)을 올리고 `_data/research.yml`에서 그 주제의 `illustration` 줄에 있는 파일 이름만 바꿉니다. 홈과 Research 화면에 함께 반영됩니다. 정사각형에 배경이 투명한 그림(예: 1400×1400 WebP나 PNG)이 가장 잘 맞습니다. `illustration_alt`에는 영어 그림 설명을 씁니다.

## 한글 글꼴

한글은 Paperlogy(SIL Open Font License 1.1)로 보이며 글꼴 파일은 `assets/fonts/`에 있습니다. 메뉴와 제목은 로고의 Futura와 닮은 무료 글꼴 Jost(SIL Open Font License 1.1, 같은 폴더), 본문 영문은 Poppins(Google Fonts)입니다.

## 검색 노출

`_config.yml`의 `hide_from_search`가 `true`이면 검색 엔진에 나오지 않습니다. 평소에는 `false`로 둡니다.
