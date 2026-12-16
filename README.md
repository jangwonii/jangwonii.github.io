# 이장원 포트폴리오

[포트폴리오](https://jangwonii.github.io/)

현재 디자인은 브라우저에서 `docs/index.html`을 열어 확인할 수 있습니다. 설치나 빌드 없이 동작합니다.

- `docs/index.html`: 소개, 프로젝트, 수상, 자격증 및 공개 저장소
- `docs/styles.css`: 반응형 레이아웃과 글꼴 설정

## 배포 설정

- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)에서 저장소의 **Settings → Pages → Deploy from a branch**를 열고 사용할 브랜치와 `/docs`를 선택합니다.
- [Vercel](https://vercel.com/docs/project-configuration/vercel-json#outputdirectory)에서 같은 GitHub 저장소를 연결합니다. 프로젝트 루트의 `vercel.json`이 설치 및 빌드를 생략하고 `docs`를 출력 폴더로 지정합니다.

두 호스팅 서비스 모두 `docs/`의 정적 파일을 사용합니다.

프로젝트 내용은 제공된 포트폴리오 PDF와 GitHub 공개 저장소를 바탕으로 구성했습니다. 자격증을 추가하려면 `id="certifications"` 섹션에 내용을 넣으면 됩니다.
